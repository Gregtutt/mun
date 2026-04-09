import { createHandler, jsonResponse } from '../handler-factory';
import { ExportService } from '../../services/export-service';

const service = new ExportService();

export const handler = createHandler(async (event) => {
    const id = event.pathParameters?.id!;
    const url = await service.generateDebateLogPdf(id);
    return jsonResponse(200, { downloadUrl: url });
});
