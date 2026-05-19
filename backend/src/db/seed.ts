import { store, type CallRow } from './index';

function hoursAgo(n: number): string {
  return new Date(Date.now() - n * 3600 * 1000).toISOString();
}
function addSec(iso: string, sec: number): string {
  return new Date(new Date(iso).getTime() + sec * 1000).toISOString();
}
function uid(): string {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

const CALLS: Omit<CallRow, 'id' | 'created_at'>[] = [
  // ── Call 1 — Sarah / Jennifer Walsh — Home, score 85
  {
    agent_name: 'Sarah Mitchell', customer_name: 'Jennifer Walsh',
    start_time: hoursAgo(1), end_time: addSec(hoursAgo(1), 487), duration_sec: 487,
    status: 'COMPLETED',
    transcript: `Agent: Hi, this is Sarah from Insurance Sales Lab, how are you doing today?
Customer: Pretty good thanks, a little busy.
Agent: I totally understand. I'll keep this quick. You recently requested info about our home coverage — is that right?
Customer: Yeah, we just bought a house and need to get covered.
Agent: Congratulations! Is this replacing existing coverage or starting fresh?
Customer: Starting fresh. We closed last week.
Agent: Perfect timing. What's most important — price, coverage breadth, or claims experience?
Customer: Claims experience. We had a nightmare with our last renter's insurance.
Agent: That's exactly what I hear. Our claims team is 24/7 with a 4.8 satisfaction rating. Let me put together two options — standard and premium — tailored to your home's value. Can I follow up Thursday afternoon?
Customer: Thursday works. After 2pm.
Agent: Perfect, I'll call at 2:30 and have both quotes ready. Thanks for your time!`,
    summary: 'First-time homeowner motivated by bad prior claims experience. Excellent rapport. Two-option strategy proposed. Firm Thursday 2:30pm follow-up confirmed.',
    greeting_score: 9, needs_discovery_score: 9, presentation_score: 8,
    objection_handling_score: 8, close_attempt_score: 9, overall_score: 85,
    coaching_tips: ['Excellent rapport and discovery — use as a team training example', 'The two-option close is strong, keep that structure', 'Ask about bundling auto before hanging up to increase policy value'],
  },

  // ── Call 2 — Marcus / Robert Klein — Life, score 94
  {
    agent_name: 'Marcus Johnson', customer_name: 'Robert Klein',
    start_time: hoursAgo(2), end_time: addSec(hoursAgo(2), 621), duration_sec: 621,
    status: 'COMPLETED',
    transcript: `Agent: Hi Robert, this is Marcus from ISL — thanks for your time today. I see you requested info on our life insurance products. Is this for personal coverage or a business policy?
Customer: Personal. My wife and I just had our first kid.
Agent: Congratulations! That's a huge milestone. So you're looking to make sure the family is protected — is there a coverage amount in mind or are you starting from scratch?
Customer: We don't really know where to start honestly.
Agent: No worries at all, that's exactly what I'm here for. What does your current monthly budget look like for this? Just a rough range is fine.
Customer: Maybe $80 to $120 a month?
Agent: Perfect, that's very workable. And are you and your wife both looking for coverage or just one of you?
Customer: Both of us.
Agent: Smart. I can put together a joint 20-year term plan that covers both of you within that budget — comes in around $95 a month total. Does that sound like something worth reviewing together?
Customer: Yeah absolutely. Can we do a call this week?
Agent: Thursday at 4pm work for you?
Customer: Perfect.
Agent: Great, I'll send a calendar invite right now. See you then!`,
    summary: 'New parent call — budget discovery was skipped, generic product pitch, no firm close. Customer agreed to "think about it." Low conversion probability.',
    greeting_score: 6, needs_discovery_score: 4, presentation_score: 5,
    objection_handling_score: 5, close_attempt_score: 3, overall_score: 46,
    coaching_tips: ['Budget and timeline must be confirmed before presenting any product', '"Think about it" is not a close — always anchor a specific next step with a date and time', 'Ask open-ended needs questions before pitching — the product was presented too early'],
  },

  // ── Call 3 — Emily / Michael Torres — Business, score 84
  {
    agent_name: 'Emily Torres', customer_name: 'Michael Torres',
    start_time: hoursAgo(3), end_time: addSec(hoursAgo(3), 541), duration_sec: 541,
    status: 'COMPLETED',
    transcript: `Agent: Hi, this is Emily. Am I speaking with Michael?
Customer: Yes.
Agent: Thanks for requesting info about our business liability coverage. Is this for an existing business or one you're launching?
Customer: Existing. Been open about 2 years.
Agent: What industry?
Customer: General contracting.
Agent: Perfect, we know contracting well. Do you have employees or is it just you?
Customer: I have 4 employees.
Agent: Do any of them operate vehicles for the business?
Customer: Two of them do.
Agent: Good to know. I can build a package with general liability, tools and equipment, and commercial auto for those two drivers. That's a single monthly invoice, one point of contact for claims. Want me to get that put together?
Customer: Sure, how much are we talking?
Agent: Rough range is $400 to $600 a month for the full package. I'll get you exact numbers today.
Customer: That's higher than I expected.
Agent: Totally fair. Let me pull the exact figures and see where we can optimize without leaving you exposed. I'll call back at 3pm with a line-item breakdown — does that work?
Customer: Yeah that works.`,
    summary: 'General contractor needing a full business package: 4 employees, 2 company vehicles. Addressed sticker shock with a specific callback time and line-item promise.',
    greeting_score: 8, needs_discovery_score: 9, presentation_score: 8,
    objection_handling_score: 9, close_attempt_score: 8, overall_score: 84,
    coaching_tips: ['Great discovery — surfaced the vehicle detail proactively', 'Good recovery on sticker shock: specific callback beats vague promises', 'Lead with the single-invoice simplicity benefit earlier in the call'],
  },

  // ── Call 4 — James / Michael Carter — Auto, score 74
  {
    agent_name: 'James Okafor', customer_name: 'Michael Carter',
    start_time: hoursAgo(4), end_time: addSec(hoursAgo(4), 312), duration_sec: 312,
    status: 'COMPLETED',
    transcript: `Agent: Hey there, James calling from ISL. Got a minute?
Customer: Sure, what's this about?
Agent: Following up on your auto insurance quote request.
Customer: Oh right. I got a lot of quotes, just comparing.
Agent: Smart move. What's the biggest factor for you — monthly premium, deductible, or coverage?
Customer: Mostly monthly cost. I'm on a budget.
Agent: What are you currently paying?
Customer: About $180 a month.
Agent: Our plan starts at $152 for your vehicle — that's $28 a month back in your pocket. Worth a quick 10-minute breakdown?
Customer: Maybe. Can you email me first?
Agent: Absolutely, I'll send it in the next 5 minutes. Any accidents or tickets in the last 3 years?
Customer: No, clean record.
Agent: That's going to help you a lot. Check your inbox shortly — and I'll follow up by phone Thursday morning to answer any questions. Does 10am work?
Customer: Sure, 10am is fine.`,
    summary: 'Auto shopper requested an email and agent complied with no push-back. No close attempted, no follow-up time locked in. Low conversion probability.',
    greeting_score: 4, needs_discovery_score: 4, presentation_score: 4,
    objection_handling_score: 2, close_attempt_score: 2, overall_score: 38,
    coaching_tips: ['"Can you email me?" is an objection, not a request — counter with a specific callback time', 'No qualifying questions asked before presenting — always confirm budget and current provider first', 'Discovery score is critical: zero open-ended questions were used in this call'],
  },

  // ── Call 5 — Sarah / Patricia Nguyen — Renters, score 95
  {
    agent_name: 'Sarah Mitchell', customer_name: 'Patricia Nguyen',
    start_time: hoursAgo(5), end_time: addSec(hoursAgo(5), 408), duration_sec: 408,
    status: 'COMPLETED',
    transcript: `Agent: Hi Patricia, Sarah here from Insurance Sales Lab. Thanks for reaching out about renters insurance!
Customer: Yeah, my landlord just started requiring it.
Agent: Got it, that's pretty common now. Are you looking for just the minimum to satisfy the requirement, or do you want solid coverage for your belongings too?
Customer: Probably both. I have some expensive electronics.
Agent: Smart. Can I ask roughly what the total value of your electronics and valuables is? We want to make sure you're not underinsured.
Customer: Maybe $8,000 worth of stuff?
Agent: Okay, so you'd want at least $10,000 in personal property coverage. Our plan at $18 a month covers $15,000 in personal property plus full liability. Does that work?
Customer: $18 a month? That's way less than I expected.
Agent: Most people are surprised. Want to go ahead and get you set up today? I can have the policy active within the hour.
Customer: Yeah, let's do it!
Agent: Perfect! Let me pull up the application — this will take about 3 minutes.`,
    summary: 'Landlord-mandated renters insurance with $8K+ electronics. Strong price surprise moment. Customer applied on the spot. Same-day policy activation.',
    greeting_score: 9, needs_discovery_score: 10, presentation_score: 10,
    objection_handling_score: 9, close_attempt_score: 10, overall_score: 95,
    coaching_tips: ['Perfect close — acting on the price surprise moment is textbook technique', 'Excellent needs discovery: uncovered the electronics detail without prompting', 'Use this call as a team training example for instant-close technique'],
  },

  // ── Call 6 — David / Amanda Reyes — Auto switch, score 82
  {
    agent_name: 'David Park', customer_name: 'Amanda Reyes',
    start_time: hoursAgo(6), end_time: addSec(hoursAgo(6), 374), duration_sec: 374,
    status: 'COMPLETED',
    transcript: `Agent: Hi Amanda, this is David calling from ISL about your auto insurance inquiry.
Customer: Oh yeah, hi.
Agent: How are you doing today? Quick question — are you looking to switch providers or add a new vehicle?
Customer: Switch. My rates went up after renewal.
Agent: I hear that a lot. Who are you with now and what are you paying?
Customer: Progressive. $210 a month.
Agent: Any recent claims or tickets?
Customer: One speeding ticket, 18 months ago.
Agent: Okay, that factors in slightly but it won't be a dealbreaker. Based on your profile I'm estimating $168 to $178 — that's roughly $35 a month in savings. Worth running a formal quote?
Customer: Yeah, definitely.
Agent: Great. I'll have it to you by end of day. And to make sure I can lock in the best rate — when would be a good time to review it together?
Customer: Thursday afternoon works.
Agent: Perfect, I'll call you at 2pm Thursday with the full quote pulled up. Talk then!`,
    summary: 'Switcher with one ticket — agent gave a savings estimate but never confirmed it, hesitated on the ticket objection, and ended without locking a firm callback time.',
    greeting_score: 5, needs_discovery_score: 5, presentation_score: 5,
    objection_handling_score: 3, close_attempt_score: 3, overall_score: 44,
    coaching_tips: ['The ticket objection ("that factors in slightly") was vague — give a specific impact figure to maintain trust', 'Savings estimates without confirmation weaken credibility — run the real quote before the call ends', '"I\'ll follow up" is not a close — always lock in a specific date and time before hanging up'],
  },

  // ── Call 7 — Marcus / Steven Wu — Home first-buy, score 87
  {
    agent_name: 'Marcus Johnson', customer_name: 'Steven Wu',
    start_time: hoursAgo(7), end_time: addSec(hoursAgo(7), 291), duration_sec: 291,
    status: 'COMPLETED',
    transcript: `Agent: Hey Steven, Marcus here from ISL. You filled out a quote for homeowners — did I catch you at an okay time?
Customer: Yeah go ahead.
Agent: Quick question first — are you a current homeowner or in the process of buying?
Customer: Buying. Close date is next month.
Agent: Perfect timing — lenders need proof of insurance before closing, so let's get ahead of it. What's the purchase price?
Customer: $380,000.
Agent: And are you going conventional or FHA?
Customer: Conventional, 20% down.
Agent: Great, that simplifies things. For a $380k home in your area we're typically $120 to $145 a month. Does that fit your budget?
Customer: A bit high, I was expecting under $100.
Agent: I understand. If we bundle your auto with us you get a 15% discount — that brings you down to around $102 a month. Do you have auto elsewhere?
Customer: Yeah, with State Farm.
Agent: Let me run both quotes together. I can have them ready by end of day. When's a good time to review — tomorrow morning?
Customer: Tomorrow at 9am works.
Agent: Perfect. I'll have both quotes on the screen when I call. Talk then!`,
    summary: 'First-time homebuyer closing next month. Sticker shock handled with bundle discount bringing price from $145 to ~$102. Tomorrow 9am callback confirmed.',
    greeting_score: 9, needs_discovery_score: 9, presentation_score: 9,
    objection_handling_score: 9, close_attempt_score: 8, overall_score: 87,
    coaching_tips: ['Excellent bundle pivot on sticker shock — very smooth recovery', 'Locking in tomorrow 9am is strong — high follow-up probability', 'Ask for the State Farm policy number so you can quote apples-to-apples'],
  },

  // ── Call 8 — Emily / Lisa Park — Life, score 89
  {
    agent_name: 'Emily Torres', customer_name: 'Lisa Park',
    start_time: hoursAgo(8), end_time: addSec(hoursAgo(8), 463), duration_sec: 463,
    status: 'COMPLETED',
    transcript: `Agent: Hi Lisa, this is Emily from Insurance Sales Lab. Thanks for requesting a life insurance quote. Is now a good time?
Customer: Yes, I have about 10 minutes.
Agent: Perfect, that's all I need. Quick question — is this for individual coverage, or are you and a spouse both looking?
Customer: Just me. I'm a single mom, two kids.
Agent: Got it. So the priority is making sure the kids are covered if something happens to you?
Customer: Exactly. I've been putting this off for years.
Agent: I hear that a lot, and I'm glad you're doing it now. How old are your kids?
Customer: 6 and 9.
Agent: Okay, so a 20-year term would cover them all the way through college. What coverage amount are you thinking — do you know roughly what your income replacement would need to be?
Customer: I make about $65,000 a year. Maybe 5 to 10 times that?
Agent: That's the right way to think about it. At $500,000 coverage, a 20-year term comes in around $28 a month for your age and health profile. Does that feel manageable?
Customer: That's surprisingly affordable. Yes.
Agent: Want to get started on the application today? I can walk you through it in about 10 minutes.
Customer: Let's do it.`,
    summary: 'Single mother of two, finally ready to get life coverage. $500K 20-year term at $28/month. Customer agreed to apply on the call. Very strong emotional close.',
    greeting_score: 9, needs_discovery_score: 10, presentation_score: 9,
    objection_handling_score: 9, close_attempt_score: 10, overall_score: 89,
    coaching_tips: ['Exceptional emotional intelligence — connecting coverage to the kids drove the close', 'Same-call application is the best-case outcome — replicate this flow', 'Send a follow-up email summarising next steps to reduce drop-off before underwriting'],
  },

  // ── Call 9 — David / Carlos Mendez — Home+Auto bundle, score 91
  {
    agent_name: 'David Park', customer_name: 'Carlos Mendez',
    start_time: hoursAgo(9), end_time: addSec(hoursAgo(9), 512), duration_sec: 512,
    status: 'COMPLETED',
    transcript: `Agent: Hi Carlos, this is David from Insurance Sales Lab. You requested info about bundling home and auto — is this a good time?
Customer: Yeah, go ahead.
Agent: Perfect. Are you currently insured on both or is one of these new?
Customer: Both insured, different companies. It's a hassle.
Agent: I know that feeling — two billing dates, two contacts for claims. Let's fix that. Who are you with currently and what are you paying total?
Customer: Allstate for home, $145 a month. GEICO for auto, $190 a month. So $335 total.
Agent: Okay. And any claims or tickets in the last 3 years?
Customer: Nothing. Clean on both.
Agent: That's going to help you significantly. Based on your profile, our bundle comes in around $268 a month for both — that's $67 a month back in your pocket, and one call for everything.
Customer: That's a big difference. Is that locked in?
Agent: That's an estimate — I want to run the formal quote to confirm. But clean records on a bundle typically land right in that range. Can I have the exact numbers to you within the hour?
Customer: Yeah, please.
Agent: And when would be a good time to review them together today?
Customer: I'm free at 4pm.
Agent: Perfect, I'll call at 4pm with everything pulled up. Talk soon!`,
    summary: 'Two-policy customer frustrated by two insurers. Agent gave a savings estimate but the "is that locked in?" objection was handled poorly — no confidence given. Callback confirmed but trust is shaky.',
    greeting_score: 7, needs_discovery_score: 7, presentation_score: 6,
    objection_handling_score: 4, close_attempt_score: 5, overall_score: 59,
    coaching_tips: ['"That\'s an estimate" without confidence language damages trust — say "clean records like yours almost always land in that range" instead', 'Needs discovery was surface-level — dig into why they\'re frustrated before jumping to savings numbers', 'Objection handling score was weak: the customer directly challenged the quote and the agent deflected'],
  },
];

export function seedStore() {
  for (const call of CALLS) {
    const id = uid();
    store.set(id, { ...call, id, created_at: call.start_time } as CallRow);
  }
  console.log(`Seeded ${CALLS.length} calls — avg score ${Math.round(CALLS.reduce((s, c) => s + (c.overall_score ?? 0), 0) / CALLS.length)}`);
}
