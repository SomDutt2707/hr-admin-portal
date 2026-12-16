import { graphqlRequest } from './api';
import type { MakerCheckerRequest, AuditRecord } from '../types';

const parseActivity = (raw: any): MakerCheckerRequest => ({
  ...raw,
  oldData: raw.oldData ? JSON.parse(raw.oldData) : null,
  newData: raw.newData ? JSON.parse(raw.newData) : null,
});

export const fetchAllRequests = async (): Promise<MakerCheckerRequest[]> => {
  const query = `
    query {
      activities {
        id
        module
        action
        targetId
        makerName
        createdAt
        reviewedAt
        status
        oldData
        newData
        checkerName
        remarks
        actionDate
      }
    }
  `;
  const data = await graphqlRequest<{ activities: any[] }>(query);
  return (data.activities || []).map(parseActivity).reverse();
};

export const fetchRequestById = async (id: string): Promise<MakerCheckerRequest> => {
  const all = await fetchAllRequests();
  const found = all.find((r) => r.id === id);
  if (!found) throw new Error('Request not found');
  return found;
};

export const processCheckerDecision = async (params: {
  request: MakerCheckerRequest;
  decision: 'APPROVED' | 'REJECTED';
  checkerName: string;
  remarks: string;
}): Promise<void> => {
  const mutation = `
    mutation Decide($activityId: String!, $decision: String!, $checkerName: String!, $remarks: String) {
      processCheckerDecision(
        activityId: $activityId
        decision: $decision
        checkerName: $checkerName
        remarks: $remarks
      ) {
        id
        status
      }
    }
  `;

  await graphqlRequest(mutation, {
    activityId: params.request.id,
    decision: params.decision,
    checkerName: params.checkerName,
    remarks: params.remarks || '',
  });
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
  const query = `
    query {
      auditLogs {
        id
        requestId
        module
        action
        makerName
        checkerName
        status
        remarks
        actionDate
      }
    }
  `;
  const data = await graphqlRequest<{ auditLogs: AuditRecord[] }>(query);
  return (data.auditLogs || []).slice().reverse();
};
