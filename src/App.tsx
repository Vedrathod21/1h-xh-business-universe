import { useCallback, useEffect, useMemo, useState } from 'react';
import { CinematicJourneyView } from './components/CinematicJourneyView';
import { CloudDynastyEmblem } from './components/CloudDynastyEmblem';
import { DnaSynergyView } from './components/DnaSynergyView';
import { IntelligenceView } from './components/IntelligenceView';
import { TimeMachineView } from './components/TimeMachineView';
import { TopBar } from './components/TopBar';
import { UniverseOverviewView } from './components/UniverseOverviewView';
import {
  DEFAULT_PARAMS,
  PRESETS,
  SKILL_KEYS,
  analyzeBottlenecks,
  computeAssetAverage,
  createNewHuman,
  evaluateModel,
} from './model/engine';
import { DEFAULT_V2_CONFIG, evaluateFormalV2, runScaleSimulation } from './model/v2Math';
import type { FormalV2Config, SixAssetVector, WeightVector } from './model/v2Math';
import type { UniverseMapMode, UniverseNavTab } from './model/universeData';
import type {
  AssetPortfolio,
  BottleneckKey,
  EquationParams,
  HumanUnit,
  MonitorLogEntry,
  ScenarioSnapshot,
  SkillKey,
  StrategyAssignment,
  SystemFactors,
} from './model/types';

const SNAPSHOT_STORAGE_KEY = 'xh_arch_snapshots_v3';

function syncV2FromPreset(factors: SystemFactors, portfolio: AssetPortfolio): FormalV2Config {
  return {
    ...DEFAULT_V2_CONFIG,
    sixAssets: {
      af: portfolio.capital,
      ak: Math.round((portfolio.knowledge + portfolio.ip) / 2),
      at: Math.round((portfolio.technology + portfolio.systems + portfolio.data) / 3),
      an: Math.round((portfolio.audience + portfolio.network) / 2),
      ab: portfolio.brand,
      ac: portfolio.product,
    },
    externalTrustTe: factors.trust,
    internalBeliefTi: factors.belief,
    brandStrengthPb: factors.personalBrand,
    brandCredibilityQb: Math.min(98, Math.round(0.6 * factors.trust + 0.4 * factors.personalBrand)),
    reachRe: factors.expansion,
    opportunityO: Math.round(0.5 * factors.expansion + 0.5 * factors.personalBrand),
    conversionCa: Math.round(0.6 * factors.executionSystem + 0.4 * factors.trust),
  };
}

function buildInitialSnapshots(): ScenarioSnapshot[] {
  const solo = PRESETS.find((p) => p.id === 'solo-1h')!;
  const trap = PRESETS.find((p) => p.id === 'trap-8h')!;
  const soloV2 = evaluateFormalV2(solo.humans, solo.factors, syncV2FromPreset(solo.factors, solo.assetPortfolio));
  const trapV2 = evaluateFormalV2(trap.humans, trap.factors, syncV2FromPreset(trap.factors, trap.assetPortfolio));
  const soloEv = evaluateModel(solo.humans, solo.factors, DEFAULT_PARAMS, solo.assignments);
  const trapEv = evaluateModel(trap.humans, trap.factors, DEFAULT_PARAMS, trap.assignments);

  return [
    {
      id: 'bench-solo-1h',
      name: 'Benchmark: Solo Founder (1H)',
      savedAt: 'Reference baseline',
      humanCount: soloEv.humanCount,
      powerRefined: soloV2.finalGrowthFG,
      powerLinear: soloV2.linearBenchmarkFG,
      growthMultiplier: soloV2.growthMultiplierGM,
      coordinationDragPct: soloEv.coordinationDragPct,
      verdict: soloEv.verdict,
      humans: structuredClone(solo.humans),
      factors: { ...solo.factors },
      assetPortfolio: { ...solo.assetPortfolio },
      assignments: structuredClone(solo.assignments),
      params: { ...DEFAULT_PARAMS },
    },
    {
      id: 'bench-trap-8h',
      name: 'Benchmark: Redundant Team Trap (8H)',
      savedAt: 'Reference baseline',
      humanCount: trapEv.humanCount,
      powerRefined: trapV2.finalGrowthFG,
      powerLinear: trapV2.linearBenchmarkFG,
      growthMultiplier: trapV2.growthMultiplierGM,
      coordinationDragPct: trapEv.coordinationDragPct,
      verdict: trapEv.verdict,
      humans: structuredClone(trap.humans),
      factors: { ...trap.factors },
      assetPortfolio: { ...trap.assetPortfolio },
      assignments: structuredClone(trap.assignments),
      params: { ...DEFAULT_PARAMS },
    },
  ];
}

function loadSavedSnapshots(): ScenarioSnapshot[] {
  try {
    const raw = window.localStorage.getItem(SNAPSHOT_STORAGE_KEY);
    if (!raw) return buildInitialSnapshots();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : buildInitialSnapshots();
  } catch {
    return buildInitialSnapshots();
  }
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function App() {
  const initialPreset = PRESETS.find((p) => p.id === 'org-10h') ?? PRESETS[1];

  const [activeView, setActiveView] = useState<UniverseNavTab>('universe');
  const [mapMode, setMapMode] = useState<UniverseMapMode>('complete');
  const [timeStage, setTimeStage] = useState<number>(3); // T3 = 10H Capability
  const [activeSceneId, setActiveSceneId] = useState<number>(1);
  const [activePresetId, setActivePresetId] = useState<string | null>(initialPreset.id);
  const [humans, setHumans] = useState<HumanUnit[]>(() => structuredClone(initialPreset.humans));
  const [factors, setFactors] = useState<SystemFactors>(() => ({ ...initialPreset.factors }));
  const [assetPortfolio, setAssetPortfolio] = useState<AssetPortfolio>(() => ({
    ...initialPreset.assetPortfolio,
  }));
  const [assignments, setAssignments] = useState<StrategyAssignment[]>(() =>
    structuredClone(initialPreset.assignments)
  );
  const [params, setParams] = useState<EquationParams>(() => ({ ...DEFAULT_PARAMS }));
  const [v2Config, setV2Config] = useState<FormalV2Config>(() =>
    syncV2FromPreset(initialPreset.factors, initialPreset.assetPortfolio)
  );
  const [monitorLog, setMonitorLog] = useState<MonitorLogEntry[]>([]);
  const [snapshots, setSnapshots] = useState<ScenarioSnapshot[]>(() => loadSavedSnapshots());
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(snapshots));
    } catch {
      // Ignore storage quota issues
    }
  }, [snapshots]);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const evaluation = useMemo(
    () => evaluateModel(humans, factors, params, assignments),
    [humans, factors, params, assignments]
  );

  const v2Result = useMemo(
    () => evaluateFormalV2(humans, factors, v2Config),
    [humans, factors, v2Config]
  );

  const bottlenecks = useMemo(
    () => analyzeBottlenecks(humans, factors, params, assignments),
    [humans, factors, params, assignments]
  );

  const handleSelectPreset = useCallback(
    (presetId: string) => {
      const preset = PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      setActivePresetId(preset.id);
      setHumans(structuredClone(preset.humans));
      setFactors({ ...preset.factors });
      setAssetPortfolio({ ...preset.assetPortfolio });
      setAssignments(structuredClone(preset.assignments));
      setV2Config(syncV2FromPreset(preset.factors, preset.assetPortfolio));
      setMonitorLog([]);
      showNotice(`Loaded ${preset.name}`);
    },
    [showNotice]
  );

  const handleSelectScalePreset = useCallback(
    (count: number) => {
      setActivePresetId(null);
      showNotice(`Universe horizon scaled to ${count.toLocaleString()}H topology`);
    },
    [showNotice]
  );

  const handleResetCurrent = useCallback(() => {
    const preset = PRESETS.find((p) => p.id === activePresetId) ?? initialPreset;
    setHumans(structuredClone(preset.humans));
    setFactors({ ...preset.factors });
    setAssetPortfolio({ ...preset.assetPortfolio });
    setAssignments(structuredClone(preset.assignments));
    setParams({ ...DEFAULT_PARAMS });
    setV2Config(syncV2FromPreset(preset.factors, preset.assetPortfolio));
    setMonitorLog([]);
    setTimeStage(3);
    showNotice(`Reset to ${preset.name}`);
  }, [activePresetId, initialPreset, showNotice]);

  const handleUpdateFactor = useCallback((key: keyof SystemFactors, value: number) => {
    setFactors((prev) => ({ ...prev, [key]: value }));
    if (key === 'trust') setV2Config((c) => ({ ...c, externalTrustTe: value }));
    if (key === 'belief') setV2Config((c) => ({ ...c, internalBeliefTi: value }));
    if (key === 'personalBrand') setV2Config((c) => ({ ...c, brandStrengthPb: value }));
    if (key === 'expansion') setV2Config((c) => ({ ...c, reachRe: value }));
  }, []);

  const handleUpdateV2 = useCallback(
    <K extends keyof FormalV2Config>(key: K, value: FormalV2Config[K]) => {
      setV2Config((prev) => ({ ...prev, [key]: value }));
      if (key === 'externalTrustTe') setFactors((f) => ({ ...f, trust: Number(value) }));
      if (key === 'internalBeliefTi') setFactors((f) => ({ ...f, belief: Number(value) }));
      if (key === 'brandStrengthPb') setFactors((f) => ({ ...f, personalBrand: Number(value) }));
      if (key === 'reachRe') setFactors((f) => ({ ...f, expansion: Number(value) }));
    },
    []
  );

  const handleUpdateSixAsset = useCallback((key: keyof SixAssetVector, value: number) => {
    setV2Config((prev) => {
      const nextSix = { ...prev.sixAssets, [key]: value };
      const avg = Math.round(
        (nextSix.af + nextSix.ak + nextSix.at + nextSix.an + nextSix.ab + nextSix.ac) / 6
      );
      setFactors((f) => ({ ...f, assets: avg }));
      return { ...prev, sixAssets: nextSix };
    });
  }, []);

  const handleUpdateWeight = useCallback((key: keyof WeightVector, value: number) => {
    setV2Config((prev) => ({
      ...prev,
      weights: { ...prev.weights, [key]: value },
    }));
  }, []);

  const handleAddHuman = useCallback(() => {
    setActivePresetId(null);
    setHumans((prev) => (prev.length >= 12 ? prev : [...prev, createNewHuman(prev)]));
    showNotice('Added complementary specialist');
  }, [showNotice]);

  const handleCloneHuman = useCallback(
    (id: string) => {
      setActivePresetId(null);
      setHumans((prev) => {
        if (prev.length >= 12) return prev;
        const target = prev.find((h) => h.id === id);
        if (!target) return prev;
        const nextIdx = prev.length + 1;
        return [
          ...prev,
          {
            ...structuredClone(target),
            id: `h-clone-${Date.now()}-${nextIdx}`,
            label: `H${nextIdx}`,
            name: `${target.name} (Clone)`,
          },
        ];
      });
      showNotice('Cloned overlapping profile to test friction');
    },
    [showNotice]
  );

  const handleRemoveHuman = useCallback((id: string) => {
    setActivePresetId(null);
    setHumans((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((h) => h.id !== id).map((h, i) => ({ ...h, label: `H${i + 1}` }));
    });
  }, []);

  const handleUpdateHuman = useCallback((id: string, patch: Partial<HumanUnit>) => {
    setActivePresetId(null);
    setHumans((prev) => prev.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  }, []);

  const handleUpdateSkill = useCallback((id: string, skill: SkillKey, value: number) => {
    setActivePresetId(null);
    setHumans((prev) =>
      prev.map((h) => (h.id === id ? { ...h, skills: { ...h.skills, [skill]: value } } : h))
    );
  }, []);

  const handleAddAssignment = useCallback(() => {
    const first = humans[0];
    if (!first) return;
    setAssignments((prev) => [
      ...prev,
      {
        id: `assign-${Date.now()}`,
        humanId: first.id,
        what: 'New strategic initiative',
        when: 'Q2 · Weekly',
        why: 'Convert capability into reusable asset',
        resources: 'Core team + tooling',
        expectedOutput: 'Measurable asset outcome',
        primarySkill: SKILL_KEYS[prev.length % SKILL_KEYS.length],
      },
    ]);
  }, [humans]);

  const handleUpdateAssignment = useCallback((id: string, patch: Partial<StrategyAssignment>) => {
    setAssignments((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }, []);

  const handleRemoveAssignment = useCallback((id: string) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleApplySynergyScenario = useCallback(
    (scenario: 'A' | 'B' | 'C') => {
      const trap = PRESETS.find((p) => p.id === 'trap-8h')!;
      const org = PRESETS.find((p) => p.id === 'org-10h')!;
      if (scenario === 'A') {
        const cloned = structuredClone(trap.humans);
        setHumans(cloned);
        setFactors((f) => ({ ...f, coordinationDiscipline: 32, communicationQuality: 30, trust: 42, belief: 48 }));
        setV2Config((c) => ({ ...c, externalTrustTe: 42, internalBeliefTi: 48 }));
        showNotice('Scenario A: High overlap, weak coordination');
      } else if (scenario === 'B') {
        setHumans(structuredClone(org.humans));
        setFactors((f) => ({ ...f, coordinationDiscipline: 64, communicationQuality: 62, trust: 68, belief: 72 }));
        setV2Config((c) => ({ ...c, externalTrustTe: 68, internalBeliefTi: 72 }));
        showNotice('Scenario B: Complementary 10H team');
      } else {
        setHumans(structuredClone(org.humans));
        setFactors((f) => ({ ...f, coordinationDiscipline: 92, communicationQuality: 90, trust: 92, belief: 94 }));
        setV2Config((c) => ({ ...c, externalTrustTe: 92, internalBeliefTi: 94 }));
        showNotice('Scenario C: Peak complementarity + Trust + Coordination');
      }
      setActivePresetId(null);
    },
    [showNotice]
  );

  const handleEvolveCycle = useCallback(() => {
    const beforeFG = v2Result.finalGrowthFG;
    const beforeCV = v2Result.collectiveCV;

    const nextHumans = humans.map((h) => {
      const avgSkill = SKILL_KEYS.reduce((s, k) => s + h.skills[k], 0) / SKILL_KEYS.length;
      const gap = Math.max(0, Math.min(100, Math.round(avgSkill + 16 - h.potential.performance)));
      const gain = Math.max(2, Math.round(gap * 0.35));
      return {
        ...h,
        intelligence: Math.min(99, h.intelligence + 1),
        execution: Math.min(99, h.execution + Math.max(1, Math.round(gain * 0.6))),
        potential: {
          ...h.potential,
          performance: Math.min(99, h.potential.performance + gain),
          experience: Math.min(99, h.potential.experience + 3),
        },
      };
    });

    setHumans(nextHumans);
    const afterV2 = evaluateFormalV2(nextHumans, factors, v2Config);
    const liftPct = beforeFG > 0 ? ((afterV2.finalGrowthFG - beforeFG) / beforeFG) * 100 : 0;

    setMonitorLog((prev) => [
      ...prev,
      {
        cycle: prev.length + 1,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        appliedKey: 'evolve-all',
        appliedLabel: `Evolved All Hᵢ(t+1) (CV ${beforeCV.toFixed(2)} → ${afterV2.collectiveCV.toFixed(2)})`,
        fromValue: Math.round(beforeCV * 100) / 100,
        toValue: Math.round(afterV2.collectiveCV * 100) / 100,
        powerBefore: beforeFG,
        powerAfter: afterV2.finalGrowthFG,
        liftPct,
        multiplierAfter: afterV2.growthMultiplierGM,
      },
    ]);
    showNotice(`Evolved cycle (+${liftPct.toFixed(1)}% FG)`);
  }, [humans, factors, v2Config, v2Result, showNotice]);

  const handleCoachHuman = useCallback(
    (humanId: string) => {
      const beforeFG = v2Result.finalGrowthFG;
      const target = humans.find((h) => h.id === humanId);
      if (!target) return;
      const beforePerf = target.potential.performance;
      const afterPerf = Math.min(99, beforePerf + 8);
      const nextHumans = humans.map((h) =>
        h.id === humanId
          ? {
              ...h,
              execution: Math.min(99, h.execution + 4),
              potential: {
                ...h.potential,
                performance: afterPerf,
                learning: Math.min(99, h.potential.learning + 2),
                reliability: Math.min(99, h.potential.reliability + 3),
              },
            }
          : h
      );
      setHumans(nextHumans);
      const afterV2 = evaluateFormalV2(nextHumans, factors, v2Config);
      const liftPct = beforeFG > 0 ? ((afterV2.finalGrowthFG - beforeFG) / beforeFG) * 100 : 0;

      setMonitorLog((prev) => [
        ...prev,
        {
          cycle: prev.length + 1,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          appliedKey: `coach-${humanId}`,
          appliedLabel: `Coached ${target.label} (${target.name})`,
          fromValue: beforePerf,
          toValue: afterPerf,
          powerBefore: beforeFG,
          powerAfter: afterV2.finalGrowthFG,
          liftPct,
          multiplierAfter: afterV2.growthMultiplierGM,
        },
      ]);
      showNotice(`Coached ${target.label}: performance ${beforePerf} → ${afterPerf}`);
    },
    [humans, factors, v2Config, v2Result, showNotice]
  );

  const handleApplyCorrection = useCallback(
    (key: BottleneckKey) => {
      const beforeFG = v2Result.finalGrowthFG;
      let nextHumans = humans;
      const nextFactors = { ...factors };
      const nextV2 = { ...v2Config };
      let fromValue = 0;
      let toValue = 0;
      let appliedLabel = '';

      if (key === 'capabilityFit') {
        const weakest = SKILL_KEYS.reduce(
          (low, k) => (evaluation.domainPeaks[k] < evaluation.domainPeaks[low] ? k : low),
          SKILL_KEYS[0]
        );
        fromValue = Math.round(evaluation.capabilityFit);
        nextHumans = humans.map((h, i) =>
          i === 0
            ? { ...h, skills: { ...h.skills, [weakest]: Math.min(100, evaluation.domainPeaks[weakest] + 10) } }
            : h
        );
        toValue = Math.round(evaluateModel(nextHumans, nextFactors, params, assignments).capabilityFit);
        appliedLabel = `Capability Fit (${weakest})`;
        setHumans(nextHumans);
      } else if (key === 'assets') {
        fromValue = factors.assets;
        nextV2.sixAssets = {
          af: Math.min(100, nextV2.sixAssets.af + 10),
          ak: Math.min(100, nextV2.sixAssets.ak + 10),
          at: Math.min(100, nextV2.sixAssets.at + 10),
          an: Math.min(100, nextV2.sixAssets.an + 10),
          ab: Math.min(100, nextV2.sixAssets.ab + 10),
          ac: Math.min(100, nextV2.sixAssets.ac + 10),
        };
        toValue = computeAssetAverage({
          knowledge: nextV2.sixAssets.ak,
          technology: nextV2.sixAssets.at,
          product: nextV2.sixAssets.ac,
          ip: nextV2.sixAssets.ak,
          audience: nextV2.sixAssets.an,
          network: nextV2.sixAssets.an,
          capital: nextV2.sixAssets.af,
          systems: nextV2.sixAssets.at,
          brand: nextV2.sixAssets.ab,
          data: nextV2.sixAssets.at,
        });
        nextFactors.assets = toValue;
        appliedLabel = 'Six Asset Categories';
        setV2Config(nextV2);
        setFactors(nextFactors);
      } else {
        fromValue = factors[key];
        toValue = Math.min(100, fromValue + 10);
        nextFactors[key] = toValue;
        if (key === 'trust') nextV2.externalTrustTe = toValue;
        if (key === 'belief') nextV2.internalBeliefTi = toValue;
        if (key === 'personalBrand') nextV2.brandStrengthPb = toValue;
        if (key === 'expansion') nextV2.reachRe = toValue;
        appliedLabel = key;
        setV2Config(nextV2);
        setFactors(nextFactors);
      }

      const afterV2 = evaluateFormalV2(nextHumans, nextFactors, nextV2);
      const liftPct = beforeFG > 0 ? ((afterV2.finalGrowthFG - beforeFG) / beforeFG) * 100 : 0;

      setMonitorLog((prev) => [
        ...prev,
        {
          cycle: prev.length + 1,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          appliedKey: key,
          appliedLabel,
          fromValue,
          toValue,
          powerBefore: beforeFG,
          powerAfter: afterV2.finalGrowthFG,
          liftPct,
          multiplierAfter: afterV2.growthMultiplierGM,
        },
      ]);
      showNotice(`Improved ${appliedLabel} (+${liftPct.toFixed(1)}% FG)`);
    },
    [humans, factors, params, assignments, v2Config, v2Result, evaluation, showNotice]
  );

  const handleSaveSnapshot = useCallback(() => {
    const presetLabel = activePresetId
      ? PRESETS.find((p) => p.id === activePresetId)?.shortLabel ?? 'Custom'
      : 'Custom';
    const snapshot: ScenarioSnapshot = {
      id: `snap-${Date.now()}`,
      name: `${evaluation.humanCount}H ${presetLabel} (${evaluation.verdict})`,
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      humanCount: evaluation.humanCount,
      powerRefined: v2Result.finalGrowthFG,
      powerLinear: v2Result.linearBenchmarkFG,
      growthMultiplier: v2Result.growthMultiplierGM,
      coordinationDragPct: evaluation.coordinationDragPct,
      verdict: evaluation.verdict,
      humans: structuredClone(humans),
      factors: { ...factors },
      assetPortfolio: { ...assetPortfolio },
      assignments: structuredClone(assignments),
      params: { ...params },
    };
    setSnapshots((prev) => [snapshot, ...prev].slice(0, 12));
    showNotice(`Saved snapshot: ${snapshot.name}`);
  }, [activePresetId, evaluation, v2Result, humans, factors, assetPortfolio, assignments, params, showNotice]);

  const handleLoadSnapshot = useCallback(
    (id: string) => {
      const snap = snapshots.find((s) => s.id === id);
      if (!snap) return;
      setActivePresetId(null);
      setHumans(structuredClone(snap.humans));
      setFactors({ ...snap.factors });
      const nextPort = snap.assetPortfolio ? { ...snap.assetPortfolio } : assetPortfolio;
      setAssetPortfolio(nextPort);
      setV2Config(syncV2FromPreset(snap.factors, nextPort));
      if (snap.assignments) setAssignments(structuredClone(snap.assignments));
      setParams({ ...snap.params });
      setMonitorLog([]);
      showNotice(`Loaded ${snap.name}`);
    },
    [snapshots, assetPortfolio, showNotice]
  );

  const handleDeleteSnapshot = useCallback((id: string) => {
    setSnapshots((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const handleExportJson = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      model: '1H -> XH Business Universe V2',
      disclaimer: 'FG is a conceptual business model score, not real-world revenue or valuation.',
      summary: {
        humanCount: evaluation.humanCount,
        evBase: v2Result.evBase,
        synergySV: v2Result.synergySV,
        collectiveCV: v2Result.collectiveCV,
        assetTotalA: v2Result.assetTotalA,
        trustT: v2Result.trustT,
        trustedAssetAT: v2Result.trustedAssetAT,
        brandExpansionBE: v2Result.brandExpansionBE,
        growthMultiplierGM: v2Result.growthMultiplierGM,
        finalGrowthFG: v2Result.finalGrowthFG,
      },
      humans,
      factors,
      v2Config,
      scaleSimulation: runScaleSimulation(v2Result, factors, v2Config),
    };
    downloadFile('1h-xh-business-universe.json', JSON.stringify(payload, null, 2), 'application/json');
    showNotice('Exported scenario JSON');
  }, [evaluation, v2Result, humans, factors, v2Config, showNotice]);

  const handleExportCsv = useCallback(() => {
    const rows = runScaleSimulation(v2Result, factors, v2Config);
    const header = 'Cohort,EV_base,SV,CV,Assets_A,AT,BE,BP,GM,FG_Conceptual,FG_Linear,FG_Unaligned,Ratio_vs_1H,Regime';
    const lines = rows.map(
      (r) =>
        `${r.label},${r.evBase.toFixed(2)},${r.svSynergy.toFixed(2)},${r.cvCollective.toFixed(2)},${r.aTotal.toFixed(2)},${r.atTrusted.toFixed(2)},${r.bePower.toFixed(2)},${r.bpCore.toFixed(2)},${r.gmMultiplier.toFixed(2)},${r.fgFinal.toFixed(2)},${r.fgLinear.toFixed(2)},${r.fgUnaligned.toFixed(2)},${r.scalingRatioVs1H.toFixed(2)},${r.regime}`
    );
    downloadFile('1h-xh-scale-simulation.csv', [header, ...lines].join('\n'), 'text/csv');
    showNotice('Exported scale simulation CSV');
  }, [v2Result, factors, v2Config, showNotice]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#F4F3EF]">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onSaveSnapshot={handleSaveSnapshot}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 px-4 py-2.5 bg-[#080F1D] border border-[#C8A96B]/70 text-[#F4F3EF] text-xs font-medium rounded-[10px] shadow-2xl"
        >
          {notice}
        </div>
      )}

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-7 py-10 md:py-14">
        {activeView === 'universe' && (
          <UniverseOverviewView
            mapMode={mapMode}
            onChangeMapMode={setMapMode}
            timeStage={timeStage}
            onSelectTimeStage={setTimeStage}
            activePresetId={activePresetId}
            onSelectPreset={handleSelectPreset}
            onSelectScalePreset={handleSelectScalePreset}
            evaluation={evaluation}
            v2Result={v2Result}
            v2Config={v2Config}
            bottlenecks={bottlenecks}
            snapshots={snapshots}
            onLoadSnapshot={handleLoadSnapshot}
            onDeleteSnapshot={handleDeleteSnapshot}
            onNavigate={setActiveView}
            onResetCurrent={handleResetCurrent}
          />
        )}

        {activeView === 'journey' && (
          <CinematicJourneyView
            activeSceneId={activeSceneId}
            onChangeSceneId={setActiveSceneId}
            evaluation={evaluation}
            v2Result={v2Result}
            v2Config={v2Config}
            bottlenecks={bottlenecks}
          />
        )}

        {activeView === 'dna' && (
          <DnaSynergyView
            humans={humans}
            factors={factors}
            assignments={assignments}
            evaluation={evaluation}
            v2Config={v2Config}
            v2Result={v2Result}
            onUpdateWeight={handleUpdateWeight}
            onAddHuman={handleAddHuman}
            onCloneHuman={handleCloneHuman}
            onRemoveHuman={handleRemoveHuman}
            onUpdateHuman={handleUpdateHuman}
            onUpdateSkill={handleUpdateSkill}
            onUpdateFactor={handleUpdateFactor}
            onAddAssignment={handleAddAssignment}
            onUpdateAssignment={handleUpdateAssignment}
            onRemoveAssignment={handleRemoveAssignment}
            onApplySynergyScenario={handleApplySynergyScenario}
          />
        )}

        {activeView === 'timemachine' && (
          <TimeMachineView
            timeStage={timeStage}
            onSelectTimeStage={setTimeStage}
            factors={factors}
            evaluation={evaluation}
            v2Config={v2Config}
            v2Result={v2Result}
            bottlenecks={bottlenecks}
            onUpdateV2={handleUpdateV2}
            onUpdateSixAsset={handleUpdateSixAsset}
          />
        )}

        {activeView === 'intelligence' && (
          <IntelligenceView
            evaluation={evaluation}
            v2Config={v2Config}
            v2Result={v2Result}
            bottlenecks={bottlenecks}
            monitorLog={monitorLog}
            onApplyCorrection={handleApplyCorrection}
            onCoachHuman={handleCoachHuman}
            onEvolveCycle={handleEvolveCycle}
            onUpdateV2={handleUpdateV2}
            onExportJson={handleExportJson}
            onExportCsv={handleExportCsv}
            onResetLog={() => setMonitorLog([])}
          />
        )}
      </main>

      {/* 07 · THE CONNECTION — Monumental Cloud Dynasty Footer */}
      <footer className="mt-16 border-t border-[#252F3D] bg-[#030509]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-7 py-14 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <CloudDynastyEmblem size={40} animated={false} />
                <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-[#C8A96B]">
                  07 · The Connection — The Dynasty Manifesto
                </span>
              </div>
              <div className="font-display text-4xl sm:text-6xl lg:text-[68px] font-medium tracking-[0.06em] leading-none text-[#F4F3EF]">
                CLOUD <span className="text-[#D9E0E8]">DYNASTY</span>
              </div>
              <p className="font-serif-alt italic text-xl text-[#C8A96B]">
                Beyond Boundaries. Beyond Time.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-4 lg:text-right">
              <p className="font-nav text-[11px] tracking-[0.18em] uppercase text-[#D9E0E8]">
                Built on Vision. United by Purpose. Defined by Infinity.
              </p>
              <div className="flex flex-wrap lg:justify-end gap-x-5 gap-y-2 text-[11.5px] font-nav text-[#929CAB]">
                <button type="button" onClick={() => setActiveView('universe')} className="hover:text-[#F4F3EF] transition-colors">
                  Universe
                </button>
                <button type="button" onClick={() => setActiveView('journey')} className="hover:text-[#F4F3EF] transition-colors">
                  15-Scene Journey
                </button>
                <button type="button" onClick={() => setActiveView('dna')} className="hover:text-[#F4F3EF] transition-colors">
                  DNA & Synergy
                </button>
                <button type="button" onClick={() => setActiveView('timemachine')} className="hover:text-[#F4F3EF] transition-colors">
                  Time Machine
                </button>
                <button type="button" onClick={() => setActiveView('intelligence')} className="hover:text-[#F4F3EF] transition-colors">
                  Intelligence
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#252F3D]/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] font-mono text-[#929CAB]">
            <span>Infinite Possibilities, One Eternal Dynasty · 1H → XH Architecture</span>
            <span>FG = [(∑HᵢEᵢ + SV)(1 + α·AT + β·BE)] × GM · Conceptual model score · Saved locally.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
