import { useState, useEffect, useRef } from 'react';
import { useMutation, useApolloClient } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import { Phone, PhoneOff, Mic, MicOff, Zap } from 'lucide-react';
import { START_CALL, APPEND_TRANSCRIPT, END_CALL, GET_CALLS, GET_STATS } from '../graphql/queries';
import AgentAvatar from '../components/AgentAvatar';

const DEMO_CHUNKS = [
  "Agent: Hi, this is Sarah from Insurance Sales Lab, how are you doing today?\n",
  "Customer: Pretty good, a little busy.\n",
  "Agent: I totally understand. I'll keep this quick. You recently requested info about our home coverage — is that right?\n",
  "Customer: Yes, we just bought a house and need to get covered.\n",
  "Agent: Congratulations on the new home! Is this replacing existing coverage or starting fresh?\n",
  "Customer: Starting fresh. We closed last week.\n",
  "Agent: Perfect timing. What's most important to you — price, coverage breadth, or the claims experience?\n",
  "Customer: Honestly the claims experience. We had a nightmare with our last renter's insurance.\n",
  "Agent: That's exactly what I hear from homeowners who've been through that. Our claims team is 24/7, 4.8 satisfaction rating. Let me put together two options. Can I follow up Thursday afternoon?\n",
  "Customer: Thursday works. After 2pm.\n",
  "Agent: Perfect, I'll call at 2:30. Thanks for your time!\n",
];

type Phase = 'setup' | 'active' | 'ending';

export default function ActiveCall() {
  const navigate = useNavigate();
  const apolloClient = useApolloClient();

  const [callId, setCallId]       = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [phase, setPhase]         = useState<Phase>('setup');
  const [elapsed, setElapsed]     = useState(0);
  const [muted, setMuted]         = useState(false);
  const [agentName, setAgentName]     = useState('Sarah Mitchell');
  const [customerName, setCustomerName] = useState('Jennifer Walsh');

  const chunkRef = useRef(0);
  const transcriptRef = useRef<HTMLDivElement>(null);

  const [startCall]       = useMutation(START_CALL);
  const [appendTranscript] = useMutation(APPEND_TRANSCRIPT);
  const [endCall]          = useMutation(END_CALL);

  useEffect(() => {
    if (phase !== 'active') return;
    const t = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'active' || !callId || chunkRef.current >= DEMO_CHUNKS.length) return;
    const delay = 2200 + Math.random() * 900;
    const t = setTimeout(async () => {
      const chunk = DEMO_CHUNKS[chunkRef.current++];
      setTranscript(prev => prev + chunk);
      await appendTranscript({ variables: { id: callId, chunk } });
    }, delay);
    return () => clearTimeout(t);
  }, [phase, callId, transcript, appendTranscript]);

  useEffect(() => {
    transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: 'smooth' });
  }, [transcript]);

  async function handleStart() {
    const { data } = await startCall({ variables: { agentName, customerName } });
    setCallId(data.startCall.id);
    setPhase('active');
    setElapsed(0);
  }

  async function handleEnd() {
    if (!callId) return;
    setPhase('ending');
    const { data } = await endCall({ variables: { id: callId } });
    await apolloClient.refetchQueries({ include: [GET_CALLS, GET_STATS] });
    navigate(`/call/${data.endCall.id}`);
  }

  function fmt(s: number) {
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  /* ── Setup ── */
  if (phase === 'setup') {
    return (
      <div className="max-w-md mx-auto mt-10 space-y-6 animate-fade-in">
        <div>
          <p className="label mb-1">New Call</p>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-1)' }}>Start Recording</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>
            CallJoyna will transcribe in real time and score when you hang up.
          </p>
        </div>

        <div className="card space-y-4">
          <Field label="Agent Name"    value={agentName}    onChange={setAgentName} />
          <Field label="Customer Name" value={customerName} onChange={setCustomerName} />

          {agentName && (
            <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--bg-secondary)' }}>
              <AgentAvatar name={agentName} size={36} />
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>{agentName}</p>
                <p className="text-xs" style={{ color: 'var(--text-3)' }}>calling {customerName || '…'}</p>
              </div>
            </div>
          )}

          <button onClick={handleStart} className="btn-primary w-full flex items-center justify-center gap-2">
            <Zap size={15} fill="currentColor" /> Join & Start Recording
          </button>
        </div>
      </div>
    );
  }

  /* ── Ending / analyzing ── */
  if (phase === 'ending') {
    return (
      <div className="flex flex-col items-center justify-center h-72 gap-5 animate-fade-in">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-brand-500/10 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
          <div className="absolute inset-0 rounded-full border-2 border-brand-500/20 animate-ping" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-lg" style={{ color: 'var(--text-1)' }}>AI Analyzing Call</p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>Generating summary, scores, and coaching feedback…</p>
        </div>
      </div>
    );
  }

  /* ── Active call ── */
  const lines = transcript.split('\n').filter(Boolean);

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      {/* Call bar */}
      <div className="card flex items-center justify-between gap-4 py-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <AgentAvatar name={agentName} size={42} />
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[var(--bg-card)] animate-pulse-slow" />
          </div>
          <div>
            <p className="font-semibold" style={{ color: 'var(--text-1)' }}>
              {agentName} → {customerName}
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-medium text-red-500">LIVE</span>
              <span className="text-xs font-mono font-bold" style={{ color: 'var(--text-2)' }}>{fmt(elapsed)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMuted(m => !m)}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
              muted ? 'bg-red-500/15 text-red-500' : 'btn-ghost'
            }`}
          >
            {muted ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
          <button onClick={handleEnd} className="btn-danger flex items-center gap-2 text-sm">
            <PhoneOff size={14} /> End & Analyze
          </button>
        </div>
      </div>

      {/* Live transcript */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <p className="label">Live Transcript</p>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-3)' }}>
            <Phone size={11} /> {lines.length} lines
          </div>
        </div>

        <div
          ref={transcriptRef}
          className="h-80 overflow-y-auto space-y-2 pr-1"
          style={{ background: 'var(--bg-secondary)', borderRadius: 12, padding: '16px' }}
        >
          {lines.length === 0 ? (
            <div className="flex items-center gap-2 h-full justify-center" style={{ color: 'var(--text-3)' }}>
              <span className="animate-pulse">Waiting for speech…</span>
            </div>
          ) : (
            lines.map((line, i) => {
              const isAgent = line.startsWith('Agent:');
              return (
                <div
                  key={i}
                  className={`flex gap-2 text-sm animate-slide-up ${isAgent ? 'justify-start' : 'justify-end'}`}
                >
                  <p
                    className={`max-w-[80%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                      isAgent
                        ? 'rounded-tl-sm font-medium text-brand-400'
                        : 'rounded-tr-sm'
                    }`}
                    style={{
                      background: isAgent ? 'rgba(59,130,246,0.08)' : 'var(--bg-card)',
                      color: isAgent ? undefined : 'var(--text-2)',
                    }}
                  >
                    {line}
                  </p>
                </div>
              );
            })
          )}
          {lines.length > 0 && (
            <div className="flex gap-1 pl-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="label block mb-1.5">{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)} className="input" placeholder={label} />
    </div>
  );
}
