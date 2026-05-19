interface Props { score: number; size?: number; stroke?: number }

function scoreColor(s: number) {
  if (s >= 80) return '#10b981';
  if (s >= 65) return '#f59e0b';
  if (s >= 50) return '#f97316';
  return '#ef4444';
}

function scoreLabel(s: number) {
  if (s >= 80) return 'Excellent';
  if (s >= 65) return 'Good';
  if (s >= 50) return 'Fair';
  return 'Poor';
}

export default function ScoreRing({ score, size = 80, stroke = 6 }: Props) {
  const r = (size - stroke * 2) / 2;
  const cx = size / 2;
  const circumference = 2 * Math.PI * r;
  const progress = (score / 100) * circumference;
  const color = scoreColor(score);

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size}>
        {/* Track ring */}
        <circle
          cx={cx} cy={cx} r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        {/* Progress arc — rotated -90° so it starts at 12 o'clock */}
        <circle
          cx={cx} cy={cx} r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${progress} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cx})`}
          style={{
            transition: 'stroke-dasharray 0.8s ease-out',
            filter: `drop-shadow(0 0 5px ${color}80)`,
          }}
        />
        {/* Score label — no rotation needed since SVG itself isn't rotated */}
        <text
          x={cx}
          y={cx}
          textAnchor="middle"
          dominantBaseline="central"
          style={{
            fill: color,
            fontSize: size * 0.22,
            fontWeight: 800,
            fontFamily: 'inherit',
          }}
        >
          {score}
        </text>
      </svg>
      <span className="text-xs font-semibold" style={{ color }}>{scoreLabel(score)}</span>
    </div>
  );
}
