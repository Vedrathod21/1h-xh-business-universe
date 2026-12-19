import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Pause, Play, Rewind } from 'lucide-react';
import { TIME_STAGES } from '../model/universeData';
import type { BottleneckEntry, ModelEvaluation, SystemFactors } from '../model/types';
import { runScaleSimulation } from '../model/v2Math';
import type { FormalV2Config, FormalV2Result, SixAssetVector } from '../model/v2Math';
import { BusinessUniverseCanvas } from '../three/BusinessUniverseCanvas';
import { SliderField } from './SliderField';

interface TimeMachineViewProps {
  timeStage: number;
  onSelectTimeStage: (stage: number) => void;
  factors: SystemFactors;
  evaluation: ModelEvaluation;
  v2Config: FormalV2Config;
  v2Result: FormalV2Result;
  bottlenecks: BottleneckEntry[];
  onUpdateV2: <K extends keyof FormalV2Config>(key: K, value: FormalV2Config[K]) => void;
  onUpdateSixAsset: (key: keyof SixAssetVector, value: number) => void;
}

const SIX_ASSETS: Array<{ key: keyof SixAssetVector; symbol: string; label: string }> = [
  { key: 'af', symbol: 'A_f', label: 'Financial Assets' },
  { key: 'ak', symbol: 'A_k', label: 'Knowledge / IP' },
  { key: 'at', symbol: 'A_t', label: 'Technology / Systems' },
  { key: 'an', symbol: 'A_n', label: 'Network / Audience' },
  { key: 'ab', symbol: 'A_b', label: 'Brand Assets' },
  { key: 'ac', symbol: 'A_c', label: 'Customer / Community' },
];

export function TimeMachineView({
  timeStage,
  onSelectTimeStage,
  factors,
  evaluation,
  v2Config,
  v2Result,
  bottlenecks,
  onUpdateV2,
  onUpdateSixAsset,
}: TimeMachineViewProps) {
  const [playDir, setPlayDir] = useState<'stopped' | 'forward' | 'reverse'>('stopped');
  const [scaleAxis, setScaleAxis] = useState<'log' | 'linear'>('log');
  const [subTab, setSubTab] = useState<'timeline' | 'assets' | 'scale'>('timeline');

  const stage = TIME_STAGES[timeStage] ?? TIME_STAGES[0];
  const prevStage = TIME_STAGES[Math.max(0, timeStage - 1)];

  useEffect(() => {
    if (playDir === 'stopped') return;
    const id = window.setInterval(() => {
      if (playDir === 'forward') {
        onSelectTimeStage(timeStage >= TIME_STAGES.length - 1 ? 0 : timeStage + 1);
      } else {
        onSelectTimeStage(timeStage <= 0 ? TIME_STAGES.length - 1 : timeStage - 1);
      }
    }, 2100);
    return () => window.clearInterval(id);
  }, [playDir, timeStage, onSelectTimeStage]);

  const cohorts = useMemo(
    () => runScaleSimulation(v2Result, factors, v2Config),
    [v2Result, factors, v2Config]
  );

  const chartGeom = useMemo(() => {
    const w = 680;
    const h = 220;
    const padL = 56;
    const padR = 24;
    const padT = 18;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxVal = Math.max(
      1,
      ...cohorts.map((c) => Math.max(c.fgFinal, c.fgLinear, c.fgUnaligned))
    );
    const mapY = (v: number) => {
      if (scaleAxis === 'linear') {
        return padT + plotH - (v / maxVal) * plotH;
      }
      const logMax = Math.log10(Math.max(1, maxVal) + 1);
      const logV = Math.log10(Math.max(0, v) + 1);
      return padT + plotH - (logV / logMax) * plotH;
    };
    const mapX = (i: number) => padL + (i / Math.max(1, cohorts.length - 1)) * plotW;

    const toPath = (picker: (c: typeof cohorts[0]) => number) =>
      cohorts.map((c, i) => `${mapX(i)},${mapY(picker(c))}`).join(' ');

    return {
      w,
      h,
      padL,
      padT,
      plotH,
      plotW,
      maxVal,
      mapX,
      mapY,
      pathFinal: toPath((c) => c.fgFinal),
      pathLinear: toPath((c) => c.fgLinear),
      pathUnaligned: toPath((c) => c.fgUnaligned),
    };
  }, [cohorts, scaleAxis]);

  return (
    <div className="space-y-8 cd-reveal">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#252F3D] pb-6">
        <div className="space-y-2">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C8A96B]">
            Cloud Dynasty · 4D-Style Temporal Evolution · XH Scaling
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#F4F3EF]">
            Business Time Machine & <span className="font-serif-alt italic text-[#D9E0E8]">Scale Simulation</span>
          </h1>
          <p className="text-[12.5px] text-[#929CAB]">
            Models temporal business evolution (T0–T8) over configurable assumptions — not a literal 4th spatial dimension or guaranteed forecast.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-[12px] border border-[#252F3D] bg-[#080F1D] shrink-0">
          {[
            { id: 'timeline' as const, label: 'Time Machine (T0–T8)' },
            { id: 'assets' as const, label: 'Assets & AT/BE' },
            { id: 'scale' as const, label: '1H → 1,000H' },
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

      {subTab === 'timeline' && (
        <div className="space-y-5">
          <BusinessUniverseCanvas
            mapMode="complete"
            timeStage={timeStage}
            evaluation={evaluation}
            v2Result={v2Result}
            v2Config={v2Config}
            bottlenecks={bottlenecks}
            heightClass="h-[390px] sm:h-[450px]"
            showDock={true}
            defaultDockOpen={false}
          />

          <div className="cd-glass p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#C8A96B]">
                  {stage.code} · {stage.humanCount.toLocaleString()}H
                </span>
                <h2 className="font-display text-2xl font-medium text-[#F4F3EF]">{stage.title}</h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlayDir(playDir === 'reverse' ? 'stopped' : 'reverse')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] font-nav text-[11.5px] font-medium border transition-colors ${
                    playDir === 'reverse'
                      ? 'bg-[#315D91] border-[#AAB7C8]/60 text-[#F4F3EF]'
                      : 'cd-btn-metal'
                  }`}
                >
                  <Rewind className="w-3.5 h-3.5" />
                  <span>{playDir === 'reverse' ? 'Stop' : 'Reverse'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPlayDir(playDir === 'forward' ? 'stopped' : 'forward')}
                  className="cd-btn-gold inline-flex items-center gap-1.5 px-4 py-2 font-nav text-[11.5px] font-semibold uppercase tracking-[0.04em]"
                >
                  {playDir === 'forward' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{playDir === 'forward' ? 'Pause' : 'Play Evolution'}</span>
                </button>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={TIME_STAGES.length - 1}
              step={1}
              value={timeStage}
              onChange={(e) => {
                setPlayDir('stopped');
                onSelectTimeStage(parseInt(e.target.value, 10));
              }}
              aria-label="Business evolution time stage"
              className="w-full xh-slider xh-slider-gold"
              style={{
                background: `linear-gradient(to right, #C8A96B 0%, #C8A96B ${
                  (timeStage / (TIME_STAGES.length - 1)) * 100
                }%, #1A2436 ${(timeStage / (TIME_STAGES.length - 1)) * 100}%, #1A2436 100%)`,
              }}
            />

            <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
              {TIME_STAGES.map((st) => (
                <button
                  key={st.code}
                  type="button"
                  onClick={() => {
                    setPlayDir('stopped');
                    onSelectTimeStage(st.index);
                  }}
                  className={`py-2 px-1 rounded-[10px] text-center font-mono text-[10px] border transition-colors ${
                    st.index === timeStage
                      ? 'bg-[#315D91] border-[#D9E0E8]/60 text-[#F4F3EF]'
                      : 'bg-[#030509] border-[#252F3D] text-[#929CAB] hover:border-[#C8A96B]/45'
                  }`}
                >
                  <div>{st.code}</div>
                  <div className="text-[9px] opacity-80">
                    {st.humanCount >= 1000 ? `${st.humanCount / 1000}kH` : `${st.humanCount}H`}
                  </div>
                </button>
              ))}
            </div>

            <p className="text-[12.5px] text-[#929CAB] pt-3 border-t border-[#252F3D]">
              <strong className="text-[#D9E0E8] font-medium">Assumptions:</strong> {stage.assumptions}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="cd-glass p-4">
              <div className="font-nav text-[11px] text-[#929CAB]">Assets Level</div>
              <div className="mt-1.5 flex items-center gap-2 font-mono text-lg tabular-nums">
                <span className="text-[#929CAB]">{prevStage.assetLevel}%</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C8A96B]" />
                <span className="text-[#C8A96B] font-medium">{stage.assetLevel}%</span>
              </div>
            </div>
            <div className="cd-glass p-4">
              <div className="font-nav text-[11px] text-[#929CAB]">Trust Level</div>
              <div className="mt-1.5 flex items-center gap-2 font-mono text-lg tabular-nums">
                <span className="text-[#929CAB]">{prevStage.trustLevel}%</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#AAB7C8]" />
                <span className="text-[#F4F3EF] font-medium">{stage.trustLevel}%</span>
              </div>
            </div>
            <div className="cd-glass p-4">
              <div className="font-nav text-[11px] text-[#929CAB]">Brand & Expansion</div>
              <div className="mt-1.5 flex items-center gap-2 font-mono text-lg tabular-nums">
                <span className="text-[#929CAB]">{prevStage.brandLevel}%</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#AAB7C8]" />
                <span className="text-[#D9E0E8] font-medium">{stage.brandLevel}%</span>
              </div>
            </div>
            <div className="cd-glass p-4">
              <div className="font-nav text-[11px] text-[#929CAB]">Stage GM Estimate</div>
              <div className="mt-1.5 flex items-center gap-2 font-mono text-lg tabular-nums">
                <span className="text-[#929CAB]">{prevStage.gmEstimate.toFixed(2)}×</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C8A96B]" />
                <span className="text-[#C8A96B] font-medium">{stage.gmEstimate.toFixed(2)}×</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'assets' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 cd-glass p-6 space-y-5">
            <div>
              <div className="font-mono text-[10.5px] text-[#C8A96B]">A = A_existing + (CV × Q × R)</div>
              <h2 className="mt-1 font-display text-2xl font-medium text-[#F4F3EF]">
                Six Asset Categories & Generation Levers
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SIX_ASSETS.map((a) => (
                <SliderField
                  key={a.key}
                  id={`asset-${a.key}`}
                  label={a.label}
                  symbol={a.symbol}
                  value={v2Config.sixAssets[a.key]}
                  onChange={(v) => onUpdateSixAsset(a.key, v)}
                  accent="gold"
                />
              ))}
            </div>

            <div className="pt-4 border-t border-[#252F3D] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SliderField id="asset-q" label="Output Quality" symbol="Q" value={v2Config.outputQualityQ} onChange={(v) => onUpdateV2('outputQualityQ', v)} />
              <SliderField id="asset-r" label="Resource Efficiency" symbol="R" value={v2Config.resourceEfficiencyR} onChange={(v) => onUpdateV2('resourceEfficiencyR', v)} />
            </div>

            <div className="pt-3 border-t border-[#252F3D] font-mono text-[12px] text-[#D9E0E8] tabular-nums flex flex-wrap gap-x-5 gap-y-1">
              <span>A_existing: {v2Result.aExisting.toFixed(2)}</span>
              <span className="text-[#C8A96B]">A_new: +{v2Result.aNew.toFixed(2)}</span>
              <span className="text-[#F4F3EF]">Total A: {v2Result.assetTotalA.toFixed(2)}</span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="cd-glass p-6 space-y-4">
              <div>
                <div className="font-mono text-[10.5px] text-[#AAB7C8]">T = Tₑ × Tᵢ · AT = A × T</div>
                <h2 className="mt-1 font-display text-2xl font-medium text-[#F4F3EF]">
                  Trust (External) & Belief (Internal)
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SliderField id="trust-te" label="External Trust" symbol="Tₑ" value={v2Config.externalTrustTe} onChange={(v) => onUpdateV2('externalTrustTe', v)} />
                <SliderField id="trust-ti" label="Internal Belief" symbol="Tᵢ" value={v2Config.internalBeliefTi} onChange={(v) => onUpdateV2('internalBeliefTi', v)} accent="gold" />
              </div>

              <div className="p-4 rounded-[12px] border border-[#252F3D] bg-[#030509]/80 space-y-2.5">
                <div className="text-[11px] font-mono text-[#929CAB]">
                  Illustrative ₹100M Asset Base Under Trust
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center font-mono tabular-nums">
                  <div className="p-2.5 rounded-[8px] bg-[#080F1D] border border-[#252F3D]">
                    <div className="text-[10px] text-[#F87171]">Low Trust</div>
                    <div className="text-sm font-medium text-[#F4F3EF]">₹{v2Result.trustDemoLow.toFixed(1)}M</div>
                  </div>
                  <div className="p-2.5 rounded-[8px] bg-[#080F1D] border border-[#C8A96B]/60">
                    <div className="text-[10px] text-[#C8A96B]">Current</div>
                    <div className="text-sm font-medium text-[#C8A96B]">₹{v2Result.trustDemoCurrent.toFixed(1)}M</div>
                  </div>
                  <div className="p-2.5 rounded-[8px] bg-[#080F1D] border border-[#252F3D]">
                    <div className="text-[10px] text-[#AAB7C8]">High Trust</div>
                    <div className="text-sm font-medium text-[#F4F3EF]">₹{v2Result.trustDemoHigh.toFixed(1)}M</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="cd-glass p-6 space-y-4">
              <div>
                <div className="font-mono text-[10.5px] text-[#C8A96B]">
                  B = P_b × Q_b · Xₚ = Rₑ × O × Cₐ · BE = B × Xₚ
                </div>
                <h2 className="mt-1 font-display text-2xl font-medium text-[#F4F3EF]">
                  Brand Strength & Market Expansion
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SliderField id="brand-pb" label="Brand Strength" symbol="P_b" value={v2Config.brandStrengthPb} onChange={(v) => onUpdateV2('brandStrengthPb', v)} accent="gold" />
                <SliderField id="brand-qb" label="Credibility / Proof" symbol="Q_b" value={v2Config.brandCredibilityQb} onChange={(v) => onUpdateV2('brandCredibilityQb', v)} accent="gold" />
                <SliderField id="exp-re" label="Reach" symbol="Rₑ" value={v2Config.reachRe} onChange={(v) => onUpdateV2('reachRe', v)} />
                <SliderField id="exp-o" label="Opportunities" symbol="O" value={v2Config.opportunityO} onChange={(v) => onUpdateV2('opportunityO', v)} />
                <SliderField id="exp-ca" label="Conversion Ability" symbol="Cₐ" value={v2Config.conversionCa} onChange={(v) => onUpdateV2('conversionCa', v)} />
              </div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'scale' && (
        <div className="space-y-6">
          <div className="cd-glass p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#F4F3EF]">
                  Scaling Curve: 1H → 5H → 10H → 100H → 1,000H
                </h2>
                <p className="text-[12.5px] text-[#929CAB]">
                  Cell-based team topology comparing high-trust compounding vs linear headcount vs unaligned org.
                </p>
              </div>
              <div className="flex items-center gap-1 p-0.5 rounded-[10px] border border-[#252F3D] bg-[#030509]">
                <button
                  type="button"
                  onClick={() => setScaleAxis('log')}
                  className={`px-3 py-1 text-[11px] font-mono rounded-[8px] ${
                    scaleAxis === 'log' ? 'bg-[#315D91] text-[#F4F3EF]' : 'text-[#929CAB]'
                  }`}
                >
                  Log Scale
                </button>
                <button
                  type="button"
                  onClick={() => setScaleAxis('linear')}
                  className={`px-3 py-1 text-[11px] font-mono rounded-[8px] ${
                    scaleAxis === 'linear' ? 'bg-[#315D91] text-[#F4F3EF]' : 'text-[#929CAB]'
                  }`}
                >
                  Linear
                </button>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox={`0 0 ${chartGeom.w} ${chartGeom.h}`} className="w-full min-w-[520px] h-[230px]">
                {[0, 0.33, 0.66, 1].map((t) => {
                  const y = chartGeom.padT + t * chartGeom.plotH;
                  return (
                    <line
                      key={t}
                      x1={chartGeom.padL}
                      x2={chartGeom.w - 24}
                      y1={y}
                      y2={y}
                      stroke="#252F3D"
                      strokeWidth="1"
                    />
                  );
                })}
                <polyline fill="none" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="4 4" points={chartGeom.pathUnaligned} />
                <polyline fill="none" stroke="#AAB7C8" strokeWidth="1.5" strokeDasharray="3 3" points={chartGeom.pathLinear} />
                <polyline fill="none" stroke="#C8A96B" strokeWidth="2.5" points={chartGeom.pathFinal} />

                {cohorts.map((c, i) => (
                  <g key={c.label}>
                    <circle cx={chartGeom.mapX(i)} cy={chartGeom.mapY(c.fgFinal)} r="4" fill="#C8A96B" />
                    <text
                      x={chartGeom.mapX(i)}
                      y={chartGeom.h - 10}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#AAB7C8"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {c.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-[11px] font-mono text-[#929CAB]">
              <span className="text-[#C8A96B]">— Final Growth (FG)</span>
              <span className="text-[#AAB7C8]">--- Linear Baseline (X × 1H)</span>
              <span className="text-[#F87171]">--- Unaligned Low-Trust Org</span>
            </div>
          </div>

          <div className="cd-glass p-6 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#252F3D] text-[10.5px] font-mono text-[#929CAB]">
                  <th className="py-2 pr-3">Cohort</th>
                  <th className="py-2 pr-3 text-right">EV_base</th>
                  <th className="py-2 pr-3 text-right">SV</th>
                  <th className="py-2 pr-3 text-right">CV</th>
                  <th className="py-2 pr-3 text-right">GM</th>
                  <th className="py-2 pr-3 text-right">FG Score</th>
                  <th className="py-2 pr-3 text-right">FG / Linear</th>
                  <th className="py-2 text-right">Regime</th>
                </tr>
              </thead>
              <tbody>
                {cohorts.map((c) => (
                  <tr key={c.label} className="border-b border-[#252F3D]/60 text-[12px] font-mono tabular-nums">
                    <td className="py-2.5 pr-3 text-[#F4F3EF] font-semibold">{c.label}</td>
                    <td className="py-2.5 pr-3 text-right text-[#D9E0E8]">{c.evBase.toFixed(1)}</td>
                    <td className="py-2.5 pr-3 text-right text-[#C8A96B]">+{c.svSynergy.toFixed(1)}</td>
                    <td className="py-2.5 pr-3 text-right text-[#AAB7C8]">{c.cvCollective.toFixed(1)}</td>
                    <td className="py-2.5 pr-3 text-right text-[#D9E0E8]">{c.gmMultiplier.toFixed(2)}×</td>
                    <td className="py-2.5 pr-3 text-right text-[#F4F3EF] font-semibold">{c.fgFinal.toFixed(1)}</td>
                    <td className="py-2.5 pr-3 text-right text-[#C8A96B]">{c.scalingRatioVs1H.toFixed(2)}×</td>
                    <td className="py-2.5 text-right font-sans text-[11px] text-[#929CAB]">{c.regime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
