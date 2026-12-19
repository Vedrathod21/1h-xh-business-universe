import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { CINEMATIC_SCENES } from '../model/universeData';
import type { BottleneckEntry, ModelEvaluation } from '../model/types';
import type { FormalV2Config, FormalV2Result } from '../model/v2Math';
import { BusinessUniverseCanvas } from '../three/BusinessUniverseCanvas';

interface CinematicJourneyViewProps {
  activeSceneId: number;
  onChangeSceneId: (id: number) => void;
  evaluation: ModelEvaluation;
  v2Result: FormalV2Result;
  v2Config: FormalV2Config;
  bottlenecks: BottleneckEntry[];
}

export function CinematicJourneyView({
  activeSceneId,
  onChangeSceneId,
  evaluation,
  v2Result,
  v2Config,
  bottlenecks,
}: CinematicJourneyViewProps) {
  const [autoPlay, setAutoPlay] = useState(false);

  const sceneIdx = Math.max(
    0,
    Math.min(CINEMATIC_SCENES.length - 1, CINEMATIC_SCENES.findIndex((s) => s.id === activeSceneId))
  );
  const scene = CINEMATIC_SCENES[sceneIdx];

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      onChangeSceneId(activeSceneId >= 15 ? 1 : activeSceneId + 1);
    }, 5200);
    return () => window.clearInterval(id);
  }, [autoPlay, activeSceneId, onChangeSceneId]);

  const goPrev = () => {
    setAutoPlay(false);
    onChangeSceneId(activeSceneId <= 1 ? 15 : activeSceneId - 1);
  };

  const goNext = () => {
    setAutoPlay(false);
    onChangeSceneId(activeSceneId >= 15 ? 1 : activeSceneId + 1);
  };

  return (
    <div className="space-y-7 cd-reveal">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#252F3D] pb-6">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#C8A96B]">
            Cloud Dynasty · 15-Scene Celestial Storytelling
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#F4F3EF]">
            {scene.code} — <span className="font-serif-alt italic text-[#D9E0E8]">{scene.title}</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={goPrev}
            className="cd-btn-metal inline-flex items-center gap-1 px-3.5 py-2 font-nav text-[11px] font-medium tracking-[0.06em] uppercase"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            className="cd-btn-gold inline-flex items-center gap-1.5 px-4 py-2 font-nav text-[11px] font-semibold tracking-[0.06em] uppercase"
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{autoPlay ? 'Pause Journey' : 'Auto-Play'}</span>
          </button>

          <button
            type="button"
            onClick={goNext}
            className="cd-btn-metal inline-flex items-center gap-1 px-3.5 py-2 font-nav text-[11px] font-medium tracking-[0.06em] uppercase"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              onChangeSceneId(1);
            }}
            className="cd-btn-metal p-2"
            aria-label="Restart journey"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#AAB7C8]" />
          </button>
        </div>
      </div>

      {/* Live 3D Camera-Driven Stage */}
      <BusinessUniverseCanvas
        mapMode={scene.mapMode}
        timeStage={scene.timeStage}
        activeSceneId={scene.id}
        evaluation={evaluation}
        v2Result={v2Result}
        v2Config={v2Config}
        bottlenecks={bottlenecks}
        heightClass="h-[430px] sm:h-[510px]"
        showDock={true}
        defaultDockOpen={false}
      />

      {/* Active Scene Narrative & Formula Strip */}
      <div className="cd-glass grid grid-cols-1 lg:grid-cols-12 gap-5 p-6 sm:p-8">
        <div className="lg:col-span-8 space-y-3">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#AAB7C8]">
            Focus: {scene.focusNodeType} · Stage T{scene.timeStage} · Mode: {scene.mapMode}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#F4F3EF]">
            {scene.headline}
          </h2>
          <p className="text-[14px] text-[#929CAB] leading-relaxed max-w-2xl">
            {scene.narration}
          </p>
        </div>

        <div className="lg:col-span-4 flex flex-col justify-between gap-4 p-5 rounded-[12px] border border-[#252F3D] bg-[#030509]/80">
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#C8A96B]">
              Core Equation
            </div>
            <div className="mt-2 font-mono text-[13px] text-[#F4F3EF] leading-relaxed break-words">
              {scene.formula}
            </div>
          </div>
          <div className="pt-3 border-t border-[#252F3D] flex items-center justify-between text-[11px] font-mono text-[#929CAB] tabular-nums">
            <span>Live FG: {v2Result.finalGrowthFG.toFixed(2)}</span>
            <span>GM: {v2Result.growthMultiplierGM.toFixed(2)}×</span>
          </div>
        </div>
      </div>

      {/* 15-Scene Timeline Selector */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between font-mono text-[11px] text-[#929CAB]">
          <span>Scene Progression (01–15)</span>
          <span>{scene.id} / 15</span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-15 gap-1.5">
          {CINEMATIC_SCENES.map((s) => {
            const active = s.id === scene.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  onChangeSceneId(s.id);
                }}
                title={`${s.code}: ${s.title}`}
                className={`py-2 px-1 rounded-[10px] text-center font-mono text-[11px] border transition-colors ${
                  active
                    ? 'bg-[#315D91] border-[#D9E0E8]/60 text-[#F4F3EF]'
                    : s.id < scene.id
                    ? 'bg-[#080F1D] border-[#C8A96B]/45 text-[#C8A96B]'
                    : 'bg-[#030509] border-[#252F3D] text-[#929CAB] hover:border-[#AAB7C8]/50 hover:text-[#F4F3EF]'
                }`}
              >
                {String(s.id).padStart(2, '0')}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
