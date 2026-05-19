import { useQuery } from '@apollo/client';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Lightbulb, FileText, Loader2 } from 'lucide-react';
import { GET_CALL } from '../graphql/queries';
import ScoreBar from '../components/ScoreBar';
import ScoreRing from '../components/ScoreRing';
import AgentAvatar from '../components/AgentAvatar';

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

export default function CallDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, loading } = useQuery(GET_CALL, { variables: { id }, pollInterval: 3000 });
  const call = data?.call;

  if (loading && !call) {
    return (
      <div className="flex items-center justify-center h-64 gap-3" style={{ color: 'var(--text-3)' }}>
        <Loader2 size={20} className="animate-spin" /> Loading call...
      </div>
    );
  }

  if (!call) {
    return (
      <div className="text-center py-20">
        <p style={{ color: 'var(--text-2)' }}>Call not found.</p>
        <Link to="/" className="text-brand-500 text-sm mt-2 inline-block hover:underline">
          ← Back to dashboard
        </Link>
      </div>
    );
  }

  const analyzing = call.status === 'ANALYZING';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/" className="btn-ghost w-9 h-9 flex items-center justify-center rounded-xl">
          <ArrowLeft size={17} />
        </Link>
        <div className="flex items-center gap-3 min-w-0">
          <AgentAvatar name={call.agentName} size={44} />
          <div className="min-w-0">
            <h1 className="text-xl font-bold truncate" style={{ color: 'var(--text-1)' }}>
              {call.customerName}
            </h1>
            <div className="flex items-center flex-wrap gap-x-4 gap-y-0.5 text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
              <span>{call.agentName}</span>
              {call.durationSec && (
                <span className="flex items-center gap-1">
                  <Clock size={11} />{formatDuration(call.durationSec)}
                </span>
              )}
              <span>{new Date(call.startTime).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Analyzing state */}
      {analyzing && (
        <div className="card flex items-center gap-5 py-8 justify-center">
          <div className="relative">
            <div className="w-14 h-14 rounded-full bg-brand-500/15 flex items-center justify-center">
              <Loader2 size={24} className="text-brand-500 animate-spin" />
            </div>
            <div className="absolute inset-0 rounded-full bg-brand-500/10 animate-ping" />
          </div>
          <div>
            <p className="font-semibold text-lg" style={{ color: 'var(--text-1)' }}>Analyzing with AI</p>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>Generating scores and coaching feedback...</p>
          </div>
        </div>
      )}

      {/* Scorecard */}
      {call.score && (
        <div className="grid md:grid-cols-5 gap-4">
          {/* Overall score circle */}
          <div className="md:col-span-2 card flex flex-col items-center justify-center gap-3 py-8">
            <p className="label">Overall Score</p>
            <ScoreRing score={call.score.overall} size={120} stroke={8} />
          </div>

          {/* Category bars */}
          <div className="md:col-span-3 card space-y-4">
            <p className="label mb-1">Scorecard Breakdown</p>
            <ScoreBar label="Greeting & Rapport"   score={call.score.greeting}          delay={0}   />
            <ScoreBar label="Needs Discovery"       score={call.score.needsDiscovery}    delay={80}  />
            <ScoreBar label="Product Presentation"  score={call.score.presentation}      delay={160} />
            <ScoreBar label="Objection Handling"    score={call.score.objectionHandling} delay={240} />
            <ScoreBar label="Close Attempt"         score={call.score.closeAttempt}      delay={320} />
          </div>
        </div>
      )}

      {/* Summary */}
      {call.summary && (
        <div className="card space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-500/15 flex items-center justify-center">
              <FileText size={14} className="text-brand-500" />
            </div>
            <p className="font-semibold" style={{ color: 'var(--text-1)' }}>AI Summary</p>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>{call.summary}</p>
        </div>
      )}

      {/* Coaching tips */}
      {call.score?.coachingTips?.length > 0 && (
        <div className="card space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center">
              <Lightbulb size={14} className="text-amber-500" />
            </div>
            <p className="font-semibold" style={{ color: 'var(--text-1)' }}>Coaching Feedback</p>
          </div>
          <div className="space-y-3">
            {call.score.coachingTips.map((tip: string, i: number) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: 'var(--bg-secondary)' }}>
                <div className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full transcript */}
      {call.transcript && (
        <div className="card space-y-4">
          <p className="label">Full Transcript</p>
          <div
            className="rounded-xl p-4 max-h-96 overflow-y-auto space-y-2 font-mono text-xs"
            style={{ background: 'var(--bg-secondary)' }}
          >
            {call.transcript.split('\n').filter(Boolean).map((line: string, i: number) => (
              <p
                key={i}
                className={`leading-relaxed ${line.startsWith('Agent:') ? 'text-brand-400 font-semibold' : ''}`}
                style={!line.startsWith('Agent:') ? { color: 'var(--text-2)' } : {}}
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
