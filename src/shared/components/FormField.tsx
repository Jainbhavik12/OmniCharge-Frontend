import type { FC, ReactNode } from 'react';

type FormFieldProps = {
  label: string;
  error?: string;
  children: ReactNode;
};

export const FormField: FC<FormFieldProps> = ({ label, error, children }) => (
  <div>
    <label className="label">{label}</label>
    {children}
    {error && <p className="mt-1.5 text-xs text-accent-red">{error}</p>}
  </div>
);
