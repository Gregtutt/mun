import { PutCommand, GetCommand, UpdateCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { Conference } from '@munkey/shared';
import { ConferenceRepository } from '../interfaces/conference-repository';
import { docClient, TABLE_NAME } from './dynamo-client';
import { Keys } from './helpers/key-builder';
import { toItem, fromItem } from './helpers/marshaller';

export class DynamoConferenceRepo implements ConferenceRepository {
    async create(conference: Conference): Promise<Conference> {
        const key = Keys.conference(conference.conferenceId);
        await docClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: toItem(key, conference as unknown as Record<string, unknown>, {
                GSI1PK: `USER#${conference.createdBy}`,
                GSI1SK: `CONF#${conference.conferenceId}`,
            }),
        }));
        return conference;
    }

    async getById(conferenceId: string): Promise<Conference | null> {
        const key = Keys.conference(conferenceId);
        const result = await docClient.send(new GetCommand({ TableName: TABLE_NAME, Key: key }));
        return result.Item ? fromItem<Conference>(result.Item) : null;
    }

    async update(conference: Conference): Promise<Conference> {
        const key = Keys.conference(conference.conferenceId);
        await docClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: toItem(key, conference as unknown as Record<string, unknown>, {
                GSI1PK: `USER#${conference.createdBy}`,
                GSI1SK: `CONF#${conference.conferenceId}`,
            }),
        }));
        return conference;
    }

    async listByUser(userId: string): Promise<Conference[]> {
        const result = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            IndexName: 'GSI1',
            KeyConditionExpression: 'GSI1PK = :pk AND begins_with(GSI1SK, :sk)',
            ExpressionAttributeValues: { ':pk': `USER#${userId}`, ':sk': 'CONF#' },
        }));
        return (result.Items ?? []).map((item) => fromItem<Conference>(item));
    }
}
