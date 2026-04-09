import api from './axiosClient';
import type {
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  OtpRequest,
  RefreshTokenRequest,
  ResetPasswordRequest,
  VerifyOtpRequest,
} from '../../types';

export const authApi = {
  login: (data: LoginRequest) => api.post<LoginResponse>('/auth/login', data),
  sendOtp: (data: OtpRequest) => api.post('/auth/send-otp', data),
  verifyOtp: (data: VerifyOtpRequest) => api.post<LoginResponse>('/auth/verify-otp', data),
  refreshToken: (data: RefreshTokenRequest) => api.post<LoginResponse>('/auth/refresh-token', data),
  forgotPassword: (data: ForgotPasswordRequest) => api.post('/auth/forgot-password', data),
  resetPassword: (data: ResetPasswordRequest) => api.post('/auth/reset-password', data),
  logout: () => Promise.resolve(),
};
