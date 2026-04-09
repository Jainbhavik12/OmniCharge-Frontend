import api from './axiosClient';
import type { PageResponse, RechargeRequest } from '../../types';
import { type BackendRecharge, normalizeRecharge, normalizeRechargePage } from './serviceHelpers';

export const rechargeApi = {
  add: async (data: RechargeRequest) => {
    const response = await api.post<BackendRecharge>('/recharge/add-recharge', {
      operatorId: data.operatorId,
      planId: data.planId,
      mobileNumber: data.mobileNumber,
      paymentMethod: data.paymentMethod,
    });
    return { ...response, data: normalizeRecharge(response.data) };
  },
  getById: async (id: number) => {
    const response = await api.get<BackendRecharge>(`/recharge/${id}`);
    return { ...response, data: normalizeRecharge(response.data) };
  },
  getAll: async (page = 0, size = 10) => {
    const response = await api.get<PageResponse<BackendRecharge>>(`/recharge?page=${page}&size=${size}`);
    return { ...response, data: normalizeRechargePage(response.data) };
  },
  getMyRecharges: async () => {
    const response = await api.get<BackendRecharge[]>('/recharge/myrecharges');
    return { ...response, data: response.data.map(normalizeRecharge) };
  },
  getByUser: async (userId: number) => {
    const response = await api.get<BackendRecharge[]>(`/recharge/user/${userId}`);
    return { ...response, data: response.data.map(normalizeRecharge) };
  },
  getByPlan: async (planId: number) => {
    const response = await api.get<BackendRecharge[]>(`/recharge/plan/${planId}`);
    return { ...response, data: response.data.map(normalizeRecharge) };
  },
  delete: (id: number) => api.delete<string>(`/recharge/delete-recharge/${id}`),
  updateStatus: (id: number, status: string) => api.put<string>(`/recharge/${id}/status?status=${status}`),
  getCount: () => api.get<number>('/recharge/count'),
  getRevenue: () => api.get<number>('/recharge/revenue'),
};
