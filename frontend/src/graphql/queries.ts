import { gql } from '@apollo/client';

export const CALL_FIELDS = gql`
  fragment CallFields on Call {
    id
    agentName
    customerName
    startTime
    endTime
    durationSec
    status
    transcript
    summary
    createdAt
    score {
      greeting
      needsDiscovery
      presentation
      objectionHandling
      closeAttempt
      overall
      coachingTips
    }
  }
`;

export const GET_CALLS = gql`
  ${CALL_FIELDS}
  query GetCalls {
    calls { ...CallFields }
  }
`;

export const GET_CALL = gql`
  ${CALL_FIELDS}
  query GetCall($id: ID!) {
    call(id: $id) { ...CallFields }
  }
`;

export const GET_ACTIVE_CALL = gql`
  ${CALL_FIELDS}
  query GetActiveCall {
    activeCall { ...CallFields }
  }
`;

export const GET_STATS = gql`
  query GetStats {
    stats { totalCalls avgScore callsToday topAgent }
  }
`;

export const START_CALL = gql`
  ${CALL_FIELDS}
  mutation StartCall($agentName: String!, $customerName: String!) {
    startCall(agentName: $agentName, customerName: $customerName) { ...CallFields }
  }
`;

export const APPEND_TRANSCRIPT = gql`
  mutation AppendTranscript($id: ID!, $chunk: String!) {
    appendTranscript(id: $id, chunk: $chunk) { id transcript }
  }
`;

export const GET_TEAM_ANALYTICS = gql`
  query GetTeamAnalytics {
    teamAnalytics {
      totalCalls
      avgScore
      agentStats {
        agentName
        callCount
        avgScore
        avgGreeting
        avgNeedsDiscovery
        avgPresentation
        avgObjectionHandling
        avgCloseAttempt
      }
      skillGaps {
        key
        category
        avg
      }
      scoreTrend {
        label
        score
        agentName
      }
      improvementAreas {
        category
        avg
        advice
      }
    }
  }
`;

export const END_CALL = gql`
  ${CALL_FIELDS}
  mutation EndCall($id: ID!) {
    endCall(id: $id) { ...CallFields }
  }
`;
