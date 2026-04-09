import { createHandler, jsonResponse } from '../handler-factory';
import { DynamoCommitteeRepo } from '../../repositories/dynamodb/dynamo-committee-repo';
import { DynamoDelegateRepo } from '../../repositories/dynamodb/dynamo-delegate-repo';
import { ValidationError } from '../../middleware/errors';
import { v4 as uuid } from 'uuid';

const committeeRepo = new DynamoCommitteeRepo();
const delegateRepo = new DynamoDelegateRepo();

export const handler = createHandler(async (event) => {
    const body = event.body as unknown as { pin: string; countryName: string; displayName: string };
    const committee = await committeeRepo.getByPin(body.pin);
    if (!committee) throw new ValidationError('Invalid PIN');

    const delegate = await delegateRepo.create({
        delegateId: uuid(),
        committeeId: committee.committeeId,
        countryName: body.countryName,
        displayName: body.displayName,
        attendance: 'not_present',
        joinedAt: new Date().toISOString(),
        sessionScoped: !event.auth?.userId,
        userId: event.auth?.userId,
    });

    return jsonResponse(200, {
        committeeId: committee.committeeId,
        conferenceId: committee.conferenceId,
        committeeName: committee.name,
        delegateId: delegate.delegateId,
    });
}, { noAuth: true });
