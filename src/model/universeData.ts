import type { BottleneckEntry, ModelEvaluation } from './types';
import type { FormalV2Config, FormalV2Result } from './v2Math';

export type UniverseNavTab = 'universe' | 'journey' | 'dna' | 'timemachine' | 'intelligence';

export type UniverseMapMode =
  | 'complete'
  | 'human'
  | 'asset'
  | 'trust'
  | 'brand'
  | 'expansion';

export interface CinematicScene {
  id: number;
  code: string;
  title: string;
  headline: string;
  narration: string;
  formula?: string;
  timeStage: number; // 0..8
  mapMode: UniverseMapMode;
  focusNodeType: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const CINEMATIC_SCENES: CinematicScene[] = [
  {
    id: 1,
    code: 'Scene 01',
    title: 'The Beginning',
    headline: 'Every scalable business begins with one human.',
    narration: 'In a vast market horizon, a single individual (1H) becomes the origin of vision, intent, and value creation.',
    formula: '1H → Value Genesis',
    timeStage: 0,
    mapMode: 'human',
    focusNodeType: 'Human',
    cameraPos: [0, 3.2, 10.5],
    cameraTarget: [0, 1.4, 0],
  },
  {
    id: 2,
    code: 'Scene 02',
    title: 'Intelligence',
    headline: 'Intelligence → Type → Specification → Skills',
    narration: 'Raw problem-solving ability differentiates into distinct intelligence types and sharp role specifications.',
    formula: 'Iᵢ → Type → Spec → Sᵢ',
    timeStage: 1,
    mapMode: 'human',
    focusNodeType: 'Intelligence',
    cameraPos: [5.5, 4.2, 9.2],
    cameraTarget: [0, 1.8, 0],
  },
  {
    id: 3,
    code: 'Scene 03',
    title: 'Capability Development',
    headline: 'Skills, dedication, learning, experience, and reliability.',
    narration: 'Individual capacity compounds when talent pairs with sustained dedication and disciplined learning loops.',
    formula: 'Hᵢ = Iᵢ^wI · Sᵢ^wS · Dᵢ^wD · Pᵢ^wP',
    timeStage: 1,
    mapMode: 'human',
    focusNodeType: 'Skill',
    cameraPos: [-6.5, 4.6, 8.8],
    cameraTarget: [0, 1.8, 0],
  },
  {
    id: 4,
    code: 'Scene 04',
    title: 'Strategic Planning',
    headline: 'Who + What + When + Why + Resources + Expected Output',
    narration: 'Inside the strategy command room, capability is directed toward the right mission with clear constraints.',
    formula: 'Planning Fit → Execution Readiness',
    timeStage: 2,
    mapMode: 'complete',
    focusNodeType: 'System',
    cameraPos: [8.2, 5.6, 8.6],
    cameraTarget: [0, 1.4, 0],
  },
  {
    id: 5,
    code: 'Scene 05',
    title: 'Execution Engine',
    headline: 'Capability × Planning × Discipline → Measurable Output',
    narration: 'Unexecuted plans produce zero equity. Execution converts potential into shipped work, results, data, and experience.',
    formula: 'EVᵢ = Hᵢ × Eᵢ',
    timeStage: 2,
    mapMode: 'complete',
    focusNodeType: 'Execution',
    cameraPos: [-8.0, 5.0, 9.0],
    cameraTarget: [0, 1.6, 0],
  },
  {
    id: 6,
    code: 'Scene 06',
    title: 'Asset Generation',
    headline: 'Execution creates assets that outlive raw hours.',
    narration: 'Finished work transforms into financial capital, IP, technology, systems, network, audience, and brand assets.',
    formula: 'A = A_existing + (CV × Q × R)',
    timeStage: 3,
    mapMode: 'asset',
    focusNodeType: 'Asset',
    cameraPos: [6.8, 6.2, 11.2],
    cameraTarget: [0, 1.6, 0],
  },
  {
    id: 7,
    code: 'Scene 07',
    title: 'Trust & Belief',
    headline: 'External confidence and internal conviction are distinct.',
    narration: 'The same nominal asset base holds drastically different power under low trust versus high institutional trust.',
    formula: 'T = Tₑ × Tᵢ  ·  AT = A × T',
    timeStage: 4,
    mapMode: 'trust',
    focusNodeType: 'Trust',
    cameraPos: [-7.5, 6.0, 11.0],
    cameraTarget: [0, 1.8, 0],
  },
  {
    id: 8,
    code: 'Scene 08',
    title: 'Personal Brand',
    headline: 'Attention, recognition, credibility, and opportunity flow.',
    narration: 'Proof-backed brand strength accelerates asset generation while every durable asset reinforces brand credibility.',
    formula: 'B = P_b × Q_b  ·  Brand ↔ Assets',
    timeStage: 4,
    mapMode: 'brand',
    focusNodeType: 'Brand',
    cameraPos: [0, 7.6, 12.2],
    cameraTarget: [0, 1.8, 0],
  },
  {
    id: 9,
    code: 'Scene 09',
    title: 'Expansion',
    headline: 'Reach, opportunity access, and conversion ability.',
    narration: 'Authority opens markets, partnerships, and customer communities across an expanding ecosystem horizon.',
    formula: 'Xₚ = Rₑ × O × Cₐ  ·  BE = B × Xₚ',
    timeStage: 5,
    mapMode: 'expansion',
    focusNodeType: 'Expansion',
    cameraPos: [10.5, 7.2, 12.5],
    cameraTarget: [0, 1.2, 0],
  },
  {
    id: 10,
    code: 'Scene 10',
    title: '1H to XH',
    headline: 'Multiple humans unlock new bandwidth — not automatic power.',
    narration: 'Scaling headcount adds raw capacity, yet unaligned teams suffer friction unless capabilities fit together.',
    formula: 'EV_base = ∑ EVᵢ',
    timeStage: 6,
    mapMode: 'human',
    focusNodeType: 'Human',
    cameraPos: [-10.8, 6.8, 12.8],
    cameraTarget: [0, 1.5, 0],
  },
  {
    id: 11,
    code: 'Scene 11',
    title: 'Synergy',
    headline: 'Technology × Marketing yields emergent capabilities.',
    narration: 'When complementary humans collaborate with mutual trust and tight coordination, synergy creates value beyond addition.',
    formula: 'SV = ∑(i<j) Cᵢⱼ · Tᵢⱼ · Kᵢⱼ  ·  CV = ∑EVᵢ + SV',
    timeStage: 6,
    mapMode: 'human',
    focusNodeType: 'Opportunity',
    cameraPos: [4.2, 8.8, 13.6],
    cameraTarget: [0, 1.6, 0],
  },
  {
    id: 12,
    code: 'Scene 12',
    title: 'Potential Monitoring',
    headline: 'Measure potential, close performance gaps, elevate capacity.',
    narration: 'The control center tracks every gap between potential and actual execution, feeding improvements back into the loop.',
    formula: 'PGᵢ = Potentialᵢ − Performanceᵢ  ·  Hᵢ(t+1) = Hᵢ(t) + f(PGᵢ)',
    timeStage: 7,
    mapMode: 'complete',
    focusNodeType: 'System',
    cameraPos: [-4.0, 9.2, 13.5],
    cameraTarget: [0, 1.4, 0],
  },
  {
    id: 13,
    code: 'Scene 13',
    title: 'Business Calculation Engine',
    headline: 'Transparent math linking capability, trust, and brand.',
    narration: 'All normalized variables converge into Business Power without double-counting or fragile zero-collapse.',
    formula: 'BP = CV × (1 + α·AT + β·BE)',
    timeStage: 7,
    mapMode: 'complete',
    focusNodeType: 'Capital',
    cameraPos: [9.0, 8.6, 14.0],
    cameraTarget: [0, 1.6, 0],
  },
  {
    id: 14,
    code: 'Scene 14',
    title: 'Growth Multiplier',
    headline: 'Scalability, execution leverage, reinvestment, and learning.',
    narration: 'Growth Multiplier measures how efficiently the system turns existing capability into sustained expansion.',
    formula: 'GM = Gₛ × Gₑ × Gᵣ × Gₗ  ·  FG = BP × GM',
    timeStage: 8,
    mapMode: 'complete',
    focusNodeType: 'Capital',
    cameraPos: [-9.2, 9.0, 14.6],
    cameraTarget: [0, 1.8, 0],
  },
  {
    id: 15,
    code: 'Scene 15',
    title: 'The Business Universe',
    headline: 'XH IS NOT JUST MORE HUMANS. IT IS THE EVOLUTION OF COLLECTIVE BUSINESS CAPABILITY.',
    narration: 'Every layer operates as one interconnected, self-reinforcing ecosystem evolving across time.',
    formula: 'FG = [(∑HᵢEᵢ + SV)(1 + α·AT + β·BE)] × GM',
    timeStage: 8,
    mapMode: 'complete',
    focusNodeType: 'Universe',
    cameraPos: [0, 11.2, 17.5],
    cameraTarget: [0, 1.2, 0],
  },
];

export interface TimeStage {
  index: number;
  code: string;
  label: string;
  title: string;
  humanCount: number;
  presetId: string;
  assumptions: string;
  skylineScale: number;
  networkDensity: number;
  assetLevel: number;
  trustLevel: number;
  brandLevel: number;
  expansionLevel: number;
  gmEstimate: number;
}

export const TIME_STAGES: TimeStage[] = [
  {
    index: 0,
    code: 'T0',
    label: '1H Foundation',
    title: 'Initial Foundation',
    humanCount: 1,
    presetId: 'solo-1h',
    assumptions: 'Single high-dedication builder. Zero coordination drag, limited domain coverage, early knowledge asset.',
    skylineScale: 0.25,
    networkDensity: 0.18,
    assetLevel: 26,
    trustLevel: 58,
    brandLevel: 38,
    expansionLevel: 28,
    gmEstimate: 1.05,
  },
  {
    index: 1,
    code: 'T1',
    label: '2H Collaboration',
    title: 'Capability Development',
    humanCount: 2,
    presetId: 'duo-2h',
    assumptions: 'Complementary builder + growth partner. First emergent capability pair (Technology × Brand).',
    skylineScale: 0.4,
    networkDensity: 0.34,
    assetLevel: 44,
    trustLevel: 74,
    brandLevel: 58,
    expansionLevel: 48,
    gmEstimate: 1.48,
  },
  {
    index: 2,
    code: 'T2',
    label: '5H Initial Team',
    title: 'Execution Rhythm',
    humanCount: 5,
    presetId: 'squad-4h',
    assumptions: 'Core cross-functional pod covering Product, Engineering, Brand, Distribution, and Operations.',
    skylineScale: 0.56,
    networkDensity: 0.5,
    assetLevel: 58,
    trustLevel: 80,
    brandLevel: 68,
    expansionLevel: 60,
    gmEstimate: 1.92,
  },
  {
    index: 3,
    code: 'T3',
    label: '10H Capability',
    title: 'Asset Creation',
    humanCount: 10,
    presetId: 'org-10h',
    assumptions: 'Two autonomous 5H cells with documented SOPs, recurring product assets, and measurable data loops.',
    skylineScale: 0.72,
    networkDensity: 0.65,
    assetLevel: 72,
    trustLevel: 84,
    brandLevel: 76,
    expansionLevel: 70,
    gmEstimate: 2.38,
  },
  {
    index: 4,
    code: 'T4',
    label: '50H Structure',
    title: 'Trust & Brand Development',
    humanCount: 50,
    presetId: 'org-10h',
    assumptions: 'Specialized departments connected via standardized APIs, leadership cadence, and proven market credibility.',
    skylineScale: 0.88,
    networkDensity: 0.78,
    assetLevel: 80,
    trustLevel: 86,
    brandLevel: 82,
    expansionLevel: 78,
    gmEstimate: 2.75,
  },
  {
    index: 5,
    code: 'T5',
    label: '100H Expansion',
    title: 'Multi-Market Expansion',
    humanCount: 100,
    presetId: 'org-10h',
    assumptions: 'Brand ↔ Assets flywheel drives inbound opportunities across multiple channels and regional segments.',
    skylineScale: 1.0,
    networkDensity: 0.86,
    assetLevel: 86,
    trustLevel: 88,
    brandLevel: 86,
    expansionLevel: 85,
    gmEstimate: 3.12,
  },
  {
    index: 6,
    code: 'T6',
    label: '1,000H Enterprise',
    title: 'Collective Intelligence',
    humanCount: 1000,
    presetId: 'org-10h',
    assumptions: 'Federated high-trust cells, deep institutional IP, capital reserves, and resilient governance.',
    skylineScale: 1.18,
    networkDensity: 0.94,
    assetLevel: 92,
    trustLevel: 90,
    brandLevel: 90,
    expansionLevel: 92,
    gmEstimate: 3.55,
  },
  {
    index: 7,
    code: 'T7',
    label: 'XH Evolution',
    title: 'Optimization & Continuous Evolution',
    humanCount: 2500,
    presetId: 'org-10h',
    assumptions: 'Continuous potential monitoring closes capability gaps faster than market complexity rises.',
    skylineScale: 1.32,
    networkDensity: 1.0,
    assetLevel: 95,
    trustLevel: 92,
    brandLevel: 94,
    expansionLevel: 95,
    gmEstimate: 3.92,
  },
  {
    index: 8,
    code: 'T8',
    label: 'Business Universe',
    title: 'Scalable Business Ecosystem',
    humanCount: 5000,
    presetId: 'org-10h',
    assumptions: 'Self-reinforcing ecosystem scenario where systems, IP, trust, and collective intelligence compound continuously.',
    skylineScale: 1.45,
    networkDensity: 1.0,
    assetLevel: 97,
    trustLevel: 94,
    brandLevel: 96,
    expansionLevel: 97,
    gmEstimate: 4.25,
  },
];

export interface ArchitectureModuleRef {
  id: number;
  title: string;
  tab: UniverseNavTab;
  summary: string;
}

export const MODULE_INDEX_21: ArchitectureModuleRef[] = [
  { id: 1, title: 'Universe Overview', tab: 'universe', summary: 'Command center & 3D ecosystem' },
  { id: 2, title: 'Cinematic Journey', tab: 'journey', summary: '15-scene 3D storytelling' },
  { id: 3, title: 'Human Foundation', tab: 'dna', summary: 'Hᵢ = (Iᵢ, Sᵢ, Dᵢ, Pᵢ)' },
  { id: 4, title: 'Human DNA Lab', tab: 'dna', summary: '3D capability fingerprint' },
  { id: 5, title: 'Capability Architecture', tab: 'dna', summary: 'Weighted geometric mean' },
  { id: 6, title: 'Strategic Planning', tab: 'dna', summary: 'Who · What · When · Why' },
  { id: 7, title: 'Execution Engine', tab: 'dna', summary: 'EVᵢ = Hᵢ × Eᵢ' },
  { id: 8, title: 'Asset Generation', tab: 'timemachine', summary: 'A = A_existing + CV·Q·R' },
  { id: 9, title: 'Trust & Belief', tab: 'timemachine', summary: 'Separate Tₑ × Tᵢ' },
  { id: 10, title: 'Personal Brand', tab: 'timemachine', summary: 'B = P_b × Q_b' },
  { id: 11, title: 'Expansion', tab: 'timemachine', summary: 'Xₚ = Rₑ × O × Cₐ' },
  { id: 12, title: 'XH Scaling', tab: 'timemachine', summary: '1H → 5H → 10H → 1,000H' },
  { id: 13, title: 'Synergy Lab', tab: 'dna', summary: 'Scenarios A, B, C & SV' },
  { id: 14, title: 'Business Universe Map', tab: 'universe', summary: '6 interactive 3D modes' },
  { id: 15, title: 'Potential Monitoring', tab: 'intelligence', summary: 'PGᵢ & Hᵢ(t+1) evolution' },
  { id: 16, title: 'Growth Intelligence', tab: 'intelligence', summary: 'Bottlenecks & What-If' },
  { id: 17, title: 'Business Time Machine', tab: 'timemachine', summary: '4D temporal T0–T8' },
  { id: 18, title: 'Mathematical Engine', tab: 'intelligence', summary: 'Normalized formula audit' },
  { id: 19, title: 'Growth Multiplier', tab: 'intelligence', summary: 'GM = Gₛ · Gₑ · Gᵣ · Gₗ' },
  { id: 20, title: 'Business Simulator', tab: 'timemachine', summary: 'Scenario presets & export' },
  { id: 21, title: 'Final Business Universe', tab: 'journey', summary: 'Scene 15 ecosystem view' },
];

export const INTERPRETER_PROMPTS = [
  'What happens if I increase human count?',
  'Why is my synergy score low?',
  'Which business variable is my biggest bottleneck?',
  'How can I improve asset creation?',
  'How does trust influence expansion?',
  'Which human capabilities are missing?',
];

export function runRuleBasedInterpreter(
  question: string,
  evaluation: ModelEvaluation,
  v2Result: FormalV2Result,
  v2Config: FormalV2Config,
  bottlenecks: BottleneckEntry[],
  weakestSkillLabel: string
): { headline: string; body: string; formula: string; note: string } {
  const q = question.toLowerCase();
  const top = bottlenecks[0];

  if (q.includes('human') || q.includes('count') || q.includes('xh') || q.includes('scale')) {
    return {
      headline: `Scaling from ${evaluation.humanCount}H raises EV_base — Synergy determines whether FG compounds.`,
      body: `Right now your base execution sum is ${v2Result.evBase.toFixed(2)} and your pairwise synergy SV is +${v2Result.synergySV.toFixed(2)} (ratio ${v2Result.cvVsLinearRatio.toFixed(2)}× linear). Adding overlapping profiles increases coordination drag (currently ${evaluation.coordinationDragPct.toFixed(1)}%), whereas adding complementary specialists raises SV and unlocks higher Collective Value (CV = ${v2Result.collectiveCV.toFixed(2)}).`,
      formula: 'CV = ∑(Hᵢ · Eᵢ) + ∑(Cᵢⱼ · Tᵢⱼ · Kᵢⱼ)',
      note: 'Rule-based explanation derived from live simulation state.',
    };
  }

  if (q.includes('synergy') || q.includes('low') || q.includes('team')) {
    const lowFactor =
      v2Config.externalTrustTe < 65
        ? `External Trust (Tₑ = ${v2Config.externalTrustTe}%)`
        : evaluation.coordinationDragPct > 20
        ? `Coordination Drag (${evaluation.coordinationDragPct.toFixed(1)}%)`
        : `Capability Overlap (${evaluation.emergentCount} emergent pairs)`;
    return {
      headline: `Synergy is currently constrained primarily by ${lowFactor}.`,
      body: `Your SV equals ${v2Result.synergySV.toFixed(2)} across ${evaluation.humanCount}H. Because each pair multiplies complementarity (Cᵢⱼ), mutual trust (Tᵢⱼ), and coordination (Kᵢⱼ), raising any weak factor lifts every collaboration link simultaneously.`,
      formula: 'SV = ∑(i<j) Cᵢⱼ × Tᵢⱼ × Kᵢⱼ',
      note: 'Rule-based explanation derived from live simulation state.',
    };
  }

  if (q.includes('asset') || q.includes('create') || q.includes('capital')) {
    return {
      headline: `New assets currently add +${v2Result.aNew.toFixed(2)} units per cycle.`,
      body: `Your existing six-category asset base is ${v2Result.aExisting.toFixed(2)}, and new asset creation scales with Collective Value (${v2Result.collectiveCV.toFixed(2)}), Output Quality (Q = ${v2Config.outputQualityQ}%), and Resource Efficiency (R = ${v2Config.resourceEfficiencyR}%). To raise Trusted Asset Power (AT = ${v2Result.trustedAssetAT.toFixed(2)}), raise Q and R alongside Trust (T = ${(v2Result.trustT * 100).toFixed(0)}%).`,
      formula: 'A = A_existing + (CV × Q × R)  ·  AT = A × T',
      note: 'Rule-based explanation derived from live simulation state.',
    };
  }

  if (q.includes('trust') || q.includes('belief') || q.includes('expansion') || q.includes('brand')) {
    return {
      headline: `Your ₹100M asset base currently operates like ₹${v2Result.trustDemoCurrent.toFixed(1)}M of trusted power.`,
      body: `Because T = Tₑ × Tᵢ (${v2Config.externalTrustTe}% × ${v2Config.internalBeliefTi}% = ${(v2Result.trustT * 100).toFixed(1)}%), even small dips in either external market trust or internal conviction compress Asset Power (AT). Brand-Expansion (BE = ${v2Result.brandExpansionBE.toFixed(2)}) relies on P_b (${v2Config.brandStrengthPb}%), credibility Q_b (${v2Config.brandCredibilityQb}%), reach (${v2Config.reachRe}%), opportunities (${v2Config.opportunityO}%), and conversion (${v2Config.conversionCa}%).`,
      formula: 'T = Tₑ × Tᵢ  ·  BE = (P_b · Q_b) × (Rₑ · O · Cₐ)',
      note: 'Rule-based explanation derived from live simulation state.',
    };
  }

  if (q.includes('missing') || q.includes('skill') || q.includes('capability')) {
    return {
      headline: `Your weakest team domain peak is ${weakestSkillLabel}.`,
      body: `Current domain coverage across the 6 core pillars is ${evaluation.skillCoverage.toFixed(0)}%. Adding a specialist strong in ${weakestSkillLabel} inside Human DNA Lab expands your capability envelope and immediately raises pairwise complementarity (Cᵢⱼ).`,
      formula: 'Hᵢ = Iᵢ^wI · Sᵢ^wS · Dᵢ^wD · Pᵢ^wP',
      note: 'Rule-based explanation derived from live simulation state.',
    };
  }

  return {
    headline: `Biggest current bottleneck: ${top.label} (${top.symbol}) at ${top.currentValue}%.`,
    body: `${top.recommendation} Improving ${top.label} by +10 points yields the largest modeled lift (+${top.marginalGainPct.toFixed(1)}% over current state). Your overall Final Growth conceptual score is ${v2Result.finalGrowthFG.toFixed(2)} with Growth Multiplier ${v2Result.growthMultiplierGM.toFixed(2)}×.`,
    formula: 'FG = [(∑HᵢEᵢ + SV)(1 + α·AT + β·BE)] × GM',
    note: 'Rule-based explanation derived from live simulation state.',
  };
}
