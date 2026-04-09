import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Duration, RemovalPolicy } from 'aws-cdk-lib';

export interface StorageConstructProps {
    environment: string;
}

export class StorageConstruct extends Construct {
    public readonly frontendBucket: s3.Bucket;
    public readonly ropBucket: s3.Bucket;
    public readonly exportsBucket: s3.Bucket;

    constructor(scope: Construct, id: string, props: StorageConstructProps) {
        super(scope, id);

        const isProd = props.environment === 'prod';
        const removalPolicy = isProd ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY;
        const autoDeleteObjects = !isProd;

        // Frontend bucket — serves React SPA via CloudFront OAC
        this.frontendBucket = new s3.Bucket(this, 'FrontendBucket', {
            bucketName: `munkey-frontend-${props.environment}`,
            blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
            encryption: s3.BucketEncryption.S3_MANAGED,
            versioned: true,
            enforceSSL: true,
            removalPolicy,
            autoDeleteObjects,
        });

        // ROP documents bucket — uploaded PDFs/DOCX, Glacier after 90 days
        this.ropBucket = new s3.Bucket(this, 'ROPDocumentsBucket', {
            bucketName: `munkey-rop-${props.environment}`,
            blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
            encryption: s3.BucketEncryption.S3_MANAGED,
            enforceSSL: true,
            removalPolicy,
            autoDeleteObjects,
            lifecycleRules: [
                {
                    id: 'ArchiveToGlacier',
                    transitions: [
                        {
                            storageClass: s3.StorageClass.GLACIER,
                            transitionAfter: Duration.days(90),
                        },
                    ],
                },
            ],
        });

        // Exports bucket — temporary PDF exports, delete after 30 days
        this.exportsBucket = new s3.Bucket(this, 'ExportsBucket', {
            bucketName: `munkey-exports-${props.environment}`,
            blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
            encryption: s3.BucketEncryption.S3_MANAGED,
            enforceSSL: true,
            removalPolicy,
            autoDeleteObjects,
            lifecycleRules: [
                {
                    id: 'DeleteAfter30Days',
                    expiration: Duration.days(30),
                },
            ],
        });
    }
}
