import { useQuery } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import { Phone, TrendingUp, Calendar, Award, ChevronRight, Zap } from 'lucide-react';
import { GET_CALLS, GET_STATS } from '../graphql/queries';
import CallCard from '../components/CallCard';
import TeamPerformance from '../components/TeamPerformance';

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: callsData, loading } = useQuery(GET_CALLS, { pollInterval: 5000 });
  const { data: statsData } = useQuery(GET_STATS, { pollInterval: 5000 });
  const stats = statsData?.stats;
  const calls = callsData?.calls ?? [];

  return (
    <div className="space-y-10">
      {/* Hero header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="label mb-1">Insurance Sales Lab</p>
          <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-1)' }}>
            Call Intelligence
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-2)' }}>
            Real-time transcription · AI scoring · Agent coaching
          </p>
        </div>
        <button
          onClick={() => navigate('/call/active')}
          className="btn-primary flex items-center gap-2"
        >
          <Zap size={15} fill="currentColor" /> Start Call
        </button>
      </div>

      {/* Stat cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<Phone size={18} />}
            label="Total Calls"
            value={String(stats.totalCalls)}
            sub="all time"
            color="#3b82f6"
          />
          <StatCard
            icon={<TrendingUp size={18} />}
            label="Avg Score"
            value={`${stats.avgScore}`}
            sub="out of 100"
            color={stats.avgScore >= 75 ? '#10b981' : stats.avgScore >= 55 ? '#f59e0b' : '#ef4444'}
            accent
          />
          <StatCard
            icon={<Calendar size={18} />}
            label="Calls Today"
            value={String(stats.callsToday)}
            sub={new Date().toLocaleDateString([], { weekday: 'long' })}
            color="#8b5cf6"
          />
          <StatCard
            icon={<Award size={18} />}
            label="Top Agent"
            value={stats.topAgent.split(' ')[0]}
            sub={stats.topAgent.split(' ').slice(1).join(' ')}
            color="#f59e0b"
          />
        </div>
      )}

      {/* Performance bar */}
      {stats && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-semibold" style={{ color: 'var(--text-1)' }}>Team Performance</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>Average score across {stats.totalCalls} completed calls</p>
            </div>
            <span className="text-2xl font-black" style={{ color: stats.avgScore >= 75 ? '#10b981' : stats.avgScore >= 55 ? '#f59e0b' : '#ef4444' }}>
              {stats.avgScore}<span className="text-sm font-normal" style={{ color: 'var(--text-3)' }}>/100</span>
            </span>
          </div>
          <div className="h-3 rounded-full overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
            <div
              className="h-full rounded-full bg-gradient-brand"
              style={{ width: `${stats.avgScore}%`, transition: 'width 1s ease-out', boxShadow: '0 0 12px rgba(59,130,246,0.5)' }}
            />
          </div>
          <div className="flex justify-between text-xs mt-2" style={{ color: 'var(--text-3)' }}>
            <span>0</span><span>50</span><span>100</span>
          </div>
        </div>
      )}

      {/* Team Performance */}
      <TeamPerformance />

      {/* Calls grid */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-lg" style={{ color: 'var(--text-1)' }}>Recent Calls</h2>
          <span className="text-xs" style={{ color: 'var(--text-3)' }}>{calls.length} calls</span>
        </div>

        {loading && calls.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse h-44" style={{ background: 'var(--bg-secondary)' }} />
            ))}
          </div>
        )}

        {!loading && calls.length === 0 && (
          <div className="card text-center py-16">
            <Phone size={32} className="mx-auto mb-3 opacity-20" />
            <p style={{ color: 'var(--text-2)' }}>No calls yet.</p>
            <button onClick={() => navigate('/call/active')} className="btn-primary mt-4 mx-auto text-sm">
              Start your first call
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {calls.map((call: Parameters<typeof CallCard>[0]['call']) => (
            <CallCard key={call.id} call={call} />
          ))}
        </div>

        {calls.length > 0 && (
          <button
            className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-medium transition-colors hover:bg-[var(--bg-secondary)]"
            style={{ borderColor: 'var(--border)', color: 'var(--text-2)' }}
          >
            View all calls <ChevronRight size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color, accent }: {
  icon: React.ReactNode; label: string; value: string; sub: string; color: string; accent?: boolean;
}) {
  return (
    <div className="card flex items-center gap-4">
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${color}18`, color }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="label">{label}</p>
        <p
          className="text-2xl font-extrabold leading-tight truncate"
          style={{ color: accent ? color : 'var(--text-1)' }}
        >
          {value}
        </p>
        <p className="text-xs truncate" style={{ color: 'var(--text-3)' }}>{sub}</p>
      </div>
    </div>
  );
}
