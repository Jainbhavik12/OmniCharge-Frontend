import api from './axiosClient';
import type { PlanRequest } from '../../types';
import { type BackendPlan, normalizePlan } from './serviceHelpers';

export const plansApi = {
  create: async (data: PlanRequest) => {
    const response = await api.post<BackendPlan>('/plans/create', {
      amount: data.price,
      validity: data.validity,
      description: data.description,
      operatorId: data.operatorId,
    });
    return { ...response, data: normalizePlan(response.data) };
  },
  getAll: async () => {
    const response = await api.get<BackendPlan[]>('/plans');
    return { ...response, data: response.data.map(normalizePlan) };
  },
  getById: async (id: number) => {
    const response = await api.get<BackendPlan>(`/plans/${id}`);
    return { ...response, data: normalizePlan(response.data) };
  },
  getByOperator: async (operatorId: number) => {
    const response = await api.get<BackendPlan[]>(`/plans/operator/${operatorId}`);
    return { ...response, data: response.data.map(normalizePlan) };
  },
  update: async (id: number, data: PlanRequest) => {
    const response = await api.put<BackendPlan>(`/plans/update/${id}`, {
      amount: data.price,
      validity: data.validity,
      description: data.description,
      operatorId: data.operatorId,
    });
    return { ...response, data: normalizePlan(response.data) };
  },
  delete: (id: number) => api.delete(`/plans/delete/${id}`),
};
