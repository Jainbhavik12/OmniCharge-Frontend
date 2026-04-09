import api from './axiosClient';
import type { RoleUpdateDTO, UserRequest } from '../../types';
import { type BackendUser, normalizeUser, toBackendRole, toUserPayload } from './serviceHelpers';

export const usersApi = {
  register: async (data: UserRequest) => {
    const response = await api.post<BackendUser>('/users/register', toUserPayload(data));
    return { ...response, data: normalizeUser(response.data) };
  },
  getProfile: async () => {
    const response = await api.get<BackendUser>('/users/profile');
    return { ...response, data: normalizeUser(response.data) };
  },
  updateProfile: async (data: UserRequest) => {
    const response = await api.put<BackendUser>('/users/profile/update', toUserPayload(data));
    return { ...response, data: normalizeUser(response.data) };
  },
  getAllUsers: async () => {
    const response = await api.get<BackendUser[]>('/users');
    return { ...response, data: response.data.map(normalizeUser) };
  },
  getUserById: async (id: number) => {
    const response = await api.get<BackendUser>(`/users/${id}`);
    return { ...response, data: normalizeUser(response.data) };
  },
  getUserByEmail: async (email: string) => {
    const response = await api.get<BackendUser>(`/users/email/${email}`);
    return { ...response, data: normalizeUser(response.data) };
  },
  deleteUser: (id: number) => api.delete<string>(`/users/${id}`),
  updateRole: (id: number, data: RoleUpdateDTO) => api.put<string>(`/users/${id}/role`, { role: toBackendRole(data.role) }),
  searchUsers: async (search: string) => {
    const response = await api.get<BackendUser[]>(`/users?search=${encodeURIComponent(search)}`);
    return { ...response, data: response.data.map(normalizeUser) };
  },
  getCount: () => api.get<number>('/users/count'),
};
