import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { AuthConstruct } from './constructs/auth-construct';
import { DataConstruct } from './constructs/data-construct';
import { StorageConstruct } from './constructs/storage-construct';
import { NetworkConstruct } from './constructs/network-construct';
import { SecurityConstruct } from './constructs/security-construct';
import { AIConstruct } from './constructs/ai-construct';
import { MonitoringConstruct } from './constructs/monitoring-construct';

export class MunkeyInfraStack extends cdk.Stack {
    constructor(scope: Construct, id: string, props?: cdk.StackProps) {
        super(scope, id, props);

        // Environment from CDK context (default: dev)
        const environment = this.node.tryGetContext('env') ?? 'dev';
        const alarmEmail = this.node.tryGetContext('alarmEmail');

        // --- Level 0: Independent constructs ---

        const auth = new AuthConstruct(this, 'Auth', { environment });

        const data = new DataConstruct(this, 'Data', { environment });

        const storage = new StorageConstruct(this, 'Storage', { environment });

        // --- Level 1: Depends on Auth + Storage ---

        const network = new NetworkConstruct(this, 'Network', {
            environment,
            frontendBucket: storage.frontendBucket,
            userPool: auth.userPool,
        });

        // --- Level 2: Depends on Data + Storage + Network ---

        const security = new SecurityConstruct(this, 'Security', {
            environment,
            munkeyTable: data.munkeyTable,
            connectionsTable: data.connectionsTable,
            ropBucket: storage.ropBucket,
            exportsBucket: storage.exportsBucket,
            userPool: auth.userPool,
            webSocketApi: network.webSocketApi,
        });

        // --- Level 3: Depends on Storage + Security, Network ---

        const ai = new AIConstruct(this, 'AI', {
            environment,
            ropBucketArn: storage.ropBucket.bucketArn,
            ropBucketName: storage.ropBucket.bucketName,
            bedrockAccessRole: security.bedrockAccessRole,
        });

        const monitoring = new MonitoringConstruct(this, 'Monitoring', {
            environment,
            restApiId: network.restApi.restApiId,
            restApiName: network.restApi.restApiName,
            webSocketApiId: network.webSocketApi.ref,
            munkeyTableName: data.munkeyTable.tableName,
            alarmEmail,
        });

        // --- Stack Outputs (contract for Application unit) ---

        // Auth outputs
        new cdk.CfnOutput(this, 'CognitoUserPoolId', {
            value: auth.userPool.userPoolId,
            description: 'Cognito User Pool ID',
        });
        new cdk.CfnOutput(this, 'CognitoUserPoolArn', {
            value: auth.userPool.userPoolArn,
            description: 'Cognito User Pool ARN',
        });
        new cdk.CfnOutput(this, 'CognitoClientId', {
            value: auth.userPoolClient.userPoolClientId,
            description: 'Cognito App Client ID',
        });

        // Data outputs
        new cdk.CfnOutput(this, 'DynamoDBTableName', {
            value: data.munkeyTable.tableName,
            description: 'Primary DynamoDB table name',
        });
        new cdk.CfnOutput(this, 'DynamoDBTableArn', {
            value: data.munkeyTable.tableArn,
            description: 'Primary DynamoDB table ARN',
        });
        new cdk.CfnOutput(this, 'WebSocketTableName', {
            value: data.connectionsTable.tableName,
            description: 'WebSocket connections table name',
        });

        // Storage outputs
        new cdk.CfnOutput(this, 'FrontendBucketName', {
            value: storage.frontendBucket.bucketName,
            description: 'Frontend S3 bucket name',
        });
        new cdk.CfnOutput(this, 'ROPBucketName', {
            value: storage.ropBucket.bucketName,
            description: 'ROP documents S3 bucket name',
        });
        new cdk.CfnOutput(this, 'ROPBucketArn', {
            value: storage.ropBucket.bucketArn,
            description: 'ROP documents S3 bucket ARN',
        });
        new cdk.CfnOutput(this, 'ExportsBucketName', {
            value: storage.exportsBucket.bucketName,
            description: 'Exports S3 bucket name',
        });

        // Network outputs
        new cdk.CfnOutput(this, 'CloudFrontDistributionId', {
            value: network.distribution.distributionId,
            description: 'CloudFront distribution ID',
        });
        new cdk.CfnOutput(this, 'CloudFrontDomainName', {
            value: network.distribution.distributionDomainName,
            description: 'CloudFront domain name',
        });
        new cdk.CfnOutput(this, 'RestApiEndpoint', {
            value: network.restApi.url,
            description: 'REST API endpoint URL',
        });
        new cdk.CfnOutput(this, 'WebSocketApiEndpoint', {
            value: `wss://${network.webSocketApi.ref}.execute-api.${this.region}.amazonaws.com/${environment}`,
            description: 'WebSocket API endpoint URL',
        });

        // Security outputs
        new cdk.CfnOutput(this, 'LambdaExecutionRoleArn', {
            value: security.lambdaExecutionRole.roleArn,
            description: 'Lambda execution role ARN',
        });
        new cdk.CfnOutput(this, 'BedrockAccessRoleArn', {
            value: security.bedrockAccessRole.roleArn,
            description: 'Bedrock access role ARN',
        });

        // AI outputs
        new cdk.CfnOutput(this, 'BedrockKnowledgeBaseId', {
            value: ai.knowledgeBaseId,
            description: 'Bedrock Knowledge Base ID',
        });
    }
}
