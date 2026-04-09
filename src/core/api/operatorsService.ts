import api from './axiosClient';
import type { OperatorRequest } from '../../types';
import { type BackendOperator, normalizeOperator } from './serviceHelpers';

export const operatorsApi = {
  create: async (data: OperatorRequest) => {
    const response = await api.post<BackendOperator>('/operators/register', { name: data.name });
    return { ...response, data: normalizeOperator(response.data) };
  },
  getAll: async () => {
    const response = await api.get<BackendOperator[]>('/operators/getList');
    return { ...response, data: response.data.map(normalizeOperator) };
  },
  getById: async (id: number) => {
    const response = await api.get<BackendOperator>(`/operators/${id}`);
    return { ...response, data: normalizeOperator(response.data) };
  },
  update: async (id: number, data: OperatorRequest) => {
    const response = await api.put<BackendOperator>(`/operators/update/${id}`, { name: data.name });
    return { ...response, data: normalizeOperator(response.data) };
  },
  delete: (id: number) => api.delete(`/operators/delete/${id}`),
  uploadLogo: (_id: number, _file: File) => Promise.reject(new Error('Logo upload is not supported by the backend')),
};
