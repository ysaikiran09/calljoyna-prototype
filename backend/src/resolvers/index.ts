import { store, newId, type CallRow } from '../db/index';
import { analyzeCall } from '../services/aiService';

function mapRow(row: CallRow | undefined) {
  if (!row) return null;
  return {
    id: row.id,
    agentName: row.agent_name,
    customerName: row.customer_name,
    startTime: row.start_time,
    endTime: row.end_time ?? null,
    durationSec: row.duration_sec ?? null,
    status: row.status,
    transcript: row.transcript ?? null,
    summary: row.summary ?? null,
    createdAt: row.created_at,
    score: row.overall_score != null
      ? {
          greeting: row.greeting_score!,
          needsDiscovery: row.needs_discovery_score!,
          presentation: row.presentation_score!,
          objectionHandling: row.objection_handling_score!,
          closeAttempt: row.close_attempt_score!,
          overall: row.overall_score,
          coachingTips: row.coaching_tips ?? [],
        }
      : null,
  };
}

function allCalls(): CallRow[] {
  return Array.from(store.values()).sort(
    (a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime()
  );
}

export const resolvers = {
  Query: {
    calls: () => allCalls().slice(0, 50).map(mapRow),

    call: (_: unknown, { id }: { id: string }) => mapRow(store.get(id)),

    activeCall: () => {
      const row = allCalls().find(c => c.status === 'ACTIVE');
      return row ? mapRow(row) : null;
    },

    stats: () => {
      const completed = allCalls().filter(c => c.status === 'COMPLETED');
      const avgScore = completed.length
        ? Math.round(completed.reduce((s, c) => s + (c.overall_score ?? 0), 0) / completed.length)
        : 0;

      const today = new Date().toISOString().split('T')[0];
      const callsToday = allCalls().filter(c => c.start_time.startsWith(today)).length;

      const agentScores: Record<string, number[]> = {};
      for (const c of completed) {
        if (c.overall_score != null) {
          if (!agentScores[c.agent_name]) agentScores[c.agent_name] = [];
          agentScores[c.agent_name].push(c.overall_score);
        }
      }
      const topAgent = Object.entries(agentScores).sort(
        ([, a], [, b]) => b.reduce((s, v) => s + v, 0) / b.length - a.reduce((s, v) => s + v, 0) / a.length
      )[0]?.[0] ?? 'N/A';

      return { totalCalls: completed.length, avgScore, callsToday, topAgent };
    },

    teamAnalytics: () => {
      const completed = allCalls()
        .filter(c => c.status === 'COMPLETED' && c.overall_score != null);

      if (completed.length === 0) {
        return { agentStats: [], skillGaps: [], scoreTrend: [], improvementAreas: [], totalCalls: 0, avgScore: 0 };
      }

      // ── Agent leaderboard
      const agentMap: Record<string, CallRow[]> = {};
      for (const c of completed) {
        if (!agentMap[c.agent_name]) agentMap[c.agent_name] = [];
        agentMap[c.agent_name].push(c);
      }
      const avg = (arr: (number | null)[]) =>
        arr.filter((v): v is number => v != null).reduce((s, v) => s + v, 0) /
        (arr.filter((v): v is number => v != null).length || 1);

      const agentStats = Object.entries(agentMap)
        .map(([agentName, calls]) => ({
          agentName,
          callCount: calls.length,
          avgScore: Math.round(avg(calls.map(c => c.overall_score))),
          avgGreeting: Math.round(avg(calls.map(c => c.greeting_score)) * 10) / 10,
          avgNeedsDiscovery: Math.round(avg(calls.map(c => c.needs_discovery_score)) * 10) / 10,
          avgPresentation: Math.round(avg(calls.map(c => c.presentation_score)) * 10) / 10,
          avgObjectionHandling: Math.round(avg(calls.map(c => c.objection_handling_score)) * 10) / 10,
          avgCloseAttempt: Math.round(avg(calls.map(c => c.close_attempt_score)) * 10) / 10,
        }))
        .sort((a, b) => b.avgScore - a.avgScore);

      // ── Skill gaps (category averages across all agents, sorted worst→best)
      const CATS = [
        { key: 'greeting',           label: 'Greeting & Rapport',    field: 'greeting_score' as keyof CallRow },
        { key: 'needsDiscovery',     label: 'Needs Discovery',        field: 'needs_discovery_score' as keyof CallRow },
        { key: 'presentation',       label: 'Product Presentation',   field: 'presentation_score' as keyof CallRow },
        { key: 'objectionHandling',  label: 'Objection Handling',     field: 'objection_handling_score' as keyof CallRow },
        { key: 'closeAttempt',       label: 'Close Attempt',          field: 'close_attempt_score' as keyof CallRow },
      ];
      const skillGaps = CATS
        .map(cat => ({
          key: cat.key,
          category: cat.label,
          avg: Math.round(avg(completed.map(c => c[cat.field] as number | null)) * 10) / 10,
        }))
        .sort((a, b) => a.avg - b.avg);

      // ── Score trend (last 10 calls, oldest first)
      const ADVICE: Record<string, string> = {
        greeting:          'Start with the customer\'s name and a specific reason for calling — generic openers lose attention in the first 10 seconds.',
        needsDiscovery:    'Ask at least 2 open-ended questions before presenting any product. Agents who discover budget and pain point upfront close 40% more.',
        presentation:      'Tie every feature to the specific need the customer just shared. Don\'t recite the product — mirror the problem back.',
        objectionHandling: 'Acknowledge the objection first ("That\'s fair") before responding. Jumping straight to rebuttal raises resistance.',
        closeAttempt:      'Always end with a specific next step — a date, a time, a concrete action. "I\'ll follow up" is not a close.',
      };
      const scoreTrend = [...completed]
        .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
        .slice(-10)
        .map((c, i) => ({
          label: `Call ${i + 1}`,
          score: c.overall_score!,
          agentName: c.agent_name.split(' ')[0],
        }));

      // ── Improvement areas = skill gaps with avg < 7.5
      const improvementAreas = skillGaps
        .filter(g => g.avg < 7.5)
        .map(g => ({ category: g.category, avg: g.avg, advice: ADVICE[g.key] ?? '' }));

      const totalCalls = completed.length;
      const avgScore = Math.round(avg(completed.map(c => c.overall_score)));

      return { agentStats, skillGaps, scoreTrend, improvementAreas, totalCalls, avgScore };
    },
  },

  Mutation: {
    startCall: (_: unknown, { agentName, customerName }: { agentName: string; customerName: string }) => {
      const id = newId();
      const now = new Date().toISOString();
      const row: CallRow = {
        id, agent_name: agentName, customer_name: customerName,
        start_time: now, end_time: null, duration_sec: null,
        status: 'ACTIVE', transcript: null, summary: null,
        greeting_score: null, needs_discovery_score: null, presentation_score: null,
        objection_handling_score: null, close_attempt_score: null, overall_score: null,
        coaching_tips: [], created_at: now,
      };
      store.set(id, row);
      return mapRow(row);
    },

    appendTranscript: (_: unknown, { id, chunk }: { id: string; chunk: string }) => {
      const row = store.get(id);
      if (!row) throw new Error('Call not found');
      row.transcript = (row.transcript ?? '') + chunk;
      return mapRow(row);
    },

    endCall: async (_: unknown, { id }: { id: string }) => {
      const row = store.get(id);
      if (!row) throw new Error('Call not found');

      const endTime = new Date().toISOString();
      const durationSec = Math.round(
        (new Date(endTime).getTime() - new Date(row.start_time).getTime()) / 1000
      );

      row.status = 'ANALYZING';
      row.end_time = endTime;
      row.duration_sec = durationSec;

      const analysis = await analyzeCall(row.transcript ?? 'No transcript recorded.');

      row.status = 'COMPLETED';
      row.summary = analysis.summary;
      row.greeting_score = analysis.greetingScore;
      row.needs_discovery_score = analysis.needsDiscoveryScore;
      row.presentation_score = analysis.presentationScore;
      row.objection_handling_score = analysis.objectionHandlingScore;
      row.close_attempt_score = analysis.closeAttemptScore;
      row.overall_score = analysis.overallScore;
      row.coaching_tips = analysis.coachingTips;

      return mapRow(row);
    },
  },
};
