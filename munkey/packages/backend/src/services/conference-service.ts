import { Conference, Committee } from '@munkey/shared';
import { v4 as uuid } from 'uuid';
import { DynamoConferenceRepo } from '../repositories/dynamodb/dynamo-conference-repo';
import { DynamoCommitteeRepo } from '../repositories/dynamodb/dynamo-committee-repo';
import { NotFoundError } from '../middleware/errors';

const conferenceRepo = new DynamoConferenceRepo();
const committeeRepo = new DynamoCommitteeRepo();

function generatePin(): string {
    return Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
}

export class ConferenceService {
    async create(input: { name: string; description?: string; startDate: string; endDate: string; createdBy: string; tier: Conference['tier'] }): Promise<Conference> {
        const conference: Conference = {
            conferenceId: uuid(),
            ...input,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        return conferenceRepo.create(conference);
    }

    async getById(conferenceId: string): Promise<Conference> {
        const conf = await conferenceRepo.getById(conferenceId);
        if (!conf) throw new NotFoundError('Conference not found');
        return conf;
    }

    async update(conference: Conference): Promise<Conference> {
        conference.updatedAt = new Date().toISOString();
        return conferenceRepo.update(conference);
    }

    async listByUser(userId: string): Promise<Conference[]> {
        return conferenceRepo.listByUser(userId);
    }

    async addCommittee(conferenceId: string, input: { name: string; topic?: string; chairUserId?: string }): Promise<Committee> {
        const conf = await this.getById(conferenceId);
        const committeeId = uuid();
        const pin = generatePin();
        const committee: Committee = {
            committeeId,
            conferenceId,
            name: input.name,
            topic: input.topic,
            chairUserId: input.chairUserId,
            pin,
            inviteLink: `https://mun-key.com/join/${committeeId}`,
            qrCodeUrl: '', // Generated on demand
            currentStage: 'roll_call',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        return committeeRepo.create(committee);
    }
}
