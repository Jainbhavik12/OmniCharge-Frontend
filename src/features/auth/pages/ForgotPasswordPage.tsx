import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import { authApi } from '../../../core/api/services';
import { Spinner, FormField } from '../../../shared/components';
import AuthLayout from './AuthLayout';
import toast from 'react-hot-toast';

const schema = z.object({ email: z.string().email('Enter a valid email') });
type FormData = z.infer<typeof schema>;

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const { register, handleSubmit, getValues, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setApiError(null);
    try {
      await authApi.forgotPassword({ email: data.email });
      setSent(true);
      toast.success('OTP sent to your email!');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setApiError(e.response?.data?.message || 'Email not found');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <AuthLayout title="Check your email" subtitle="We've sent a password reset OTP">
        <div className="space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center mx-auto text-3xl">
            📬
          </div>
          <p className="text-slate-400">
            OTP sent to <strong className="text-white">{getValues('email')}</strong>.
            Check your inbox and use it to reset your password.
          </p>
          <button
            onClick={() => navigate('/reset-password', { state: { email: getValues('email') } })}
            className="btn-primary w-full py-3"
          >
            Enter OTP & Reset Password
          </button>
          <Link to="/login" className="block text-sm text-slate-500 hover:text-slate-300 transition-colors">
            Back to sign in
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Reset password" subtitle="Enter your email and we'll send you an OTP">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField label="Email address" error={errors.email?.message}>
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input {...register('email')} type="email" placeholder="you@example.com" className="input-field pl-11" />
          </div>
        </FormField>

        {apiError && (
          <div className="bg-accent-red/10 border border-accent-red/30 rounded-xl px-4 py-3 text-sm text-accent-red">{apiError}</div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
          {loading && <Spinner size={18} />}
          {loading ? 'Sending…' : 'Send Reset OTP'}
        </button>

        <Link to="/login" className="w-full flex items-center justify-center gap-2 py-3 text-slate-400 hover:text-white transition-colors text-sm">
          <ArrowLeft size={14} /> Back to sign in
        </Link>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
