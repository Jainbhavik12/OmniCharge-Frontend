import type {
  OperatorResponse,
  PageResponse,
  PlanResponse,
  RazorpayOrderResponse,
  RechargeResponse,
  RoleUpdateDTO,
  TransactionResponse,
  UserRequest,
  UserResponse,
} from '../../types';

export type BackendUser = {
  userId: number;
  name: string;
  email: string;
  contactNo?: string;
  role: string;
};

export type BackendOperator = {
  id: number;
  name: string;
};

export type BackendPlan = {
  id: number;
  operatorId: number;
  amount: number;
  validity: string;
  description: string;
};

export type BackendRecharge = {
  rechargeId: number;
  userId: number;
  planId: number;
  mobileNumber?: string;
  amount: number;
  status: RechargeResponse['status'];
  transactionStatus?: string;
};

export type BackendTransaction = {
  transactionId: string;
  rechargeId: number;
  amount: number;
  transactionStatus: TransactionResponse['status'];
  paymentMethod?: string;
  timestamp: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
};

export type BackendOrder = {
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
};

export const splitName = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { firstName: '', lastName: '' };
  }
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '' };
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
};

export const normalizeUser = (user: BackendUser): UserResponse => {
  const { firstName, lastName } = splitName(user.name || '');
  const role = user.role === 'ADMIN' ? 'ROLE_ADMIN' : 'ROLE_USER';
  return {
    userId: user.userId,
    firstName,
    lastName,
    email: user.email,
    phone: user.contactNo || '',
    role,
    fullName: user.name || `${firstName} ${lastName}`.trim(),
  };
};

export const normalizeOperator = (operator: BackendOperator): OperatorResponse => ({
  id: operator.id,
  name: operator.name,
});

export const normalizePlan = (plan: BackendPlan): PlanResponse => ({
  id: plan.id,
  operatorId: plan.operatorId,
  price: plan.amount,
  validity: plan.validity,
  description: plan.description,
});

export const normalizeRecharge = (recharge: BackendRecharge): RechargeResponse => ({
  id: recharge.rechargeId,
  rechargeId: recharge.rechargeId,
  userId: recharge.userId,
  planId: recharge.planId,
  mobileNumber: recharge.mobileNumber,
  amount: recharge.amount,
  status: recharge.status,
  transactionStatus: recharge.transactionStatus,
});

export const normalizeRechargePage = (page: PageResponse<BackendRecharge>): PageResponse<RechargeResponse> => ({
  ...page,
  content: page.content.map(normalizeRecharge),
});

export const normalizeTransaction = (txn: BackendTransaction): TransactionResponse => ({
  id: txn.transactionId,
  rechargeId: txn.rechargeId,
  amount: txn.amount,
  status: txn.transactionStatus,
  paymentMethod: txn.paymentMethod,
  createdAt: txn.timestamp,
  razorpayOrderId: txn.razorpayOrderId,
  razorpayPaymentId: txn.razorpayPaymentId,
});

export const normalizeOrder = (order: BackendOrder): RazorpayOrderResponse => ({
  orderId: order.razorpayOrderId,
  amount: order.amount,
  currency: order.currency,
  keyId: order.keyId,
});

export const toBackendRole = (role: RoleUpdateDTO['role']) => (role === 'ROLE_ADMIN' ? 'ADMIN' : 'USER');

export const toUserPayload = (data: UserRequest) => ({
  name: `${data.firstName} ${data.lastName}`.trim(),
  email: data.email,
  contactNo: data.phone,
  ...(data.password ? { password: data.password } : {}),
});
