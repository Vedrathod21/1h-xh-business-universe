import { useMemo, useState } from 'react';
import { Copy, Plus, Trash2, Users } from 'lucide-react';
import { INTELLIGENCE_TYPES, SKILL_KEYS, SKILL_META } from '../model/engine';
import type {
  HumanUnit,
  ModelEvaluation,
  SkillKey,
  StrategyAssignment,
  SystemFactors,
} from '../model/types';
import type { FormalV2Config, FormalV2Result, WeightVector } from '../model/v2Math';
import { HumanDnaCanvas } from '../three/HumanDnaCanvas';
import { SliderField } from './SliderField';

interface DnaSynergyViewProps {
  humans: HumanUnit[];
  factors: SystemFactors;
  assignments: StrategyAssignment[];
  evaluation: ModelEvaluation;
  v2Config: FormalV2Config;
  v2Result: FormalV2Result;
  onUpdateWeight: (key: keyof WeightVector, value: number) => void;
  onAddHuman: () => void;
  onCloneHuman: (id: string) => void;
  onRemoveHuman: (id: string) => void;
  onUpdateHuman: (id: string, patch: Partial<HumanUnit>) => void;
  onUpdateSkill: (id: string, skill: SkillKey, value: number) => void;
  onUpdateFactor: (key: keyof SystemFactors, value: number) => void;
  onAddAssignment: () => void;
  onUpdateAssignment: (id: string, patch: Partial<StrategyAssignment>) => void;
  onRemoveAssignment: (id: string) => void;
  onApplySynergyScenario: (scenario: 'A' | 'B' | 'C') => void;
}

function buildRadarPoints(skills: HumanUnit['skills'], radius = 84, cx = 110, cy = 110): string {
  return SKILL_KEYS.map((k, idx) => {
    const angle = (idx / SKILL_KEYS.length) * Math.PI * 2 - Math.PI / 2;
    const r = (skills[k] / 100) * radius;
    return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
  }).join(' ');
}

export function DnaSynergyView({
  humans,
  factors,
  assignments,
  evaluation,
  v2Config,
  v2Result,
  onUpdateWeight,
  onAddHuman,
  onCloneHuman,
  onRemoveHuman,
  onUpdateHuman,
  onUpdateSkill,
  onUpdateFactor,
  onAddAssignment,
  onUpdateAssignment,
  onRemoveAssignment,
  onApplySynergyScenario,
}: DnaSynergyViewProps) {
  const [selectedId, setSelectedId] = useState<string>(humans[0]?.id ?? '');
  const [compareId, setCompareId] = useState<string>(humans[1]?.id ?? humans[0]?.id ?? '');
  const [subTab, setSubTab] = useState<'dna' | 'synergy' | 'strategy'>('dna');

  const activeHuman = humans.find((h) => h.id === selectedId) ?? humans[0];
  const compareHuman = humans.find((h) => h.id === compareId) ?? humans[1] ?? humans[0];
  const activeV2 = v2Result.humans.find((h) => h.id === activeHuman?.id);

  const topPairs = useMemo(
    () => [...evaluation.pairs].sort((a, b) => b.synergyScore - a.synergyScore).slice(0, 8),
    [evaluation.pairs]
  );

  const nw = v2Result.normalizedWeights;

  return (
    <div className="space-y-8 cd-reveal">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#252F3D] pb-6">
        <div className="space-y-2">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C8A96B]">
            Cloud Dynasty · Human DNA Lab · Synergy Architecture
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#F4F3EF]">
            Individual Capability & <span className="font-serif-alt italic text-[#D9E0E8]">Collective Synergy</span>
          </h1>
          <p className="text-[12.5px] text-[#929CAB]">
            HCP scores measure business-role capability fit only — never a person&apos;s human worth.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-[12px] border border-[#252F3D] bg-[#080F1D] shrink-0">
          {[
            { id: 'dna' as const, label: 'Human DNA Lab' },
            { id: 'synergy' as const, label: 'Synergy Lab' },
            { id: 'strategy' as const, label: 'Planning Matrix' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`font-nav px-3 py-1.5 rounded-[8px] text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                subTab === t.id
                  ? 'bg-[#315D91] text-[#F4F3EF]'
                  : 'text-[#929CAB] hover:text-[#F4F3EF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Live Formula Ribbon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="cd-glass p-4">
          <div className="font-nav text-[11px] text-[#929CAB]">Team Size (X)</div>
          <div className="mt-1.5 font-mono text-2xl font-medium text-[#F4F3EF] tabular-nums">
            {evaluation.humanCount}H
          </div>
          <div className="text-[11px] text-[#929CAB]/80">Max 12 editable units</div>
        </div>
        <div className="cd-glass p-4">
          <div className="font-nav text-[11px] text-[#929CAB]">Base Execution (EV_base)</div>
          <div className="mt-1.5 font-mono text-2xl font-medium text-[#D9E0E8] tabular-nums">
            {v2Result.evBase.toFixed(2)}
          </div>
          <div className="text-[11px] text-[#929CAB]/80">∑ (Hᵢ × Eᵢ)</div>
        </div>
        <div className="cd-glass p-4">
          <div className="font-nav text-[11px] text-[#929CAB]">Synergy Value (SV)</div>
          <div className="mt-1.5 font-mono text-2xl font-medium text-[#C8A96B] tabular-nums">
            +{v2Result.synergySV.toFixed(2)}
          </div>
          <div className="text-[11px] text-[#929CAB]/80">{evaluation.emergentCount} emergent pairs</div>
        </div>
        <div className="cd-glass p-4">
          <div className="font-nav text-[11px] text-[#929CAB]">Collective Value (CV)</div>
          <div className="mt-1.5 font-mono text-2xl font-medium text-[#F4F3EF] tabular-nums">
            {v2Result.collectiveCV.toFixed(2)}
          </div>
          <div className="text-[11px] text-[#929CAB]/80">{v2Result.cvVsLinearRatio.toFixed(2)}× linear sum</div>
        </div>
      </div>

      {/* === SUBTAB 1: HUMAN DNA LAB === */}
      {subTab === 'dna' && activeHuman && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium text-[#F4F3EF]">
                Active Humans ({humans.length})
              </h2>
              <button
                type="button"
                onClick={onAddHuman}
                disabled={humans.length >= 12}
                className="cd-btn-gold inline-flex items-center gap-1 px-3 py-1.5 font-nav text-[11px] font-semibold uppercase tracking-[0.04em] disabled:opacity-40"
              >
                <Plus className="w-3 h-3" />
                <span>Add Specialist</span>
              </button>
            </div>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {humans.map((h) => {
                const res = v2Result.humans.find((x) => x.id === h.id);
                const selected = h.id === activeHuman.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setSelectedId(h.id)}
                    className={`w-full p-3.5 rounded-[12px] border text-left transition-all ${
                      selected
                        ? 'border-[#C8A96B] bg-[#101827]'
                        : 'border-[#252F3D] bg-[#080F1D]/85 hover:border-[#AAB7C8]/45'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#C8A96B]">{h.label}</span>
                      <span className="font-mono text-[11px] text-[#D9E0E8] tabular-nums">
                        EV {(res?.EVi ?? 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[13px] font-medium text-[#F4F3EF] truncate">
                      {h.name}
                    </div>
                    <div className="text-[11px] text-[#929CAB] truncate">
                      {h.intelligenceType} · {h.roleType}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="cd-glass p-5 space-y-3.5">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-base font-medium text-[#F4F3EF]">
                  Hᵢ Formula Weights
                </span>
                <span className="font-mono text-[10px] text-[#C8A96B]">Sum = 1.00</span>
              </div>
              <SliderField id="wI" label="Intelligence Weight" symbol="wI" min={0.05} max={0.7} step={0.05} suffix="" value={v2Config.weights.wI} onChange={(v) => onUpdateWeight('wI', v)} accent="gold" />
              <SliderField id="wS" label="Skill Weight" symbol="wS" min={0.05} max={0.7} step={0.05} suffix="" value={v2Config.weights.wS} onChange={(v) => onUpdateWeight('wS', v)} accent="gold" />
              <SliderField id="wD" label="Dedication Weight" symbol="wD" min={0.05} max={0.7} step={0.05} suffix="" value={v2Config.weights.wD} onChange={(v) => onUpdateWeight('wD', v)} accent="gold" />
              <SliderField id="wP" label="Planning Weight" symbol="wP" min={0.05} max={0.7} step={0.05} suffix="" value={v2Config.weights.wP} onChange={(v) => onUpdateWeight('wP', v)} accent="gold" />
              <p className="font-mono text-[10px] text-[#929CAB]">
                Normalized: I {nw.wI.toFixed(2)} · S {nw.wS.toFixed(2)} · D {nw.wD.toFixed(2)} · P {nw.wP.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <HumanDnaCanvas human={activeHuman} />

              <div className="cd-glass p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-medium text-[#F4F3EF]">
                    Compare Two Humans
                  </span>
                  <select
                    value={compareHuman?.id ?? ''}
                    onChange={(e) => setCompareId(e.target.value)}
                    className="bg-[#030509] border border-[#252F3D] rounded-[8px] px-2.5 py-1 text-[11px] text-[#D9E0E8]"
                  >
                    {humans.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.label} · {h.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-center my-1">
                  <svg viewBox="0 0 220 220" className="w-[210px] h-[210px]">
                    {[0.33, 0.66, 1].map((r) => (
                      <polygon
                        key={r}
                        points={SKILL_KEYS.map((_, i) => {
                          const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
                          return `${110 + Math.cos(a) * 84 * r},${110 + Math.sin(a) * 84 * r}`;
                        }).join(' ')}
                        fill="none"
                        stroke="#252F3D"
                        strokeWidth="1"
                      />
                    ))}
                    {SKILL_KEYS.map((k, i) => {
                      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
                      return (
                        <text
                          key={k}
                          x={110 + Math.cos(a) * 98}
                          y={110 + Math.sin(a) * 98 + 3}
                          textAnchor="middle"
                          fontSize="9"
                          fill="#AAB7C8"
                        >
                          {SKILL_META[k].short}
                        </text>
                      );
                    })}
                    {compareHuman && (
                      <polygon
                        points={buildRadarPoints(compareHuman.skills)}
                        fill="rgba(49,93,145,0.28)"
                        stroke="#AAB7C8"
                        strokeWidth="1.5"
                      />
                    )}
                    <polygon
                      points={buildRadarPoints(activeHuman.skills)}
                      fill="rgba(200,169,107,0.28)"
                      stroke="#C8A96B"
                      strokeWidth="2"
                    />
                  </svg>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-[#929CAB]">
                  <span className="text-[#C8A96B]">● {activeHuman.label} (Primary)</span>
                  <span className="text-[#AAB7C8]">● {compareHuman?.label} (Compare)</span>
                </div>
              </div>
            </div>

            {/* Editable Profile Card */}
            <div className="cd-glass p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252F3D] pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#030509] bg-[#C8A96B] px-2.5 py-0.5 rounded-[6px]">
                    {activeHuman.label}
                  </span>
                  <input
                    type="text"
                    value={activeHuman.name}
                    onChange={(e) => onUpdateHuman(activeHuman.id, { name: e.target.value })}
                    className="bg-transparent font-display text-2xl font-medium text-[#F4F3EF] focus:outline-none border-b border-transparent focus:border-[#C8A96B]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onCloneHuman(activeHuman.id)}
                    className="cd-btn-metal inline-flex items-center gap-1.5 px-3 py-1.5 font-nav text-[11px]"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Clone</span>
                  </button>
                  {humans.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveHuman(activeHuman.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[10px] border border-[#252F3D] text-[11px] font-nav text-[#929CAB] hover:border-[#EF4444] hover:text-[#EF4444] transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-mono text-[#929CAB]">Intelligence Type</label>
                  <select
                    value={activeHuman.intelligenceType}
                    onChange={(e) =>
                      onUpdateHuman(activeHuman.id, {
                        intelligenceType: e.target.value as HumanUnit['intelligenceType'],
                      })
                    }
                    className="mt-1 w-full bg-[#030509] border border-[#252F3D] rounded-[10px] px-3 py-2 text-[12px] text-[#F4F3EF]"
                  >
                    {INTELLIGENCE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-mono text-[#929CAB]">Role Specification</label>
                  <input
                    type="text"
                    value={activeHuman.specification}
                    onChange={(e) => onUpdateHuman(activeHuman.id, { specification: e.target.value })}
                    className="mt-1 w-full bg-[#030509] border border-[#252F3D] rounded-[10px] px-3 py-2 text-[12px] text-[#F4F3EF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <SliderField id="h-intel" label="Intelligence" symbol="Iᵢ" value={activeHuman.intelligence} onChange={(v) => onUpdateHuman(activeHuman.id, { intelligence: v })} accent="gold" />
                <SliderField id="h-ded" label="Dedication" symbol="Dᵢ" value={activeHuman.dedication} onChange={(v) => onUpdateHuman(activeHuman.id, { dedication: v })} accent="gold" />
                <SliderField id="h-exec" label="Execution Eff." symbol="Eᵢ" value={activeHuman.execution} onChange={(v) => onUpdateHuman(activeHuman.id, { execution: v })} />
              </div>

              <div className="pt-4 border-t border-[#252F3D] space-y-3">
                <div className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#929CAB]">
                  Six Core Skill Dimensions (Sᵢ)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {SKILL_KEYS.map((k) => (
                    <SliderField
                      key={k}
                      id={`skill-${k}`}
                      label={SKILL_META[k].label}
                      value={activeHuman.skills[k]}
                      onChange={(v) => onUpdateSkill(activeHuman.id, k, v)}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#252F3D] flex flex-wrap items-center justify-between gap-3">
                <div className="text-[12px] font-mono text-[#D9E0E8] tabular-nums">
                  Hᵢ = <span className="text-[#C8A96B]">{(activeV2?.Hi ?? 0).toFixed(3)}</span> · EVᵢ ={' '}
                  <span className="text-[#AAB7C8]">{(activeV2?.EVi ?? 0).toFixed(3)}</span> · PGᵢ Gap ={' '}
                  <span className="text-[#F4F3EF]">{activeV2?.gapPG ?? 0}</span> pts
                </div>
                <span className="text-[11px] text-[#929CAB]">
                  For business-role analysis only (not human worth)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === SUBTAB 2: SYNERGY LAB === */}
      {subTab === 'synergy' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => onApplySynergyScenario('A')}
              className="cd-glass cd-glass-hover p-5 text-left space-y-2 border-[#DC2626]/35"
            >
              <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#F87171]">
                Scenario A · Weak Coordination
              </div>
              <div className="font-display text-2xl font-medium text-[#F4F3EF]">
                10H Similar Skills
              </div>
              <p className="text-[12.5px] text-[#929CAB]">
                High overlap and low coordination discipline. Shows how headcount alone creates drag.
              </p>
            </button>
            <button
              type="button"
              onClick={() => onApplySynergyScenario('B')}
              className="cd-glass cd-glass-hover p-5 text-left space-y-2"
            >
              <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#AAB7C8]">
                Scenario B · Complementary
              </div>
              <div className="font-display text-2xl font-medium text-[#F4F3EF]">
                10H Diverse Roles
              </div>
              <p className="text-[12.5px] text-[#929CAB]">
                Complementary capabilities across 6 domains with moderate trust and coordination.
              </p>
            </button>
            <button
              type="button"
              onClick={() => onApplySynergyScenario('C')}
              className="cd-glass cd-glass-hover p-5 text-left space-y-2 border-[#C8A96B]/45"
            >
              <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#C8A96B]">
                Scenario C · High Synergy
              </div>
              <div className="font-display text-2xl font-medium text-[#F4F3EF]">
                10H + High Trust + Coord
              </div>
              <p className="text-[12.5px] text-[#929CAB]">
                Peak complementarity combined with strong mutual trust (Tᵢⱼ) and tight coordination (Kᵢⱼ).
              </p>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 cd-glass p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#C8A96B]" />
                <h3 className="font-display text-lg font-medium text-[#F4F3EF]">
                  Layer 7 Synergy Multipliers
                </h3>
              </div>
              <SliderField id="syn-coord" label="Coordination Discipline" symbol="K₁" value={factors.coordinationDiscipline} onChange={(v) => onUpdateFactor('coordinationDiscipline', v)} accent="gold" />
              <SliderField id="syn-comm" label="Communication Quality" symbol="K₂" value={factors.communicationQuality} onChange={(v) => onUpdateFactor('communicationQuality', v)} accent="gold" />
              <SliderField id="syn-trust" label="External Trust" symbol="Tₑ" value={factors.trust} onChange={(v) => onUpdateFactor('trust', v)} />
              <SliderField id="syn-belief" label="Internal Belief" symbol="Tᵢ" value={factors.belief} onChange={(v) => onUpdateFactor('belief', v)} />
              <div className="pt-3 border-t border-[#252F3D] font-mono text-[11px] text-[#929CAB] space-y-1">
                <div>SV = ∑(i&lt;j) Cᵢⱼ · Tᵢⱼ · Kᵢⱼ = +{v2Result.synergySV.toFixed(2)}</div>
                <div>Coordination drag: {evaluation.coordinationDragPct.toFixed(1)}%</div>
              </div>
            </div>

            <div className="lg:col-span-8 cd-glass p-5 overflow-x-auto">
              <div className="flex items-baseline justify-between mb-3">
                <h3 className="font-display text-lg font-medium text-[#F4F3EF]">
                  Strongest Pairwise Collaboration Links
                </h3>
                <span className="font-mono text-[11px] text-[#929CAB]">
                  {evaluation.pairs.length} total pairs
                </span>
              </div>

              {topPairs.length === 0 ? (
                <p className="text-[12.5px] text-[#929CAB] py-8 text-center">
                  Add at least 2 humans in Human DNA Lab to compute pairwise synergy.
                </p>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#252F3D] text-[10.5px] font-mono text-[#929CAB]">
                      <th className="py-2 pr-3">Pair</th>
                      <th className="py-2 pr-3">Complementarity</th>
                      <th className="py-2 pr-3">Overlap</th>
                      <th className="py-2 pr-3">Emergent Capability</th>
                      <th className="py-2 text-right">Synergy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topPairs.map((pair) => (
                      <tr key={`${pair.aId}-${pair.bId}`} className="border-b border-[#252F3D]/60 text-[12px]">
                        <td className="py-2.5 pr-3 font-mono text-[#C8A96B] whitespace-nowrap">
                          {pair.aLabel} × {pair.bLabel}
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[#D9E0E8] tabular-nums">
                          {Math.round(pair.complementarity)}%
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[#929CAB] tabular-nums">
                          {Math.round(pair.overlap)}%
                        </td>
                        <td className="py-2.5 pr-3 text-[#F4F3EF]">{pair.emergentCapability}</td>
                        <td className="py-2.5 text-right font-mono text-[#F4F3EF] tabular-nums">
                          {pair.synergyScore.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* === SUBTAB 3: PLANNING MATRIX === */}
      {subTab === 'strategy' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-medium text-[#F4F3EF]">
                Who + What + When + Why + Resources + Expected Output
              </h2>
              <p className="text-[12.5px] text-[#929CAB]">
                Planning fit score:{' '}
                <span className="font-mono text-[#C8A96B]">{evaluation.planningFitScore.toFixed(0)}%</span> · Matching the right human to the right deliverable.
              </p>
            </div>
            <button
              type="button"
              onClick={onAddAssignment}
              className="cd-btn-gold inline-flex items-center gap-1.5 px-3.5 py-2 font-nav text-[11.5px] font-semibold uppercase tracking-[0.04em]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Assignment</span>
            </button>
          </div>

          <div className="space-y-3">
            {assignments.map((a) => (
              <div
                key={a.id}
                className="cd-glass p-4 grid grid-cols-1 md:grid-cols-6 gap-3 items-end"
              >
                <div>
                  <label className="text-[10px] font-mono text-[#929CAB]">WHO</label>
                  <select
                    value={a.humanId}
                    onChange={(e) => onUpdateAssignment(a.id, { humanId: e.target.value })}
                    className="mt-1 w-full bg-[#030509] border border-[#252F3D] rounded-[8px] px-2.5 py-1.5 text-[12px] text-[#F4F3EF]"
                  >
                    {humans.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.label} · {h.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-[#929CAB]">WHAT</label>
                  <input value={a.what} onChange={(e) => onUpdateAssignment(a.id, { what: e.target.value })} className="mt-1 w-full bg-[#030509] border border-[#252F3D] rounded-[8px] px-2.5 py-1.5 text-[12px] text-[#F4F3EF]" />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-[#929CAB]">WHEN</label>
                  <input value={a.when} onChange={(e) => onUpdateAssignment(a.id, { when: e.target.value })} className="mt-1 w-full bg-[#030509] border border-[#252F3D] rounded-[8px] px-2.5 py-1.5 text-[12px] text-[#F4F3EF]" />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-[#929CAB]">WHY</label>
                  <input value={a.why} onChange={(e) => onUpdateAssignment(a.id, { why: e.target.value })} className="mt-1 w-full bg-[#030509] border border-[#252F3D] rounded-[8px] px-2.5 py-1.5 text-[12px] text-[#F4F3EF]" />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-[#929CAB]">EXPECTED OUTPUT</label>
                  <input value={a.expectedOutput} onChange={(e) => onUpdateAssignment(a.id, { expectedOutput: e.target.value })} className="mt-1 w-full bg-[#030509] border border-[#252F3D] rounded-[8px] px-2.5 py-1.5 text-[12px] text-[#F4F3EF]" />
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={a.primarySkill}
                    onChange={(e) => onUpdateAssignment(a.id, { primarySkill: e.target.value as SkillKey })}
                    className="flex-1 bg-[#030509] border border-[#252F3D] rounded-[8px] px-2 py-1.5 text-[11px] text-[#C8A96B]"
                  >
                    {SKILL_KEYS.map((sk) => (
                      <option key={sk} value={sk}>
                        {SKILL_META[sk].short}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => onRemoveAssignment(a.id)}
                    className="p-1.5 text-[#929CAB] hover:text-[#EF4444]"
                    aria-label="Remove assignment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
