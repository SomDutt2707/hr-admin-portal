import api from './api';
import { MakerCheckerRequest, AuditRecord, ModuleName } from '../types';

const MODULE_ENDPOINTS: Record<ModuleName, string> = {
  Employees: '/employees',
  'Employee Types': '/employee-types',
  Departments: '/departments',
  Designations: '/designations',
  Attendance: '/attendance',
};

export const fetchAllRequests = async (): Promise<MakerCheckerRequest[]> => {
  const response = await api.get<MakerCheckerRequest[]>('/activities');
  return response.data;
};

export const fetchRequestById = async (id: string): Promise<MakerCheckerRequest> => {
  const response = await api.get<MakerCheckerRequest>(`/activities/${id}`);
  return response.data;
};

export const processCheckerDecision = async (params: {
  request: MakerCheckerRequest;
  decision: 'APPROVED' | 'REJECTED';
  checkerName: string;
  remarks: string;
}): Promise<void> => {
  const { request, decision, checkerName, remarks } = params;
  const actionDate = new Date().toISOString();

  if (decision === 'APPROVED') {
    await api.post(`/activities/${request.id}/approve`, { checkerName, remarks });

    const endpoint = MODULE_ENDPOINTS[request.module];
    if (request.action === 'CREATE' && request.newData) {
      await api.post(endpoint, request.newData);
    } else if (request.action === 'UPDATE' && request.newData) {
      await api.put(`${endpoint}/${request.targetId}`, request.newData);
    } else if (request.action === 'DELETE') {
      await api.delete(`${endpoint}/${request.targetId}`);
    }
  } else {
    await api.post(`/activities/${request.id}/reject`, { checkerName, remarks });
  }

  const updatedRequest: MakerCheckerRequest = {
    ...request,
    status: decision,
    checkerName,
    remarks,
    actionDate,
  };
  await api.put(`/activities/${request.id}`, updatedRequest);

  const auditEntry: AuditRecord = {
    id: `AUD-${Math.floor(100 + Math.random() * 900)}`,
    requestId: request.id,
    module: request.module,
    action: request.action,
    makerName: request.makerName,
    checkerName,
    status: decision,
    remarks,
    actionDate,
  };
  await api.post('/audit', auditEntry);
};

export const fetchAuditHistory = async (): Promise<AuditRecord[]> => {
  const response = await api.get<AuditRecord[]>('/audit');
  return response.data;
};
