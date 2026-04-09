/**
 * Creates DynamoDB Local tables for local development.
 * Run: DYNAMODB_ENDPOINT=http://localhost:8000 npx tsx src/local-table-setup.ts
 */
import { DynamoDBClient, CreateTableCommand, ListTablesCommand } from '@aws-sdk/client-dynamodb';

const endpoint = process.env.DYNAMODB_ENDPOINT ?? 'http://localhost:8000';
const client = new DynamoDBClient({ endpoint, region: 'us-east-1', credentials: { accessKeyId: 'local', secretAccessKey: 'local' } });

async function createTableIfNotExists(tableName: string, params: any) {
    const existing = await client.send(new ListTablesCommand({}));
    if (existing.TableNames?.includes(tableName)) {
        console.log(`  ✓ Table "${tableName}" already exists`);
        return;
    }
    await client.send(new CreateTableCommand(params));
    console.log(`  ✓ Created table "${tableName}"`);
}

async function setup() {
    console.log(`\nSetting up DynamoDB Local tables at ${endpoint}...\n`);

    // Main single-table design
    await createTableIfNotExists('MunkeyTable', {
        TableName: 'MunkeyTable',
        KeySchema: [
            { AttributeName: 'PK', KeyType: 'HASH' },
            { AttributeName: 'SK', KeyType: 'RANGE' },
        ],
        AttributeDefinitions: [
            { AttributeName: 'PK', AttributeType: 'S' },
            { AttributeName: 'SK', AttributeType: 'S' },
            { AttributeName: 'GSI1PK', AttributeType: 'S' },
            { AttributeName: 'GSI1SK', AttributeType: 'S' },
        ],
        GlobalSecondaryIndexes: [
            {
                IndexName: 'GSI1',
                KeySchema: [
                    { AttributeName: 'GSI1PK', KeyType: 'HASH' },
                    { AttributeName: 'GSI1SK', KeyType: 'RANGE' },
                ],
                Projection: { ProjectionType: 'ALL' },
                ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
            },
        ],
        ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
    });

    // WebSocket connections table
    await createTableIfNotExists('WebSocketConnections', {
        TableName: 'WebSocketConnections',
        KeySchema: [
            { AttributeName: 'connectionId', KeyType: 'HASH' },
        ],
        AttributeDefinitions: [
            { AttributeName: 'connectionId', AttributeType: 'S' },
        ],
        ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
    });

    console.log('\nDone! Tables ready for local development.\n');
}

setup().catch((err) => {
    console.error('Failed to set up tables:', err.message);
    process.exit(1);
});
