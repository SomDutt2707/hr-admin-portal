import api from './api';
import {
  DashboardSummary,
  ModuleName,
  RequestAction,
  MakerCheckerRequest,
} from '../types';

export const fetchDashboardSummary = async (): Promise<DashboardSummary> => {
  const [empRes, deptRes, desRes, actRes] = await Promise.all([
    api.get('/employees'),
    api.get('/departments'),
    api.get('/designations'),
    api.get('/activities'),
  ]);

  const pendingCount = Array.isArray(actRes.data)
    ? actRes.data.filter((item: MakerCheckerRequest) => item.status === 'PENDING').length
    : 0;

  return {
    totalEmployees: Array.isArray(empRes.data) ? empRes.data.length : 0,
    totalDepartments: Array.isArray(deptRes.data) ? deptRes.data.length : 0,
    totalDesignations: Array.isArray(desRes.data) ? desRes.data.length : 0,
    pendingRequests: pendingCount,
  };
};

export const fetchModuleRecords = async <T>(endpoint: string): Promise<T[]> => {
  const response = await api.get<T[]>(endpoint);
  return response.data;
};

export const submitMakerRequest = async (params: {
  module: ModuleName;
  action: RequestAction;
  targetId: string;
  makerName: string;
  oldData: Record<string, any> | null;
  newData: Record<string, any> | null;
}): Promise<MakerCheckerRequest> => {
  const requestId = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
  const payload: MakerCheckerRequest = {
    id: requestId,
    module: params.module,
    action: params.action,
    targetId: params.targetId,
    makerName: params.makerName,
    createdAt: new Date().toISOString(),
    status: 'PENDING',
    oldData: params.oldData,
    newData: params.newData,
  };

  const response = await api.post<MakerCheckerRequest>('/activities', payload);
  return response.data;
};
