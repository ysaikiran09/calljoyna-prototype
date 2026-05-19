const COLORS = [
  ['#7c3aed', '#4c1d95'], // violet
  ['#2563eb', '#1e3a8a'], // blue
  ['#059669', '#064e3b'], // emerald
  ['#d97706', '#78350f'], // amber
  ['#db2777', '#831843'], // pink
  ['#0891b2', '#164e63'], // cyan
  ['#7c3aed', '#4c1d95'], // violet again
];

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

function colorIndex(name: string) {
  let hash = 0;
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) % COLORS.length;
  return hash;
}

export default function AgentAvatar({ name, size = 36 }: { name: string; size?: number }) {
  const [from, to] = COLORS[colorIndex(name)];
  return (
    <div
      style={{
        width: size, height: size,
        background: `linear-gradient(135deg, ${from}, ${to})`,
        borderRadius: size * 0.3,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 2px 8px ${from}50`,
      }}
    >
      <span style={{ color: 'white', fontSize: size * 0.35, fontWeight: 800, letterSpacing: '-0.02em' }}>
        {initials(name)}
      </span>
    </div>
  );
}
