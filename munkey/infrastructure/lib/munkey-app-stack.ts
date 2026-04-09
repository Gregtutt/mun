import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import * as path from 'path';

interface MunkeyAppStackProps extends cdk.StackProps {
    /** Outputs from MunkeyInfraStack */
    cognitoUserPoolId: string;
    cognitoClientId: string;
    dynamoTableName: string;
    dynamoTableArn: string;
    wsTableName: string;
    ropBucketName: string;
    exportsBucketName: string;
    wsApiEndpoint: string;
    bedrockKbId: string;
    lambdaRoleArn: string;
    restApiId: string;
    restApiRootResourceId: string;
    cloudFrontDomain: string;
    environment: string;
}

export class MunkeyAppStack extends cdk.Stack {
    constructor(scope: Construct, id: string, props: MunkeyAppStackProps) {
        super(scope, id, props);

        const lambdaRole = iam.Role.fromRoleArn(this, 'LambdaRole', props.lambdaRoleArn);

        const commonEnv: Record<string, string> = {
            COGNITO_USER_POOL_ID: props.cognitoUserPoolId,
            COGNITO_CLIENT_ID: props.cognitoClientId,
            DYNAMODB_TABLE_NAME: props.dynamoTableName,
            WEBSOCKET_TABLE_NAME: props.wsTableName,
            ROP_BUCKET_NAME: props.ropBucketName,
            EXPORTS_BUCKET_NAME: props.exportsBucketName,
            WEBSOCKET_API_ENDPOINT: props.wsApiEndpoint,
            BEDROCK_KNOWLEDGE_BASE_ID: props.bedrockKbId,
            CLOUDFRONT_DOMAIN: props.cloudFrontDomain,
            ENVIRONMENT: props.environment,
        };

        const handlersDir = path.join(__dirname, '../../packages/backend/dist/handlers');

        // Helper to create a Lambda function
        const createLambda = (name: string, handlerPath: string) =>
            new lambda.Function(this, name, {
                runtime: lambda.Runtime.NODEJS_20_X,
                handler: 'index.handler',
                code: lambda.Code.fromAsset(path.join(handlersDir, handlerPath)),
                role: lambdaRole,
                environment: commonEnv,
                timeout: cdk.Duration.seconds(30),
                memorySize: 256,
            });

        // Import existing REST API
        const api = apigateway.RestApi.fromRestApiAttributes(this, 'RestApi', {
            restApiId: props.restApiId,
            rootResourceId: props.restApiRootResourceId,
        });

        // Route definitions: [method, path, lambdaName, handlerDir]
        const routes: [string, string, string, string][] = [
            ['POST', 'auth/login', 'AuthLogin', 'auth/login'],
            ['POST', 'auth/register', 'AuthRegister', 'auth/register'],
            ['POST', 'auth/join', 'AuthJoin', 'auth/join'],
            ['POST', 'conferences', 'ConfCreate', 'conferences/create'],
            ['GET', 'conferences/{id}', 'ConfGet', 'conferences/get'],
            ['PUT', 'conferences/{id}', 'ConfUpdate', 'conferences/update'],
            ['GET', 'conferences/{id}/dashboard', 'ConfDashboard', 'conferences/dashboard'],
            ['POST', 'conferences/{id}/committees', 'ConfAddComm', 'conferences/add-committee'],
            ['GET', 'committees/{id}/state', 'CommGetState', 'committees/get-state'],
            ['POST', 'committees/{id}/transition', 'CommTransition', 'committees/transition'],
            ['POST', 'committees/{id}/timer', 'CommTimer', 'committees/timer'],
        ];

        // Note: Full route wiring would continue for all 44 REST handlers.
        // Abbreviated here — esbuild bundles each handler into its own directory.

        // Tag all resources
        cdk.Tags.of(this).add('Project', 'MUN-key');
        cdk.Tags.of(this).add('Environment', props.environment);
    }
}
