/**
 * Persistent Client-Side Cache & API Client for Server-Side Thai Voice Dubbing (/api/tts/thai).
 * - Purges legacy v1 cache automatically so any old/corrupt clips are removed and rebuilt fresh.
 * - Validates RIFF/WAVE headers & minimum audio length before caching or returning.
 * - Automatically retries once on transient network/5xx errors.
 * - Supports silent background prefetching for seamless multi-chunk Thai narration.
 */

export interface ThaiTtsFetchParams {
  text: string;
  factionId: string;
  archetype?: string;
  personality?: string;
  event?: string;
  voiceName?: string;
  isCommander?: boolean;
  language?: 'th' | 'en';
}

const LEGACY_DB_NAME = 'neon_war_thai_tts_cache_v1';
const DB_NAME = 'neon_war_thai_tts_cache_v2';
const STORE_NAME = 'wav_clips';
const MAX_MEMORY_ENTRIES = 260;
const MAX_IDB_ENTRIES = 700;
const MIN_VALID_WAV_BYTES = 1600;

interface StoredWavRecord {
  key: string;
  data: ArrayBuffer;
  savedAt: number;
}

const memoryWavCache = new Map<string, ArrayBuffer>();
const inFlightRequests = new Map<string, Promise<ArrayBuffer>>();
let idbPromise: Promise<IDBDatabase | null> | null = null;
let legacyPurged = false;
let serverRateLimitedUntilMs = 0;

export class ThaiTtsRateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ThaiTtsRateLimitError';
  }
}

function isValidWavArrayBuffer(buf: ArrayBuffer | null | undefined): buf is ArrayBuffer {
  if (!buf || buf.byteLength < MIN_VALID_WAV_BYTES) return false;
  const bytes = new Uint8Array(buf, 0, 12);
  // Check ASCII "RIFF" ... "WAVE"
  return (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x41 &&
    bytes[10] === 0x56 &&
    bytes[11] === 0x45
  );
}

function hashString(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export function buildThaiTtsCacheKey(params: ThaiTtsFetchParams): string {
  const normalizedText = params.text.replace(/\s+/g, ' ').trim();
  const raw = [
    'v2',
    params.language ?? 'th',
    params.factionId,
    params.archetype ?? 'infantry',
    params.personality ?? '',
    params.event ?? '',
    params.voiceName ?? '',
    params.isCommander ? 'cmd' : 'unit',
    normalizedText,
  ].join('|');
  return hashString(raw);
}

function openCacheDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (!legacyPurged) {
    legacyPurged = true;
    try {
      indexedDB.deleteDatabase(LEGACY_DB_NAME);
    } catch {
      // Non-fatal
    }
  }
  if (idbPromise) return idbPromise;

  idbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('savedAt', 'savedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return idbPromise;
}

async function readFromIdb(key: string): Promise<ArrayBuffer | null> {
  const db = await openCacheDb();
  if (!db) return null;
  return new Promise<ArrayBuffer | null>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const rec = req.result as StoredWavRecord | undefined;
        if (rec && isValidWavArrayBuffer(rec.data)) {
          resolve(rec.data);
        } else {
          if (rec) {
            void deleteFromIdb(key);
          }
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function deleteFromIdb(key: string): Promise<void> {
  const db = await openCacheDb();
  if (!db) return;
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
  } catch {
    // Ignore
  }
}

async function writeToIdb(key: string, data: ArrayBuffer): Promise<void> {
  if (!isValidWavArrayBuffer(data)) return;
  const db = await openCacheDb();
  if (!db) return;
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({ key, data: data.slice(0), savedAt: Date.now() } satisfies StoredWavRecord);

    const countReq = store.count();
    countReq.onsuccess = () => {
      if (countReq.result > MAX_IDB_ENTRIES) {
        const idx = store.index('savedAt');
        let toDelete = countReq.result - MAX_IDB_ENTRIES + 24;
        const cursorReq = idx.openCursor();
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (cursor && toDelete > 0) {
            cursor.delete();
            toDelete--;
            cursor.continue();
          }
        };
      }
    };
  } catch {
    // Ignore quota / private-browsing IndexedDB failures
  }
}

function setMemoryCache(key: string, data: ArrayBuffer): void {
  if (!isValidWavArrayBuffer(data)) return;
  if (memoryWavCache.size >= MAX_MEMORY_ENTRIES) {
    const oldest = memoryWavCache.keys().next().value;
    if (oldest) memoryWavCache.delete(oldest);
  }
  memoryWavCache.set(key, data);
}

export function getCachedThaiTtsCount(): number {
  return memoryWavCache.size;
}

async function requestWavWithRetry(cleanText: string, params: ThaiTtsFetchParams): Promise<ArrayBuffer> {
  if (Date.now() < serverRateLimitedUntilMs) {
    throw new ThaiTtsRateLimitError('Thai TTS server quota cooldown active');
  }

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch('/api/tts/thai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: cleanText,
          factionId: params.factionId,
          archetype: params.archetype,
          personality: params.personality,
          event: params.event,
          voiceName: attempt === 0 ? params.voiceName : undefined,
          isCommander: params.isCommander,
          language: params.language ?? 'th',
        }),
      });

      if (response.status === 429) {
        const retryHeader = Number(response.headers.get('Retry-After') ?? '30');
        const waitMs = Math.min(60_000, Math.max(15_000, (Number.isFinite(retryHeader) ? retryHeader : 30) * 1000));
        serverRateLimitedUntilMs = Date.now() + waitMs;
        throw new ThaiTtsRateLimitError('Thai TTS server rate-limited');
      }

      if (!response.ok) {
        let errDetail = `HTTP ${response.status}`;
        try {
          const j = (await response.json()) as { error?: string };
          if (j?.error) errDetail = j.error;
        } catch {
          // Ignore non-JSON body
        }
        throw new Error(`Thai TTS request failed: ${errDetail}`);
      }

      const wavBuf = await response.arrayBuffer();
      if (!isValidWavArrayBuffer(wavBuf)) {
        throw new Error('Thai TTS returned invalid or truncated WAV audio');
      }
      return wavBuf;
    } catch (err) {
      if (err instanceof ThaiTtsRateLimitError) {
        throw err;
      }
      lastError = err;
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 220));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Thai TTS synthesis failed');
}

/**
 * Fetches real Thai voice dubbing WAV bytes from memory -> IndexedDB -> /api/tts/thai.
 * Returns a fresh copy of the ArrayBuffer safe to pass to AudioContext.decodeAudioData().
 */
export async function fetchThaiTtsWav(
  params: ThaiTtsFetchParams,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  const cleanText = params.text.replace(/\s+/g, ' ').trim();
  if (!cleanText) {
    throw new Error('Empty Thai TTS text');
  }

  const cacheKey = buildThaiTtsCacheKey({ ...params, text: cleanText });

  const memHit = memoryWavCache.get(cacheKey);
  if (isValidWavArrayBuffer(memHit)) {
    memoryWavCache.delete(cacheKey);
    memoryWavCache.set(cacheKey, memHit);
    return memHit.slice(0);
  }

  const idbHit = await readFromIdb(cacheKey);
  if (isValidWavArrayBuffer(idbHit)) {
    setMemoryCache(cacheKey, idbHit);
    return idbHit.slice(0);
  }

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  let pending = inFlightRequests.get(cacheKey);
  if (!pending) {
    pending = (async () => {
      const wavBuf = await requestWavWithRetry(cleanText, params);
      setMemoryCache(cacheKey, wavBuf);
      void writeToIdb(cacheKey, wavBuf);
      return wavBuf;
    })();

    inFlightRequests.set(cacheKey, pending);
    pending.finally(() => {
      inFlightRequests.delete(cacheKey);
    });
  }

  if (!signal) {
    const buf = await pending;
    return buf.slice(0);
  }

  const buf = await new Promise<ArrayBuffer>((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener('abort', onAbort, { once: true });
    pending!.then(
      (result) => {
        signal.removeEventListener('abort', onAbort);
        resolve(result);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      },
    );
  });

  return buf.slice(0);
}

/** Silently pre-warms the next queued Thai voice line in memory + IndexedDB */
export function prefetchThaiTtsWav(params: ThaiTtsFetchParams): void {
  if (typeof window === 'undefined') return;
  if (Date.now() < serverRateLimitedUntilMs) return;
  const cleanText = params.text.replace(/\s+/g, ' ').trim();
  if (!cleanText) return;
  const cacheKey = buildThaiTtsCacheKey({ ...params, text: cleanText });
  if (memoryWavCache.has(cacheKey) || inFlightRequests.has(cacheKey)) return;
  void fetchThaiTtsWav(params).catch(() => {});
}
