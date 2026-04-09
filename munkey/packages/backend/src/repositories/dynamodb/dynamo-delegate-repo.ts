import { PutCommand, GetCommand, QueryCommand, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';
import { AttendanceStatus, Delegate } from '@munkey/shared';
import { DelegateRepository } from '../interfaces/delegate-repository';
import { docClient, TABLE_NAME } from './dynamo-client';
import { Keys } from './helpers/key-builder';
import { toItem, fromItem } from './helpers/marshaller';

export class DynamoDelegateRepo implements DelegateRepository {
    async create(delegate: Delegate): Promise<Delegate> {
        const key = Keys.delegate(delegate.committeeId, delegate.delegateId);
        await docClient.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: toItem(key, delegate as unknown as Record<string, unknown>),
        }));
        return delegate;
    }

    async getById(committeeId: string, delegateId: string): Promise<Delegate | null> {
        const key = Keys.delegate(committeeId, delegateId);
        const result = await docClient.send(new GetCommand({ TableName: TABLE_NAME, Key: key }));
        return result.Item ? fromItem<Delegate>(result.Item) : null;
    }

    async listByCommittee(committeeId: string): Promise<Delegate[]> {
        const { PK, SKPrefix } = Keys.delegatesByCommittee(committeeId);
        const result = await docClient.send(new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
            ExpressionAttributeValues: { ':pk': PK, ':sk': SKPrefix },
        }));
        return (result.Items ?? []).map((item) => fromItem<Delegate>(item));
    }

    async updateAttendance(committeeId: string, delegateId: string, status: AttendanceStatus): Promise<void> {
        const delegate = await this.getById(committeeId, delegateId);
        if (delegate) {
            delegate.attendance = status;
            await this.create(delegate);
        }
    }

    async setAllAttendance(committeeId: string, status: AttendanceStatus): Promise<void> {
        const delegates = await this.listByCommittee(committeeId);
        for (const d of delegates) {
            d.attendance = status;
            await this.create(d);
        }
    }

    async resetAttendance(committeeId: string): Promise<void> {
        await this.setAllAttendance(committeeId, 'not_present');
    }
}
