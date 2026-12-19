import { useState } from 'react';
import { ArrowRight, ArrowUpRight, RotateCcw, Trash2 } from 'lucide-react';
import { MODULE_INDEX_21, TIME_STAGES } from '../model/universeData';
import type { UniverseMapMode, UniverseNavTab } from '../model/universeData';
import type { BottleneckEntry, ModelEvaluation, ScenarioSnapshot } from '../model/types';
import type { FormalV2Config, FormalV2Result } from '../model/v2Math';
import { BusinessUniverseCanvas } from '../three/BusinessUniverseCanvas';
import type { UniverseNodeInfo } from '../three/BusinessUniverseCanvas';
import { CloudDynastyEmblem } from './CloudDynastyEmblem';

interface UniverseOverviewViewProps {
  mapMode: UniverseMapMode;
  onChangeMapMode: (mode: UniverseMapMode) => void;
  timeStage: number;
  onSelectTimeStage: (stage: number) => void;
  activePresetId: string | null;
  onSelectPreset: (presetId: string) => void;
  onSelectScalePreset: (count: number) => void;
  evaluation: ModelEvaluation;
  v2Result: FormalV2Result;
  v2Config: FormalV2Config;
  bottlenecks: BottleneckEntry[];
  snapshots: ScenarioSnapshot[];
  onLoadSnapshot: (id: string) => void;
  onDeleteSnapshot: (id: string) => void;
  onNavigate: (tab: UniverseNavTab) => void;
  onResetCurrent: () => void;
}

const SCALE_PRESETS: Array<{ label: string; count: number; presetId?: string; stage: number }> = [
  { label: '1H', count: 1, presetId: 'solo-1h', stage: 0 },
  { label: '5H', count: 5, presetId: 'squad-4h', stage: 2 },
  { label: '10H', count: 10, presetId: 'org-10h', stage: 3 },
  { label: '50H', count: 50, stage: 4 },
  { label: '100H', count: 100, stage: 5 },
  { label: '1,000H', count: 1000, stage: 6 },
  { label: 'XH', count: 5000, stage: 8 },
];

const CORE_PRINCIPLES = [
  {
    code: 'I',
    title: 'Eternal',
    body: 'Timeless architecture built beyond temporary trends, designed to endure across cycles.',
    accent: 'text-[#C8A96B]',
  },
  {
    code: 'II',
    title: 'Celestial',
    body: 'Infinite cosmic depth linking individual intelligence into an interconnected ecosystem.',
    accent: 'text-[#D9E0E8]',
  },
  {
    code: 'III',
    title: 'Sovereign',
    body: 'Authority, clarity, and exclusive identity across every layer of execution and trust.',
    accent: 'text-[#AAB7C8]',
  },
  {
    code: 'IV',
    title: 'Intelligent',
    body: 'Mathematical precision converting human capability into compounding leverage.',
    accent: 'text-[#8B78C4]',
  },
];

export function UniverseOverviewView({
  mapMode,
  onChangeMapMode,
  timeStage,
  onSelectTimeStage,
  activePresetId,
  onSelectPreset,
  onSelectScalePreset,
  evaluation,
  v2Result,
  v2Config,
  bottlenecks,
  snapshots,
  onLoadSnapshot,
  onDeleteSnapshot,
  onNavigate,
  onResetCurrent,
}: UniverseOverviewViewProps) {
  const [selectedNode, setSelectedNode] = useState<UniverseNodeInfo | null>(null);
  const topBottleneck = bottlenecks[0];
  const currentStage = TIME_STAGES[timeStage] ?? TIME_STAGES[0];

  const commandIndicators = [
    {
      label: 'Human Count (X)',
      value: `${evaluation.humanCount}H`,
      note: 'Active profiles in workspace',
      accent: 'text-[#F4F3EF]',
    },
    {
      label: 'Execution Sum (EV_base)',
      value: v2Result.evBase.toFixed(2),
      note: '∑ (Hᵢ × Eᵢ) without synergy',
      accent: 'text-[#D9E0E8]',
    },
    {
      label: 'Synergy Value (SV)',
      value: `+${v2Result.synergySV.toFixed(2)}`,
      note: '∑ Cᵢⱼ · Tᵢⱼ · Kᵢⱼ pairwise lift',
      accent: 'text-[#C8A96B]',
    },
    {
      label: 'Collective Value (CV)',
      value: v2Result.collectiveCV.toFixed(2),
      note: `${v2Result.cvVsLinearRatio.toFixed(2)}× linear baseline`,
      accent: 'text-[#F4F3EF]',
    },
    {
      label: 'Total Assets (A)',
      value: v2Result.assetTotalA.toFixed(2),
      note: `A_existing + ${v2Result.aNew.toFixed(2)} new`,
      accent: 'text-[#C8A96B]',
    },
    {
      label: 'Trust Index (T)',
      value: `${(v2Result.trustT * 100).toFixed(1)}%`,
      note: `Tₑ ${v2Config.externalTrustTe}% × Tᵢ ${v2Config.internalBeliefTi}%`,
      accent: 'text-[#F4F3EF]',
    },
    {
      label: 'Trusted Assets (AT)',
      value: v2Result.trustedAssetAT.toFixed(2),
      note: 'A × T effective asset power',
      accent: 'text-[#AAB7C8]',
    },
    {
      label: 'Brand Score (B)',
      value: `${(v2Result.brandB * 100).toFixed(1)}%`,
      note: `P_b ${v2Config.brandStrengthPb}% × Q_b ${v2Config.brandCredibilityQb}%`,
      accent: 'text-[#C8A96B]',
    },
    {
      label: 'Brand × Expansion (BE)',
      value: v2Result.brandExpansionBE.toFixed(2),
      note: 'B × (Rₑ·O·Cₐ) market leverage',
      accent: 'text-[#D9E0E8]',
    },
    {
      label: 'Core Power (BP)',
      value: v2Result.bpCore.toFixed(2),
      note: 'CV × (1 + α·AT + β·BE)',
      accent: 'text-[#F4F3EF]',
    },
    {
      label: 'Growth Multiplier (GM)',
      value: `${v2Result.growthMultiplierGM.toFixed(2)}×`,
      note: 'Gₛ × Gₑ × Gᵣ × Gₗ',
      accent: 'text-[#C8A96B]',
    },
    {
      label: 'Final Growth (FG)',
      value: v2Result.finalGrowthFG.toFixed(2),
      note: 'Conceptual model score (not revenue)',
      accent: 'text-[#D9E0E8]',
    },
  ];

  return (
    <div className="space-y-20 cd-reveal">
      {/* 01 · THE ENTRANCE — The Dynasty Begins */}
      <section className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#252F3D] pb-9">
          <div className="space-y-4 max-w-3xl">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-[#C8A96B]">
                01 · The Entrance
              </span>
              <span className="h-[1px] w-10 bg-[#C8A96B]/45" aria-hidden="true" />
              <span className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#929CAB]">
                Cloud Dynasty · Founding Philosophy
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-medium leading-[1.04] tracking-[-0.015em] text-[#F4F3EF]">
              We were never made to fit the sky.{' '}
              <span className="font-serif-alt italic font-normal text-[#D9E0E8]">
                We were made to redefine infinity.
              </span>
            </h1>

            <p className="text-[14px] text-[#929CAB] leading-relaxed max-w-2xl">
              Beyond Boundaries, Beyond Time. One human is the starting point; collective intelligence is the engine; assets are the output; trust is the foundation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('journey')}
              className="cd-btn-gold inline-flex items-center gap-2 px-5 py-2.5 font-nav text-[12px] font-semibold tracking-[0.06em] uppercase"
            >
              <span>Enter 15-Scene Journey</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onResetCurrent}
              className="cd-btn-metal inline-flex items-center gap-2 px-4 py-2.5 font-nav text-[12px] font-medium tracking-[0.06em] uppercase"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#AAB7C8]" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Interactive 3D Business Universe Canvas */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#929CAB] mr-2">
                Scale Horizon
              </span>
              {SCALE_PRESETS.map((p) => {
                const active =
                  (p.presetId && activePresetId === p.presetId) ||
                  (!p.presetId && timeStage === p.stage);
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      onSelectTimeStage(p.stage);
                      if (p.presetId) {
                        onSelectPreset(p.presetId);
                      } else {
                        onSelectScalePreset(p.count);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-[10px] text-[11px] font-mono font-medium transition-all ${
                      active
                        ? 'bg-[#315D91] text-[#F4F3EF] border border-[#AAB7C8]/45'
                        : 'bg-[#080F1D] text-[#929CAB] border border-[#252F3D] hover:border-[#C8A96B]/50 hover:text-[#F4F3EF]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <div className="font-mono text-[11px] tracking-[0.04em] text-[#929CAB]">
              Stage {currentStage.code} · {currentStage.label} · Mode: {mapMode}
            </div>
          </div>

          <BusinessUniverseCanvas
            mapMode={mapMode}
            onChangeMapMode={onChangeMapMode}
            timeStage={timeStage}
            evaluation={evaluation}
            v2Result={v2Result}
            v2Config={v2Config}
            bottlenecks={bottlenecks}
            onSelectNode={setSelectedNode}
            heightClass="h-[460px] sm:h-[540px]"
            showDock={true}
            defaultDockOpen={true}
          />

          {/* Selected Node Readout & Bottleneck Signal */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 cd-glass p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {selectedNode ? (
                <>
                  <div className="space-y-1">
                    <div className="font-mono text-[10.5px] tracking-[0.12em] uppercase text-[#C8A96B]">
                      {selectedNode.category} Node · Score {selectedNode.score}%
                    </div>
                    <div className="font-display text-xl font-medium text-[#F4F3EF]">
                      {selectedNode.label}
                    </div>
                    <p className="text-[12.5px] text-[#929CAB]">{selectedNode.description}</p>
                  </div>
                  <div className="font-mono text-[11px] text-[#D9E0E8] bg-[#030509] border border-[#252F3D] px-3.5 py-2.5 rounded-[10px] shrink-0">
                    {selectedNode.formula}
                  </div>
                </>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3">
                  <div>
                    <div className="font-display text-lg font-medium text-[#F4F3EF]">
                      Celestial Node Inspector
                    </div>
                    <p className="text-[12.5px] text-[#929CAB]">
                      Select any luminous node in the 3D universe to inspect its live score, architecture layer, and formula.
                    </p>
                  </div>
                  <div className="font-mono text-[11px] text-[#929CAB] shrink-0">
                    12 categories · Red halo = top bottleneck
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('intelligence')}
              className="lg:col-span-4 rounded-[14px] p-5 border border-[#DC2626]/45 bg-[#150A0E] text-left hover:border-[#EF4444]/80 transition-colors"
            >
              <div className="flex items-center justify-between font-mono text-[10.5px] tracking-[0.12em] uppercase text-[#F87171]">
                <span>Top Bottleneck</span>
                <span>{topBottleneck.currentValue}%</span>
              </div>
              <div className="mt-1.5 font-display text-xl font-medium text-[#F4F3EF]">
                {topBottleneck.label} ({topBottleneck.symbol})
              </div>
              <div className="mt-1 text-[12px] text-[#D9E0E8]">
                +{topBottleneck.marginalGainPct.toFixed(1)}% modeled lift per +10 pts · Open Intelligence →
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 02 · THE IDENTITY — The DNA of a Dynasty */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#252F3D] pb-5">
          <div className="space-y-2">
            <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-[#C8A96B]">
              02 · The Identity
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#F4F3EF]">
              The DNA of a Dynasty
            </h2>
          </div>
          <p className="font-serif-alt italic text-lg text-[#D9E0E8]">
            Built on Vision, United by Purpose, Defined by Infinity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CORE_PRINCIPLES.map((item) => (
            <div key={item.title} className="cd-glass cd-glass-hover p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className={`font-display text-2xl font-medium ${item.accent}`}>
                  {item.code}
                </span>
                <span className="h-[1px] w-8 bg-[#252F3D]" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-medium text-[#F4F3EF]">{item.title}</h3>
              <p className="text-[12.5px] text-[#929CAB] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 03 · THE EMPIRE — Executive Command Center */}
      <section className="space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#252F3D] pb-5">
          <div className="space-y-2">
            <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-[#C8A96B]">
              03 · The Empire
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#F4F3EF]">
              Executive Command Center
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#929CAB]">
            12 live indicators · Conceptual V2 model (not real-world revenue)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {commandIndicators.map((kpi) => (
            <div key={kpi.label} className="cd-glass cd-glass-hover p-5">
              <div className="font-nav text-[11px] tracking-[0.04em] text-[#929CAB] truncate">
                {kpi.label}
              </div>
              <div className={`mt-2 font-mono text-[26px] font-medium tabular-nums ${kpi.accent}`}>
                {kpi.value}
              </div>
              <div className="mt-1.5 text-[11px] text-[#929CAB]/85 truncate">{kpi.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 04 · THE CREATION — 21-Module Business Architecture */}
      <section className="space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#252F3D] pb-5">
          <div className="space-y-2">
            <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-[#C8A96B]">
              04 · The Creation
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#F4F3EF]">
              Ideas Into Reality — 21 Modules
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#929CAB]">
            Select any module to enter its workspace
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MODULE_INDEX_21.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => onNavigate(mod.tab)}
              className="cd-glass cd-glass-hover p-4 text-left flex items-start gap-3.5"
            >
              <span className="font-mono text-[11px] text-[#C8A96B] tabular-nums pt-0.5 w-6 shrink-0">
                {String(mod.id).padStart(2, '0')}
              </span>
              <div className="min-w-0">
                <div className="font-nav text-[13px] font-medium text-[#F4F3EF] truncate">
                  {mod.title}
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#929CAB] truncate">{mod.summary}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 05 · THE VISION — THE LIGHT REALM (Signature Eternal Ivory Contrast Dimension) */}
      <section className="cd-light-realm p-8 sm:p-12 lg:p-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-[#315D91]">
                A Different Dimension · 05
              </span>
              <span className="h-[1px] w-10 bg-[#315D91]/40" aria-hidden="true" />
              <span className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#5C6675]">
                The Light Realm
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-medium leading-[1.08] text-[#080F1D]">
              Not everything extraordinary lives in darkness.{' '}
              <span className="font-serif-alt italic text-[#315D91]">
                Some things are born in light.
              </span>
            </h2>

            <p className="text-[14px] text-[#3E4959] leading-relaxed max-w-xl">
              A space dedicated to clarity, imagination, and the limitless possibilities of creation — where 1H evolves through T0–T8 into an enduring global ecosystem.
            </p>

            <button
              type="button"
              onClick={() => onNavigate('timemachine')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[10px] bg-[#080F1D] text-[#F4F3EF] font-nav text-[12px] font-medium tracking-[0.1em] uppercase hover:bg-[#315D91] transition-colors"
            >
              <span>Discover the Vision</span>
              <ArrowUpRight className="w-4 h-4 text-[#C8A96B]" />
            </button>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center gap-4">
            <CloudDynastyEmblem size={108} animated={false} className="opacity-85" />
            <div className="text-left lg:text-right space-y-1">
              <div className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-[#315D91]">
                The Future Has No Ceiling
              </div>
              <div className="font-serif-alt italic text-lg text-[#080F1D]">
                Infinite Possibilities, One Eternal Dynasty.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 · THE LEGACY — Stories That Remain (Saved Scenario Snapshots) */}
      {snapshots.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#252F3D] pb-5">
            <div className="space-y-2">
              <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-[#C8A96B]">
                06 · The Legacy
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#F4F3EF]">
                Stories That Remain ({snapshots.length})
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[#929CAB]">
              Saved locally in your browser
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {snapshots.map((snap) => (
              <div key={snap.id} className="cd-glass p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-[#929CAB]">
                    <span>{snap.savedAt}</span>
                    <span>
                      {snap.humanCount}H · {snap.verdict}
                    </span>
                  </div>
                  <div className="mt-1.5 font-display text-lg font-medium text-[#F4F3EF]">
                    {snap.name}
                  </div>
                  <div className="mt-2 font-mono text-[12px] text-[#D9E0E8] tabular-nums">
                    FG {snap.powerRefined.toFixed(2)} · GM {snap.growthMultiplier.toFixed(2)}×
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-[#252F3D]">
                  <button
                    type="button"
                    onClick={() => onLoadSnapshot(snap.id)}
                    className="cd-btn-metal px-3 py-1.5 font-nav text-[11px] font-medium tracking-[0.06em] uppercase"
                  >
                    Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSnapshot(snap.id)}
                    className="p-1.5 text-[#929CAB] hover:text-[#EF4444] transition-colors ml-auto"
                    aria-label={`Delete ${snap.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
