import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone } from 'lucide-react';
import { usersApi } from '../../../core/api/services';
import { Spinner, FormField } from '../../../shared/components';
import AuthLayout from './AuthLayout';
import toast from 'react-hot-toast';

const nameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(30, 'Name must be at most 30 characters')
  .regex(/^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/, 'Only letters are allowed in name');

const schema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: z.string().email('Enter a valid email'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});
type FormData = z.infer<typeof schema>;

const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showCPw, setShowCPw] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setApiError(null);
    try {
      await usersApi.register({
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        password: data.password,
      });
      toast.success('Account created! Please sign in.');
      navigate('/login');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      const message = e.response?.data?.message || 'Registration failed. Please try again.';
      if (message.toLowerCase().includes('phone number is already registered')
        || message.toLowerCase().includes('contact number is already registered')) {
        setApiError('This mobile number is already registered. Please use another number.');
        return;
      }
      if (message.toLowerCase().includes('email is already registered')
        || message.toLowerCase().includes('user already exists')) {
        setApiError('This email is already registered. Please sign in or use another email.');
        return;
      }
      setApiError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create account" subtitle="Join OmniCharge and simplify your recharges">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="First name" error={errors.firstName?.message}>
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input {...register('firstName')} placeholder="John" className="input-field pl-11" />
            </div>
          </FormField>
          <FormField label="Last name" error={errors.lastName?.message}>
            <input {...register('lastName')} placeholder="Doe" className="input-field" />
          </FormField>
        </div>

        <FormField label="Email address" error={errors.email?.message}>
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input {...register('email')} type="email" placeholder="you@example.com" className="input-field pl-11" />
          </div>
        </FormField>

        <FormField label="Phone number" error={errors.phone?.message}>
          <div className="relative">
            <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              {...register('phone')}
              type="tel"
              inputMode="numeric"
              maxLength={10}
              onInput={(e) => {
                const input = e.currentTarget;
                input.value = input.value.replace(/\D/g, '').slice(0, 10);
              }}
              placeholder="9876543210"
              className="input-field pl-11"
            />
          </div>
        </FormField>

        <FormField label="Password" error={errors.password?.message}>
          <div className="relative">
            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              {...register('password')}
              type={showPw ? 'text' : 'password'}
              placeholder="Min. 8 characters"
              className="input-field pl-11 pr-11"
            />
            <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </FormField>

        <FormField label="Confirm password" error={errors.confirmPassword?.message}>
          <div className="relative">
            <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              {...register('confirmPassword')}
              type={showCPw ? 'text' : 'password'}
              placeholder="Repeat password"
              className="input-field pl-11 pr-11"
            />
            <button type="button" onClick={() => setShowCPw((v) => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
              {showCPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </FormField>

        {apiError && (
          <div className="bg-accent-red/10 border border-accent-red/30 rounded-xl px-4 py-3 text-sm text-accent-red">{apiError}</div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
          {loading && <Spinner size={18} />}
          {loading ? 'Creating account…' : 'Create account'}
        </button>

        <p className="text-center text-sm text-slate-500 pt-1">
          Already have an account?{' '}
          <Link to="/login" className="text-brand hover:text-brand-light font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default SignupPage;
