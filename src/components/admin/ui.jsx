import { ChevronLeft, ChevronRight, Loader2, Search, X } from 'lucide-react';

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'supplier_notified',
  'supplier_accepted',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'returned',
];

export const PAYMENT_STATUSES = ['unpaid', 'pending', 'paid', 'refunded', 'failed'];

export const DELIVERY_STATUSES = [
  'pending',
  'preparing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'failed',
  'returned',
];

const POSITIVE = ['delivered', 'paid', 'visible', 'admin', 'active'];
const NEGATIVE = ['cancelled', 'failed', 'returned', 'hidden', 'refunded', 'unpaid'];

export function humanize(value) {
  return String(value || '').replaceAll('_', ' ');
}

export function formatDate(value, withTime = false) {
  if (!value) return '—';
  const date = new Date(value);
  return withTime ? date.toLocaleString() : date.toLocaleDateString();
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-500">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-gray-950 sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-gray-400">{description}</p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function LoadingState({ label = 'Loading' }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-indigo-500">
      <Loader2 className="size-7 animate-spin" />
      <p className="text-xs font-semibold text-gray-400">{label}...</p>
    </div>
  );
}

export function ErrorBanner({ message }) {
  return (
    <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
      {message}
    </p>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      {Icon && (
        <div className="mb-1 flex size-11 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
          <Icon className="size-5" />
        </div>
      )}
      <p className="font-bold text-gray-700">{title}</p>
      {description && <p className="max-w-sm text-sm text-gray-400">{description}</p>}
      {action}
    </div>
  );
}

export function StatusBadge({ value, tone }) {
  const key = String(value || '').toLowerCase();
  const resolved =
    tone || (POSITIVE.includes(key) ? 'green' : NEGATIVE.includes(key) ? 'red' : 'amber');
  const styles = {
    green: 'bg-emerald-50 text-emerald-600',
    red: 'bg-rose-50 text-rose-600',
    amber: 'bg-amber-50 text-amber-700',
    indigo: 'bg-indigo-50 text-indigo-600',
    gray: 'bg-gray-100 text-gray-500',
  };
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${styles[resolved]}`}
    >
      {humanize(value)}
    </span>
  );
}

export function StatCard({ icon: Icon, label, value, hint, tone = 'indigo' }) {
  const tones = {
    indigo: 'bg-indigo-50 text-indigo-500',
    emerald: 'bg-emerald-50 text-emerald-500',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-500',
    sky: 'bg-sky-50 text-sky-500',
  };
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className={`flex size-9 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon className="size-4.5" />
        </div>
      </div>
      <p className="mt-4 text-xl font-bold text-gray-950">{value}</p>
      <p className="mt-0.5 text-xs font-semibold text-gray-500">{label}</p>
      {hint && <p className="mt-1 text-[11px] text-gray-400">{hint}</p>}
    </div>
  );
}

export function Panel({ title, description, action, children, className = '' }) {
  return (
    <section
      className={`rounded-2xl border border-gray-100 bg-white shadow-sm ${className}`}
    >
      {(title || action) && (
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-gray-900">{title}</h2>
            {description && <p className="mt-0.5 text-xs text-gray-400">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function SearchInput({ value, onChange, placeholder }) {
  return (
    <div className="flex flex-1 items-center gap-2 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm focus-within:border-indigo-300">
      <Search className="size-4 shrink-0 text-gray-400" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
        placeholder={placeholder}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="rounded-full p-1 text-gray-300 hover:bg-gray-100 hover:text-gray-500"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

export function FilterSelect({ label, value, onChange, options }) {
  return (
    <label className="flex items-center gap-2 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
      <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="bg-transparent text-sm font-semibold capitalize text-gray-700 outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Pagination({ pagination: meta, onPageChange }) {
  if (!meta || meta.total === 0) return null;
  const { page, limit, total, totalPages } = meta;
  const from = (page - 1) * limit + 1;
  const to = Math.min(total, page * limit);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-3">
      <p className="text-xs text-gray-400">
        Showing <span className="font-semibold text-gray-600">{from}–{to}</span> of{' '}
        <span className="font-semibold text-gray-600">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50 disabled:opacity-30"
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="px-2 text-xs font-semibold text-gray-500">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50 disabled:opacity-30"
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

export function Modal({ title, subtitle, eyebrow, onClose, children, footer, size = 'lg' }) {
  const widths = { md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-3 sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-gray-950/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close dialog"
      />
      <div
        className={`relative flex max-h-[88vh] w-full ${widths[size]} flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-5">
          <div className="min-w-0">
            {eyebrow && (
              <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-500">
                {eyebrow}
              </p>
            )}
            <h2 className="mt-0.5 truncate text-xl font-bold text-gray-900">{title}</h2>
            {subtitle && <p className="truncate text-sm text-gray-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="border-t border-gray-100 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function IconButton({ label, children, onClick, disabled, danger = false }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg p-2 disabled:opacity-40 ${
        danger
          ? 'text-gray-400 hover:bg-rose-50 hover:text-rose-500'
          : 'text-gray-400 hover:bg-indigo-50 hover:text-indigo-500'
      } [&_svg]:size-4`}
    >
      {children}
    </button>
  );
}

export function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className="text-xs font-semibold text-gray-400">{label}</span>
      <span className="text-right text-sm font-semibold text-gray-700">{value ?? '—'}</span>
    </div>
  );
}
