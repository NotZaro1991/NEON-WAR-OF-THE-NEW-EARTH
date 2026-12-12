import { FactionId } from '../data/factions';
import {
  ALL_AI_STRATEGIES,
  AiLearningDashboardSummary,
  AiMatchLearningRecord,
  AiOpponentProfile,
  AiPersistentMemorySave,
  AiStrategicDoctrine,
  AiStrategyBanditStats,
  CanonicalAiDifficulty,
  OpponentArchetype,
} from './NeonAiTypes';

const SCHEMA_VERSION = 2;
const DEFAULT_STORAGE_KEY = 'neon_war_supreme_ai_memory_v2';
const MAX_PAYLOAD_BYTES = 64 * 1024;
const MAX_RECENT_MATCHES = 30;
const EMA_ALPHA = 0.24;

export interface StorageBackend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageBackend | null {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

/**
 * Deterministic FNV-1a 32-bit hex checksum for corruption detection & save validation.
 */
export function computeMemoryChecksum(payloadWithoutChecksum: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < payloadWithoutChecksum.length; i++) {
    hash ^= payloadWithoutChecksum.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

function createEmptyOpponentProfile(): AiOpponentProfile {
  return {
    matchesObserved: 0,
    avgEarlyPressureSec: 180,
    observedRushRate: 0.25,
    observedAirRatio: 0.15,
    observedArmorRatio: 0.35,
    observedMechRatio: 0.15,
    observedNukeRate: 0.1,
    dominantArchetype: 'balanced',
  };
}

function createEmptySave(): AiPersistentMemorySave {
  const base: Omit<AiPersistentMemorySave, 'checksum'> = {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: Date.now(),
    totalMatches: 0,
    totalWins: 0,
    strategyBandits: {},
    opponentProfile: createEmptyOpponentProfile(),
    recentMatches: [],
  };
  return {
    ...base,
    checksum: computeMemoryChecksum(JSON.stringify(base)),
  };
}

function banditKey(factionId: FactionId, strategy: AiStrategicDoctrine): string {
  return `${factionId}::${strategy}`;
}

function validateAndParseSave(raw: string | null): {
  save: AiPersistentMemorySave | null;
  checksumValid: boolean;
} {
  if (!raw || raw.length > MAX_PAYLOAD_BYTES) {
    return { save: null, checksumValid: false };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<AiPersistentMemorySave>;
    if (!parsed || typeof parsed !== 'object') {
      return { save: null, checksumValid: false };
    }
    if (parsed.schemaVersion !== SCHEMA_VERSION) {
      return { save: null, checksumValid: false };
    }
    if (
      typeof parsed.checksum !== 'string' ||
      typeof parsed.totalMatches !== 'number' ||
      typeof parsed.totalWins !== 'number' ||
      !parsed.strategyBandits ||
      typeof parsed.strategyBandits !== 'object' ||
      !parsed.opponentProfile ||
      !Array.isArray(parsed.recentMatches)
    ) {
      return { save: null, checksumValid: false };
    }

    const { checksum, ...rest } = parsed as AiPersistentMemorySave;
    const expected = computeMemoryChecksum(JSON.stringify(rest));
    if (expected !== checksum) {
      return { save: null, checksumValid: false };
    }

    return { save: parsed as AiPersistentMemorySave, checksumValid: true };
  } catch {
    return { save: null, checksumValid: false };
  }
}

/**
 * NeonLearningManager — Persistent Cross-Match Contextual Bandit & Opponent Behavior Learning.
 * - Purely local statistical learning (no cloud API calls).
 * - Uses UCB1 exploration + Exponential Moving Average reward updates + confidence scaling.
 * - Versioned storage with FNV-1a checksum validation, automatic backup slot, corruption recovery, and 64KB cap.
 */
export class NeonLearningManager {
  private readonly storageKey: string;
  private readonly backupKey: string;
  private readonly storage: StorageBackend | null;
  private memory: AiPersistentMemorySave;
  private checksumValid = true;
  private recoveredFromBackup = false;
  private backupHealthy = false;
  private payloadBytes = 0;

  constructor(storageKey = DEFAULT_STORAGE_KEY, customStorage?: StorageBackend | null) {
    this.storageKey = storageKey;
    this.backupKey = `${storageKey}_backup`;
    this.storage = customStorage !== undefined ? customStorage : getDefaultStorage();
    this.memory = createEmptySave();
    this.load();
  }

  /**
   * Loads primary memory; if missing or corrupted, recovers automatically from backup slot.
   */
  load(): void {
    this.recoveredFromBackup = false;
    if (!this.storage) {
      this.memory = createEmptySave();
      this.checksumValid = true;
      this.backupHealthy = false;
      this.payloadBytes = JSON.stringify(this.memory).length;
      return;
    }

    const primaryRaw = this.storage.getItem(this.storageKey);
    const backupRaw = this.storage.getItem(this.backupKey);
    const backupCheck = validateAndParseSave(backupRaw);
    this.backupHealthy = backupCheck.save !== null && backupCheck.checksumValid;

    if (primaryRaw !== null) {
      const primaryCheck = validateAndParseSave(primaryRaw);
      if (primaryCheck.save && primaryCheck.checksumValid) {
        this.memory = primaryCheck.save;
        this.checksumValid = true;
        this.payloadBytes = primaryRaw.length;
        return;
      }
      // Primary corrupted — attempt automatic recovery from backup
      if (backupCheck.save && backupCheck.checksumValid) {
        this.memory = backupCheck.save;
        this.checksumValid = true;
        this.recoveredFromBackup = true;
        this.persistInternal(false); // Repair primary slot without overwriting good backup first
        return;
      }
      // Both corrupted — safe clean fallback
      this.memory = createEmptySave();
      this.checksumValid = true;
      this.recoveredFromBackup = false;
      this.persistInternal(true);
      return;
    }

    if (backupCheck.save && backupCheck.checksumValid) {
      this.memory = backupCheck.save;
      this.checksumValid = true;
      this.recoveredFromBackup = true;
      this.persistInternal(false);
      return;
    }

    this.memory = createEmptySave();
    this.checksumValid = true;
    this.payloadBytes = JSON.stringify(this.memory).length;
  }

  private persistInternal(writeBackup: boolean): void {
    // Enforce strict size cap by trimming oldest match logs if needed
    while (this.memory.recentMatches.length > MAX_RECENT_MATCHES) {
      this.memory.recentMatches.shift();
    }

    const unsigned: Omit<AiPersistentMemorySave, 'checksum'> = {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: Date.now(),
      totalMatches: this.memory.totalMatches,
      totalWins: this.memory.totalWins,
      strategyBandits: this.memory.strategyBandits,
      opponentProfile: this.memory.opponentProfile,
      recentMatches: this.memory.recentMatches,
    };

    let serialized = JSON.stringify({
      ...unsigned,
      checksum: computeMemoryChecksum(JSON.stringify(unsigned)),
    });

    while (serialized.length > MAX_PAYLOAD_BYTES && unsigned.recentMatches.length > 0) {
      unsigned.recentMatches.shift();
      serialized = JSON.stringify({
        ...unsigned,
        checksum: computeMemoryChecksum(JSON.stringify(unsigned)),
      });
    }

    this.memory = JSON.parse(serialized) as AiPersistentMemorySave;
    this.payloadBytes = serialized.length;
    this.checksumValid = true;

    if (!this.storage) return;
    try {
      this.storage.setItem(this.storageKey, serialized);
      if (writeBackup) {
        this.storage.setItem(this.backupKey, serialized);
        this.backupHealthy = true;
      }
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  /**
   * Computes a contextual bandit utility modifier (-18..+24) for a faction + strategy pair.
   * Combines EMA empirical reward, UCB1 exploration bonus, and opponent archetype synergy.
   */
  getStrategyUtilityBonus(
    factionId: FactionId,
    strategy: AiStrategicDoctrine,
    opponentArchetype: OpponentArchetype,
    learningWeight: number,
  ): number {
    if (learningWeight <= 0.01) return 0;

    const key = banditKey(factionId, strategy);
    const stats = this.memory.strategyBandits[key];
    const totalFactionTrials = ALL_AI_STRATEGIES.reduce(
      (sum, s) => sum + (this.memory.strategyBandits[banditKey(factionId, s)]?.trials ?? 0),
      0,
    );

    let empiricalScore = 0;
    if (stats && stats.trials > 0) {
      // EMA reward is in [-1, +1]; scaled by confidence
      const exploitation = stats.emaReward * 18 * stats.confidence;
      const ucbExplore =
        Math.sqrt(Math.log(Math.max(2, totalFactionTrials + 1)) / stats.trials) * 3.8;
      empiricalScore = exploitation + ucbExplore;
    } else if (totalFactionTrials >= 3) {
      // Gentle exploration bonus for untried doctrines
      empiricalScore = 4.5;
    }

    // Counter-synergy adjustment learned from opponent profile
    const archetypeCounterBonus = this.getArchetypeCounterBias(strategy, opponentArchetype);
    return (empiricalScore + archetypeCounterBonus) * learningWeight;
  }

  private getArchetypeCounterBias(
    strategy: AiStrategicDoctrine,
    archetype: OpponentArchetype,
  ): number {
    switch (archetype) {
      case 'rusher':
        if (strategy === AiStrategicDoctrine.DefensiveCounterattack) return 10;
        if (strategy === AiStrategicDoctrine.Turtle) return 7;
        if (strategy === AiStrategicDoctrine.Technology) return -6;
        return 0;
      case 'air_dominant':
        if (strategy === AiStrategicDoctrine.CombinedArms) return 8;
        if (strategy === AiStrategicDoctrine.Technology) return 7;
        if (strategy === AiStrategicDoctrine.SiegeWarfare) return -5;
        return 0;
      case 'armor_heavy':
        if (strategy === AiStrategicDoctrine.Flanking) return 8;
        if (strategy === AiStrategicDoctrine.CombinedArms) return 7;
        if (strategy === AiStrategicDoctrine.SiegeWarfare) return 6;
        return 0;
      case 'mech_tech':
        if (strategy === AiStrategicDoctrine.Rush) return 9;
        if (strategy === AiStrategicDoctrine.Flanking) return 7;
        if (strategy === AiStrategicDoctrine.AdaptiveHybridWarfare) return 8;
        return 0;
      case 'turtle_siege':
        if (strategy === AiStrategicDoctrine.Expansion) return 9;
        if (strategy === AiStrategicDoctrine.SiegeWarfare) return 8;
        if (strategy === AiStrategicDoctrine.Flanking) return 6;
        if (strategy === AiStrategicDoctrine.Rush) return -7;
        return 0;
      default:
        return strategy === AiStrategicDoctrine.AdaptiveHybridWarfare ? 4 : 0;
    }
  }

  /**
   * Records a completed match outcome, updating contextual bandit weights,
   * confidence score, and persistent opponent behavior profile.
   */
  recordMatchOutcome(input: {
    factionId: FactionId;
    difficulty: CanonicalAiDifficulty;
    primaryStrategy: AiStrategicDoctrine;
    opponentArchetype: OpponentArchetype;
    won: boolean;
    durationSec: number;
    unitsDestroyed: number;
    unitsLost: number;
    observedOpponentComposition?: {
      infantry: number;
      armor: number;
      air: number;
      mech: number;
    };
    opponentUsedNuke?: boolean;
    firstEnemyContactSec?: number;
  }): void {
    const kdEfficiency =
      (input.unitsDestroyed + 1) / Math.max(1, input.unitsDestroyed + input.unitsLost + 2);
    // Reward in [-1, +1]: win/loss dominates, modulated by combat trade efficiency
    const rawReward = (input.won ? 0.65 : -0.65) + (kdEfficiency - 0.5) * 0.7;
    const rewardScore = Math.max(-1, Math.min(1, rawReward));

    const key = banditKey(input.factionId, input.primaryStrategy);
    const existing = this.memory.strategyBandits[key] ?? {
      strategy: input.primaryStrategy,
      trials: 0,
      wins: 0,
      emaReward: 0,
      confidence: 0,
      lastUpdatedAt: Date.now(),
    };

    const nextTrials = existing.trials + 1;
    const nextWins = existing.wins + (input.won ? 1 : 0);
    const nextEma =
      existing.trials === 0
        ? rewardScore
        : existing.emaReward * (1 - EMA_ALPHA) + rewardScore * EMA_ALPHA;
    // Confidence rises smoothly from 0 -> ~0.95 as trials accumulate
    const nextConfidence = 1 - Math.exp(-nextTrials / 4.5);

    this.memory.strategyBandits[key] = {
      strategy: input.primaryStrategy,
      trials: nextTrials,
      wins: nextWins,
      emaReward: Number(nextEma.toFixed(4)),
      confidence: Number(nextConfidence.toFixed(4)),
      lastUpdatedAt: Date.now(),
    };

    this.memory.totalMatches += 1;
    if (input.won) {
      this.memory.totalWins += 1;
    }

    // Update persistent opponent profile (exponential moving average)
    const opp = this.memory.opponentProfile;
    opp.matchesObserved += 1;
    const alpha = opp.matchesObserved === 1 ? 1 : 0.3;

    if (typeof input.firstEnemyContactSec === 'number' && input.firstEnemyContactSec > 0) {
      opp.avgEarlyPressureSec = Math.round(
        opp.avgEarlyPressureSec * (1 - alpha) + input.firstEnemyContactSec * alpha,
      );
      const isRush = input.firstEnemyContactSec < 110 ? 1 : 0;
      opp.observedRushRate = Number(
        (opp.observedRushRate * (1 - alpha) + isRush * alpha).toFixed(3),
      );
    }

    if (input.observedOpponentComposition) {
      const c = input.observedOpponentComposition;
      const tot = Math.max(1, c.infantry + c.armor + c.air + c.mech);
      opp.observedAirRatio = Number(
        (opp.observedAirRatio * (1 - alpha) + (c.air / tot) * alpha).toFixed(3),
      );
      opp.observedArmorRatio = Number(
        (opp.observedArmorRatio * (1 - alpha) + (c.armor / tot) * alpha).toFixed(3),
      );
      opp.observedMechRatio = Number(
        (opp.observedMechRatio * (1 - alpha) + (c.mech / tot) * alpha).toFixed(3),
      );
    }

    const nukeFlag = input.opponentUsedNuke ? 1 : 0;
    opp.observedNukeRate = Number(
      (opp.observedNukeRate * (1 - alpha) + nukeFlag * alpha).toFixed(3),
    );
    opp.dominantArchetype = this.inferDominantArchetype(opp, input.opponentArchetype);

    const record: AiMatchLearningRecord = {
      matchId: `M-${Date.now().toString(36)}-${this.memory.totalMatches}`,
      timestamp: Date.now(),
      factionId: input.factionId,
      difficulty: input.difficulty,
      primaryStrategy: input.primaryStrategy,
      opponentArchetype: input.opponentArchetype,
      won: input.won,
      rewardScore: Number(rewardScore.toFixed(3)),
      durationSec: Math.round(input.durationSec),
      unitsDestroyed: input.unitsDestroyed,
      unitsLost: input.unitsLost,
    };
    this.memory.recentMatches.push(record);
    this.persistInternal(true);
  }

  private inferDominantArchetype(
    opp: AiOpponentProfile,
    latest: OpponentArchetype,
  ): OpponentArchetype {
    if (opp.observedRushRate >= 0.55) return 'rusher';
    if (opp.observedAirRatio >= 0.36) return 'air_dominant';
    if (opp.observedMechRatio >= 0.3) return 'mech_tech';
    if (opp.observedArmorRatio >= 0.45) return 'armor_heavy';
    return latest !== 'unknown' ? latest : 'balanced';
  }

  getOpponentProfile(): AiOpponentProfile {
    return { ...this.memory.opponentProfile };
  }

  getBanditStats(
    factionId: FactionId,
    strategy: AiStrategicDoctrine,
  ): AiStrategyBanditStats | null {
    const s = this.memory.strategyBandits[banditKey(factionId, strategy)];
    return s ? { ...s } : null;
  }

  getSummary(): AiLearningDashboardSummary {
    const entries = Object.entries(this.memory.strategyBandits).map(([key, s]) => {
      const [fac] = key.split('::');
      return {
        key,
        factionId: fac as FactionId,
        strategy: s.strategy,
        trials: s.trials,
        winRatePct: s.trials > 0 ? Math.round((s.wins / s.trials) * 100) : 0,
        emaReward: s.emaReward,
        confidence: s.confidence,
      };
    });

    entries.sort((a, b) => b.emaReward - a.emaReward || b.trials - a.trials);
    const avgConfidence =
      entries.length > 0
        ? entries.reduce((acc, e) => acc + e.confidence, 0) / entries.length
        : 0;

    return {
      schemaVersion: this.memory.schemaVersion,
      storageKey: this.storageKey,
      backupHealthy: this.backupHealthy,
      checksumValid: this.checksumValid,
      recoveredFromBackup: this.recoveredFromBackup,
      payloadBytes: this.payloadBytes,
      maxPayloadBytes: MAX_PAYLOAD_BYTES,
      totalMatches: this.memory.totalMatches,
      totalWins: this.memory.totalWins,
      winRatePct:
        this.memory.totalMatches > 0
          ? Math.round((this.memory.totalWins / this.memory.totalMatches) * 100)
          : 0,
      avgConfidencePct: Math.round(avgConfidence * 100),
      opponentProfile: { ...this.memory.opponentProfile },
      topStrategies: entries.slice(0, 12),
      recentMatches: [...this.memory.recentMatches].reverse().slice(0, 10),
    };
  }

  exportSerializedSave(): string {
    return JSON.stringify(this.memory, null, 2);
  }

  resetMemory(): void {
    this.memory = createEmptySave();
    this.recoveredFromBackup = false;
    this.persistInternal(true);
  }
}

export const globalAiLearningManager = new NeonLearningManager();
