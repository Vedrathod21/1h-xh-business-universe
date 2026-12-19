interface SliderFieldProps {
  id: string;
  label: string;
  symbol?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  hint?: string;
  accent?: 'blue' | 'gold';
  onChange: (value: number) => void;
}

export function SliderField({
  id,
  label,
  symbol,
  value,
  min = 0,
  max = 100,
  step = 1,
  suffix = '%',
  hint,
  accent = 'blue',
  onChange,
}: SliderFieldProps) {
  const displayValue = step < 1 ? value.toFixed(2) : Math.round(value).toString();
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[12px] font-medium text-[#D9E0E8] flex items-center gap-1.5 truncate"
        >
          {symbol && (
            <span className="font-mono text-[11px] font-medium text-[#C8A96B] shrink-0">
              {symbol}
            </span>
          )}
          <span className="truncate">{label}</span>
        </label>
        <span className="font-mono text-[12px] font-medium tabular-nums text-[#F4F3EF] shrink-0">
          {displayValue}
          {suffix}
        </span>
      </div>
      <div className="relative flex items-center">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className={`w-full xh-slider ${accent === 'gold' ? 'xh-slider-gold' : ''}`}
          style={{
            background: `linear-gradient(to right, ${
              accent === 'gold' ? '#C8A96B' : '#315D91'
            } 0%, ${accent === 'gold' ? '#C8A96B' : '#315D91'} ${pct}%, #1A2436 ${pct}%, #1A2436 100%)`,
          }}
        />
      </div>
      {hint && <p className="text-[11px] text-[#929CAB] leading-snug">{hint}</p>}
    </div>
  );
}
