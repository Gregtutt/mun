import { Construct } from 'constructs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as apigatewayv2 from 'aws-cdk-lib/aws-apigatewayv2';
import { Stack } from 'aws-cdk-lib';

export interface SecurityConstructProps {
    environment: string;
    munkeyTable: dynamodb.ITable;
    connectionsTable: dynamodb.ITable;
    ropBucket: s3.IBucket;
    exportsBucket: s3.IBucket;
    userPool: cognito.IUserPool;
    webSocketApi: apigatewayv2.CfnApi;
}

export class SecurityConstruct extends Construct {
    public readonly lambdaExecutionRole: iam.Role;
    public readonly bedrockAccessRole: iam.Role;

    constructor(scope: Construct, id: string, props: SecurityConstructProps) {
        super(scope, id);

        const {
            environment,
            munkeyTable,
            connectionsTable,
            ropBucket,
            exportsBucket,
            userPool,
            webSocketApi,
        } = props;

        const region = Stack.of(this).region;
        const account = Stack.of(this).account;

        // Lambda Execution Role — least-privilege with 5 policy statements
        this.lambdaExecutionRole = new iam.Role(this, 'LambdaExecutionRole', {
            roleName: `MunkeyLambdaRole-${environment}`,
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        });

        // Statement 1: DynamoDB read/write on both tables + indexes
        this.lambdaExecutionRole.addToPolicy(
            new iam.PolicyStatement({
                sid: 'DynamoDBAccess',
                actions: [
                    'dynamodb:GetItem',
                    'dynamodb:PutItem',
                    'dynamodb:UpdateItem',
                    'dynamodb:DeleteItem',
                    'dynamodb:Query',
                    'dynamodb:BatchGetItem',
                    'dynamodb:BatchWriteItem',
                ],
                resources: [
                    munkeyTable.tableArn,
                    `${munkeyTable.tableArn}/index/*`,
                    connectionsTable.tableArn,
                    `${connectionsTable.tableArn}/index/*`,
                ],
            })
        );

        // Statement 2: S3 read/write on ROP and Exports buckets
        this.lambdaExecutionRole.addToPolicy(
            new iam.PolicyStatement({
                sid: 'S3Access',
                actions: [
                    's3:GetObject',
                    's3:PutObject',
                    's3:DeleteObject',
                    's3:ListBucket',
                ],
                resources: [
                    ropBucket.bucketArn,
                    `${ropBucket.bucketArn}/*`,
                    exportsBucket.bucketArn,
                    `${exportsBucket.bucketArn}/*`,
                ],
            })
        );

        // Statement 3: CloudWatch Logs
        this.lambdaExecutionRole.addToPolicy(
            new iam.PolicyStatement({
                sid: 'CloudWatchLogs',
                actions: [
                    'logs:CreateLogGroup',
                    'logs:CreateLogStream',
                    'logs:PutLogEvents',
                ],
                resources: [
                    `arn:aws:logs:${region}:${account}:log-group:/aws/lambda/munkey-*`,
                ],
            })
        );

        // Statement 4: Cognito AdminGetUser for role lookups
        this.lambdaExecutionRole.addToPolicy(
            new iam.PolicyStatement({
                sid: 'CognitoAccess',
                actions: ['cognito-idp:AdminGetUser'],
                resources: [userPool.userPoolArn],
            })
        );

        // Statement 5: WebSocket management API (post to connections)
        this.lambdaExecutionRole.addToPolicy(
            new iam.PolicyStatement({
                sid: 'WebSocketManagement',
                actions: ['execute-api:ManageConnections'],
                resources: [
                    `arn:aws:execute-api:${region}:${account}:${webSocketApi.ref}/${environment}/POST/@connections/*`,
                ],
            })
        );

        // Bedrock Access Role — for AI/RAG features
        this.bedrockAccessRole = new iam.Role(this, 'BedrockAccessRole', {
            roleName: `MunkeyBedrockRole-${environment}`,
            assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
        });

        this.bedrockAccessRole.addToPolicy(
            new iam.PolicyStatement({
                sid: 'BedrockInvoke',
                actions: ['bedrock:InvokeModel'],
                resources: [
                    `arn:aws:bedrock:${region}::foundation-model/anthropic.claude-3-sonnet-*`,
                    `arn:aws:bedrock:${region}::foundation-model/anthropic.claude-3-haiku-*`,
                    `arn:aws:bedrock:${region}::foundation-model/amazon.titan-embed-*`,
                ],
            })
        );

        this.bedrockAccessRole.addToPolicy(
            new iam.PolicyStatement({
                sid: 'BedrockKnowledgeBase',
                actions: [
                    'bedrock:Retrieve',
                    'bedrock:RetrieveAndGenerate',
                ],
                resources: ['*'], // KB ARN not known at synth time
            })
        );

        this.bedrockAccessRole.addToPolicy(
            new iam.PolicyStatement({
                sid: 'S3ROPRead',
                actions: ['s3:GetObject', 's3:ListBucket'],
                resources: [ropBucket.bucketArn, `${ropBucket.bucketArn}/*`],
            })
        );

        // Bedrock role also needs CloudWatch Logs
        this.bedrockAccessRole.addToPolicy(
            new iam.PolicyStatement({
                sid: 'CloudWatchLogs',
                actions: [
                    'logs:CreateLogGroup',
                    'logs:CreateLogStream',
                    'logs:PutLogEvents',
                ],
                resources: [
                    `arn:aws:logs:${region}:${account}:log-group:/aws/lambda/munkey-*`,
                ],
            })
        );
    }
}
