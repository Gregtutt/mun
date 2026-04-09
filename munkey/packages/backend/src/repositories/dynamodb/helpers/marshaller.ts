import { DynamoKey } from './key-builder';

/**
 * Converts a domain entity + DynamoDB keys into a DynamoDB item.
 * Strips undefined values.
 */
export function toItem<T extends Record<string, unknown>>(key: DynamoKey, entity: T, extras?: Record<string, unknown>): Record<string, unknown> {
    const item: Record<string, unknown> = { ...key };
    for (const [k, v] of Object.entries(entity)) {
        if (v !== undefined) {
            item[k] = v;
        }
    }
    if (extras) {
        Object.assign(item, extras);
    }
    return item;
}

/**
 * Converts a DynamoDB item back to a domain entity.
 * Strips PK, SK, GSI keys.
 */
export function fromItem<T>(item: Record<string, unknown>): T {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(item)) {
        if (!['PK', 'SK', 'GSI1PK', 'GSI1SK', 'GSI2PK', 'GSI2SK'].includes(k)) {
            result[k] = v;
        }
    }
    return result as T;
}
