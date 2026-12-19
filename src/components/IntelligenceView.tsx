import { useMemo, useState } from 'react';
import { AlertTriangle, Download, Play, Sparkles, TrendingUp } from 'lucide-react';
import { SKILL_KEYS, SKILL_META } from '../model/engine';
import { INTERPRETER_PROMPTS, runRuleBasedInterpreter } from '../model/universeData';
import type {
  BottleneckEntry,
  BottleneckKey,
  ModelEvaluation,
  MonitorLogEntry,
} from '../model/types';
import type { FormalV2Config, FormalV2Result } from '../model/v2Math';
import { SliderField } from './SliderField';

interface IntelligenceViewProps {
  evaluation: ModelEvaluation;
  v2Config: FormalV2Config;
  v2Result: FormalV2Result;
  bottlenecks: BottleneckEntry[];
  monitorLog: MonitorLogEntry[];
  onApplyCorrection: (key: BottleneckKey) => void;
  onCoachHuman: (humanId: string) => void;
  onEvolveCycle: () => void;
  onUpdateV2: <K extends keyof FormalV2Config>(key: K, value: FormalV2Config[K]) => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  onResetLog: () => void;
}

export function IntelligenceView({
  evaluation,
  v2Config,
  v2Result,
  bottlenecks,
  monitorLog,
  onApplyCorrection,
  onCoachHuman,
  onEvolveCycle,
  onUpdateV2,
  onExportJson,
  onExportCsv,
  onResetLog,
}: IntelligenceViewProps) {
  const [question, setQuestion] = useState(INTERPRETER_PROMPTS[0]);
  const [answer, setAnswer] = useState<ReturnType<typeof runRuleBasedInterpreter> | null>(null);

  const [whatIfTrustDelta, setWhatIfTrustDelta] = useState(10);
  const [whatIfQualityDelta, setWhatIfQualityDelta] = useState(10);
  const [whatIfGsDelta, setWhatIfGsDelta] = useState(0.2);

  const weakestSkillKey = useMemo(
    () =>
      SKILL_KEYS.reduce(
        (low, k) => (evaluation.domainPeaks[k] < evaluation.domainPeaks[low] ? k : low),
        SKILL_KEYS[0]
      ),
    [evaluation.domainPeaks]
  );

  const whatIfResult = useMemo(() => {
    const simulatedConfig: FormalV2Config = {
      ...v2Config,
      externalTrustTe: Math.min(100, v2Config.externalTrustTe + whatIfTrustDelta),
      outputQualityQ: Math.min(100, v2Config.outputQualityQ + whatIfQualityDelta),
      gsScalability: Math.min(2.2, v2Config.gsScalability + whatIfGsDelta),
    };
    const tRatio = simulatedConfig.externalTrustTe / Math.max(1, v2Config.externalTrustTe);
    const qRatio = simulatedConfig.outputQualityQ / Math.max(1, v2Config.outputQualityQ);
    const gRatio = simulatedConfig.gsScalability / Math.max(0.1, v2Config.gsScalability);
    const projectedAT = v2Result.trustedAssetAT * tRatio * (0.65 + 0.35 * qRatio);
    const projectedBP =
      v2Result.collectiveCV *
      (1 + v2Config.alphaAT * projectedAT + v2Config.betaBE * v2Result.brandExpansionBE);
    const projectedGM = v2Result.growthMultiplierGM * gRatio;
    const projectedFG = projectedBP * projectedGM;
    return {
      projectedFG,
      delta: projectedFG - v2Result.finalGrowthFG,
      deltaPct:
        v2Result.finalGrowthFG > 0
          ? ((projectedFG - v2Result.finalGrowthFG) / v2Result.finalGrowthFG) * 100
          : 0,
    };
  }, [v2Config, v2Result, whatIfTrustDelta, whatIfQualityDelta, whatIfGsDelta]);

  const askInterpreter = (promptText: string) => {
    setQuestion(promptText);
    setAnswer(
      runRuleBasedInterpreter(
        promptText,
        evaluation,
        v2Result,
        v2Config,
        bottlenecks,
        SKILL_META[weakestSkillKey].label
      )
    );
  };

  return (
    <div className="space-y-8 cd-reveal">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#252F3D] pb-6">
        <div className="space-y-2">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C8A96B]">
            Cloud Dynasty · Growth Intelligence · Potential Monitoring
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#F4F3EF]">
            Diagnostics, Evolution & <span className="font-serif-alt italic text-[#D9E0E8]">Rule-Based Interpreter</span>
          </h1>
          <p className="text-[12.5px] text-[#929CAB]">
            Deterministic calculations over live workspace state. Export scenarios as JSON or CSV for external analysis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportJson}
            className="cd-btn-metal inline-flex items-center gap-1.5 px-3.5 py-2 font-nav text-[11.5px] font-medium"
          >
            <Download className="w-3.5 h-3.5 text-[#AAB7C8]" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="cd-btn-metal inline-flex items-center gap-1.5 px-3.5 py-2 font-nav text-[11.5px] font-medium"
          >
            <Download className="w-3.5 h-3.5 text-[#C8A96B]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-medium text-[#F4F3EF]">
              Bottleneck Detection & Priority Actions
            </h2>
            <span className="font-mono text-[11px] text-[#929CAB]">Ranked by +10 pt marginal lift</span>
          </div>

          <div className="space-y-3">
            {bottlenecks.slice(0, 5).map((b, idx) => {
              const isCritical = idx === 0;
              return (
                <div
                  key={b.key}
                  className={`p-5 rounded-[14px] border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isCritical
                      ? 'border-[#DC2626]/55 bg-[#150A0E]'
                      : 'cd-glass'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[10.5px] font-mono">
                      {isCritical && <AlertTriangle className="w-3.5 h-3.5 text-[#EF4444]" />}
                      <span className={isCritical ? 'text-[#F87171]' : 'text-[#C8A96B]'}>
                        {isCritical ? 'Critical Bottleneck' : `Priority ${idx + 1}`} · {b.layer}
                      </span>
                      <span className="text-[#929CAB]">{b.currentValue}%</span>
                    </div>
                    <div className="font-display text-xl font-medium text-[#F4F3EF]">
                      {b.label} ({b.symbol})
                    </div>
                    <p className="text-[12.5px] text-[#929CAB]">{b.recommendation}</p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                    <span className="font-mono text-[12px] text-[#D9E0E8] tabular-nums">
                      +{b.marginalGainPct.toFixed(1)}% FG
                    </span>
                    <button
                      type="button"
                      onClick={() => onApplyCorrection(b.key)}
                      className="cd-btn-metal px-3 py-1.5 font-nav text-[11px] font-medium"
                    >
                      Apply +10 pts
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="cd-glass p-6 space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#C8A96B]" />
              <h3 className="font-display text-lg font-medium text-[#F4F3EF]">
                What-If Counterfactual Simulator
              </h3>
            </div>
            <SliderField id="wi-trust" label="Trust Shift" symbol="ΔTₑ" min={0} max={30} value={whatIfTrustDelta} onChange={setWhatIfTrustDelta} />
            <SliderField id="wi-quality" label="Asset Quality Shift" symbol="ΔQ" min={0} max={30} value={whatIfQualityDelta} onChange={setWhatIfQualityDelta} accent="gold" />
            <SliderField id="wi-gs" label="Scalability Shift" symbol="ΔGₛ" min={0} max={0.8} step={0.05} suffix="×" value={whatIfGsDelta} onChange={setWhatIfGsDelta} accent="gold" />
            <div className="pt-3 border-t border-[#252F3D] flex items-baseline justify-between font-mono tabular-nums">
              <span className="text-[11px] text-[#929CAB]">
                Baseline {v2Result.finalGrowthFG.toFixed(2)} → Projected
              </span>
              <span className="text-lg font-medium text-[#C8A96B]">
                {whatIfResult.projectedFG.toFixed(2)} (+{whatIfResult.deltaPct.toFixed(1)}%)
              </span>
            </div>
          </div>

          <div className="cd-glass p-6 space-y-3.5">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-lg font-medium text-[#F4F3EF]">
                Growth Multiplier (GM)
              </h3>
              <span className="font-mono text-sm font-medium text-[#C8A96B] tabular-nums">
                {v2Result.growthMultiplierGM.toFixed(2)}×
              </span>
            </div>
            <SliderField id="gm-s" label="Scalability" symbol="Gₛ" min={0.6} max={2.2} step={0.05} suffix="×" value={v2Config.gsScalability} onChange={(v) => onUpdateV2('gsScalability', v)} />
            <SliderField id="gm-e" label="Execution Leverage" symbol="Gₑ" min={0.6} max={2.2} step={0.05} suffix="×" value={v2Config.geExecutionLeverage} onChange={(v) => onUpdateV2('geExecutionLeverage', v)} />
            <SliderField id="gm-r" label="Reinvestment" symbol="Gᵣ" min={0.6} max={2.2} step={0.05} suffix="×" value={v2Config.grReinvestment} onChange={(v) => onUpdateV2('grReinvestment', v)} accent="gold" />
            <SliderField id="gm-l" label="Learning Rate" symbol="Gₗ" min={0.6} max={2.2} step={0.05} suffix="×" value={v2Config.glLearningRate} onChange={(v) => onUpdateV2('glLearningRate', v)} accent="gold" />
          </div>
        </div>
      </section>

      <section className="cd-glass p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252F3D] pb-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#F4F3EF]">
              Potential Monitoring — PGᵢ & Evolution Hᵢ(t+1)
            </h2>
            <p className="text-[12.5px] text-[#929CAB]">
              Formula: PGᵢ = Potentialᵢ − Performanceᵢ · Hᵢ(t+1) = Hᵢ(t) + f(PGᵢ)
            </p>
          </div>
          <button
            type="button"
            onClick={onEvolveCycle}
            className="cd-btn-gold inline-flex items-center gap-1.5 px-4 py-2 font-nav text-[11.5px] font-semibold uppercase tracking-[0.04em]"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Evolve All Hᵢ(t+1)</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#252F3D] text-[10.5px] font-mono text-[#929CAB]">
                <th className="py-2 pr-3">Human</th>
                <th className="py-2 pr-3 text-right">Potential</th>
                <th className="py-2 pr-3 text-right">Performance</th>
                <th className="py-2 pr-3 text-right">PGᵢ Gap</th>
                <th className="py-2 pr-3 text-right">Hᵢ(t) → Hᵢ(t+1)</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {v2Result.humans.map((h) => (
                <tr key={h.id} className="border-b border-[#252F3D]/60 text-[12px] font-mono tabular-nums">
                  <td className="py-2.5 pr-3 font-sans text-[#F4F3EF]">
                    <span className="font-mono text-[#C8A96B] mr-2">{h.label}</span>
                    {h.name}
                  </td>
                  <td className="py-2.5 pr-3 text-right text-[#D9E0E8]">{h.potentialI}%</td>
                  <td className="py-2.5 pr-3 text-right text-[#AAB7C8]">{h.performanceI}%</td>
                  <td className="py-2.5 pr-3 text-right text-[#C8A96B]">{h.gapPG} pts</td>
                  <td className="py-2.5 pr-3 text-right text-[#D9E0E8]">
                    {h.Hi.toFixed(2)} → <span className="text-[#C8A96B]">{h.nextHi.toFixed(2)}</span>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onCoachHuman(h.id)}
                      className="cd-btn-metal px-2.5 py-1 font-nav text-[11px]"
                    >
                      Coach (+8)
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {monitorLog.length > 0 && (
          <div className="pt-3 border-t border-[#252F3D] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#929CAB]">
              <span>Iteration Ledger ({monitorLog.length} cycles)</span>
              <button type="button" onClick={onResetLog} className="hover:text-[#F4F3EF]">
                Clear Log
              </button>
            </div>
            <div className="space-y-1 max-h-[140px] overflow-y-auto">
              {[...monitorLog].reverse().map((entry) => (
                <div
                  key={`${entry.cycle}-${entry.timestamp}`}
                  className="text-[11px] font-mono text-[#929CAB] flex items-center justify-between gap-3 py-1 border-b border-[#252F3D]/40"
                >
                  <span className="truncate">#{entry.cycle} · {entry.appliedLabel}</span>
                  <span className="text-[#C8A96B] shrink-0">+{entry.liftPct.toFixed(1)}% FG</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="cd-glass p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C8A96B]" />
            <h2 className="font-display text-2xl font-medium text-[#F4F3EF]">
              Business Intelligence Interpreter
            </h2>
          </div>
          <span className="font-mono text-[10.5px] text-[#929CAB]">
            Rule-based analysis derived from live simulation state
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {INTERPRETER_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => askInterpreter(p)}
              className="px-3 py-1.5 rounded-[10px] border border-[#252F3D] bg-[#030509] text-[11.5px] text-[#D9E0E8] hover:border-[#C8A96B]/60 hover:text-[#F4F3EF] transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (question.trim()) askInterpreter(question);
          }}
          className="flex gap-2.5"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about synergy, trust, assets, bottlenecks, or scaling..."
            className="flex-1 bg-[#030509] border border-[#252F3D] rounded-[10px] px-3.5 py-2.5 text-[12.5px] text-[#F4F3EF] focus:outline-none focus:border-[#C8A96B]"
          />
          <button
            type="submit"
            className="cd-btn-gold px-5 py-2.5 font-nav text-[12px] font-semibold uppercase tracking-[0.06em] shrink-0"
          >
            Analyze
          </button>
        </form>

        {answer && (
          <div className="p-5 rounded-[12px] border border-[#315D91]/55 bg-[#030509]/85 space-y-2.5">
            <div className="font-display text-xl font-medium text-[#F4F3EF]">
              {answer.headline}
            </div>
            <p className="text-[13px] text-[#D9E0E8] leading-relaxed">{answer.body}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#252F3D] font-mono text-[11px]">
              <span className="text-[#C8A96B]">{answer.formula}</span>
              <span className="text-[#929CAB]">{answer.note}</span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
