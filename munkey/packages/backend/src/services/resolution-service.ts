import { Resolution, ResolutionContent, validateResolution, formatResolution } from '@munkey/shared';
import { v4 as uuid } from 'uuid';
import { DynamoResolutionRepo } from '../repositories/dynamodb/dynamo-resolution-repo';
import { NotFoundError, ValidationError } from '../middleware/errors';

const resolutionRepo = new DynamoResolutionRepo();

export class ResolutionService {
    async create(committeeId: string, authorDelegateId: string, content: ResolutionContent): Promise<Resolution> {
        const resolution: Resolution = {
            resolutionId: uuid(),
            committeeId,
            authorDelegateId,
            status: 'draft',
            content,
            amendments: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        return resolutionRepo.create(resolution);
    }

    async update(committeeId: string, resolutionId: string, content: ResolutionContent): Promise<void> {
        const res = await resolutionRepo.getById(committeeId, resolutionId);
        if (!res) throw new NotFoundError('Resolution not found');
        res.content = content;
        res.updatedAt = new Date().toISOString();
        await resolutionRepo.update(res);
    }

    async validate(committeeId: string, resolutionId: string) {
        const res = await resolutionRepo.getById(committeeId, resolutionId);
        if (!res) throw new NotFoundError('Resolution not found');
        return validateResolution(res.content);
    }

    async format(committeeId: string, resolutionId: string): Promise<ResolutionContent> {
        const res = await resolutionRepo.getById(committeeId, resolutionId);
        if (!res) throw new NotFoundError('Resolution not found');
        const formatted = formatResolution(res.content);
        res.content = formatted;
        res.updatedAt = new Date().toISOString();
        await resolutionRepo.update(res);
        return formatted;
    }

    async submit(committeeId: string, resolutionId: string): Promise<void> {
        await resolutionRepo.transitionStatus(committeeId, resolutionId, 'draft', { status: 'submitted', submittedAt: new Date().toISOString() } as Partial<Resolution>);
    }

    async approve(committeeId: string, resolutionId: string): Promise<void> {
        await resolutionRepo.transitionStatus(committeeId, resolutionId, 'submitted', { status: 'approved', approvedAt: new Date().toISOString() } as Partial<Resolution>);
    }
}
