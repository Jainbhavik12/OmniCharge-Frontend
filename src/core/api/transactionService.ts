import api from './axiosClient';
import type { PaymentVerifyRequest, RazorpayOrderRequest } from '../../types';
import { type BackendOrder, type BackendTransaction, normalizeOrder, normalizeTransaction } from './serviceHelpers';

export const transactionApi = {
  createOrder: async (data: RazorpayOrderRequest) => {
    const response = await api.post<BackendOrder>('/transaction/create-order', data);
    return { ...response, data: normalizeOrder(response.data) };
  },
  verifyPayment: async (data: PaymentVerifyRequest) => {
    const response = await api.post<BackendTransaction>('/transaction/verify', {
      razorpayOrderId: data.razorpayOrderId,
      razorpayPaymentId: data.razorpayPaymentId,
      razorpaySignature: data.razorpaySignature,
    });
    return { ...response, data: normalizeTransaction(response.data) };
  },
  getMyTransactions: async () => {
    const response = await api.get<BackendTransaction[]>('/transaction/mytransactions');
    return { ...response, data: response.data.map(normalizeTransaction) };
  },
  getByUserId: async (userId: number) => {
    const response = await api.get<BackendTransaction[]>(`/transaction/user/${userId}`);
    return { ...response, data: response.data.map(normalizeTransaction) };
  },
  getByRechargeId: async (rechargeId: number) => {
    const response = await api.get<BackendTransaction>(`/transaction/recharge/${rechargeId}`);
    return { ...response, data: normalizeTransaction(response.data) };
  },
};
