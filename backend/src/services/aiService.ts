import OpenAI from 'openai';

const MOCK_MODE = !process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-your-key-here';

const openai = MOCK_MODE ? null : new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface CallAnalysis {
  summary: string;
  greetingScore: number;
  needsDiscoveryScore: number;
  presentationScore: number;
  objectionHandlingScore: number;
  closeAttemptScore: number;
  overallScore: number;
  coachingTips: string[];
}

const MOCK_ANALYSIS: CallAnalysis = {
  summary: 'Agent established rapport quickly and uncovered core customer need within first 2 minutes. Customer expressed price sensitivity. Agent proposed follow-up with specific time commitment.',
  greetingScore: 8,
  needsDiscoveryScore: 7,
  presentationScore: 7,
  objectionHandlingScore: 6,
  closeAttemptScore: 7,
  overallScore: 71,
  coachingTips: [
    'Lead with a value statement before asking qualifying questions',
    'When the customer says "just email me," counter with a specific callback time',
    'Confirm budget range in the needs discovery phase, not after presenting price',
  ],
};

export async function analyzeCall(transcript: string): Promise<CallAnalysis> {
  if (MOCK_MODE || !openai) {
    await new Promise(r => setTimeout(r, 1500));
    return MOCK_ANALYSIS;
  }

  const prompt = `You are a sales call analyst for an insurance agency. Analyze the following call transcript and return a JSON object.

Transcript:
"""
${transcript}
"""

Return ONLY valid JSON in this exact shape:
{
  "summary": "2-3 sentence summary of the call outcome and key moments",
  "greetingScore": <1-10>,
  "needsDiscoveryScore": <1-10>,
  "presentationScore": <1-10>,
  "objectionHandlingScore": <1-10>,
  "closeAttemptScore": <1-10>,
  "overallScore": <0-100>,
  "coachingTips": ["tip 1", "tip 2", "tip 3"]
}

Scoring rubric:
- greetingScore: warm opener, confirmed name/reason, built rapport
- needsDiscoveryScore: uncovered pain points, asked open questions, listened
- presentationScore: matched product to discovered need, clear value prop
- objectionHandlingScore: acknowledged objection, reframed, moved forward
- closeAttemptScore: asked for commitment, set specific next step
- overallScore: weighted average (close and needs_discovery weighted 25% each)`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.3,
  });

  return JSON.parse(response.choices[0].message.content!) as CallAnalysis;
}
