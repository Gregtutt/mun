import { Construct } from 'constructs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { RemovalPolicy } from 'aws-cdk-lib';

export interface DataConstructProps {
    environment: string;
}

export class DataConstruct extends Construct {
    public readonly munkeyTable: dynamodb.Table;
    public readonly connectionsTable: dynamodb.Table;

    constructor(scope: Construct, id: string, props: DataConstructProps) {
        super(scope, id);

        const isProd = props.environment === 'prod';
        const removalPolicy = isProd ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY;

        // Primary single-table: MunkeyTable
        this.munkeyTable = new dynamodb.Table(this, 'MunkeyTable', {
            tableName: `MunkeyTable-${props.environment}`,
            partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
            encryption: dynamodb.TableEncryption.AWS_MANAGED,
            pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
            removalPolicy,
        });

        // GSI-1: Reverse lookups (PIN → committee, email → user)
        this.munkeyTable.addGlobalSecondaryIndex({
            indexName: 'GSI1',
            partitionKey: { name: 'GSI1PK', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'GSI1SK', type: dynamodb.AttributeType.STRING },
            projectionType: dynamodb.ProjectionType.ALL,
        });

        // GSI-2: Additional access patterns (user → conferences, committee → resolutions)
        this.munkeyTable.addGlobalSecondaryIndex({
            indexName: 'GSI2',
            partitionKey: { name: 'GSI2PK', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'GSI2SK', type: dynamodb.AttributeType.STRING },
            projectionType: dynamodb.ProjectionType.ALL,
        });

        // WebSocket connections table (TTL-enabled for auto-cleanup)
        this.connectionsTable = new dynamodb.Table(this, 'WebSocketConnections', {
            tableName: `WebSocketConnections-${props.environment}`,
            partitionKey: { name: 'connectionId', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
            encryption: dynamodb.TableEncryption.AWS_MANAGED,
            timeToLiveAttribute: 'ttl',
            removalPolicy,
        });

        // GSI for broadcasting to all connections in a committee
        this.connectionsTable.addGlobalSecondaryIndex({
            indexName: 'CommitteeIndex',
            partitionKey: { name: 'committeeId', type: dynamodb.AttributeType.STRING },
            projectionType: dynamodb.ProjectionType.ALL,
        });
    }
}
