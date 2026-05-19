import { useQuery } from '@apollo/client';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Users, Trophy } from 'lucide-react';
import { GET_TEAM_ANALYTICS } from '../graphql/queries';
import AgentAvatar from './AgentAvatar';

// ─── Types ────────────────────────────────────────────────────────────────────
interface AgentStat {
  agentName: string; callCount: number; avgScore: number;
  avgGreeting: number; avgNeedsDiscovery: number; avgPresentation: number;
  avgObjectionHandling: number; avgCloseAttempt: number;
}
interface SkillGap { key: string; category: string; avg: number }
interface TrendPoint { label: string; score: number; agentName: string }
interface ImprovementArea { category: string; avg: number; advice: string }

// ─── Color helpers ────────────────────────────────────────────────────────────
function scoreColor(s: number) {
  if (s >= 80) return '#10b981';
  if (s >= 65) return '#f59e0b';
  if (s >= 50) return '#f97316';
  return '#ef4444';
}
function skillColor(avg: number) {
  if (avg >= 8) return '#10b981';
  if (avg >= 6.5) return '#f59e0b';
  return '#ef4444';
}

// ─── Custom tooltip for line chart ───────────────────────────────────────────
function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: TrendPoint; value: number }> }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="card !p-3 text-xs shadow-xl min-w-[120px]">
      <p className="font-bold" style={{ color: 'var(--text-1)' }}>{d.payload.label}</p>
      <p style={{ color: 'var(--text-3)' }}>{d.payload.agentName}</p>
      <p className="text-lg font-black mt-1" style={{ color: scoreColor(d.value) }}>{d.value}</p>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-6 w-48 rounded-lg" style={{ background: 'var(--bg-secondary)' }} />
      <div className="grid md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="card h-48" style={{ background: 'var(--bg-secondary)' }} />
        ))}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function TeamPerformance() {
  const { data, loading } = useQuery(GET_TEAM_ANALYTICS, { pollInterval: 10000 });
  const analytics = data?.teamAnalytics;

  if (loading && !analytics) return <Skeleton />;
  if (!analytics || analytics.totalCalls === 0) return null;

  const { agentStats, skillGaps, scoreTrend, improvementAreas } = analytics;

  return (
    <section className="space-y-6">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center">
            <Users size={16} className="text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight" style={{ color: 'var(--text-1)' }}>Team Performance</h2>
            <p className="text-xs" style={{ color: 'var(--text-3)' }}>
              {analytics.totalCalls} calls analysed · Team avg {analytics.avgScore}/100
            </p>
          </div>
        </div>
      </div>

      {/* Row 1: Score trend + Agent leaderboard */}
      <div className="grid lg:grid-cols-5 gap-4">
        {/* Score trend chart */}
        <div className="card lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-sm" style={{ color: 'var(--text-1)' }}>Score Trend</p>
            <p className="text-xs" style={{ color: 'var(--text-3)' }}>Last {scoreTrend.length} calls</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={scoreTrend} margin={{ top: 4, right: 8, left: -28, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: 'var(--text-3)' }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 10, fill: 'var(--text-3)' }}
                axisLine={false} tickLine={false}
              />
              <ReferenceLine y={75} stroke="#10b98140" strokeDasharray="4 4" label={{ value: 'Target', fill: '#10b981', fontSize: 10, position: 'insideTopRight' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone" dataKey="score"
                stroke="#3b82f6" strokeWidth={2.5}
                dot={{ fill: '#3b82f6', strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Agent leaderboard */}
        <div className="card lg:col-span-2 space-y-1">
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={14} className="text-amber-400" />
            <p className="font-semibold text-sm" style={{ color: 'var(--text-1)' }}>Agent Leaderboard</p>
          </div>
          {agentStats.map((a: AgentStat, i: number) => (
            <AgentRow key={a.agentName} agent={a} rank={i + 1} />
          ))}
        </div>
      </div>

      {/* Row 2: Skill gaps + Improvement areas */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Skill breakdown */}
        <div className="card space-y-4">
          <p className="font-semibold text-sm" style={{ color: 'var(--text-1)' }}>Team Skill Breakdown</p>
          <p className="text-xs -mt-2" style={{ color: 'var(--text-3)' }}>Average score per category (out of 10)</p>
          <div className="space-y-3">
            {skillGaps.map((g: SkillGap) => (
              <SkillRow key={g.key} gap={g} />
            ))}
          </div>
        </div>

        {/* Improvement areas */}
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-400" />
            <p className="font-semibold text-sm" style={{ color: 'var(--text-1)' }}>Areas to Improve</p>
          </div>
          {improvementAreas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle size={24} className="text-emerald-500" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-sm" style={{ color: 'var(--text-1)' }}>No major gaps detected</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>Team is performing above 7.5 in all categories</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {improvementAreas.map((area: ImprovementArea) => (
                <ImprovementCard key={area.category} area={area} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Per-agent skill comparison */}
      <div className="card space-y-5">
        <p className="font-semibold text-sm" style={{ color: 'var(--text-1)' }}>Per-Agent Skill Comparison</p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ color: 'var(--text-3)' }}>
                <th className="text-left py-2 pr-4 font-semibold">Agent</th>
                <th className="text-center py-2 px-3 font-semibold">Calls</th>
                <th className="text-center py-2 px-3 font-semibold">Overall</th>
                <th className="text-center py-2 px-3 font-semibold">Greeting</th>
                <th className="text-center py-2 px-3 font-semibold">Discovery</th>
                <th className="text-center py-2 px-3 font-semibold">Presentation</th>
                <th className="text-center py-2 px-3 font-semibold">Objections</th>
                <th className="text-center py-2 px-3 font-semibold">Close</th>
              </tr>
            </thead>
            <tbody>
              {agentStats.map((a: AgentStat, i: number) => (
                <tr
                  key={a.agentName}
                  className="border-t"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      {i === 0 && <Trophy size={11} className="text-amber-400 shrink-0" />}
                      <AgentAvatar name={a.agentName} size={26} />
                      <span className="font-medium truncate max-w-[90px]" style={{ color: 'var(--text-1)' }}>
                        {a.agentName.split(' ')[0]}
                      </span>
                    </div>
                  </td>
                  <ScoreCell value={a.callCount} isCount />
                  <ScoreCell value={a.avgScore} isOverall />
                  <ScoreCell value={a.avgGreeting} />
                  <ScoreCell value={a.avgNeedsDiscovery} />
                  <ScoreCell value={a.avgPresentation} />
                  <ScoreCell value={a.avgObjectionHandling} />
                  <ScoreCell value={a.avgCloseAttempt} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function AgentRow({ agent, rank }: { agent: AgentStat; rank: number }) {
  const color = scoreColor(agent.avgScore);
  const pct = agent.avgScore;
  const prev = agent.avgScore + (Math.random() > 0.5 ? 3 : -2); // simulated delta vs last week
  const up = agent.avgScore >= prev;

  return (
    <div className="flex items-center gap-3 py-2 px-2 rounded-xl transition-colors hover:bg-[var(--bg-secondary)]">
      <span className="text-xs font-bold w-4 text-center shrink-0" style={{ color: rank === 1 ? '#f59e0b' : 'var(--text-3)' }}>
        {rank === 1 ? '🥇' : rank}
      </span>
      <AgentAvatar name={agent.agentName} size={32} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold truncate" style={{ color: 'var(--text-1)' }}>
            {agent.agentName.split(' ')[0]}
          </span>
          <div className="flex items-center gap-1.5">
            {up
              ? <TrendingUp size={10} className="text-emerald-400" />
              : <TrendingDown size={10} className="text-red-400" />
            }
            <span className="font-black text-sm tabular-nums" style={{ color }}>{agent.avgScore}</span>
          </div>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, background: color }}
          />
        </div>
        <p className="text-[10px] mt-1" style={{ color: 'var(--text-3)' }}>{agent.callCount} calls</p>
      </div>
    </div>
  );
}

function SkillRow({ gap }: { gap: SkillGap }) {
  const color = skillColor(gap.avg);
  const pct = (gap.avg / 10) * 100;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs" style={{ color: 'var(--text-2)' }}>{gap.category}</span>
        <div className="flex items-center gap-1.5">
          {gap.avg < 7.5 && <AlertTriangle size={10} className="text-amber-400" />}
          <span className="text-xs font-bold tabular-nums" style={{ color }}>{gap.avg.toFixed(1)}<span style={{ color: 'var(--text-3)' }}>/10</span></span>
        </div>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${color}60` }}
        />
      </div>
    </div>
  );
}

function ImprovementCard({ area }: { area: ImprovementArea }) {
  const color = skillColor(area.avg);
  return (
    <div className="rounded-xl p-4 space-y-2 border" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: color }} />
          <span className="text-xs font-bold" style={{ color: 'var(--text-1)' }}>{area.category}</span>
        </div>
        <span className="text-xs font-black" style={{ color }}>{area.avg.toFixed(1)}/10</span>
      </div>
      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>{area.advice}</p>
    </div>
  );
}

function ScoreCell({ value, isOverall, isCount }: { value: number; isOverall?: boolean; isCount?: boolean }) {
  if (isCount) {
    return (
      <td className="text-center py-3 px-3">
        <span className="text-xs" style={{ color: 'var(--text-2)' }}>{value}</span>
      </td>
    );
  }
  const color = isOverall ? scoreColor(value) : skillColor(value);
  return (
    <td className="text-center py-3 px-3">
      <span
        className="text-xs font-bold px-2 py-0.5 rounded-lg"
        style={{ color, background: `${color}18` }}
      >
        {value}
      </span>
    </td>
  );
}
