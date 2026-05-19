export const typeDefs = `#graphql
  type Call {
    id: ID!
    agentName: String!
    customerName: String!
    startTime: String!
    endTime: String
    durationSec: Int
    status: CallStatus!
    transcript: String
    summary: String
    score: CallScore
    createdAt: String!
  }

  type CallScore {
    greeting: Int!
    needsDiscovery: Int!
    presentation: Int!
    objectionHandling: Int!
    closeAttempt: Int!
    overall: Int!
    coachingTips: [String!]!
  }

  enum CallStatus {
    ACTIVE
    ANALYZING
    COMPLETED
  }

  type Stats {
    totalCalls: Int!
    avgScore: Float!
    callsToday: Int!
    topAgent: String!
  }

  type AgentStat {
    agentName: String!
    callCount: Int!
    avgScore: Int!
    avgGreeting: Float!
    avgNeedsDiscovery: Float!
    avgPresentation: Float!
    avgObjectionHandling: Float!
    avgCloseAttempt: Float!
  }

  type SkillGap {
    category: String!
    avg: Float!
    key: String!
  }

  type TrendPoint {
    label: String!
    score: Int!
    agentName: String!
  }

  type ImprovementArea {
    category: String!
    avg: Float!
    advice: String!
  }

  type TeamAnalytics {
    agentStats: [AgentStat!]!
    skillGaps: [SkillGap!]!
    scoreTrend: [TrendPoint!]!
    improvementAreas: [ImprovementArea!]!
    totalCalls: Int!
    avgScore: Int!
  }

  type Query {
    calls: [Call!]!
    call(id: ID!): Call
    activeCall: Call
    stats: Stats!
    teamAnalytics: TeamAnalytics!
  }

  type Mutation {
    startCall(agentName: String!, customerName: String!): Call!
    appendTranscript(id: ID!, chunk: String!): Call!
    endCall(id: ID!): Call!
  }
`;
