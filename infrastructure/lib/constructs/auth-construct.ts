import { Construct } from 'constructs';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { CfnOutput, SecretValue } from 'aws-cdk-lib';

export interface AuthConstructProps {
    /** Environment name: 'dev' or 'prod' */
    environment: string;
    /** CloudFront domain for OAuth callback URLs */
    cloudFrontDomain?: string;
}

export class AuthConstruct extends Construct {
    public readonly userPool: cognito.UserPool;
    public readonly userPoolClient: cognito.UserPoolClient;

    constructor(scope: Construct, id: string, props: AuthConstructProps) {
        super(scope, id);

        const { environment } = props;

        // Cognito User Pool with secure defaults
        this.userPool = new cognito.UserPool(this, 'UserPool', {
            userPoolName: `munkey-users-${environment}`,
            selfSignUpEnabled: true,
            signInAliases: { email: true },
            autoVerify: { email: true },
            passwordPolicy: {
                minLength: 8,
                requireUppercase: true,
                requireLowercase: true,
                requireDigits: true,
                requireSymbols: false,
            },
            accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
            customAttributes: {
                role: new cognito.StringAttribute({ mutable: true }),
            },
        });

        // Google Identity Provider (credentials from SSM Parameter Store)
        const googleClientId = ssm.StringParameter.valueForStringParameter(
            this,
            `/munkey/${environment}/google-oauth-client-id`
        );
        const googleClientSecret = ssm.StringParameter.valueForStringParameter(
            this,
            `/munkey/${environment}/google-oauth-client-secret`
        );

        const googleProvider = new cognito.UserPoolIdentityProviderGoogle(
            this,
            'GoogleProvider',
            {
                userPool: this.userPool,
                clientId: googleClientId,
                clientSecretValue: SecretValue.unsafePlainText(googleClientSecret),
                scopes: ['profile', 'email', 'openid'],
                attributeMapping: {
                    email: cognito.ProviderAttribute.GOOGLE_EMAIL,
                    givenName: cognito.ProviderAttribute.GOOGLE_GIVEN_NAME,
                    familyName: cognito.ProviderAttribute.GOOGLE_FAMILY_NAME,
                },
            }
        );

        // Callback URLs for OAuth
        const callbackUrls =
            environment === 'dev'
                ? ['http://localhost:3000/callback', `https://${props.cloudFrontDomain ?? 'localhost'}/callback`]
                : [`https://${props.cloudFrontDomain ?? 'localhost'}/callback`];

        const logoutUrls =
            environment === 'dev'
                ? ['http://localhost:3000', `https://${props.cloudFrontDomain ?? 'localhost'}`]
                : [`https://${props.cloudFrontDomain ?? 'localhost'}`];

        // App Client (public SPA client — no secret)
        this.userPoolClient = this.userPool.addClient('AppClient', {
            userPoolClientName: `munkey-spa-${environment}`,
            generateSecret: false,
            authFlows: {
                userSrp: true,
                userPassword: false,
            },
            oAuth: {
                flows: { authorizationCodeGrant: true, implicitCodeGrant: true },
                scopes: [
                    cognito.OAuthScope.EMAIL,
                    cognito.OAuthScope.OPENID,
                    cognito.OAuthScope.PROFILE,
                ],
                callbackUrls,
                logoutUrls,
            },
            supportedIdentityProviders: [
                cognito.UserPoolClientIdentityProvider.GOOGLE,
                cognito.UserPoolClientIdentityProvider.COGNITO,
            ],
        });

        // Ensure Google provider is created before the client references it
        this.userPoolClient.node.addDependency(googleProvider);

        // Hosted UI domain
        this.userPool.addDomain('CognitoDomain', {
            cognitoDomain: { domainPrefix: `munkey-${environment}` },
        });
    }
}
