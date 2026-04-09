import * as cdk from 'aws-cdk-lib';
import { Template, Match } from 'aws-cdk-lib/assertions';
import { MunkeyInfraStack } from '../lib/munkey-infra-stack';

describe('MunkeyInfraStack', () => {
    let template: Template;

    beforeAll(() => {
        const app = new cdk.App({ context: { env: 'dev' } });
        const stack = new MunkeyInfraStack(app, 'TestStack', {
            env: { account: '123456789012', region: 'us-east-1' },
        });
        template = Template.fromStack(stack);
    });

    // --- DynamoDB ---
    test('creates 2 DynamoDB tables', () => {
        template.resourceCountIs('AWS::DynamoDB::Table', 2);
    });

    test('MunkeyTable has PAY_PER_REQUEST billing and PITR enabled', () => {
        template.hasResourceProperties('AWS::DynamoDB::Table', {
            BillingMode: 'PAY_PER_REQUEST',
            PointInTimeRecoverySpecification: { PointInTimeRecoveryEnabled: true },
            KeySchema: Match.arrayWith([
                Match.objectLike({ AttributeName: 'PK', KeyType: 'HASH' }),
                Match.objectLike({ AttributeName: 'SK', KeyType: 'RANGE' }),
            ]),
        });
    });

    test('WebSocketConnections table has TTL enabled', () => {
        template.hasResourceProperties('AWS::DynamoDB::Table', {
            TimeToLiveSpecification: {
                AttributeName: 'ttl',
                Enabled: true,
            },
        });
    });

    // --- S3 ---
    test('creates 3 S3 buckets', () => {
        template.resourceCountIs('AWS::S3::Bucket', 3);
    });

    test('all S3 buckets block public access', () => {
        const buckets = template.findResources('AWS::S3::Bucket');
        for (const [, bucket] of Object.entries(buckets)) {
            const props = (bucket as any).Properties;
            expect(props.PublicAccessBlockConfiguration).toEqual({
                BlockPublicAcls: true,
                BlockPublicPolicy: true,
                IgnorePublicAcls: true,
                RestrictPublicBuckets: true,
            });
        }
    });

    // --- Cognito ---
    test('creates Cognito User Pool with email sign-in', () => {
        template.hasResourceProperties('AWS::Cognito::UserPool', {
            AutoVerifiedAttributes: ['email'],
            Policies: {
                PasswordPolicy: {
                    MinimumLength: 8,
                    RequireUppercase: true,
                    RequireLowercase: true,
                    RequireNumbers: true,
                },
            },
        });
    });

    test('creates Cognito App Client without secret', () => {
        template.hasResourceProperties('AWS::Cognito::UserPoolClient', {
            GenerateSecret: false,
        });
    });

    // --- CloudFront ---
    test('creates CloudFront distribution', () => {
        template.resourceCountIs('AWS::CloudFront::Distribution', 1);
    });

    test('CloudFront redirects to HTTPS', () => {
        template.hasResourceProperties('AWS::CloudFront::Distribution', {
            DistributionConfig: Match.objectLike({
                DefaultCacheBehavior: Match.objectLike({
                    ViewerProtocolPolicy: 'redirect-to-https',
                }),
            }),
        });
    });

    // --- API Gateway ---
    test('creates REST API', () => {
        template.resourceCountIs('AWS::ApiGateway::RestApi', 1);
    });

    test('creates WebSocket API', () => {
        template.hasResourceProperties('AWS::ApiGatewayV2::Api', {
            ProtocolType: 'WEBSOCKET',
        });
    });

    // --- IAM ---
    test('creates 2+ IAM roles (Lambda + Bedrock + KB service)', () => {
        const roles = template.findResources('AWS::IAM::Role');
        expect(Object.keys(roles).length).toBeGreaterThanOrEqual(2);
    });

    test('Lambda role has DynamoDB access policy', () => {
        template.hasResourceProperties('AWS::IAM::Policy', {
            PolicyDocument: Match.objectLike({
                Statement: Match.arrayWith([
                    Match.objectLike({
                        Action: Match.arrayWith(['dynamodb:GetItem', 'dynamodb:PutItem']),
                    }),
                ]),
            }),
        });
    });

    // --- Bedrock ---
    test('creates Bedrock Knowledge Base', () => {
        template.resourceCountIs('AWS::Bedrock::KnowledgeBase', 1);
    });

    // --- Monitoring ---
    test('creates CloudWatch alarms', () => {
        const alarms = template.findResources('AWS::CloudWatch::Alarm');
        expect(Object.keys(alarms).length).toBeGreaterThanOrEqual(5);
    });

    test('creates CloudWatch dashboard', () => {
        template.resourceCountIs('AWS::CloudWatch::Dashboard', 1);
    });

    test('creates SNS topic for alarms', () => {
        template.resourceCountIs('AWS::SNS::Topic', 1);
    });

    // --- Stack Outputs ---
    test('exports required outputs for Application unit', () => {
        const requiredOutputs = [
            'CognitoUserPoolId',
            'CognitoClientId',
            'DynamoDBTableName',
            'FrontendBucketName',
            'ROPBucketName',
            'ExportsBucketName',
            'CloudFrontDistributionId',
            'CloudFrontDomainName',
            'RestApiEndpoint',
            'WebSocketApiEndpoint',
            'LambdaExecutionRoleArn',
            'BedrockAccessRoleArn',
            'BedrockKnowledgeBaseId',
        ];

        for (const outputKey of requiredOutputs) {
            template.hasOutput(outputKey, {});
        }
    });
});
