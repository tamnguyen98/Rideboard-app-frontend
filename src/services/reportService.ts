import api from './api';
import { SubmitReportDto } from '@/types/dtos';

export const reportService = {
    submitReport: async (data: SubmitReportDto): Promise<void> => {
        await api.post('/api/reports', data);
    }
};
