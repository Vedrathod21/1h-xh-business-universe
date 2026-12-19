import { SKILL_KEYS } from './engine';
import type { HumanUnit, SystemFactors } from './types';

/**
 * Exact Formal V2 Mathematical Specification (Zero Double-Counting)
 *
 * 1. H_i = I_i^wI * S_i^wS * D_i^wD * P_i^wP   (sum of weights = 1)
 *    EV_i = H_i * E_i
 * 2. SV = sum_{i<j} C_ij * T_ij * K_ij
 *    CV = sum(EV_i) + SV
 * 3. A = A_existing + A_new,  where A_new = CV * Q * R
 *    A = (A_f, A_k, A_t, A_n, A_b, A_c)
 * 4. T = T_e * T_i,  AT = A * T
 * 5. B = P_b * Q_b,  X_p = R_e * O * C_a,  BE = B * X_p
 * 6. BP = CV * (1 + alpha * AT + beta * BE)
 * 7. PG_i = Potential_i - Performance_i,  H_i(t+1) = H_i(t) + f(PG_i)
 * 8. GM = G_s * G_e * G_r * G_l
 *    FG = BP * GM = [(sum H_i*E_i + SV)(1 + alpha*AT + beta*BE)] * GM
 */

export interface WeightVector {
  wI: number; // Intelligence weight
  wS: number; // Skill weight
  wD: number; // Dedication weight
  wP: number; // Planning weight
}

export interface SixAssetVector {
  af: number; // Financial assets (0..100)
  ak: number; // Knowledge / IP (0..100)
  at: number; // Technology / System (0..100)
  an: number; // Network / Audience (0..100)
  ab: number; // Brand assets (0..100)
  ac: number; // Customer / Community assets (0..100)
}

export interface FormalV2Config {
  weights: WeightVector;
  // Asset generation levers
  outputQualityQ: number; // Q: 0..100
  resourceEfficiencyR: number; // R: 0..100
  sixAssets: SixAssetVector;
  // Trust T = T_e * T_i
  externalTrustTe: number; // T_e: 0..100
  internalBeliefTi: number; // T_i: 0..100
  // Brand B = P_b * Q_b
  brandStrengthPb: number; // P_b: 0..100
  brandCredibilityQb: number; // Q_b: 0..100
  // Expansion X_p = R_e * O * C_a
  reachRe: number; // R_e: 0..100
  opportunityO: number; // O: 0..100
  conversionCa: number; // C_a: 0..100
  // Scaling weights in BP = CV * (1 + alpha*AT + beta*BE)
  alphaAT: number; // 0.2..4.0
  betaBE: number; // 0.2..4.0
  // Growth Multiplier GM = G_s * G_e * G_r * G_l
  gsScalability: number; // 0.6..2.2
  geExecutionLeverage: number; // 0.6..2.2
  grReinvestment: number; // 0.6..2.2
  glLearningRate: number; // 0.6..2.2
}

export const DEFAULT_V2_CONFIG: FormalV2Config = {
  weights: { wI: 0.25, wS: 0.3, wD: 0.25, wP: 0.2 },
  outputQualityQ: 78,
  resourceEfficiencyR: 72,
  sixAssets: {
    af: 44,
    ak: 64,
    at: 62,
    an: 52,
    ab: 54,
    ac: 48,
  },
  externalTrustTe: 82,
  internalBeliefTi: 88,
  brandStrengthPb: 68,
  brandCredibilityQb: 78,
  reachRe: 62,
  opportunityO: 66,
  conversionCa: 58,
  alphaAT: 1.6,
  betaBE: 1.4,
  gsScalability: 1.25,
  geExecutionLeverage: 1.2,
  grReinvestment: 1.15,
  glLearningRate: 1.18,
};

export interface FormalHumanResult {
  id: string;
  label: string;
  name: string;
  Ii: number; // 0..1
  Si: number; // 0..1
  Di: number; // 0..1
  Pi: number; // 0..1
  Ei: number; // 0..1
  Hi: number; // weighted geometric mean (0..1)
  EVi: number; // H_i * E_i (0..1)
  potentialI: number; // 0..100
  performanceI: number; // 0..100
  gapPG: number; // Potential - Performance
  nextHi: number; // H_i(t+1) projected after applying f(PG_i)
}

export interface FormalV2Result {
  normalizedWeights: WeightVector;
  humans: FormalHumanResult[];
  evBase: number; // sum(EV_i)
  synergySV: number; // sum_{i<j} C_ij * T_ij * K_ij
  collectiveCV: number; // EV_base + SV
  cvVsLinearRatio: number; // CV / EV_base
  aExisting: number; // normalized average of 6 assets (0..10 index scale)
  aNew: number; // CV * Q * R (in same asset units)
  assetTotalA: number; // A_existing + A_new
  trustT: number; // T_e * T_i (0..1)
  trustedAssetAT: number; // A * T
  brandB: number; // P_b * Q_b (0..1)
  expansionXp: number; // R_e * O * C_a (0..1)
  brandExpansionBE: number; // B * X_p (scaled 0..10 for clear weighting alongside AT)
  bpCore: number; // CV * (1 + alpha*AT + beta*BE)
  growthMultiplierGM: number; // G_s * G_e * G_r * G_l
  finalGrowthFG: number; // BP * GM
  linearBenchmarkFG: number; // Simple X * EV_avg baseline without SV/AT/BE/GM compounding
  growthVsHeadcountPct: number; // % above straight linear headcount scaling
  // Illustrative ₹100M trust demo
  trustDemoLow: number; // 100 * 0.25 * 0.35
  trustDemoCurrent: number; // 100 * T
  trustDemoHigh: number; // 100 * 0.92 * 0.92
}

export interface ScaleCohortRow {
  xCount: number;
  label: string;
  evBase: number;
  svSynergy: number;
  cvCollective: number;
  aTotal: number;
  atTrusted: number;
  bePower: number;
  bpCore: number;
  gmMultiplier: number;
  fgFinal: number;
  fgLinear: number;
  fgUnaligned: number; // Low trust + low coordination comparison
  powerPerHuman: number; // FG / X
  scalingRatioVs1H: number; // (FG_X / FG_1) / X — > 1.00 means Growth Rate > Human Count Growth!
  regime: 'Linear Baseline' | 'Emerging Synergy' | 'Compounding Breakout' | 'Hyper-Scale Leverage';
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function normalizeWeights(w: WeightVector): WeightVector {
  const sum = w.wI + w.wS + w.wD + w.wP;
  if (sum <= 0.0001) return { wI: 0.25, wS: 0.25, wD: 0.25, wP: 0.25 };
  return {
    wI: w.wI / sum,
    wS: w.wS / sum,
    wD: w.wD / sum,
    wP: w.wP / sum,
  };
}

function cosineSimilarity(a: HumanUnit['skills'], b: HumanUnit['skills']): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const k of SKILL_KEYS) {
    dot += a[k] * b[k];
    magA += a[k] * a[k];
    magB += b[k] * b[k];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export function evaluateFormalV2(
  humans: HumanUnit[],
  factors: SystemFactors,
  config: FormalV2Config
): FormalV2Result {
  const nw = normalizeWeights(config.weights);
  const PiSystem = clamp((factors.planningQuality ?? 72) / 100, 0.05, 1);

  // 1. Individual Human Value: H_i = I^wI * S^wS * D^wD * P^wP, EV_i = H_i * E_i
  const humanResults: FormalHumanResult[] = humans.map((h) => {
    const Ii = clamp(h.intelligence / 100, 0.05, 1);
    const avgSkill = SKILL_KEYS.reduce((s, k) => s + h.skills[k], 0) / SKILL_KEYS.length;
    const peakSkill = Math.max(...SKILL_KEYS.map((k) => h.skills[k]));
    const Si = clamp((0.55 * peakSkill + 0.45 * avgSkill) / 100, 0.05, 1);
    const Di = clamp(h.dedication / 100, 0.05, 1);
    const Pi = PiSystem;
    const Ei = clamp(((0.6 * h.execution + 0.4 * factors.executionSystem) / 100), 0.05, 1);

    const Hi =
      Math.pow(Ii, nw.wI) *
      Math.pow(Si, nw.wS) *
      Math.pow(Di, nw.wD) *
      Math.pow(Pi, nw.wP);

    const EVi = Hi * Ei;

    // 7. Potential gap PG_i = Potential_i - Performance_i
    const p = h.potential ?? {
      experience: 65,
      performance: h.execution,
      learning: 80,
      creativity: 72,
      reliability: h.dedication,
    };
    const potentialI = clamp(
      0.24 * (0.55 * peakSkill + 0.45 * avgSkill) +
        0.16 * p.experience +
        0.12 * p.performance +
        0.2 * p.learning +
        0.14 * p.creativity +
        0.14 * p.reliability,
      10,
      100
    );
    const performanceI = clamp(p.performance, 5, 100);
    const gapPG = Math.max(0, potentialI - performanceI);
    // f(PG_i): closes 35% of remaining gap per improvement cycle asymptotically
    const nextHi = clamp(Hi + (gapPG / 100) * 0.35 * (1 - Hi * 0.55), 0.05, 1);

    return {
      id: h.id,
      label: h.label,
      name: h.name,
      Ii,
      Si,
      Di,
      Pi,
      Ei,
      Hi,
      EVi,
      potentialI: Math.round(potentialI),
      performanceI: Math.round(performanceI),
      gapPG: Math.round(gapPG),
      nextHi,
    };
  });

  // 2. Collective Value: CV = sum(EV_i) + SV, SV = sum_{i<j} C_ij * T_ij * K_ij
  const evBase = humanResults.reduce((s, r) => s + r.EVi, 0);
  const T_e = clamp(config.externalTrustTe / 100, 0.01, 1);
  const T_i = clamp(config.internalBeliefTi / 100, 0.01, 1);
  const T_ij = clamp(0.45 * T_e + 0.55 * T_i, 0.05, 1); // mutual trust pair factor
  const K_ij = clamp(
    ((factors.coordinationDiscipline * 0.55 + (factors.communicationQuality ?? factors.coordinationDiscipline) * 0.45) /
      100),
    0.05,
    1
  );

  let rawSV = 0;
  for (let i = 0; i < humans.length; i++) {
    for (let j = i + 1; j < humans.length; j++) {
      const overlap = cosineSimilarity(humans[i].skills, humans[j].skills);
      const C_ij = clamp(1 - overlap, 0.02, 1);
      // Pair interaction normalized gently for realism across larger teams
      const damping = humans.length > 2 ? 1 / Math.sqrt(humans.length - 1) : 1;
      rawSV += C_ij * T_ij * K_ij * damping * 1.15;
    }
  }
  const synergySV = rawSV;
  const collectiveCV = evBase + synergySV;
  const cvVsLinearRatio = evBase > 0 ? collectiveCV / evBase : 1;

  // 3. Assets: A = A_existing + A_new,  A_new = CV * Q * R
  const sa = config.sixAssets;
  const avgSix = (sa.af + sa.ak + sa.at + sa.an + sa.ab + sa.ac) / 6;
  const aExisting = avgSix / 100; // normalized 0..1 base
  const Q = clamp(config.outputQualityQ / 100, 0.05, 1);
  const R = clamp(config.resourceEfficiencyR / 100, 0.05, 1);
  const aNew = collectiveCV * Q * R * 0.28; // converted into comparable asset units
  const assetTotalA = aExisting + aNew;

  // 4. Trust: T = T_e * T_i,  AT = A * T
  const trustT = T_e * T_i;
  const trustedAssetAT = assetTotalA * trustT;

  // 5. Brand * Expansion: B = P_b * Q_b,  X_p = R_e * O * C_a,  BE = B * X_p
  const P_b = clamp(config.brandStrengthPb / 100, 0.01, 1);
  const Q_b = clamp(config.brandCredibilityQb / 100, 0.01, 1);
  const brandB = P_b * Q_b;

  const R_e = clamp(config.reachRe / 100, 0.01, 1);
  const O = clamp(config.opportunityO / 100, 0.01, 1);
  const C_a = clamp(config.conversionCa / 100, 0.01, 1);
  const expansionXp = R_e * O * C_a;

  // Scale BE slightly to represent market multiplier magnitude commensurate with AT
  const brandExpansionBE = brandB * expansionXp * 2.4;

  // 6. Core Business Power: BP = CV * (1 + alpha * AT + beta * BE)
  const bpCore = collectiveCV * (1 + config.alphaAT * trustedAssetAT + config.betaBE * brandExpansionBE);

  // 8. Growth Multiplier: GM = G_s * G_e * G_r * G_l
  const growthMultiplierGM =
    config.gsScalability * config.geExecutionLeverage * config.grReinvestment * config.glLearningRate;

  // Final Growth: FG = BP * GM
  const finalGrowthFG = bpCore * growthMultiplierGM;

  // Pure linear benchmark (X * avg EV_i without synergy, assets, brand, or GM compounding)
  const linearBenchmarkFG = evBase;
  const growthVsHeadcountPct =
    linearBenchmarkFG > 0 ? ((finalGrowthFG - linearBenchmarkFG) / linearBenchmarkFG) * 100 : 0;

  return {
    normalizedWeights: nw,
    humans: humanResults,
    evBase,
    synergySV,
    collectiveCV,
    cvVsLinearRatio,
    aExisting,
    aNew,
    assetTotalA,
    trustT,
    trustedAssetAT,
    brandB,
    expansionXp,
    brandExpansionBE,
    bpCore,
    growthMultiplierGM,
    finalGrowthFG,
    linearBenchmarkFG,
    growthVsHeadcountPct,
    trustDemoLow: 100 * 0.25 * 0.35,
    trustDemoCurrent: 100 * trustT,
    trustDemoHigh: 100 * 0.92 * 0.92,
  };
}

/**
 * Numerical Scale Simulation: 1H -> 5H -> 10H -> 100H -> 1,000H
 * Uses the exact Final V2 formula:
 *   FG = [ (sum H_i*E_i + SV) * (1 + alpha*AT + beta*BE) ] * GM
 *
 * Uses realistic cell-based team topology for 100H & 1,000H (autonomous squads of ~5–8 humans)
 * so synergy grows constructively without naive O(N^2) explosion.
 */
export function runScaleSimulation(
  currentResult: FormalV2Result,
  factors: SystemFactors,
  config: FormalV2Config
): ScaleCohortRow[] {
  const cohorts = [1, 5, 10, 100, 1000];
  const avgEV =
    currentResult.humans.length > 0
      ? currentResult.evBase / currentResult.humans.length
      : 0.55;

  const Q = clamp(config.outputQualityQ / 100, 0.05, 1);
  const R = clamp(config.resourceEfficiencyR / 100, 0.05, 1);
  const T_e = clamp(config.externalTrustTe / 100, 0.05, 1);
  const T_i = clamp(config.internalBeliefTi / 100, 0.05, 1);
  const T = T_e * T_i;
  const K = clamp(
    (factors.coordinationDiscipline * 0.55 + (factors.communicationQuality ?? factors.coordinationDiscipline) * 0.45) /
      100,
    0.05,
    1
  );

  // Base trust/coord for the "Unaligned / Low-Trust Org" contrast curve
  const T_low = 0.28 * 0.38;
  const K_low = 0.26;
  const Q_low = 0.45;

  const B = clamp((config.brandStrengthPb / 100) * (config.brandCredibilityQb / 100), 0.01, 1);
  const Xp = clamp(
    (config.reachRe / 100) * (config.opportunityO / 100) * (config.conversionCa / 100),
    0.01,
    1
  );
  const BE_base = B * Xp * 2.4;

  const rows: ScaleCohortRow[] = [];
  let fg1H = 1;

  for (const xCount of cohorts) {
    const evBase = xCount * avgEV;

    // Effective pairwise synergy using pod/cell architecture at scale (realistic C_ij ≈ 0.38)
    // At 1H: 0 pairs; at 5H: 10 pairs; at 10H: 2 pods + cross-pod; at 100H/1000H: hierarchical cells
    const effectivePairUnits =
      xCount === 1
        ? 0
        : xCount <= 10
        ? (xCount * (xCount - 1)) / (2 * Math.sqrt(xCount))
        : xCount * (1.2 + Math.log10(xCount) * 0.85);

    const avgComplementarity = 0.42;
    const svSynergy = effectivePairUnits * avgComplementarity * (0.45 * T_e + 0.55 * T_i) * K;
    const cvCollective = evBase + svSynergy;

    // Assets compound with scale: A = A_existing + CV * Q * R
    const aNew = cvCollective * Q * R * 0.14;
    const aTotal = currentResult.aExisting + aNew;
    const atTrusted = aTotal * T;

    // Brand-Expansion surface grows modestly with scale (network effect log factor)
    const bePower = BE_base * (1 + Math.log10(xCount) * 0.45);

    // Core Business Power
    const bpCore = cvCollective * (1 + config.alphaAT * atTrusted + config.betaBE * bePower);

    // Growth Multiplier scales slightly as reusable systems/learning kick in (capped realistically)
    const scaleMaturity = xCount === 1 ? 0.86 : Math.min(1.38, 0.92 + Math.log10(xCount) * 0.14);
    const gmMultiplier = currentResult.growthMultiplierGM * scaleMaturity;

    const fgFinal = bpCore * gmMultiplier;
    if (xCount === 1) fg1H = Math.max(0.01, fgFinal);

    // Pure linear baseline (1H final output multiplied by X)
    const fgLinear = fg1H * xCount;

    // Unaligned / Low-Trust Org (same X humans, weak T, K, Q, and coordination decay)
    const frictionDecay = 1 / (1 + Math.log10(xCount) * 0.42);
    const svLow = effectivePairUnits * 0.15 * 0.32 * K_low;
    const cvLow = evBase * 0.72 * frictionDecay + svLow;
    const aLow = currentResult.aExisting * 0.7 + cvLow * Q_low * 0.4 * 0.1;
    const bpLow = cvLow * (1 + config.alphaAT * (aLow * T_low) + config.betaBE * (bePower * 0.35));
    const fgUnaligned = bpLow * Math.max(0.55, currentResult.growthMultiplierGM * 0.42);

    const powerPerHuman = fgFinal / xCount;
    const scalingRatioVs1H = fgFinal / fg1H / xCount;

    let regime: ScaleCohortRow['regime'] = 'Linear Baseline';
    if (xCount === 1) {
      regime = 'Linear Baseline';
    } else if (scalingRatioVs1H >= 8) {
      regime = 'Hyper-Scale Leverage';
    } else if (scalingRatioVs1H >= 1.8) {
      regime = 'Compounding Breakout';
    } else if (scalingRatioVs1H >= 1.08) {
      regime = 'Emerging Synergy';
    }

    rows.push({
      xCount,
      label: xCount >= 1000 ? '1,000H' : `${xCount}H`,
      evBase,
      svSynergy,
      cvCollective,
      aTotal,
      atTrusted,
      bePower,
      bpCore,
      gmMultiplier,
      fgFinal,
      fgLinear,
      fgUnaligned,
      powerPerHuman,
      scalingRatioVs1H,
      regime,
    });
  }

  return rows;
}
