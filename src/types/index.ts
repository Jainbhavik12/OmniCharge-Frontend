export interface LoginRequest { email: string; password: string; }
export interface LoginResponse { accessToken: string; refreshToken: string; }
export interface RegisterRequest { firstName: string; lastName: string; email: string; password: string; phone: string; }
export interface OtpRequest { email: string; }
export interface VerifyOtpRequest { email: string; otp: string; }
export interface RefreshTokenRequest { refreshToken: string; }
export interface ForgotPasswordRequest { email: string; }
export interface ResetPasswordRequest { email: string; otp: string; newPassword: string; }

export type Role = 'ROLE_USER' | 'ROLE_ADMIN';
export interface UserResponse {
  userId: number;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  phone: string;
  role: Role;
}
export interface UserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  phone: string;
}
export interface RoleUpdateDTO { role: Role; }

export interface OperatorRequest {
  name: string;
  description?: string;
  logoUrl?: string;
}
export interface OperatorResponse {
  id: number;
  name: string;
  description?: string;
  logoUrl?: string;
}

export interface PlanRequest {
  price: number;
  validity: string;
  description?: string;
  operatorId: number;
}
export interface PlanResponse {
  id: number;
  operatorId: number;
  price: number;
  validity: string;
  description?: string;
}

export type RechargeStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
export interface RechargeRequest {
  operatorId: number;
  planId: number;
  mobileNumber: string;
  paymentMethod: 'UPI' | 'CARD' | 'NETBANKING';
}
export interface RechargeResponse {
  id: number;
  rechargeId: number;
  userId: number;
  planId: number;
  mobileNumber?: string;
  status: RechargeStatus;
  amount: number;
  transactionStatus?: string;
}
export interface PageResponse<T> { content: T[]; totalElements: number; totalPages: number; number: number; size: number; }

export type TxnStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
export interface TransactionResponse {
  id: string;
  rechargeId: number;
  amount: number;
  status: TxnStatus;
  paymentMethod?: string;
  createdAt: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}
export interface RazorpayOrderRequest {
  rechargeId: number;
  paymentMethod: 'UPI' | 'CARD' | 'NETBANKING';
}
export interface RazorpayOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}
export interface PaymentVerifyRequest {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  rechargeId?: number;
}

export interface AuthState {
  user: UserResponse | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface ApiError { message: string; status?: number; }
