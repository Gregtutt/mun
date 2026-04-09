import { Construct } from 'constructs';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as apigatewayv2 from 'aws-cdk-lib/aws-apigatewayv2';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Duration, Stack } from 'aws-cdk-lib';

export interface NetworkConstructProps {
    environment: string;
    frontendBucket: s3.IBucket;
    userPool: cognito.IUserPool;
}

export class NetworkConstruct extends Construct {
    public readonly distribution: cloudfront.Distribution;
    public readonly restApi: apigateway.RestApi;
    public readonly webSocketApi: apigatewayv2.CfnApi;
    public readonly webSocketStage: apigatewayv2.CfnStage;

    constructor(scope: Construct, id: string, props: NetworkConstructProps) {
        super(scope, id);

        const { environment, frontendBucket, userPool } = props;
        const isProd = environment === 'prod';

        // Security headers response policy
        const responseHeadersPolicy = new cloudfront.ResponseHeadersPolicy(
            this,
            'SecurityHeaders',
            {
                responseHeadersPolicyName: `munkey-security-headers-${environment}`,
                securityHeadersBehavior: {
                    contentSecurityPolicy: {
                        contentSecurityPolicy: [
                            "default-src 'self'",
                            "script-src 'self'",
                            "style-src 'self' 'unsafe-inline'",
                            `connect-src 'self' https://*.execute-api.${Stack.of(this).region}.amazonaws.com wss://*.execute-api.${Stack.of(this).region}.amazonaws.com`,
                            "img-src 'self' data: blob:",
                            "font-src 'self'",
                        ].join('; '),
                        override: true,
                    },
                    strictTransportSecurity: {
                        accessControlMaxAge: Duration.seconds(31536000),
                        includeSubdomains: true,
                        override: true,
                    },
                    contentTypeOptions: { override: true },
                    frameOptions: {
                        frameOption: cloudfront.HeadersFrameOption.DENY,
                        override: true,
                    },
                    referrerPolicy: {
                        referrerPolicy:
                            cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
                        override: true,
                    },
                },
            }
        );

        // CloudFront distribution with S3 OAC origin
        this.distribution = new cloudfront.Distribution(this, 'Distribution', {
            defaultBehavior: {
                origin: origins.S3BucketOrigin.withOriginAccessControl(frontendBucket),
                viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
                cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
                responseHeadersPolicy,
            },
            defaultRootObject: 'index.html',
            errorResponses: [
                {
                    httpStatus: 403,
                    responseHttpStatus: 200,
                    responsePagePath: '/index.html',
                    ttl: Duration.seconds(0),
                },
                {
                    httpStatus: 404,
                    responseHttpStatus: 200,
                    responsePagePath: '/index.html',
                    ttl: Duration.seconds(0),
                },
            ],
            priceClass: isProd
                ? cloudfront.PriceClass.PRICE_CLASS_ALL
                : cloudfront.PriceClass.PRICE_CLASS_100,
            httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
        });

        // REST API with Cognito authorizer
        this.restApi = new apigateway.RestApi(this, 'RestApi', {
            restApiName: `munkey-api-${environment}`,
            description: 'MUN-key.com REST API',
            deployOptions: {
                stageName: environment,
                throttlingBurstLimit: 1000,
                throttlingRateLimit: 500,
                loggingLevel: apigateway.MethodLoggingLevel.INFO,
                dataTraceEnabled: false,
            },
            defaultCorsPreflightOptions: {
                allowOrigins: isProd
                    ? [`https://${this.distribution.distributionDomainName}`]
                    : ['http://localhost:3000', `https://${this.distribution.distributionDomainName}`],
                allowMethods: apigateway.Cors.ALL_METHODS,
                allowHeaders: [
                    'Content-Type',
                    'Authorization',
                    'X-Amz-Date',
                    'X-Api-Key',
                ],
                allowCredentials: true,
            },
        });

        // Cognito authorizer for REST API
        const cognitoAuthorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'CognitoAuthorizer', {
            cognitoUserPools: [userPool],
            authorizerName: `munkey-cognito-auth-${environment}`,
        });

        // /health endpoint (unauthenticated) so the API is deployable
        const health = this.restApi.root.addResource('health');
        health.addMethod('GET', new apigateway.MockIntegration({
            integrationResponses: [{ statusCode: '200' }],
            requestTemplates: { 'application/json': '{"statusCode": 200}' },
        }), {
            methodResponses: [{ statusCode: '200' }],
        });

        // /api placeholder (authenticated) to attach the Cognito authorizer
        const api = this.restApi.root.addResource('api');
        api.addMethod('GET', new apigateway.MockIntegration({
            integrationResponses: [{ statusCode: '200' }],
            requestTemplates: { 'application/json': '{"statusCode": 200}' },
        }), {
            authorizer: cognitoAuthorizer,
            authorizationType: apigateway.AuthorizationType.COGNITO,
            methodResponses: [{ statusCode: '200' }],
        });

        // WebSocket API (L1 construct for full control)
        this.webSocketApi = new apigatewayv2.CfnApi(this, 'WebSocketApi', {
            name: `munkey-ws-${environment}`,
            protocolType: 'WEBSOCKET',
            routeSelectionExpression: '$request.body.action',
        });

        this.webSocketStage = new apigatewayv2.CfnStage(this, 'WebSocketStage', {
            apiId: this.webSocketApi.ref,
            stageName: environment,
            autoDeploy: true,
        });
    }
}
