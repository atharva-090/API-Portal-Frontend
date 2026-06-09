import axios from 'axios';
import type { Vendor, Api, ApiFlow, SimulatedResponse, Credential, NodeExecutionData, UsageSummary, DailyUsage, ApiUsageBreakdown, HourlyHeatmap, ApiTestConfig, ApiTestLog } from './types';

const http = axios.create({ baseURL: '/api' });

// ── Vendors ──
export const vendorApi = {
  list: () => http.get<Vendor[]>('/vendors').then(r => r.data),
  get: (id: string) => http.get<Vendor>(`/vendors/${id}`).then(r => r.data),
  create: (data: Partial<Vendor>) => http.post<Vendor>('/vendors', data).then(r => r.data),
  update: (id: string, data: Partial<Vendor>) => http.put<Vendor>(`/vendors/${id}`, data).then(r => r.data),
  delete: (id: string) => http.delete(`/vendors/${id}`).then(r => r.data),
};

// ── APIs ──
export const apiApi = {
  list: (vendorId?: string) => {
    const params = vendorId ? { vendor_id: vendorId } : {};
    return http.get<Api[]>('/apis', { params }).then(r => r.data);
  },
  get: (id: string) => http.get<Api>(`/apis/${id}`).then(r => r.data),
  create: (data: Partial<Api>) => http.post<Api>('/apis', data).then(r => r.data),
  update: (id: string, data: Partial<Api>) => http.put<Api>(`/apis/${id}`, data).then(r => r.data),
  delete: (id: string) => http.delete(`/apis/${id}`).then(r => r.data),
};

// ── Flows ──
export const flowApi = {
  get: (apiId: string) => http.get<ApiFlow>(`/flows/${apiId}`).then(r => r.data),
  save: (apiId: string, data: Partial<ApiFlow>) => http.put<ApiFlow>(`/flows/${apiId}`, data).then(r => r.data),
};

// ── Simulated Responses ──
export const simulationApi = {
  list: (apiId: string) => http.get<SimulatedResponse[]>(`/simulations/${apiId}`).then(r => r.data),
  save: (apiId: string, data: Partial<SimulatedResponse>[]) =>
    http.put<SimulatedResponse[]>(`/simulations/${apiId}`, data).then(r => r.data),
};

// ── Node Execution Data ──
export const nodeExecutionApi = {
  list: (apiId: string) => http.get<NodeExecutionData[]>(`/node-executions/${apiId}`).then(r => r.data),
  get: (apiId: string, nodeId: string) => http.get<NodeExecutionData>(`/node-executions/${apiId}/${nodeId}`).then(r => r.data),
  upsert: (apiId: string, nodeId: string, data: Partial<NodeExecutionData>) =>
    http.put<NodeExecutionData>(`/node-executions/${apiId}/${nodeId}`, data).then(r => r.data),
  delete: (apiId: string, nodeId: string) => http.delete(`/node-executions/${apiId}/${nodeId}`).then(r => r.data),
};

// ── Credentials ──
export const credentialApi = {
  list: () => http.get<Credential[]>('/credentials').then(r => r.data),
  get: (id: string) => http.get<Credential>(`/credentials/${id}`).then(r => r.data),
  create: (data: Partial<Credential>) => http.post<Credential>('/credentials', data).then(r => r.data),
  update: (id: string, data: Partial<Credential>) => http.put<Credential>(`/credentials/${id}`, data).then(r => r.data),
  delete: (id: string) => http.delete(`/credentials/${id}`).then(r => r.data),
};

// ── Usage / Reports ──
export const usageApi = {
  summary: (params?: { days?: number; vendor_id?: string; api_id?: string; environment?: string }) =>
    http.get<UsageSummary>('/usage/summary', { params }).then(r => r.data),
  daily: (params?: { days?: number; vendor_id?: string; api_id?: string }) =>
    http.get<DailyUsage[]>('/usage/daily', { params }).then(r => r.data),
  byApi: (params?: { days?: number; vendor_id?: string }) =>
    http.get<ApiUsageBreakdown[]>('/usage/by-api', { params }).then(r => r.data),
  heatmap: (params?: { days?: number; api_id?: string }) =>
    http.get<HourlyHeatmap[]>('/usage/heatmap', { params }).then(r => r.data),
};

// ── API Test Config & Logs ──
export const apiTestApi = {
  getConfig: (apiId: string) => http.get<ApiTestConfig>(`/api-test-config/${apiId}`).then(r => r.data),
  getLogs: (apiId: string, params?: { status?: string; from?: string; to?: string }) =>
    http.get<ApiTestLog[]>(`/api-test-logs/${apiId}`, { params }).then(r => r.data),
  execute: (apiId: string, data: Record<string, unknown>) =>
    http.post<ApiTestLog>(`/api-test-logs/${apiId}/execute`, data).then(r => r.data),
};
