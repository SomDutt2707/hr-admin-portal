import { graphqlRequest } from './api';
import type {
  DashboardSummary,
  ModuleName,
  RequestAction,
  MakerCheckerRequest,
} from '../types';

export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export const fetchModuleRecords = async <T>(
  endpoint: string,
  query?: PaginationQuery
): Promise<PaginatedResponse<T>> => {
  const page = query?.page ?? 1;
  const limit = query?.limit ?? 5;
  const search = query?.search?.trim() || '';

  let gqlQuery = '';
  let rootKey = '';

  switch (endpoint) {
    case '/employees':
      rootKey = 'employees';
      gqlQuery = `query($search: String) { employees(search: $search) { id employeeId fullName email department designation employeeType salary status } }`;
      break;
    case '/departments':
      rootKey = 'departments';
      gqlQuery = `query($search: String) { departments(search: $search) { id code name headOfDepartment budget } }`;
      break;
    case '/designations':
      rootKey = 'designations';
      gqlQuery = `query($search: String) { designations(search: $search) { id code title department level } }`;
      break;
    case '/employee-types':
      rootKey = 'employeeTypes';
      gqlQuery = `query($search: String) { employeeTypes(search: $search) { id code name description workingHours } }`;
      break;
    case '/attendance':
      rootKey = 'attendance';
      gqlQuery = `query($search: String) { attendance(search: $search) { id employeeId employeeName date checkIn checkOut status } }`;
      break;
    default:
      return { items: [], total: 0, page, limit };
  }

  const data = await graphqlRequest<Record<string, T[]>>(gqlQuery, { search });
  const allItems = Array.isArray(data[rootKey]) ? data[rootKey] : [];
  const total = allItems.length;
  const start = (page - 1) * limit;
  const items = allItems.slice(start, start + limit);

  return { items, total, page, limit };
};

export const fetchDashboardSummary = async (): Promise<DashboardSummary> => {
  const query = `
    query {
      dashboardSummary {
        totalEmployees
        totalDepartments
        totalDesignations
        pendingApprovals
      }
    }
  `;
  const data = await graphqlRequest<{
    dashboardSummary: {
      totalEmployees: number;
      totalDepartments: number;
      totalDesignations: number;
      pendingApprovals: number;
    };
  }>(query);

  return {
    totalEmployees: data.dashboardSummary.totalEmployees,
    totalDepartments: data.dashboardSummary.totalDepartments,
    totalDesignations: data.dashboardSummary.totalDesignations,
    pendingRequests: data.dashboardSummary.pendingApprovals,
  };
};

export const submitMakerRequest = async (params: {
  module: ModuleName;
  action: RequestAction;
  targetId: string;
  makerName: string;
  oldData: Record<string, any> | null;
  newData: Record<string, any> | null;
}): Promise<MakerCheckerRequest> => {
  const mutation = `
    mutation Submit($input: MakerRequestInputInput!) {
      submitMakerRequest(input: $input) {
        id
        module
        action
        targetId
        makerName
        createdAt
        status
        oldData
        newData
      }
    }
  `;

  const data = await graphqlRequest<{ submitMakerRequest: any }>(mutation, {
    input: {
      module: params.module,
      action: params.action,
      targetId: params.targetId || null,
      makerName: params.makerName,
      oldData: params.oldData ? JSON.stringify(params.oldData) : null,
      newData: params.newData ? JSON.stringify(params.newData) : null,
    },
  });

  const raw = data.submitMakerRequest;
  return {
    ...raw,
    oldData: raw.oldData ? JSON.parse(raw.oldData) : null,
    newData: raw.newData ? JSON.parse(raw.newData) : null,
  };
};
