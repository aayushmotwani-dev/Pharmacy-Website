import React, { useEffect, useId, useRef } from 'react';
import { Loader2, AlertCircle, CheckCircle2, X } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const VARIANTS = {
  primary: 'bg-action text-on-action hover:bg-action-hover',
  secondary: 'bg-brass text-[#14100a] hover:bg-[#d8b878]',
  danger: 'bg-red-700 text-white hover:bg-red-800',
  outline: 'border border-soft text-ink hover:bg-sunk',
  ghost: 'text-ink hover:bg-sunk',
};
const SIZES = { sm: 'min-h-10 px-3 text-sm', md: 'min-h-11 px-4 text-base', lg: 'min-h-13 px-6 text-lg' };

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', isLoading, size = 'md', className = '', disabled, ...props }) => (
  <button
    className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
    disabled={isLoading || disabled}
    {...props}
  >
    {isLoading && <Loader2 className="size-4 animate-spin" />}
    {children}
  </button>
);

interface FieldProps {
  label?: string;
  error?: string;
  helperText?: string;
}

const box = (error?: string) =>
  `w-full min-h-11 rounded-lg border bg-card px-3 py-2 text-ink placeholder:text-soft ${error ? 'border-bad' : 'border-line'}`;

const Field: React.FC<FieldProps & { id: string; children: React.ReactNode }> = ({ id, label, error, helperText, children }) => (
  <div className="w-full">
    {label && <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>}
    {children}
    {error
      ? <p id={`${id}-note`} className="mt-1 flex items-center gap-1 text-sm text-bad"><AlertCircle className="size-3.5 shrink-0" />{error}</p>
      : helperText && <p id={`${id}-note`} className="mt-1 text-sm text-soft">{helperText}</p>}
  </div>
);

export const Input: React.FC<FieldProps & React.InputHTMLAttributes<HTMLInputElement>> = ({ label, error, helperText, className = '', ...props }) => {
  const id = useId();
  return (
    <Field {...{ id, label, error, helperText }}>
      <input id={id} aria-invalid={!!error} aria-describedby={error || helperText ? `${id}-note` : undefined} className={`${box(error)} ${className}`} {...props} />
    </Field>
  );
};

export const Select: React.FC<FieldProps & React.SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string; label: string }[] }> =
  ({ label, error, helperText, options, className = '', ...props }) => {
    const id = useId();
    return (
      <Field {...{ id, label, error, helperText }}>
        <select id={id} className={`${box(error)} ${className}`} {...props}>
          {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </Field>
    );
  };

export const Textarea: React.FC<FieldProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ label, error, helperText, className = '', ...props }) => {
  const id = useId();
  return (
    <Field {...{ id, label, error, helperText }}>
      <textarea id={id} rows={2} className={`${box(error)} ${className}`} {...props} />
    </Field>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`rounded-xl border border-line bg-card ${className}`}>{children}</div>
);

const BADGES = {
  success: 'border-good text-good',
  warning: 'border-warn text-warn',
  error: 'border-bad text-bad',
  info: 'border-soft text-soft',
};

export const Badge: React.FC<{ children: React.ReactNode; variant?: keyof typeof BADGES; className?: string }> = ({ children, variant = 'info', className = '' }) => (
  <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded border px-2 text-xs font-bold leading-5 ${BADGES[variant]} ${className}`}>{children}</span>
);

/** Native dialog: it keeps the focus inside, closes with Escape and gives the focus back */
export const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  closeLabel?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ isOpen, onClose, title, closeLabel = 'Close', children, footer }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    if (isOpen) ref.current?.showModal();
  }, [isOpen]);
  if (!isOpen) return null;

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onClose}
      onClick={e => e.target === ref.current && ref.current.close()}
      className="m-auto max-h-[92dvh] w-[min(34rem,calc(100vw-1.5rem))] rounded-2xl border border-line bg-card text-ink shadow-2xl"
    >
      <div className="flex max-h-[92dvh] flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-5">
          <h2 id={id} className="text-xl">{title}</h2>
          <button onClick={() => ref.current?.close()} aria-label={closeLabel} className="grid size-11 shrink-0 place-items-center rounded-lg text-soft hover:bg-sunk hover:text-ink">
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="border-t border-line bg-sunk p-3">{footer}</div>}
      </div>
    </dialog>
  );
};

export const Toast: React.FC<{ message: string; type: 'success' | 'error' }> = ({ message, type }) => (
  <div className={`rise fixed inset-x-4 bottom-24 z-[60] mx-auto flex w-fit items-center gap-2 rounded-lg px-4 py-3 font-semibold text-white shadow-xl md:bottom-6 ${type === 'success' ? 'bg-green-800' : 'bg-red-800'}`}>
    {type === 'success' ? <CheckCircle2 className="size-5 shrink-0" /> : <AlertCircle className="size-5 shrink-0" />}
    <p>{message}</p>
  </div>
);
