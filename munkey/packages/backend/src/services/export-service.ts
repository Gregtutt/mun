import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3 = new S3Client({});
const EXPORTS_BUCKET = process.env.EXPORTS_BUCKET_NAME ?? '';

export class ExportService {
    async generateDebateLogPdf(committeeId: string): Promise<string> {
        // TODO: integrate @react-pdf/renderer for full PDF generation
        const key = `exports/${committeeId}/debate-log-${Date.now()}.pdf`;
        const placeholder = Buffer.from('PDF placeholder');

        await s3.send(new PutObjectCommand({
            Bucket: EXPORTS_BUCKET,
            Key: key,
            Body: placeholder,
            ContentType: 'application/pdf',
        }));

        return getSignedUrl(s3, new GetObjectCommand({ Bucket: EXPORTS_BUCKET, Key: key }), { expiresIn: 3600 });
    }

    async generateResolutionPdf(resolutionId: string): Promise<string> {
        const key = `exports/resolutions/${resolutionId}-${Date.now()}.pdf`;
        const placeholder = Buffer.from('PDF placeholder');

        await s3.send(new PutObjectCommand({
            Bucket: EXPORTS_BUCKET,
            Key: key,
            Body: placeholder,
            ContentType: 'application/pdf',
        }));

        return getSignedUrl(s3, new GetObjectCommand({ Bucket: EXPORTS_BUCKET, Key: key }), { expiresIn: 3600 });
    }
}
