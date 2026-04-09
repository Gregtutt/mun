#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { MunkeyInfraStack } from '../lib/munkey-infra-stack';

const app = new cdk.App();

const environment = app.node.tryGetContext('env') ?? 'dev';

new MunkeyInfraStack(app, `MunkeyInfraStack-${environment}`, {
    env: {
        account: process.env.CDK_DEFAULT_ACCOUNT,
        region: process.env.CDK_DEFAULT_REGION ?? 'us-east-1',
    },
    description: `MUN-key.com Infrastructure (${environment})`,
    tags: {
        Project: 'MUN-key',
        Environment: environment,
        ManagedBy: 'CDK',
    },
});
