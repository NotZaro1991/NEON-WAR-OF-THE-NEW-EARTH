import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

type GeminiPrebuiltVoice = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';

const ALLOWED_VOICES = new Set<GeminiPrebuiltVoice>([
  'Puck',
  'Charon',
  'Kore',
  'Fenrir',
  'Zephyr',
]);

// Dedicated v1beta client for Gemini 3.8 TTS (SDK 3.x defaults to v1 which rejects speechMetadata/speechConfig)
const ttsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const TTS_PRIMARY_MODEL = 'gemini-3.8-flash-lite-tts';
const TTS_FALLBACK_MODEL = 'gemini-3.8-flash-tts';
const TTS_MODEL_CHAIN = [TTS_PRIMARY_MODEL, TTS_FALLBACK_MODEL] as const;
const LEGACY_CACHE_DIR = path.join(os.tmpdir(), 'neon-war-thai-tts-cache-v1');
const TTS_DISK_CACHE_DIR = path.join(os.tmpdir(), 'neon-war-thai-tts-cache-v2');
const MAX_MEM_CACHE_ENTRIES = 500;
const memTtsCache = new Map<string, Buffer>();
const inFlightTts = new Map<string, Promise<Buffer>>();
const modelCooldownUntilMs = new Map<string, number>();

// Purge any legacy v1 cache directory so broken/unusable audio clips are permanently replaced
try {
  if (fs.existsSync(LEGACY_CACHE_DIR)) {
    fs.rmSync(LEGACY_CACHE_DIR, { recursive: true, force: true });
  }
} catch {
  // Non-fatal
}

try {
  fs.mkdirSync(TTS_DISK_CACHE_DIR, { recursive: true });
} catch {
  // Fallback to memory cache only if tmpdir is unwritable
}

interface TtsRequestParams {
  text: string;
  factionId?: string;
  archetype?: string;
  personality?: string;
  event?: string;
  voiceName?: string;
  isCommander?: boolean;
  language?: string;
}

/**
 * Cleans unit callsign brackets, markdown, and decorative punctuation that can
 * cause Gemini TTS to stutter, skip words, or emit silent clips while keeping
 * natural Thai pronunciation crystal clear.
 */
function sanitizeTextForTts(raw: string, isEnglish: boolean): string {
  let clean = raw
    // Remove bracketed military ID codes like [NEO-01], [UNIT #3] that break Thai prosody
    .replace(/\[[^\]]{1,32}\]/g, ' ')
    // Remove markdown / decorative UI glyphs
    .replace(/[*_`~#<>]/g, ' ')
    // Replace em-dashes, middots, slashes, pipes with gentle spoken pauses
    .replace(/[—–·|•]+/g, ', ')
    .replace(/\s*\/\s*/g, ' และ ')
    // Strip quotes & parentheses while keeping inner Thai text readable
    .replace(/["""''()]/g, ' ')
    // Collapse repeated exclamation/question marks
    .replace(/!{2,}/g, '!')
    .replace(/\?{2,}/g, '?')
    .replace(/,\s*,+/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  if (isEnglish) {
    clean = clean.replace(/\s+และ\s+/g, ' / ');
  }

  // Fallback to original trimmed text if stripping emptied it
  if (!clean) {
    clean = raw.replace(/\s+/g, ' ').trim();
  }
  return clean;
}

/**
 * Verifies a WAV buffer has valid RIFF/WAVE headers, meaningful size, and non-silent PCM energy.
 * Prevents broken, corrupt, or silent clips from ever being cached or served.
 */
function isValidAudibleWav(buf: Buffer): boolean {
  if (!buf || buf.length < 1600) return false;
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    return false;
  }

  // Sample 16-bit LE PCM frames after the 44-byte header to verify non-silent audio
  const pcmStart = 44;
  const totalSamples = Math.floor((buf.length - pcmStart) / 2);
  if (totalSamples < 400) return false;

  const stride = Math.max(1, Math.floor(totalSamples / 600));
  let sumSq = 0;
  let count = 0;
  for (let i = 0; i < totalSamples; i += stride) {
    const sample = buf.readInt16LE(pcmStart + i * 2) / 32768;
    sumSq += sample * sample;
    count++;
  }
  const rms = Math.sqrt(sumSq / Math.max(1, count));
  return rms > 0.0025;
}

function resolveTtsVoiceAndStyle(params: TtsRequestParams): {
  voiceName: GeminiPrebuiltVoice;
  fallbackVoiceName: GeminiPrebuiltVoice;
  style: string;
  fallbackStyle: string;
} {
  const factionId = (params.factionId ?? '').toLowerCase();
  const archetype = (params.archetype ?? 'infantry').toLowerCase();
  const personality = (params.personality ?? '').toLowerCase();
  const event = (params.event ?? '').toLowerCase();
  const isEnglish = params.language === 'en';
  const langPrefix = isEnglish
    ? 'Crisp studio-balanced English AAA sci-fi RTS voice acting'
    : 'Natural native Thai AAA sci-fi RTS voice acting, clear Thai tones, studio-balanced volume';

  let voiceName: GeminiPrebuiltVoice = 'Charon';
  let fallbackVoiceName: GeminiPrebuiltVoice = 'Charon';
  let baseStyle = `${langPrefix}, disciplined professional tactical soldier`;

  if (factionId === 'narrator' || event === 'narration') {
    voiceName = 'Charon';
    fallbackVoiceName = 'Charon';
    baseStyle = isEnglish
      ? 'Epic cinematic sci-fi chronicle narrator, resonant balanced voice, clear measured pacing'
      : 'Natural native Thai cinematic sci-fi narrator, warm resonant balanced studio voice, crisp clear pronunciation and smooth pacing';
  } else if (factionId === 'iron_legion') {
    voiceName = 'Fenrir';
    fallbackVoiceName = 'Charon';
    baseStyle = `${langPrefix}, deep commanding armored industrial warlord voice, steady authoritative delivery`;
  } else if (factionId === 'phantom_order') {
    voiceName = 'Zephyr';
    fallbackVoiceName = 'Kore';
    baseStyle = `${langPrefix}, poised smooth female covert operative voice, clear articulate mysterious tone`;
  } else if (factionId === 'crystal_syndicate') {
    voiceName = 'Kore';
    fallbackVoiceName = 'Zephyr';
    baseStyle = `${langPrefix}, bold confident female elite warrior voice, crisp decisive frontline energy`;
  } else {
    // NEO CORPS (nova_alliance) or default
    voiceName =
      !params.isCommander &&
      (archetype === 'aircraft' ||
        personality.includes('recon') ||
        personality.includes('aviator') ||
        personality.includes('engineer'))
        ? 'Puck'
        : 'Charon';
    fallbackVoiceName = 'Charon';
    baseStyle = `${langPrefix}, disciplined calm tactical soldier, crisp battlefield professionalism`;
  }

  if (params.voiceName && ALLOWED_VOICES.has(params.voiceName as GeminiPrebuiltVoice)) {
    voiceName = params.voiceName as GeminiPrebuiltVoice;
  }

  const nuanceParts: string[] = [];
  if (params.isCommander || personality.includes('commander')) {
    nuanceParts.push('commanding strategic authority');
  } else if (personality.includes('aviator') || archetype === 'aircraft') {
    nuanceParts.push('crisp fighter pilot cockpit cadence');
  } else if (personality.includes('drone') || personality.includes('mech') || archetype === 'mech') {
    nuanceParts.push('steady mechanized precision');
  } else if (personality.includes('stealth') || personality.includes('recon')) {
    nuanceParts.push('focused covert clarity');
  } else if (personality.includes('heavy') || personality.includes('siege')) {
    nuanceParts.push('firm frontline strength');
  } else if (personality.includes('naval')) {
    nuanceParts.push('steady naval bridge officer authority');
  }

  if (event === 'attack' || event === 'attack_command' || event === 'combat') {
    nuanceParts.push('decisive combat delivery');
  } else if (
    event === 'under_attack' ||
    event === 'taking_damage' ||
    event === 'critical_health' ||
    event === 'unit_destroyed'
  ) {
    nuanceParts.push('urgent battlefield alert delivery');
  } else if (event === 'victory' || event === 'mission_complete') {
    nuanceParts.push('proud triumphant tone');
  } else if (event === 'special_ability' || event === 'ability_activated') {
    nuanceParts.push('intense tactical activation');
  } else if (event === 'move' || event === 'move_command') {
    nuanceParts.push('swift responsive confirmation');
  }

  const style = nuanceParts.length > 0 ? `${baseStyle}, ${nuanceParts.join(', ')}` : baseStyle;
  const fallbackStyle = isEnglish
    ? 'Clear studio-balanced English speech, natural pronunciation'
    : 'Clear natural native Thai speech, balanced studio volume, crisp pronunciation';

  return { voiceName, fallbackVoiceName, style, fallbackStyle };
}

function getCachedWav(cacheKey: string): Buffer | null {
  const mem = memTtsCache.get(cacheKey);
  if (mem) {
    if (isValidAudibleWav(mem)) {
      memTtsCache.delete(cacheKey);
      memTtsCache.set(cacheKey, mem);
      return mem;
    }
    memTtsCache.delete(cacheKey);
  }

  const diskPath = path.join(TTS_DISK_CACHE_DIR, `${cacheKey}.wav`);
  try {
    if (fs.existsSync(diskPath)) {
      const buf = fs.readFileSync(diskPath);
      if (isValidAudibleWav(buf)) {
        setMemoryCache(cacheKey, buf);
        return buf;
      }
      // Delete corrupted/silent disk clip so it is regenerated fresh
      fs.unlinkSync(diskPath);
    }
  } catch {
    // Ignore disk error
  }
  return null;
}

function setMemoryCache(cacheKey: string, wavBuffer: Buffer): void {
  if (memTtsCache.size >= MAX_MEM_CACHE_ENTRIES) {
    const oldest = memTtsCache.keys().next().value;
    if (oldest) memTtsCache.delete(oldest);
  }
  memTtsCache.set(cacheKey, wavBuffer);
}

function saveCachedWav(cacheKey: string, wavBuffer: Buffer): void {
  if (!isValidAudibleWav(wavBuffer)) return;
  setMemoryCache(cacheKey, wavBuffer);
  const diskPath = path.join(TTS_DISK_CACHE_DIR, `${cacheKey}.wav`);
  try {
    fs.writeFileSync(diskPath, wavBuffer);
  } catch {
    // Non-fatal if disk write fails
  }
}

function isRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('Quota exceeded') ||
    msg.includes('rate limit')
  );
}

function parseRetryCooldownMs(err: unknown): number {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  // Per-minute limit: retry shortly; daily limit: cool down for 90s before re-checking
  const matchSec = msg.match(/"retryDelay"\s*:\s*"(\d+)s"/);
  if (matchSec) {
    const secs = Number(matchSec[1]);
    if (Number.isFinite(secs) && secs > 0) {
      return Math.min(90_000, Math.max(15_000, secs * 1000));
    }
  }
  return 45_000;
}

class TtsRateLimitError extends Error {
  readonly retryAfterSec: number;
  constructor(message: string, retryAfterSec: number) {
    super(message);
    this.name = 'TtsRateLimitError';
    this.retryAfterSec = retryAfterSec;
  }
}

async function callGeminiTtsOnce(
  model: string,
  text: string,
  voiceName: GeminiPrebuiltVoice,
  style: string,
): Promise<Buffer> {
  if (!ttsAi) {
    throw new Error('GEMINI_API_KEY is not configured on the server');
  }

  const response = await ttsAi.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text,
            speechMetadata: {
              style,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error('Gemini TTS returned no audio payload');
  }

  // Unary generateContent returns a complete 24kHz mono 16-bit WAV file (RIFF header included)
  const wavBuffer = Buffer.from(base64Audio, 'base64');
  if (!isValidAudibleWav(wavBuffer)) {
    throw new Error('Gemini TTS returned corrupt or silent WAV audio');
  }
  return wavBuffer;
}

async function synthesizeThaiSpeechWav(
  text: string,
  voiceName: GeminiPrebuiltVoice,
  fallbackVoiceName: GeminiPrebuiltVoice,
  style: string,
  fallbackStyle: string,
  cacheKey: string,
): Promise<Buffer> {
  const cached = getCachedWav(cacheKey);
  if (cached) return cached;

  const existingPromise = inFlightTts.get(cacheKey);
  if (existingPromise) return existingPromise;

  const promise = (async () => {
    const now = Date.now();
    let sawRateLimit = false;
    let shortestWaitMs = 45_000;
    let lastError: unknown;

    for (const model of TTS_MODEL_CHAIN) {
      const cooldownUntil = modelCooldownUntilMs.get(model) ?? 0;
      if (now < cooldownUntil) {
        sawRateLimit = true;
        shortestWaitMs = Math.min(shortestWaitMs, cooldownUntil - now);
        continue;
      }

      try {
        const wavBuffer = await callGeminiTtsOnce(model, text, voiceName, style);
        saveCachedWav(cacheKey, wavBuffer);
        return wavBuffer;
      } catch (primaryErr) {
        lastError = primaryErr;
        if (isRateLimitError(primaryErr)) {
          const waitMs = parseRetryCooldownMs(primaryErr);
          modelCooldownUntilMs.set(model, Date.now() + waitMs);
          sawRateLimit = true;
          shortestWaitMs = Math.min(shortestWaitMs, waitMs);
          console.warn(`[Thai TTS] ${model} hit 429 quota limit; failing over to next TTS model.`);
          continue;
        }

        // Non-quota synthesis hiccup: retry once with clean studio style on same model
        console.warn(
          `[Thai TTS] ${model} primary clip failed, regenerating with clean studio fallback:`,
          primaryErr instanceof Error ? primaryErr.message : primaryErr,
        );
        try {
          const retryWav = await callGeminiTtsOnce(model, text, fallbackVoiceName, fallbackStyle);
          saveCachedWav(cacheKey, retryWav);
          return retryWav;
        } catch (retryErr) {
          lastError = retryErr;
          if (isRateLimitError(retryErr)) {
            const waitMs = parseRetryCooldownMs(retryErr);
            modelCooldownUntilMs.set(model, Date.now() + waitMs);
            sawRateLimit = true;
            shortestWaitMs = Math.min(shortestWaitMs, waitMs);
          }
        }
      }
    }

    if (sawRateLimit) {
      throw new TtsRateLimitError(
        'Gemini TTS rate limit reached; using client Thai voice continuity until quota resets.',
        Math.max(10, Math.ceil(shortestWaitMs / 1000)),
      );
    }

    throw lastError instanceof Error ? lastError : new Error('Thai TTS synthesis failed');
  })();

  inFlightTts.set(cacheKey, promise);
  try {
    return await promise;
  } finally {
    inFlightTts.delete(cacheKey);
  }
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      ttsReady: Boolean(ttsAi),
      ttsModel: TTS_PRIMARY_MODEL,
      ttsFallbackModel: TTS_FALLBACK_MODEL,
      cacheVersion: 'v2',
    });
  });

  app.post('/api/tts/thai', async (req, res) => {
    try {
      const body = (req.body ?? {}) as Partial<TtsRequestParams>;
      const rawText = typeof body.text === 'string' ? body.text : '';
      const isEnglish = body.language === 'en';
      const text = sanitizeTextForTts(rawText, isEnglish);

      if (!text) {
        res.status(400).json({ error: 'Missing required text field' });
        return;
      }
      if (text.length > 1400) {
        res.status(400).json({ error: 'Text exceeds maximum length (1400 characters)' });
        return;
      }

      const { voiceName, fallbackVoiceName, style, fallbackStyle } = resolveTtsVoiceAndStyle({
        text,
        factionId: typeof body.factionId === 'string' ? body.factionId : undefined,
        archetype: typeof body.archetype === 'string' ? body.archetype : undefined,
        personality: typeof body.personality === 'string' ? body.personality : undefined,
        event: typeof body.event === 'string' ? body.event : undefined,
        voiceName: typeof body.voiceName === 'string' ? body.voiceName : undefined,
        isCommander: Boolean(body.isCommander),
        language: isEnglish ? 'en' : 'th',
      });

      const cacheKey = crypto
        .createHash('sha256')
        .update(`v2|${TTS_PRIMARY_MODEL}|${voiceName}|${style}|${text}`)
        .digest('hex')
        .slice(0, 32);

      const wasCached = Boolean(getCachedWav(cacheKey));
      const wavBuffer = await synthesizeThaiSpeechWav(
        text,
        voiceName,
        fallbackVoiceName,
        style,
        fallbackStyle,
        cacheKey,
      );

      res.status(200);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Voice', voiceName);
      res.setHeader('X-TTS-Cache', wasCached ? 'HIT' : 'MISS');
      res.send(wavBuffer);
    } catch (err) {
      if (err instanceof TtsRateLimitError) {
        res.status(429);
        res.setHeader('Retry-After', String(err.retryAfterSec));
        res.json({
          error: err.message,
          code: 'RATE_LIMITED',
          retryAfterSec: err.retryAfterSec,
        });
        return;
      }
      const message = err instanceof Error ? err.message : 'Thai TTS synthesis failed';
      console.error('[Thai TTS API Error]', message);
      res.status(502).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[NEON WARFARE Server] Listening on http://0.0.0.0:${PORT}`);
  });
}

void createApp();
