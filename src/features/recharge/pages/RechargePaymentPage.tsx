import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, CreditCard, ShieldCheck, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { rechargeApi, transactionApi } from '../../../core/api/services';
import type { OperatorResponse, PlanResponse } from '../../../types';
import { PageHeader, Spinner } from '../../../shared/components';
import { useAppSelector } from '../../../shared/hooks/redux';

type PaymentMethodOption = 'UPI' | 'CARD' | 'NETBANKING';

type RechargePaymentState = {
  mobileNumber: string;
  selectedOp: OperatorResponse;
  selectedPlan: PlanResponse;
};

declare global {
  interface Window {
    Razorpay: new (options: object) => { open: () => void };
  }
}

const PAYMENT_METHOD_OPTIONS: Array<{
  value: PaymentMethodOption;
  label: string;
  description: string;
}> = [
  { value: 'UPI', label: 'UPI', description: 'Pay through your preferred UPI app.' },
  { value: 'CARD', label: 'Card', description: 'Use credit or debit card.' },
  { value: 'NETBANKING', label: 'Net Banking', description: 'Pay directly from bank login.' },
];

const RAZORPAY_CHECKOUT_URL = 'https://checkout.razorpay.com/v1/checkout.js';
let razorpayScriptPromise: Promise<boolean> | null = null;

const buildRazorpayMethodConfig = (paymentMethod: PaymentMethodOption) => ({
  upi: paymentMethod === 'UPI',
  card: paymentMethod === 'CARD',
  netbanking: paymentMethod === 'NETBANKING',
  wallet: false,
  emi: false,
  paylater: false,
});

const loadRazorpayScript = async (): Promise<boolean> => {
  if (window.Razorpay) {
    return true;
  }

  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve) => {
      const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${RAZORPAY_CHECKOUT_URL}"]`);
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve(true), { once: true });
        existingScript.addEventListener('error', () => resolve(false), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = RAZORPAY_CHECKOUT_URL;
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  return razorpayScriptPromise;
};

const RechargePaymentPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAppSelector((s) => s.auth);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodOption | null>(null);
  const [paying, setPaying] = useState(false);

  const checkoutState = location.state as RechargePaymentState | null;

  const normalizedMobileNumber = useMemo(
    () => checkoutState?.mobileNumber?.trim() ?? '',
    [checkoutState],
  );

  if (!checkoutState?.selectedOp || !checkoutState?.selectedPlan || !/^\d{10}$/.test(normalizedMobileNumber)) {
    return <Navigate to="/recharge" replace />;
  }

  const { selectedOp, selectedPlan } = checkoutState;
  const stepItems = [
    { label: 'Enter Number', active: true, completed: true },
    { label: 'Choose Operator', active: true, completed: true },
    { label: 'Select Plan', active: true, completed: true },
    { label: 'Payment Setup', active: true, completed: !!paymentMethod },
  ];

  const handlePay = async () => {
    if (!user) {
      toast.error('Please log in first');
      return;
    }
    if (!paymentMethod) {
      toast.error('Select a payment method');
      return;
    }

    setPaying(true);
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        toast.error('Unable to load payment gateway. Please try again.');
        return;
      }

      const rechargeRes = await rechargeApi.add({
        operatorId: selectedOp.id,
        planId: selectedPlan.id,
        mobileNumber: normalizedMobileNumber,
        paymentMethod,
      });
      const recharge = rechargeRes.data;

      const orderRes = await transactionApi.createOrder({
        rechargeId: recharge.id,
        paymentMethod,
      });
      const order = orderRes.data;

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount * 100,
        currency: order.currency || 'INR',
        order_id: order.orderId,
        name: 'OmniCharge',
        description: selectedPlan.description || `Recharge #${recharge.id}`,
        theme: { color: '#0EA5E9' },
        method: buildRazorpayMethodConfig(paymentMethod),
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await transactionApi.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success('Recharge successful');
            navigate('/recharge', { replace: true });
          } catch {
            toast.error('Payment verification failed');
          }
        },
        modal: {
          ondismiss: () => toast.error('Payment cancelled'),
        },
      });

      rzp.open();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Recharge initiation failed');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader
        title="Payment Setup"
        subtitle="Review the recharge, choose the payment method, and continue to Razorpay."
      />

      <section className="theme-progress-shell overflow-hidden rounded-[32px] border border-sky-400/20 p-6 shadow-[0_28px_90px_rgba(2,6,23,0.38)]">
        <div className="flex flex-wrap items-center gap-3">
          {stepItems.map((item, index) => (
            <React.Fragment key={item.label}>
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm font-bold ${
                    item.completed
                      ? 'border-emerald-400 bg-emerald-500 text-white'
                      : item.active
                        ? 'border-sky-400/50 bg-sky-500/10 text-sky-100'
                        : 'border-slate-700 bg-slate-900/60 text-slate-500'
                  }`}
                >
                  {item.completed ? <Check size={16} /> : index + 1}
                </div>
                <span className={`text-sm font-medium ${item.active ? 'text-white' : 'text-slate-500'}`}>{item.label}</span>
              </div>
              {index < stepItems.length - 1 && (
                <div className={`h-px min-w-10 flex-1 ${item.completed ? 'bg-emerald-400/70' : 'bg-slate-700'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <section className="space-y-6">
          <div className="theme-feature-card card border border-sky-400/20">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-300/80">Ready To Pay</p>
                <h2 className="mt-3 font-display text-3xl font-bold text-white">Your recharge is prepared.</h2>
                <p className="mt-3 text-sm text-slate-300">
                  This page is only for payment setup. Go back if you want to change the number, operator, or plan.
                </p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-300">
                <ShieldCheck size={24} />
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate('/recharge', {
                  state: {
                    mobileNumber: normalizedMobileNumber,
                    selectedOp,
                    selectedPlan,
                  },
                })
              }
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-4 py-2 text-sm font-medium text-sky-200 transition-colors hover:border-sky-300/40 hover:text-white"
            >
              <ArrowLeft size={15} />
              Back to recharge selection
            </button>
          </div>

          <div className="card">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
                <CreditCard size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Recharge Summary</p>
                <h3 className="font-display text-xl font-bold text-white">Confirm Details</h3>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between gap-4 rounded-2xl bg-surface-elevated px-4 py-3">
                <span className="text-sm text-slate-400">Mobile</span>
                <span className="text-right text-sm font-semibold text-white">{normalizedMobileNumber}</span>
              </div>
              <div className="flex justify-between gap-4 rounded-2xl bg-surface-elevated px-4 py-3">
                <span className="text-sm text-slate-400">Operator</span>
                <span className="text-right text-sm font-semibold text-white">{selectedOp.name}</span>
              </div>
              <div className="flex justify-between gap-4 rounded-2xl bg-surface-elevated px-4 py-3">
                <span className="text-sm text-slate-400">Plan</span>
                <span className="text-right text-sm text-white">
                  {selectedPlan.description || `Plan #${selectedPlan.id}`}
                </span>
              </div>
              <div className="flex justify-between gap-4 rounded-2xl bg-surface-elevated px-4 py-3">
                <span className="text-sm text-slate-400">Validity</span>
                <span className="text-right text-sm text-white">{selectedPlan.validity}</span>
              </div>
              <div className="flex justify-between gap-4 rounded-2xl bg-brand/10 px-4 py-4">
                <span className="text-sm font-semibold text-slate-300">Amount</span>
                <span className="text-xl font-bold text-brand">Rs {selectedPlan.price}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300">
              <Zap size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Payment Method</p>
              <h3 className="font-display text-xl font-bold text-white">Choose How To Pay</h3>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {PAYMENT_METHOD_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setPaymentMethod(option.value)}
                className={`rounded-[24px] border p-5 text-left transition-all ${
                  paymentMethod === option.value
                    ? 'border-emerald-400/60 bg-emerald-500/10'
                    : 'border-surface-border bg-surface-card hover:border-slate-500'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-xl font-bold text-white">{option.label}</p>
                  {paymentMethod === option.value && (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <Check size={16} />
                    </div>
                  )}
                </div>
                <p className="mt-3 text-sm text-slate-400">{option.description}</p>
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-[24px] border border-sky-400/20 bg-sky-500/10 p-5">
            <p className="text-sm text-sky-100">
              {paymentMethod
                ? `${paymentMethod} is selected. Razorpay will open with only this payment option enabled.`
                : 'Choose a payment method to continue.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handlePay}
            disabled={paying || !paymentMethod}
            className="btn-primary mt-6 flex w-full items-center justify-center gap-2 py-3 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {paying && <Spinner size={16} />}
            {paying ? 'Opening Payment...' : `Continue To Pay Rs ${selectedPlan.price}`}
          </button>
        </section>
      </div>
    </div>
  );
};

export default RechargePaymentPage;
