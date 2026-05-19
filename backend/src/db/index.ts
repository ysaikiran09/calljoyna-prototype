import { v4 as uuidv4 } from 'uuid';

export interface CallRow {
  id: string;
  agent_name: string;
  customer_name: string;
  start_time: string;
  end_time: string | null;
  duration_sec: number | null;
  status: string;
  transcript: string | null;
  summary: string | null;
  greeting_score: number | null;
  needs_discovery_score: number | null;
  presentation_score: number | null;
  objection_handling_score: number | null;
  close_attempt_score: number | null;
  overall_score: number | null;
  coaching_tips: string[];
  created_at: string;
}

// In-memory store — seeded at startup
export const store = new Map<string, CallRow>();

export function newId() { return uuidv4(); }

export function initDB() {
  console.log('In-memory store ready');
}
