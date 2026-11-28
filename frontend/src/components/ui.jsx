import { Loader2, X, Inbox, AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';

const cx = (...c) => c.filter(Boolean).join(' ');

const VARIANTS = {
  primary: 'bg-[#e11d48] text-white shadow-sm shadow-red-950/30 hover:bg-[#be123c] disabled:bg-[#7f1d2d]',
  secondary: 'bg-[#18181b] text-zinc-200 border border-[#303036] hover:border-[#4a4a52] hover:bg-[#202024] disabled:text-zinc-600',
  danger: 'bg-[#b91c1c] text-white hover:bg-[#991b1b] disabled:bg-[#7f1d1d]',
  ghost: 'text-zinc-300 hover:bg-[#202024] disabled:text-zinc-400',
};

export function Button({ variant = 'primary', size = 'md', loading, className, children, icon: Icon, ...props }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#e11d48] disabled:cursor-not-allowed disabled:opacity-60',
        size === 'sm' ? 'px-3 py-1.5 text-sm min-h-[34px]' : 'px-4 py-2 text-sm min-h-[40px]',
        VARIANTS[variant],
        className
      )}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}

export function IconButton({ label, icon: Icon, className, danger, ...props }) {
  return (
    <button
      {...props}
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex h-10 w-10 items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-[#e11d48] disabled:opacity-40',
        danger ? 'text-red-300 hover:bg-[#2a1115]' : 'text-zinc-400 hover:bg-[#202024] hover:text-white',
        className
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

const fieldCls = 'w-full rounded-xl border border-[#303036] bg-[#18181b] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-400 transition focus:border-[#e11d48] focus:outline-none focus:ring-4 focus:ring-red-950/40 disabled:bg-[#111114]';

export function Field({ label, error, hint, required, children }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1 block text-sm font-medium text-zinc-300">
          {label} {required && <span className="text-red-500">*</span>}
        </span>
      )}
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-zinc-400">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
export const Input = (p) => <input {...p} className={cx(fieldCls, p.className)} />;
export const Textarea = (p) => <textarea rows={3} {...p} className={cx(fieldCls, p.className)} />;
export const Select = ({ children, ...p }) => <select {...p} className={cx(fieldCls, p.className)}>{children}</select>;

export const Card = ({ className, children }) => <div className={cx('rounded-2xl border border-[#27272a] bg-[#18181b]', className)}>{children}</div>;

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-zinc-400" role="status">
      <Loader2 className="h-5 w-5 animate-spin" /> <span className="text-sm">{label}</span>
    </div>
  );
}

export function EmptyState({ title, text, action, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#3f3f46] bg-[#111114] px-6 py-12 text-center">
      <Icon className="mb-3 h-10 w-10 text-zinc-400" aria-hidden="true" />
      <p className="font-medium text-white">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-zinc-400">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

const BADGE = {
  green: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/20',
  gray: 'bg-[#202024] text-zinc-300 ring-[#3f3f46]',
  indigo: 'bg-rose-500/10 text-rose-300 ring-rose-500/20',
  amber: 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
};
export const Badge = ({ color = 'gray', children }) => (
  <span className={cx('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset', BADGE[color])}>{children}</span>
);
export const StatusBadge = ({ status }) => (
  <Badge color={status === 'active' || status === 'published' ? 'green' : 'gray'}>{status}</Badge>
);

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-3xl text-sm leading-6 text-zinc-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 sm:justify-end">{actions}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, wide }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cx('flex max-h-[92vh] w-full flex-col rounded-t-2xl border border-[#303036] bg-[#18181b] shadow-xl sm:rounded-2xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}>
        <div className="flex items-center justify-between border-b border-[#303036] px-5 py-3.5">
          <h2 className="text-base font-semibold">{title}</h2>
          <IconButton label="Close" icon={X} onClick={onClose} />
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-[#303036] px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmText = 'Delete', loading, onConfirm, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={loading} onClick={onConfirm}>{confirmText}</Button>
        </>
      }
    >
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
        <p className="text-sm text-zinc-300">{message}</p>
      </div>
    </Modal>
  );
}
