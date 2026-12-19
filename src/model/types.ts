export type SkillKey =
  | 'strategy'
  | 'engineering'
  | 'brand'
  | 'distribution'
  | 'operations'
  | 'capital';

export type IntelligenceType =
  | 'Analytical'
  | 'Systems'
  | 'Creative'
  | 'Strategic'
  | 'Social'
  | 'Operational';

export type AssetTypeKey =
  | 'knowledge'
  | 'technology'
  | 'product'
  | 'ip'
  | 'audience'
  | 'network'
  | 'capital'
  | 'systems'
  | 'brand'
  | 'data';

export type AssetPortfolio = Record<AssetTypeKey, number>;

export interface SkillVector {
  strategy: number; // 0..100
  engineering: number; // 0..100
  brand: number; // 0..100
  distribution: number; // 0..100
  operations: number; // 0..100
  capital: number; // 0..100
}

export interface HumanPotentialProfile {
  experience: number; // 0..100
  performance: number; // 0..100 (actual current output consistency)
  learning: number; // 0..100
  creativity: number; // 0..100
  reliability: number; // 0..100
}

export interface HumanUnit {
  id: string;
  label: string; // e.g., H1, H2
  name: string;
  roleType: string;
  intelligenceType: IntelligenceType;
  specification: string;
  intelligence: number; // I_i: 0..100
  dedication: number; // D_i: 0..100 (consistency)
  execution: number; // 0..100
  skills: SkillVector; // S_i
  potential: HumanPotentialProfile; // Layer 8
}

export interface StrategyAssignment {
  id: string;
  humanId: string;
  what: string; // Deliverable / focus
  when: string; // Cadence / horizon
  why: string; // Strategic purpose
  resources: string; // Allocated tools, budget, or support
  expectedOutput: string; // Measurable result
  primarySkill: SkillKey; // Used to measure Right Human → Right Task fit
}

export interface SystemFactors {
  planningQuality: number; // Layer 2 base planning rigor (0..100)
  executionSystem: number; // Layer 3 discipline & repeatability (0..100)
  assets: number; // Aggregate A (derived from assetPortfolio or synced)
  trust: number; // Layer 5 T: External Confidence (0..100)
  belief: number; // Layer 5 B: Internal Conviction (0..100)
  personalBrand: number; // Layer 6 P: Brand Strength (0..100)
  expansion: number; // Layer 6 X: Market Expansion (0..100)
  coordinationDiscipline: number; // Layer 7 coordination (0..100)
  communicationQuality: number; // Layer 7 communication clarity (0..100)
}

export interface EquationParams {
  alphaCapability: number;
  betaAssetFlywheel: number;
  gammaTrust: number;
  deltaBrand: number;
  kappaExpansion: number;
  lambdaFriction: number;
  reinvestmentRate: number;
}

export interface PairSynergy {
  aId: string;
  bId: string;
  aLabel: string;
  bLabel: string;
  complementarity: number;
  overlap: number;
  synergyScore: number;
  synergyValueContribution: number; // Interaction_ij contribution
  emergentCapability: string;
  isEmergent: boolean;
}

export interface HumanPotentialResult {
  id: string;
  label: string;
  name: string;
  intelligenceType: IntelligenceType;
  potentialScore: number; // f(Skill, Experience, Performance, Learning, Creativity, Reliability)
  performanceScore: number;
  gap: number; // max(0, potential - performance)
  hcpComposite: number; // H_i composite from (I_i, S_i, D_i)
  weakestPotentialDriver: keyof HumanPotentialProfile;
}

export interface ModelEvaluation {
  humanCount: number;
  baseHumanCapacity: number; // sum(H_i)
  interactionSum: number; // sum(Interaction_ij)
  totalBusinessCapability: number; // sum(H_i) + sum(Interaction_ij)
  synergyValue: number; // SV = f(Capability Fit, Coordination, Trust, Communication)
  effectiveHumanCapacity: number; // After coordination friction damping
  capabilityFit: number; // C (0..100)
  planningFitScore: number; // Layer 2 task-to-skill fit (0..100)
  executionEngineScore: number; // Layer 3: Capability * Planning * Discipline (0..100)
  executionOutputs: {
    work: number;
    results: number;
    data: number;
    experience: number;
  };
  assetAverage: number; // Aggregate A from all 10 asset types (0..100)
  brandToAssetBoost: number; // % acceleration from Brand -> Assets
  assetToBrandProof: number; // % proof strength from Assets -> Brand
  skillCoverage: number;
  domainPeaks: Record<SkillKey, number>;
  coordinationFactor: number;
  coordinationDragPct: number;
  synergyBonusPct: number;
  // Layer 10: GM = New Output / Existing Input
  existingInput: number;
  newOutput: number;
  growthMultiplier: number; // GM
  baseBusinessCapacity: number;
  finalGrowth: number; // Base Business Capacity * GM
  // Kept for backward compatibility & comparison
  powerRefined: number;
  powerLinear: number;
  powerNaive: number;
  synergyOverLinearRatio: number;
  pairs: PairSynergy[];
  emergentCount: number;
  potentialResults: HumanPotentialResult[];
  avgPotential: number;
  avgPerformance: number;
  totalPotentialGap: number;
  verdict: 'Compounding' | 'Synergistic' | 'Linear' | 'Friction Drag';
  verdictReason: string;
}

export interface SimulationPoint {
  month: number;
  refined: number;
  linear: number;
  naive: number;
  assets: number;
  trust: number;
  belief: number;
  brand: number;
  expansion: number;
  multiplier: number;
}

export type BottleneckKey =
  | 'capabilityFit'
  | 'planningQuality'
  | 'executionSystem'
  | 'assets'
  | 'trust'
  | 'belief'
  | 'personalBrand'
  | 'expansion'
  | 'coordinationDiscipline'
  | 'communicationQuality';

export interface BottleneckEntry {
  key: BottleneckKey;
  label: string;
  symbol: string;
  layer: string;
  currentValue: number;
  marginalGain: number;
  marginalGainPct: number;
  elasticity: number;
  recommendation: string;
  canImprove: boolean;
}

export interface MonitorLogEntry {
  cycle: number;
  timestamp: string;
  appliedKey: string;
  appliedLabel: string;
  fromValue: number;
  toValue: number;
  powerBefore: number;
  powerAfter: number;
  liftPct: number;
  multiplierAfter: number;
}

export interface ScenarioSnapshot {
  id: string;
  name: string;
  savedAt: string;
  humanCount: number;
  powerRefined: number;
  powerLinear: number;
  growthMultiplier: number;
  coordinationDragPct: number;
  verdict: ModelEvaluation['verdict'];
  humans: HumanUnit[];
  factors: SystemFactors;
  assetPortfolio?: AssetPortfolio;
  assignments?: StrategyAssignment[];
  params: EquationParams;
}

export interface ModelPreset {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  humans: HumanUnit[];
  factors: SystemFactors;
  assetPortfolio: AssetPortfolio;
  assignments: StrategyAssignment[];
}

export type ActiveView = 'architecture' | 'assets' | 'team' | 'equations' | 'monitor';
