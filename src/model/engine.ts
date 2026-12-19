import type {
  AssetPortfolio,
  AssetTypeKey,
  BottleneckEntry,
  BottleneckKey,
  EquationParams,
  HumanPotentialProfile,
  HumanPotentialResult,
  HumanUnit,
  IntelligenceType,
  ModelEvaluation,
  ModelPreset,
  PairSynergy,
  SimulationPoint,
  SkillKey,
  StrategyAssignment,
  SystemFactors,
} from './types';

export const SKILL_META: Record<SkillKey, { label: string; short: string }> = {
  strategy: { label: 'Strategy', short: 'STR' },
  engineering: { label: 'Engineering', short: 'ENG' },
  brand: { label: 'Brand & Design', short: 'BRD' },
  distribution: { label: 'Distribution', short: 'DST' },
  operations: { label: 'Operations', short: 'OPS' },
  capital: { label: 'Capital & Finance', short: 'CAP' },
};

export const SKILL_KEYS: SkillKey[] = [
  'strategy',
  'engineering',
  'brand',
  'distribution',
  'operations',
  'capital',
];

export const INTELLIGENCE_TYPES: IntelligenceType[] = [
  'Analytical',
  'Systems',
  'Creative',
  'Strategic',
  'Social',
  'Operational',
];

export const ASSET_META: Record<
  AssetTypeKey,
  { label: string; category: 'Internal' | 'Market' | 'Financial'; hint: string }
> = {
  knowledge: { label: 'Knowledge', category: 'Internal', hint: 'Documented insights, research, domain expertise' },
  technology: { label: 'Technology', category: 'Internal', hint: 'Software, automation, internal tools' },
  product: { label: 'Product', category: 'Internal', hint: 'Deliverable offers that generate recurring value' },
  ip: { label: 'Intellectual Property', category: 'Internal', hint: 'Frameworks, patents, proprietary methods' },
  audience: { label: 'Audience', category: 'Market', hint: 'Subscribers, followers, inbound attention' },
  network: { label: 'Network', category: 'Market', hint: 'High-trust relationships, partners, mentors' },
  capital: { label: 'Capital', category: 'Financial', hint: 'Cash reserves, runway, reinvestment capacity' },
  systems: { label: 'Systems', category: 'Internal', hint: 'Repeatable SOPs, workflows, operating cadence' },
  brand: { label: 'Brand Asset', category: 'Market', hint: 'Reputation, proof archive, category authority' },
  data: { label: 'Data', category: 'Internal', hint: 'Feedback metrics, customer insights, benchmarks' },
};

export const ASSET_KEYS: AssetTypeKey[] = [
  'knowledge',
  'technology',
  'product',
  'ip',
  'audience',
  'network',
  'capital',
  'systems',
  'brand',
  'data',
];

export function computeAssetAverage(portfolio: AssetPortfolio): number {
  const sum = ASSET_KEYS.reduce((acc, k) => acc + portfolio[k], 0);
  return Math.round(sum / ASSET_KEYS.length);
}

export const DEFAULT_PARAMS: EquationParams = {
  alphaCapability: 1.12,
  betaAssetFlywheel: 1.05,
  gammaTrust: 0.88,
  deltaBrand: 0.65,
  kappaExpansion: 0.72,
  lambdaFriction: 0.042,
  reinvestmentRate: 0.34,
};

function makePortfolio(base: number, overrides: Partial<AssetPortfolio> = {}): AssetPortfolio {
  return {
    knowledge: base,
    technology: base,
    product: base,
    ip: base,
    audience: base,
    network: base,
    capital: base,
    systems: base,
    brand: base,
    data: base,
    ...overrides,
  };
}

export const PRESETS: ModelPreset[] = [
  {
    id: 'solo-1h',
    name: 'Solo Founder (1H)',
    shortLabel: '1H Solo',
    description: 'Single high-dedication builder with zero coordination drag but limited domain bandwidth.',
    humans: [
      {
        id: 'h-1',
        label: 'H1',
        name: 'Founder',
        roleType: 'Generalist Architect',
        intelligenceType: 'Systems',
        specification: 'Product vision, core build, early narrative',
        intelligence: 88,
        dedication: 94,
        execution: 80,
        skills: {
          strategy: 86,
          engineering: 78,
          brand: 62,
          distribution: 48,
          operations: 55,
          capital: 42,
        },
        potential: { experience: 58, performance: 68, learning: 92, creativity: 86, reliability: 84 },
      },
    ],
    factors: {
      planningQuality: 70,
      executionSystem: 68,
      assets: 31,
      trust: 62,
      belief: 90,
      personalBrand: 44,
      expansion: 32,
      coordinationDiscipline: 86,
      communicationQuality: 88,
    },
    assetPortfolio: makePortfolio(30, {
      knowledge: 60,
      technology: 48,
      product: 35,
      ip: 28,
      audience: 22,
      network: 34,
      capital: 20,
      systems: 26,
      brand: 24,
      data: 18,
    }),
    assignments: [
      {
        id: 'a-1',
        humanId: 'h-1',
        what: 'Ship core MVP & thesis',
        when: 'Q1 · Weekly sprints',
        why: 'Convert knowledge into first tangible product asset',
        resources: 'Personal time, core stack, early testers',
        expectedOutput: 'Working product + 10 trusted users',
        primarySkill: 'engineering',
      },
    ],
  },
  {
    id: 'duo-2h',
    name: 'Complementary Duo (2H)',
    shortLabel: '2H Duo',
    description: 'Technology + Systems paired with Brand + Distribution unlocks strong Interaction_ij synergy.',
    humans: [
      {
        id: 'h-1',
        label: 'H1',
        name: 'Product Architect',
        roleType: 'Technical Builder',
        intelligenceType: 'Systems',
        specification: 'Architecture, automation, data pipeline',
        intelligence: 88,
        dedication: 92,
        execution: 84,
        skills: { strategy: 82, engineering: 94, brand: 38, distribution: 32, operations: 72, capital: 40 },
        potential: { experience: 72, performance: 78, learning: 90, creativity: 84, reliability: 89 },
      },
      {
        id: 'h-2',
        label: 'H2',
        name: 'Growth Partner',
        roleType: 'Brand & Distribution Lead',
        intelligenceType: 'Social',
        specification: 'Positioning, audience flywheel, market trust',
        intelligence: 85,
        dedication: 90,
        execution: 82,
        skills: { strategy: 80, engineering: 28, brand: 92, distribution: 90, operations: 58, capital: 70 },
        potential: { experience: 74, performance: 75, learning: 88, creativity: 92, reliability: 82 },
      },
    ],
    factors: {
      planningQuality: 78,
      executionSystem: 76,
      assets: 49,
      trust: 82,
      belief: 90,
      personalBrand: 68,
      expansion: 58,
      coordinationDiscipline: 84,
      communicationQuality: 86,
    },
    assetPortfolio: makePortfolio(48, {
      knowledge: 68,
      technology: 64,
      product: 58,
      ip: 44,
      audience: 50,
      network: 54,
      capital: 34,
      systems: 46,
      brand: 52,
      data: 28,
    }),
    assignments: [
      {
        id: 'a-1',
        humanId: 'h-1',
        what: 'Product v2 & automation systems',
        when: 'Q1–Q2 · Bi-weekly releases',
        why: 'Build scalable IP and reliable execution engine',
        resources: 'Cloud stack, design tokens, user logs',
        expectedOutput: 'Repeatable system + 40% lower manual work',
        primarySkill: 'engineering',
      },
      {
        id: 'a-2',
        humanId: 'h-2',
        what: 'Proof content & partner channels',
        when: 'Ongoing · 3x/week cadence',
        why: 'Fuel Brand ↔ Assets feedback loop and inbound trust',
        resources: 'Case studies, distribution calendar, network intros',
        expectedOutput: 'Qualified inbound flow + 3 strategic partners',
        primarySkill: 'brand',
      },
    ],
  },
  {
    id: 'squad-4h',
    name: 'Tight Core Squad (4H)',
    shortLabel: '4H Squad',
    description: 'Balanced 4-human unit covering all 6 domains with clear planning and high trust/belief.',
    humans: [
      {
        id: 'h-1',
        label: 'H1',
        name: 'Founder / Strategy',
        roleType: 'Direction & Capital',
        intelligenceType: 'Strategic',
        specification: 'Thesis, prioritization, strategic alliances',
        intelligence: 90,
        dedication: 95,
        execution: 82,
        skills: { strategy: 95, engineering: 50, brand: 65, distribution: 68, operations: 64, capital: 88 },
        potential: { experience: 82, performance: 80, learning: 91, creativity: 88, reliability: 86 },
      },
      {
        id: 'h-2',
        label: 'H2',
        name: 'Systems Engineer',
        roleType: 'Core Platform',
        intelligenceType: 'Analytical',
        specification: 'Architecture, automation, data assets',
        intelligence: 92,
        dedication: 88,
        execution: 90,
        skills: { strategy: 60, engineering: 96, brand: 34, distribution: 25, operations: 74, capital: 30 },
        potential: { experience: 80, performance: 84, learning: 92, creativity: 82, reliability: 93 },
      },
      {
        id: 'h-3',
        label: 'H3',
        name: 'Brand & Media Lead',
        roleType: 'Trust Engine',
        intelligenceType: 'Creative',
        specification: 'Identity, proof narrative, audience compounding',
        intelligence: 84,
        dedication: 86,
        execution: 82,
        skills: { strategy: 72, engineering: 30, brand: 95, distribution: 92, operations: 52, capital: 45 },
        potential: { experience: 76, performance: 77, learning: 89, creativity: 96, reliability: 80 },
      },
      {
        id: 'h-4',
        label: 'H4',
        name: 'Operations Lead',
        roleType: 'Execution Stabilizer',
        intelligenceType: 'Operational',
        specification: 'SOPs, delivery cadence, monitoring loop',
        intelligence: 83,
        dedication: 90,
        execution: 94,
        skills: { strategy: 66, engineering: 44, brand: 40, distribution: 52, operations: 96, capital: 72 },
        potential: { experience: 78, performance: 86, learning: 84, creativity: 68, reliability: 96 },
      },
    ],
    factors: {
      planningQuality: 85,
      executionSystem: 84,
      assets: 65,
      trust: 86,
      belief: 88,
      personalBrand: 74,
      expansion: 72,
      coordinationDiscipline: 82,
      communicationQuality: 84,
    },
    assetPortfolio: makePortfolio(64, {
      knowledge: 76,
      technology: 78,
      product: 74,
      ip: 62,
      audience: 64,
      network: 68,
      capital: 52,
      systems: 72,
      brand: 66,
      data: 46,
    }),
    assignments: [
      { id: 'a-1', humanId: 'h-1', what: 'Market thesis & partnerships', when: 'Q1–Q4', why: 'Expand high-value opportunity surface', resources: 'Advisory board, reserve capital', expectedOutput: '5 enterprise alliances', primarySkill: 'strategy' },
      { id: 'a-2', humanId: 'h-2', what: 'Core platform & data instrumentation', when: 'Bi-weekly', why: 'Create compounding tech & data assets', resources: 'Cloud infra, automation tools', expectedOutput: '99.9% uptime + feedback loop API', primarySkill: 'engineering' },
      { id: 'a-3', humanId: 'h-3', what: 'Category brand & audience growth', when: 'Weekly', why: 'Multiply external trust before sales call', resources: 'Media studio, case archive', expectedOutput: '3x organic inbound velocity', primarySkill: 'brand' },
      { id: 'a-4', humanId: 'h-4', what: 'SOPs & Potential Monitoring cadence', when: 'Weekly review', why: 'Eliminate bottlenecks & maintain discipline', resources: 'Tracking dashboards, review rituals', expectedOutput: '+18% execution consistency', primarySkill: 'operations' },
    ],
  },
  {
    id: 'trap-8h',
    name: 'Redundant Team Trap (8H)',
    shortLabel: '8H Trap',
    description: 'Overlapping generalists with weak trust, poor communication, and misaligned planning.',
    humans: Array.from({ length: 8 }, (_, idx) => ({
      id: `ht-${idx + 1}`,
      label: `H${idx + 1}`,
      name: `Member ${idx + 1}`,
      roleType: 'Overlapping Generalist',
      intelligenceType: (['Analytical', 'Operational', 'Analytical'] as IntelligenceType[])[idx % 3],
      specification: 'Similar skill mix with blurred task ownership',
      intelligence: 72 + (idx % 3) * 4,
      dedication: 64 + (idx % 2) * 8,
      execution: 58 + (idx % 3) * 5,
      skills: {
        strategy: 62 + (idx % 2) * 6,
        engineering: 58 + (idx % 3) * 5,
        brand: 42 + (idx % 2) * 8,
        distribution: 38 + (idx % 3) * 4,
        operations: 50 + (idx % 2) * 5,
        capital: 30 + (idx % 2) * 6,
      },
      potential: {
        experience: 52 + (idx % 3) * 6,
        performance: 46 + (idx % 2) * 7,
        learning: 68 + (idx % 2) * 6,
        creativity: 58 + (idx % 3) * 5,
        reliability: 50 + (idx % 2) * 8,
      },
    })),
    factors: {
      planningQuality: 42,
      executionSystem: 44,
      assets: 36,
      trust: 34,
      belief: 48,
      personalBrand: 36,
      expansion: 34,
      coordinationDiscipline: 28,
      communicationQuality: 30,
    },
    assetPortfolio: makePortfolio(35, {
      knowledge: 45,
      technology: 42,
      product: 40,
      ip: 24,
      audience: 26,
      network: 30,
      capital: 38,
      systems: 22,
      brand: 32,
      data: 25,
    }),
    assignments: [
      { id: 'at-1', humanId: 'ht-1', what: 'Shared backlog tasks', when: 'Ad hoc', why: 'Unclear strategic link', resources: 'Fragmented meetings', expectedOutput: 'General activity', primarySkill: 'distribution' },
      { id: 'at-2', humanId: 'ht-2', what: 'Duplicate planning decks', when: 'Monthly', why: 'Alignment catch-up', resources: 'Manual slides', expectedOutput: 'Status alignment', primarySkill: 'brand' },
    ],
  },
  {
    id: 'org-10h',
    name: 'Compounding Org (10H)',
    shortLabel: '10H Org',
    description: 'High-trust specialized cells converting execution into all 10 asset classes with strong GM.',
    humans: [
      { id: 'ho-1', label: 'H1', name: 'Chief Architect', roleType: 'Vision & Systems', intelligenceType: 'Strategic', specification: 'Long-horizon strategy', intelligence: 92, dedication: 94, execution: 88, skills: { strategy: 96, engineering: 74, brand: 68, distribution: 64, operations: 76, capital: 84 }, potential: { experience: 88, performance: 87, learning: 92, creativity: 90, reliability: 91 } },
      { id: 'ho-2', label: 'H2', name: 'Principal Eng', roleType: 'Platform Asset', intelligenceType: 'Systems', specification: 'Scalable infrastructure', intelligence: 94, dedication: 88, execution: 92, skills: { strategy: 62, engineering: 98, brand: 36, distribution: 28, operations: 74, capital: 32 }, potential: { experience: 89, performance: 89, learning: 91, creativity: 86, reliability: 94 } },
      { id: 'ho-3', label: 'H3', name: 'Product Designer', roleType: 'Experience', intelligenceType: 'Creative', specification: 'Product clarity & trust', intelligence: 87, dedication: 86, execution: 88, skills: { strategy: 72, engineering: 46, brand: 95, distribution: 58, operations: 60, capital: 30 }, potential: { experience: 80, performance: 82, learning: 89, creativity: 95, reliability: 86 } },
      { id: 'ho-4', label: 'H4', name: 'Distribution Lead', roleType: 'Growth Channel', intelligenceType: 'Social', specification: 'Inbound & partner loops', intelligence: 86, dedication: 90, execution: 90, skills: { strategy: 78, engineering: 32, brand: 84, distribution: 96, operations: 64, capital: 58 }, potential: { experience: 82, performance: 85, learning: 88, creativity: 84, reliability: 89 } },
      { id: 'ho-5', label: 'H5', name: 'Ops Controller', roleType: 'Monitoring Loop', intelligenceType: 'Operational', specification: 'Cadence & bottlenecks', intelligence: 85, dedication: 91, execution: 95, skills: { strategy: 70, engineering: 52, brand: 40, distribution: 48, operations: 97, capital: 76 }, potential: { experience: 84, performance: 89, learning: 83, creativity: 68, reliability: 96 } },
      { id: 'ho-6', label: 'H6', name: 'Finance Partner', roleType: 'Capital Allocation', intelligenceType: 'Analytical', specification: 'ROI & compounding reserve', intelligence: 89, dedication: 86, execution: 90, skills: { strategy: 82, engineering: 38, brand: 35, distribution: 46, operations: 80, capital: 96 }, potential: { experience: 86, performance: 86, learning: 84, creativity: 72, reliability: 93 } },
      { id: 'ho-7', label: 'H7', name: 'Data Engineer', roleType: 'Asset Multiplier', intelligenceType: 'Analytical', specification: 'Automation & leverage', intelligence: 93, dedication: 87, execution: 89, skills: { strategy: 64, engineering: 95, brand: 30, distribution: 36, operations: 72, capital: 44 }, potential: { experience: 82, performance: 85, learning: 94, creativity: 84, reliability: 90 } },
      { id: 'ho-8', label: 'H8', name: 'Community Lead', roleType: 'Trust Flywheel', intelligenceType: 'Social', specification: 'Social proof & advocacy', intelligence: 84, dedication: 92, execution: 86, skills: { strategy: 68, engineering: 24, brand: 90, distribution: 88, operations: 68, capital: 40 }, potential: { experience: 76, performance: 81, learning: 87, creativity: 86, reliability: 88 } },
      { id: 'ho-9', label: 'H9', name: 'Enterprise Sales', roleType: 'Expansion', intelligenceType: 'Strategic', specification: 'High-trust deal expansion', intelligence: 86, dedication: 88, execution: 91, skills: { strategy: 78, engineering: 30, brand: 66, distribution: 94, operations: 62, capital: 80 }, potential: { experience: 85, performance: 86, learning: 84, creativity: 74, reliability: 90 } },
      { id: 'ho-10', label: 'H10', name: 'Execution PM', roleType: 'Delivery', intelligenceType: 'Operational', specification: 'Cross-cell alignment', intelligence: 85, dedication: 90, execution: 93, skills: { strategy: 76, engineering: 55, brand: 54, distribution: 52, operations: 94, capital: 58 }, potential: { experience: 81, performance: 86, learning: 85, creativity: 72, reliability: 94 } },
    ],
    factors: {
      planningQuality: 90,
      executionSystem: 91,
      assets: 83,
      trust: 89,
      belief: 90,
      personalBrand: 84,
      expansion: 86,
      coordinationDiscipline: 88,
      communicationQuality: 89,
    },
    assetPortfolio: makePortfolio(82, {
      knowledge: 88,
      technology: 90,
      product: 86,
      ip: 78,
      audience: 82,
      network: 86,
      capital: 76,
      systems: 88,
      brand: 84,
      data: 78,
    }),
    assignments: [
      { id: 'ao-1', humanId: 'ho-1', what: 'Category expansion strategy', when: 'Annual + QBR', why: 'Keep all cells compounding on one thesis', resources: 'Executive council, market data', expectedOutput: 'Multi-product roadmap', primarySkill: 'strategy' },
      { id: 'ao-2', humanId: 'ho-2', what: 'Platform scalability & APIs', when: 'Continuous', why: 'Zero-marginal-cost technical delivery', resources: 'Cloud cluster, CI/CD', expectedOutput: '10× throughput per unit cost', primarySkill: 'engineering' },
      { id: 'ao-3', humanId: 'ho-4', what: 'Inbound & partner flywheel', when: 'Weekly', why: 'Convert proof into compounding attention', resources: 'Brand assets, partner fund', expectedOutput: 'Predictable expansion pipeline', primarySkill: 'distribution' },
      { id: 'ao-4', humanId: 'ho-5', what: 'Monitoring & bottleneck audits', when: 'Weekly', why: 'Close potential-to-performance gaps', resources: 'Data stack, ops rhythm', expectedOutput: '>90% execution reliability', primarySkill: 'operations' },
    ],
  },
];

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getTopSkill(skills: HumanUnit['skills']): SkillKey {
  return SKILL_KEYS.reduce((best, k) => (skills[k] > skills[best] ? k : best), SKILL_KEYS[0]);
}

function emergentLabel(a: SkillKey, b: SkillKey): string {
  const pair = [a, b].sort().join(':');
  const map: Record<string, string> = {
    'brand:engineering': 'Technology × Brand Authority',
    'distribution:engineering': 'Self-Scaling Asset Distribution',
    'engineering:strategy': 'Architectural Category Moat',
    'engineering:operations': 'Automated Execution Machine',
    'capital:engineering': 'Capital-Backed Technical Leverage',
    'brand:distribution': 'Compounding Audience Flywheel',
    'brand:strategy': 'Market Positioning Power',
    'distribution:operations': 'Repeatable Expansion Engine',
    'capital:distribution': 'High-ROI Growth Acquisition',
    'capital:strategy': 'Asymmetric Asset Allocation',
    'operations:strategy': 'Disciplined Scaling Cadence',
    'brand:capital': 'Trust-Driven Deal Flow',
    'brand:operations': 'Consistent Premium Delivery',
    'distribution:strategy': 'Targeted Market Expansion',
    'capital:operations': 'Margin-Preserving Scale',
  };
  return map[pair] ?? 'Reinforced Core Execution';
}

function computeCosineSimilarity(a: HumanUnit['skills'], b: HumanUnit['skills']): number {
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

function computeHumanPotential(h: HumanUnit): HumanPotentialResult {
  const avgSkill = SKILL_KEYS.reduce((s, k) => s + h.skills[k], 0) / SKILL_KEYS.length;
  const peakSkill = Math.max(...SKILL_KEYS.map((k) => h.skills[k]));
  const skillComposite = 0.55 * peakSkill + 0.45 * avgSkill;

  const p = h.potential ?? {
    experience: 65,
    performance: h.execution,
    learning: 80,
    creativity: 72,
    reliability: h.dedication,
  };

  // Layer 8: Potential_i = f(Skill, Experience, Performance, Learning, Creativity, Reliability)
  const potentialScore = clamp(
    0.24 * skillComposite +
      0.16 * p.experience +
      0.12 * p.performance +
      0.2 * p.learning +
      0.14 * p.creativity +
      0.14 * p.reliability,
    10,
    100
  );

  // Layer 1: H_i = (I_i, S_i, D_i)
  const hcpComposite = (0.34 * h.intelligence + 0.34 * skillComposite + 0.32 * h.dedication) / 100;

  const drivers: (keyof HumanPotentialProfile)[] = [
    'experience',
    'performance',
    'learning',
    'creativity',
    'reliability',
  ];
  const weakestPotentialDriver = drivers.reduce(
    (low, k) => (p[k] < p[low] ? k : low),
    drivers[0]
  );

  return {
    id: h.id,
    label: h.label,
    name: h.name,
    intelligenceType: h.intelligenceType ?? 'Analytical',
    potentialScore: Math.round(potentialScore),
    performanceScore: Math.round(p.performance),
    gap: Math.max(0, Math.round(potentialScore - p.performance)),
    hcpComposite,
    weakestPotentialDriver,
  };
}

/**
 * Evaluates all 10 layers of the 1H -> XH Business Architecture V2 model.
 */
export function evaluateModel(
  humans: HumanUnit[],
  factors: SystemFactors,
  params: EquationParams = DEFAULT_PARAMS,
  assignments: StrategyAssignment[] = []
): ModelEvaluation {
  const n = Math.max(1, humans.length);

  // Layer 1 & Layer 8 per-human profiles
  const domainPeaks: Record<SkillKey, number> = {
    strategy: 0,
    engineering: 0,
    brand: 0,
    distribution: 0,
    operations: 0,
    capital: 0,
  };

  const potentialResults: HumanPotentialResult[] = humans.map((h) => computeHumanPotential(h));
  let baseHumanCapacity = 0;

  for (let i = 0; i < humans.length; i++) {
    const h = humans[i];
    baseHumanCapacity += potentialResults[i].hcpComposite;
    for (const k of SKILL_KEYS) {
      if (h.skills[k] > domainPeaks[k]) {
        domainPeaks[k] = h.skills[k];
      }
    }
  }

  const avgPotential =
    potentialResults.reduce((s, r) => s + r.potentialScore, 0) / potentialResults.length;
  const avgPerformance =
    potentialResults.reduce((s, r) => s + r.performanceScore, 0) / potentialResults.length;
  const totalPotentialGap = potentialResults.reduce((s, r) => s + r.gap, 0);

  const coveredDomains = SKILL_KEYS.filter((k) => domainPeaks[k] >= 65).length;
  const skillCoverage = (coveredDomains / SKILL_KEYS.length) * 100;
  const avgPeak = SKILL_KEYS.reduce((s, k) => s + domainPeaks[k], 0) / SKILL_KEYS.length;
  const capabilityFit = clamp(0.65 * avgPeak + 0.35 * skillCoverage, 5, 100);

  // Layer 2 — Strategy: Right human to right task fit
  let assignmentFitAvg = factors.planningQuality ?? 72;
  if (assignments.length > 0) {
    const fits = assignments.map((a) => {
      const assignedHuman = humans.find((h) => h.id === a.humanId);
      if (!assignedHuman) return 50;
      return assignedHuman.skills[a.primarySkill];
    });
    const avgSkillMatch = fits.reduce((s, f) => s + f, 0) / fits.length;
    assignmentFitAvg = clamp(0.55 * (factors.planningQuality ?? 72) + 0.45 * avgSkillMatch, 10, 100);
  }
  const planningFitScore = Math.round(assignmentFitAvg);

  // Normalize factors (0..1)
  const C = clamp(capabilityFit / 100, 0.05, 1);
  const Plan = clamp(planningFitScore / 100, 0.05, 1);
  const E_disc = clamp(factors.executionSystem / 100, 0.01, 1);
  const A = clamp(factors.assets / 100, 0.01, 1);
  const T = clamp(factors.trust / 100, 0.01, 1); // External Confidence
  const B = clamp(factors.belief / 100, 0.01, 1); // Internal Conviction
  const P = clamp(factors.personalBrand / 100, 0.01, 1);
  const X = clamp(factors.expansion / 100, 0.01, 1);
  const coordDisc = clamp(factors.coordinationDiscipline / 100, 0.01, 1);
  const comm = clamp((factors.communicationQuality ?? factors.coordinationDiscipline) / 100, 0.01, 1);

  // Layer 3 — Execution Engine: Capability × Planning × Discipline (weighted by Belief consistency)
  const executionEngineNorm = clamp(
    Math.pow(C * Plan * E_disc, 0.55) * (0.72 + 0.28 * B),
    0.05,
    1
  );
  const executionEngineScore = Math.round(executionEngineNorm * 100);
  const executionOutputs = {
    work: Math.round(clamp(executionEngineNorm * 95 + baseHumanCapacity * 3, 10, 100)),
    results: Math.round(clamp(executionEngineNorm * (0.55 + 0.45 * C) * 100, 5, 100)),
    data: Math.round(clamp(executionEngineNorm * (0.4 + 0.6 * Plan) * 92, 5, 100)),
    experience: Math.round(clamp((0.5 * executionEngineNorm + 0.5 * (avgPotential / 100)) * 96, 10, 100)),
  };

  // Layer 6 — Bidirectional Brand ↔ Assets Loop
  const brandToAssetBoost = Math.round(P * (0.45 + 0.55 * T) * 65);
  const assetToBrandProof = Math.round(A * (0.4 + 0.6 * executionEngineNorm) * 72);

  // Layer 7 — 1H -> XH Scaling: Business Capability = sum(H_i) + sum(Interaction_ij)
  const pairs: PairSynergy[] = [];
  let interactionSum = 0;
  let emergentCount = 0;
  let rawOverlapPenalty = 0;

  for (let i = 0; i < humans.length; i++) {
    for (let j = i + 1; j < humans.length; j++) {
      const a = humans[i];
      const b = humans[j];
      const overlap = computeCosineSimilarity(a.skills, b.skills);
      const complementarity = clamp(1 - overlap, 0, 1);
      const topA = getTopSkill(a.skills);
      const topB = getTopSkill(b.skills);
      const isDistinctTop = topA !== topB;
      const strengthAvg = (a.skills[topA] + b.skills[topB]) / 200;

      // SV = f(Capability Fit, Coordination, Trust, Communication)
      const socialGate = (0.35 + 0.65 * T) * (0.35 + 0.65 * coordDisc) * (0.35 + 0.65 * comm);
      const synergyScore =
        complementarity * strengthAvg * socialGate * (isDistinctTop ? 1.3 : 0.72) -
        Math.max(0, overlap - 0.78) * 0.68 * (1 - coordDisc * 0.45);

      // Scaled Interaction_ij contribution added to sum(H_i)
      const pairScale = humans.length > 1 ? 1 / Math.max(1, Math.sqrt(humans.length - 1)) : 1;
      const synergyValueContribution = synergyScore * pairScale * 0.75;
      interactionSum += synergyValueContribution;

      if (overlap > 0.8) rawOverlapPenalty += 0.04;
      const isEmergent = complementarity >= 0.14 && isDistinctTop && T >= 0.45 && synergyScore >= 0.08;
      if (isEmergent) emergentCount += 1;

      pairs.push({
        aId: a.id,
        bId: b.id,
        aLabel: a.label,
        bLabel: b.label,
        complementarity,
        overlap,
        synergyScore,
        synergyValueContribution,
        emergentCapability: emergentLabel(topA, topB),
        isEmergent,
      });
    }
  }

  const totalBusinessCapability = Math.max(0.15, baseHumanCapacity + interactionSum);
  const synergyValue = clamp(
    (0.32 * C + 0.24 * coordDisc + 0.24 * T + 0.2 * comm) * 100 - rawOverlapPenalty * 100,
    5,
    100
  );

  // Brooks' Law coordination friction damped by Trust, Execution, Coordination, and Communication
  const pairCount = (n * (n - 1)) / 2;
  const effectiveLinks = pairCount > 0 ? Math.pow(pairCount, 0.86) : 0;
  const frictionDamping =
    (1 - 0.5 * T) * (1 - 0.4 * E_disc) * (1 - 0.45 * coordDisc) * (1 - 0.4 * comm);
  const coordinationFactor =
    1 / (1 + params.lambdaFriction * effectiveLinks * Math.max(0.08, frictionDamping) * 2.5);
  const coordinationDragPct = (1 - coordinationFactor) * 100;

  const effectiveHumanCapacity = totalBusinessCapability * coordinationFactor;
  const synergyBonusPct =
    baseHumanCapacity > 0 ? ((totalBusinessCapability - baseHumanCapacity) / baseHumanCapacity) * 100 : 0;

  // Layer 9 — Business Calculation Engine: f(H, C, E, A, T, B, P, X, S)
  const S_norm = clamp(synergyValue / 100, 0.05, 1);
  const trustBeliefTerm = 0.55 * T + 0.45 * B;
  const assetBrandLoop =
    1 +
    params.betaAssetFlywheel *
      Math.log(1 + 4 * A) *
      Math.pow(T, params.gammaTrust) *
      Math.pow(P, params.deltaBrand);
  const expansionFactor = 1 + params.kappaExpansion * X;

  // Layer 10 — Growth Multiplier: GM = New Output / Existing Input
  const existingInput = Math.max(0.4, baseHumanCapacity * (0.65 + 0.35 * A));
  const rawNewOutput =
    effectiveHumanCapacity *
    Math.pow(C, params.alphaCapability) *
    (0.55 + 0.45 * executionEngineNorm) *
    (0.5 + 0.5 * trustBeliefTerm) *
    assetBrandLoop *
    expansionFactor *
    (0.78 + 0.35 * S_norm);

  const growthMultiplier = clamp(rawNewOutput / existingInput, 0.25, 9.9);
  const baseBusinessCapacity = 16 * totalBusinessCapability * (0.55 + 0.45 * executionEngineNorm);
  const finalGrowth = baseBusinessCapacity * (0.65 + 0.35 * growthMultiplier);

  // Align refined power index with V2 final growth
  const powerRefined = finalGrowth;

  // Linear Additive Baseline
  const avgSoloFactor = (E_disc + B + A + T + P + X) / 6;
  const powerLinear = 18 * baseHumanCapacity * (0.55 + 0.65 * C) * (0.6 + 0.9 * avgSoloFactor);

  // Naive Multiplicative Equation (for stark comparison)
  const rawProd = baseHumanCapacity * C * E_disc * A * T * B * P * X;
  const powerNaive = 18 * rawProd * Math.pow(2.0, 6.2) * Math.max(0.25, growthMultiplier);

  const synergyOverLinearRatio = powerLinear > 0 ? powerRefined / powerLinear : 1;

  let verdict: ModelEvaluation['verdict'] = 'Linear';
  let verdictReason = 'Output roughly mirrors linear addition of individual human capacities.';

  if (coordinationDragPct > 28 && synergyOverLinearRatio < 0.98) {
    verdict = 'Friction Drag';
    verdictReason =
      'Redundant skills, low external trust, or weak communication are creating drag faster than headcount adds output.';
  } else if (synergyOverLinearRatio >= 1.55) {
    verdict = 'Compounding';
    verdictReason =
      'Brand ↔ Assets feedback, clear strategic planning, and complementary synergy are generating nonlinear output.';
  } else if (synergyOverLinearRatio >= 1.15) {
    verdict = 'Synergistic';
    verdictReason =
      'Positive Interaction_ij synergy lifts total business capability clearly above linear addition.';
  } else if (n === 1) {
    verdict = 'Linear';
    verdictReason =
      'Single-human baseline has zero coordination drag; adding a complementary H2 unlocks Interaction_ij synergy.';
  }

  return {
    humanCount: n,
    baseHumanCapacity,
    interactionSum,
    totalBusinessCapability,
    synergyValue,
    effectiveHumanCapacity,
    capabilityFit,
    planningFitScore,
    executionEngineScore,
    executionOutputs,
    assetAverage: Math.round(factors.assets),
    brandToAssetBoost,
    assetToBrandProof,
    skillCoverage,
    domainPeaks,
    coordinationFactor,
    coordinationDragPct,
    synergyBonusPct,
    existingInput,
    newOutput: rawNewOutput,
    growthMultiplier,
    baseBusinessCapacity,
    finalGrowth,
    powerRefined,
    powerLinear,
    powerNaive,
    synergyOverLinearRatio,
    pairs,
    emergentCount,
    potentialResults,
    avgPotential: Math.round(avgPotential),
    avgPerformance: Math.round(avgPerformance),
    totalPotentialGap,
    verdict,
    verdictReason,
  };
}

export function simulateCompoundingTrajectory(
  humans: HumanUnit[],
  initialFactors: SystemFactors,
  params: EquationParams = DEFAULT_PARAMS,
  months = 24,
  assignments: StrategyAssignment[] = []
): SimulationPoint[] {
  const points: SimulationPoint[] = [];
  let state: SystemFactors = { ...initialFactors };

  const baseEval = evaluateModel(humans, initialFactors, params, assignments);
  const linearMonthlySlope = baseEval.powerLinear * 0.048;

  for (let m = 0; m <= months; m++) {
    const ev = evaluateModel(humans, state, params, assignments);
    const linearAtM = baseEval.powerLinear + linearMonthlySlope * m;

    const naiveFactor = Math.pow(
      clamp(ev.powerNaive / Math.max(1, baseEval.powerLinear * 0.8), 0.15, 2.2),
      0.16 * (m / 3)
    );
    const naiveAtM = Math.min(ev.powerNaive * naiveFactor, ev.powerRefined * 3.8 + 40);

    points.push({
      month: m,
      refined: Math.round(ev.powerRefined * 10) / 10,
      linear: Math.round(linearAtM * 10) / 10,
      naive: Math.round(naiveAtM * 10) / 10,
      assets: Math.round(state.assets * 10) / 10,
      trust: Math.round(state.trust * 10) / 10,
      belief: Math.round(state.belief * 10) / 10,
      brand: Math.round(state.personalBrand * 10) / 10,
      expansion: Math.round(state.expansion * 10) / 10,
      multiplier: Math.round(ev.growthMultiplier * 100) / 100,
    });

    // Bidirectional compounding step (Brand <-> Assets + Execution -> Assets -> Trust -> Expansion)
    const execDrive = ev.executionEngineScore / 100;
    const coordQuality = ev.coordinationFactor;
    const brandAccel = 1 + (state.personalBrand / 100) * 0.5;
    const assetProof = 1 + (state.assets / 100) * 0.55;

    const deltaAssets =
      (100 - state.assets) * 0.052 * params.reinvestmentRate * 2.1 * execDrive * brandAccel * coordQuality;
    const deltaTrust =
      (100 - state.trust) * 0.045 * (state.assets / 100) * execDrive * (0.7 + 0.3 * coordQuality);
    const deltaBrand =
      (100 - state.personalBrand) * 0.046 * (state.trust / 100) * assetProof * 0.72;
    const deltaExpansion =
      (100 - state.expansion) * 0.048 * (state.personalBrand / 100) * (0.6 + 0.4 * (state.trust / 100));
    const deltaBelief =
      (100 - state.belief) * 0.022 * (state.trust / 100) * (state.executionSystem / 100);

    state = {
      ...state,
      assets: clamp(state.assets + deltaAssets, 1, 99),
      trust: clamp(state.trust + deltaTrust, 1, 99),
      personalBrand: clamp(state.personalBrand + deltaBrand, 1, 99),
      expansion: clamp(state.expansion + deltaExpansion, 1, 99),
      belief: clamp(state.belief + deltaBelief, 1, 99),
    };
  }

  return points;
}

export function analyzeBottlenecks(
  humans: HumanUnit[],
  factors: SystemFactors,
  params: EquationParams = DEFAULT_PARAMS,
  assignments: StrategyAssignment[] = []
): BottleneckEntry[] {
  const baseline = evaluateModel(humans, factors, params, assignments);

  const factorSpecs: {
    key: Exclude<BottleneckKey, 'capabilityFit'>;
    label: string;
    symbol: string;
    layer: string;
    field: keyof SystemFactors;
    recommendation: string;
  }[] = [
    {
      key: 'planningQuality',
      label: 'Strategic Planning',
      symbol: 'Pl',
      layer: 'Layer 2',
      field: 'planningQuality',
      recommendation: 'Clarify Who, What, When, Why, Resources, and Expected Output for every active task.',
    },
    {
      key: 'executionSystem',
      label: 'Execution Discipline',
      symbol: 'E',
      layer: 'Layer 3',
      field: 'executionSystem',
      recommendation: 'Tighten weekly sprint cadence so Capability × Planning converts cleanly into results.',
    },
    {
      key: 'assets',
      label: 'Asset Portfolio',
      symbol: 'A',
      layer: 'Layer 4',
      field: 'assets',
      recommendation: 'Reinvest finished work into IP, tech, systems, audience, and data assets.',
    },
    {
      key: 'trust',
      label: 'External Trust',
      symbol: 'T',
      layer: 'Layer 5',
      field: 'trust',
      recommendation: 'Ship visible proof and honor commitments to raise external market confidence.',
    },
    {
      key: 'belief',
      label: 'Internal Belief',
      symbol: 'B',
      layer: 'Layer 5',
      field: 'belief',
      recommendation: 'Reinforce shared conviction and clarity so internal consistency stays high under load.',
    },
    {
      key: 'personalBrand',
      label: 'Personal Brand',
      symbol: 'P',
      layer: 'Layer 6',
      field: 'personalBrand',
      recommendation: 'Amplify documented proof to trigger Brand ↔ Assets acceleration.',
    },
    {
      key: 'expansion',
      label: 'Expansion Surface',
      symbol: 'X',
      layer: 'Layer 6',
      field: 'expansion',
      recommendation: 'Open partnerships, new markets, and distribution pipelines fueled by brand authority.',
    },
    {
      key: 'coordinationDiscipline',
      label: 'Coordination',
      symbol: 'Co',
      layer: 'Layer 7',
      field: 'coordinationDiscipline',
      recommendation: 'Reduce role overlap and define crisp interfaces across XH handoffs.',
    },
    {
      key: 'communicationQuality',
      label: 'Communication',
      symbol: 'Cm',
      layer: 'Layer 7',
      field: 'communicationQuality',
      recommendation: 'Improve information clarity and feedback speed to unlock Interaction_ij synergy.',
    },
  ];

  const entries: BottleneckEntry[] = factorSpecs.map((spec) => {
    const currentValue = factors[spec.field] ?? 70;
    const nextValue = Math.min(100, currentValue + 10);
    const deltaApplied = nextValue - currentValue;
    const simulated = evaluateModel(humans, { ...factors, [spec.field]: nextValue }, params, assignments);
    const marginalGain = deltaApplied > 0 ? simulated.powerRefined - baseline.powerRefined : 0;
    const marginalGainPct =
      baseline.powerRefined > 0 ? (marginalGain / baseline.powerRefined) * 100 : 0;

    return {
      key: spec.key,
      label: spec.label,
      symbol: spec.symbol,
      layer: spec.layer,
      currentValue,
      marginalGain,
      marginalGainPct,
      elasticity: deltaApplied > 0 ? marginalGainPct / deltaApplied : 0,
      recommendation: spec.recommendation,
      canImprove: currentValue < 100,
    };
  });

  const weakestDomain = SKILL_KEYS.reduce(
    (low, k) => (baseline.domainPeaks[k] < baseline.domainPeaks[low] ? k : low),
    SKILL_KEYS[0]
  );
  const liftedHumans = humans.map((h, i) =>
    i === 0
      ? { ...h, skills: { ...h.skills, [weakestDomain]: Math.min(100, baseline.domainPeaks[weakestDomain] + 10) } }
      : h
  );
  const cSim = evaluateModel(liftedHumans, factors, params, assignments);
  const cGain = Math.max(0, cSim.powerRefined - baseline.powerRefined);
  const cGainPct = baseline.powerRefined > 0 ? (cGain / baseline.powerRefined) * 100 : 0;

  entries.push({
    key: 'capabilityFit',
    label: `Capability Fit (${SKILL_META[weakestDomain].label})`,
    symbol: 'C',
    layer: 'Layer 1',
    currentValue: Math.round(baseline.capabilityFit),
    marginalGain: cGain,
    marginalGainPct: cGainPct,
    elasticity: cGainPct / 10,
    recommendation: `Add a complementary human or strengthen ${SKILL_META[weakestDomain].label} inside HCP.`,
    canImprove: baseline.domainPeaks[weakestDomain] < 100,
  });

  return entries.sort((a, b) => b.marginalGain - a.marginalGain);
}

export function computeScalingCurve(
  factors: SystemFactors,
  params: EquationParams
): { n: number; complementary: number; redundant: number; linear: number }[] {
  const templates: { skills: HumanUnit['skills']; intelType: IntelligenceType }[] = [
    { intelType: 'Strategic', skills: { strategy: 92, engineering: 52, brand: 60, distribution: 64, operations: 68, capital: 84 } },
    { intelType: 'Systems', skills: { strategy: 60, engineering: 95, brand: 34, distribution: 28, operations: 74, capital: 32 } },
    { intelType: 'Creative', skills: { strategy: 72, engineering: 30, brand: 95, distribution: 90, operations: 52, capital: 45 } },
    { intelType: 'Operational', skills: { strategy: 64, engineering: 46, brand: 40, distribution: 50, operations: 95, capital: 74 } },
    { intelType: 'Analytical', skills: { strategy: 80, engineering: 35, brand: 45, distribution: 48, operations: 76, capital: 94 } },
    { intelType: 'Social', skills: { strategy: 68, engineering: 42, brand: 72, distribution: 94, operations: 64, capital: 58 } },
  ];

  const cloneTemplate: HumanUnit['skills'] = {
    strategy: 62,
    engineering: 62,
    brand: 42,
    distribution: 38,
    operations: 50,
    capital: 30,
  };

  const results: { n: number; complementary: number; redundant: number; linear: number }[] = [];

  for (let n = 1; n <= 12; n++) {
    const compTeam: HumanUnit[] = Array.from({ length: n }, (_, i) => ({
      id: `c-${i}`,
      label: `H${i + 1}`,
      name: `Specialist ${i + 1}`,
      roleType: 'Complementary Specialist',
      intelligenceType: templates[i % templates.length].intelType,
      specification: '',
      intelligence: 86,
      dedication: 88,
      execution: 86,
      skills: templates[i % templates.length].skills,
      potential: { experience: 76, performance: 80, learning: 88, creativity: 82, reliability: 88 },
    }));

    const redTeam: HumanUnit[] = Array.from({ length: n }, (_, i) => ({
      id: `r-${i}`,
      label: `H${i + 1}`,
      name: `Clone ${i + 1}`,
      roleType: 'Overlapping Member',
      intelligenceType: 'Analytical',
      specification: '',
      intelligence: 76,
      dedication: 70,
      execution: 66,
      skills: cloneTemplate,
      potential: { experience: 55, performance: 52, learning: 68, creativity: 58, reliability: 56 },
    }));

    const compEval = evaluateModel(compTeam, factors, params);
    const redEval = evaluateModel(
      redTeam,
      {
        ...factors,
        trust: Math.min(factors.trust, 46),
        coordinationDiscipline: Math.min(factors.coordinationDiscipline, 34),
        communicationQuality: Math.min(factors.communicationQuality ?? 36, 36),
      },
      params
    );

    results.push({
      n,
      complementary: Math.round(compEval.powerRefined * 10) / 10,
      redundant: Math.round(redEval.powerRefined * 10) / 10,
      linear: Math.round(compEval.powerLinear * 10) / 10,
    });
  }

  return results;
}

export function createNewHuman(existing: HumanUnit[]): HumanUnit {
  const nextIndex = existing.length + 1;
  const peaks: Record<SkillKey, number> = {
    strategy: 0,
    engineering: 0,
    brand: 0,
    distribution: 0,
    operations: 0,
    capital: 0,
  };
  for (const h of existing) {
    for (const k of SKILL_KEYS) {
      peaks[k] = Math.max(peaks[k], h.skills[k]);
    }
  }
  const weakest = SKILL_KEYS.reduce((a, b) => (peaks[a] < peaks[b] ? a : b), SKILL_KEYS[0]);

  const roleMap: Record<SkillKey, { name: string; role: string; spec: string; intel: IntelligenceType }> = {
    strategy: { name: 'Strategy Lead', role: 'Direction & Focus', spec: 'Positioning and capital thesis', intel: 'Strategic' },
    engineering: { name: 'Systems Engineer', role: 'Core Build', spec: 'Technical moat and automation', intel: 'Systems' },
    brand: { name: 'Brand Architect', role: 'Trust & Narrative', spec: 'Design identity and media proof', intel: 'Creative' },
    distribution: { name: 'Growth Operator', role: 'Expansion Engine', spec: 'Channels and audience loops', intel: 'Social' },
    operations: { name: 'Ops Controller', role: 'Execution Rhythm', spec: 'SOPs and monitoring feedback', intel: 'Operational' },
    capital: { name: 'Finance Partner', role: 'Capital Multiplier', spec: 'Allocation and reserve design', intel: 'Analytical' },
  };

  const skills: HumanUnit['skills'] = {
    strategy: 46,
    engineering: 40,
    brand: 44,
    distribution: 44,
    operations: 50,
    capital: 42,
    [weakest]: 90,
  };

  return {
    id: `h-${Date.now()}-${nextIndex}`,
    label: `H${nextIndex}`,
    name: roleMap[weakest].name,
    roleType: roleMap[weakest].role,
    intelligenceType: roleMap[weakest].intel,
    specification: roleMap[weakest].spec,
    intelligence: 84,
    dedication: 86,
    execution: 84,
    skills,
    potential: { experience: 70, performance: 66, learning: 88, creativity: 78, reliability: 84 },
  };
}
