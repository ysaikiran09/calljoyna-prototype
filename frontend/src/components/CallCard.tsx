import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import AgentAvatar from './AgentAvatar';
import ScoreRing from './ScoreRing';

interface Call {
  id: string;
  agentName: string;
  customerName: string;
  startTime: string;
  durationSec?: number | null;
  status: string;
  summary?: string | null;
  score?: { overall: number } | null;
}

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE:     'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30',
    ANALYZING:  'bg-amber-500/15 text-amber-500 border border-amber-500/30',
    COMPLETED:  'bg-[var(--bg-secondary)] text-[var(--text-3)] border border-[var(--border)]',
  };
  const label: Record<string, string> = { ACTIVE: '● Live', ANALYZING: '⟳ Analyzing', COMPLETED: 'Completed' };
  return (
    <span className={`badge text-[11px] ${map[status] ?? map.COMPLETED}`}>
      {label[status] ?? status}
    </span>
  );
}

export default function CallCard({ call }: { call: Call }) {
  return (
    <Link
      to={`/call/${call.id}`}
      className="card card-hover flex flex-col gap-4 animate-slide-up"
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <AgentAvatar name={call.agentName} size={40} />
          <div className="min-w-0">
            <p className="font-semibold truncate" style={{ color: 'var(--text-1)' }}>{call.customerName}</p>
            <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-3)' }}>{call.agentName}</p>
          </div>
        </div>
        {call.score
          ? <ScoreRing score={call.score.overall} size={60} stroke={5} />
          : <StatusBadge status={call.status} />
        }
      </div>

      {/* Summary snippet */}
      {call.summary && (
        <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--text-2)' }}>
          {call.summary}
        </p>
      )}

      {/* Bottom row */}
      <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]">
        <span className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-3)' }}>
          <Clock size={11} />
          {call.durationSec ? formatDuration(call.durationSec) : '—'}
        </span>
        {call.score && <StatusBadge status={call.status} />}
        <span className="text-xs" style={{ color: 'var(--text-3)' }}>
          {new Date(call.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </Link>
  );
}
