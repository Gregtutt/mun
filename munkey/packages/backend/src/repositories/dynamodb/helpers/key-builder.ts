/** Centralized DynamoDB key construction — single source of truth for PK/SK patterns. */

export interface DynamoKey {
    PK: string;
    SK: string;
}

export const Keys = {
    conference: (id: string): DynamoKey => ({ PK: `CONF#${id}`, SK: `CONF#${id}` }),
    conferencesByUser: (userId: string): { PK: string; SKPrefix: string } => ({ PK: `USER#${userId}`, SK: `CONF#` } as unknown as { PK: string; SKPrefix: string }),
    committee: (confId: string, commId: string): DynamoKey => ({ PK: `CONF#${confId}`, SK: `COMM#${commId}` }),
    committeesByConference: (confId: string): { PK: string; SKPrefix: string } => ({ PK: `CONF#${confId}`, SKPrefix: 'COMM#' }),
    delegate: (commId: string, delId: string): DynamoKey => ({ PK: `COMM#${commId}`, SK: `DEL#${delId}` }),
    delegatesByCommittee: (commId: string): { PK: string; SKPrefix: string } => ({ PK: `COMM#${commId}`, SKPrefix: 'DEL#' }),
    debateState: (commId: string): DynamoKey => ({ PK: `COMM#${commId}`, SK: 'STATE' }),
    resolution: (commId: string, resId: string): DynamoKey => ({ PK: `COMM#${commId}`, SK: `RES#${resId}` }),
    resolutionsByCommittee: (commId: string): { PK: string; SKPrefix: string } => ({ PK: `COMM#${commId}`, SKPrefix: 'RES#' }),
    vote: (voteId: string): DynamoKey => ({ PK: `VOTE#${voteId}`, SK: `VOTE#${voteId}` }),
    voteRecord: (voteId: string, delId: string): DynamoKey => ({ PK: `VOTE#${voteId}`, SK: `DEL#${delId}` }),
    voteRecords: (voteId: string): { PK: string; SKPrefix: string } => ({ PK: `VOTE#${voteId}`, SKPrefix: 'DEL#' }),
    motion: (commId: string, timestamp: string): DynamoKey => ({ PK: `COMM#${commId}`, SK: `MOT#${timestamp}` }),
    motionsByCommittee: (commId: string): { PK: string; SKPrefix: string } => ({ PK: `COMM#${commId}`, SKPrefix: 'MOT#' }),
    logEvent: (commId: string, timestamp: string): DynamoKey => ({ PK: `COMM#${commId}`, SK: `LOG#${timestamp}` }),
    logsByCommittee: (commId: string): { PK: string; SKPrefix: string } => ({ PK: `COMM#${commId}`, SKPrefix: 'LOG#' }),
    // GSI1 for PIN lookup
    pinIndex: (pin: string): { GSI1PK: string; GSI1SK: string } => ({ GSI1PK: `PIN#${pin}`, GSI1SK: `PIN#${pin}` }),
    // WebSocket connections table
    connection: (connectionId: string): { connectionId: string } => ({ connectionId }),
};
