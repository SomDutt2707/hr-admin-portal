import api from './api';
import type { MakerCheckerRequest, AuditRecord, ModuleName } from '../types';
import {
  getStoredRequests,
  saveStoredRequests,
  getStoredModuleList,
  saveStoredModuleList,
} from './hrService';

const AUDIT_STORAGE_KEY = 'hr_portal_audit';

const MODULE_ENDPOINTS: Record<ModuleName, string> = {
  Employees: '/employees',
  'Employee Types': '/employee-types',
  Departments: '/departments',
  Designations: '/designations',
  Attendance: '/attendance',
};

const getStoredAudit = (): AuditRecord[] => {
  const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const fetchAllRequests = async (): Promise<MakerCheckerRequest[]> => {
  try {
    const res = await api.get<MakerCheckerRequest[]>('/activities');
    if (Array.isArray(res.data)) {
      saveStoredRequests(res.data);
      return res.data;
    }
  } catch {
    // Fallback when Mockoon is offline
  }
  return getStoredRequests();
};

export const fetchRequestById = async (id: string): Promise<MakerCheckerRequest> => {
  try {
    const response = await api.get<MakerCheckerRequest>(`/activities/${id}`);
    return response.data;
  } catch {
    const found = getStoredRequests().find((r) => r.id === id);
    if (found) return found;
    throw new Error('Request not found');
  }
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
    const endpoint = MODULE_ENDPOINTS[request.module];
    const currentList = getStoredModuleList(endpoint);

    if (request.action === 'CREATE' && request.newData) {
      await api.post(endpoint, request.newData).catch(() => null);
      saveStoredModuleList(endpoint, [request.newData, ...currentList]);
    } else if (request.action === 'UPDATE' && request.newData) {
      await api.put(`${endpoint}/${request.targetId}`, request.newData).catch(() => null);
      const updated = currentList.map((item: any) =>
        item.id === request.targetId ? { ...item, ...request.newData } : item
      );
      saveStoredModuleList(endpoint, updated);
    } else if (request.action === 'DELETE') {
      await api.delete(`${endpoint}/${request.targetId}`).catch(() => null);
      const filtered = currentList.filter((item: any) => item.id !== request.targetId);
      saveStoredModuleList(endpoint, filtered);
    }
  }

  const updatedRequest: MakerCheckerRequest = {
    ...request,
    status: decision,
    checkerName,
    remarks,
    actionDate,
  };
  await api.put(`/activities/${request.id}`, updatedRequest).catch(() => null);

  const updatedList = getStoredRequests().map((r) =>
    r.id === request.id ? updatedRequest : r
  );
  saveStoredRequests(updatedList);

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
  await api.post('/audit', auditEntry).catch(() => null);

  const currentAudit = getStoredAudit();
  localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify([auditEntry, ...currentAudit]));
};

export const reviewMakerRequest = async (
  request: MakerCheckerRequest,
  payload: { decision: 'APPROVED' | 'REJECTED'; checkerName: string; remarks: string }
): Promise<MakerCheckerRequest> => {
  await processCheckerDecision({
    request,
    decision: payload.decision,
    checkerName: payload.checkerName,
    remarks: payload.remarks,
  });

  return {
    ...request,
    status: payload.decision,
    checkerName: payload.checkerName,
    remarks: payload.remarks,
    actionDate: new Date().toISOString(),
  };
};

export const fetchAuditHistory = async (): Promise<AuditRecord[]> => {
  try {
    const res = await api.get<AuditRecord[]>('/audit');
    if (Array.isArray(res.data)) {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(res.data));
      return res.data;
    }
  } catch {
    // Fallback when Mockoon is offline
  }
  return getStoredAudit();
};
