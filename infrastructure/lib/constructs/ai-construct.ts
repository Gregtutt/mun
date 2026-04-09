import { Construct } from 'constructs';
import * as bedrock from 'aws-cdk-lib/aws-bedrock';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Stack } from 'aws-cdk-lib';

export interface AIConstructProps {
    environment: string;
    ropBucketArn: string;
    ropBucketName: string;
    bedrockAccessRole: iam.IRole;
}

export class AIConstruct extends Construct {
    public readonly knowledgeBaseId: string;

    constructor(scope: Construct, id: string, props: AIConstructProps) {
        super(scope, id);

        const { environment, ropBucketArn, ropBucketName } = props;
        const region = Stack.of(this).region;
        const account = Stack.of(this).account;

        // IAM role for Bedrock Knowledge Base service to access S3
        const kbServiceRole = new iam.Role(this, 'KBServiceRole', {
            roleName: `MunkeyKBServiceRole-${environment}`,
            assumedBy: new iam.ServicePrincipal('bedrock.amazonaws.com'),
        });

        kbServiceRole.addToPolicy(
            new iam.PolicyStatement({
                actions: ['s3:GetObject', 's3:ListBucket'],
                resources: [ropBucketArn, `${ropBucketArn}/*`],
            })
        );

        kbServiceRole.addToPolicy(
            new iam.PolicyStatement({
                actions: [
                    'bedrock:InvokeModel',
                ],
                resources: [
                    `arn:aws:bedrock:${region}::foundation-model/amazon.titan-embed-text-v2:0`,
                ],
            })
        );

        // Bedrock Knowledge Base (L1 construct)
        const knowledgeBase = new bedrock.CfnKnowledgeBase(this, 'KnowledgeBase', {
            name: `munkey-rop-kb-${environment}`,
            description: 'ROP document knowledge base for MUN-key.com AI features',
            roleArn: kbServiceRole.roleArn,
            knowledgeBaseConfiguration: {
                type: 'VECTOR',
                vectorKnowledgeBaseConfiguration: {
                    embeddingModelArn: `arn:aws:bedrock:${region}::foundation-model/amazon.titan-embed-text-v2:0`,
                },
            },
            storageConfiguration: {
                type: 'PINECONE',
                // Note: For production, configure a vector store (OpenSearch Serverless, Pinecone, etc.)
                // This is a placeholder — actual vector store config depends on chosen provider.
                // Consider using OpenSearch Serverless for a fully AWS-native solution.
            } as any, // L1 construct typing may not cover all storage types
        });

        // S3 data source for the knowledge base
        new bedrock.CfnDataSource(this, 'ROPDataSource', {
            knowledgeBaseId: knowledgeBase.attrKnowledgeBaseId,
            name: `munkey-rop-datasource-${environment}`,
            dataSourceConfiguration: {
                type: 'S3',
                s3Configuration: {
                    bucketArn: ropBucketArn,
                },
            },
            vectorIngestionConfiguration: {
                chunkingConfiguration: {
                    chunkingStrategy: 'FIXED_SIZE',
                    fixedSizeChunkingConfiguration: {
                        maxTokens: 300,
                        overlapPercentage: 10,
                    },
                },
            },
        });

        this.knowledgeBaseId = knowledgeBase.attrKnowledgeBaseId;
    }
}
