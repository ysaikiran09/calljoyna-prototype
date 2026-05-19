interface Props { label: string; score: number; max?: number; delay?: number }

function barColor(pct: number) {
  if (pct >= 75) return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]';
  if (pct >= 55) return 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]';
  return 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]';
}

function textColor(pct: number) {
  if (pct >= 75) return 'text-emerald-500';
  if (pct >= 55) return 'text-amber-500';
  return 'text-red-500';
}

export default function ScoreBar({ label, score, max = 10, delay = 0 }: Props) {
  const pct = (score / max) * 100;

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium" style={{ color: 'var(--text-2)' }}>{label}</span>
        <span className={`text-sm font-bold tabular-nums ${textColor(pct)}`}>
          {score}<span style={{ color: 'var(--text-3)', fontWeight: 400 }}>/{max}</span>
        </span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
        <div
          className={`h-full rounded-full ${barColor(pct)}`}
          style={{
            width: `${pct}%`,
            transition: `width 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}ms`,
          }}
        />
      </div>
    </div>
  );
}
