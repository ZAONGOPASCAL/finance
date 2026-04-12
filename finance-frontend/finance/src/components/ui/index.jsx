import { cn } from '../../utils/helpers';
import { Loader2, AlertCircle, Search } from 'lucide-react';

// ── Button ───────────────────────────────────────
const buttonVariants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'btn-error',
  success: 'btn-success',
};

const buttonSizes = {
  sm: 'btn-sm',
  md: 'btn-md',
  lg: 'btn-lg',
};

export function Button({
  children, variant = 'primary', size = 'md',
  className, loading, icon, ...props
}) {
  return (
    <button
      className={cn('btn', buttonVariants[variant], buttonSizes[size], className)}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading
        ? <Loader2 size={14} className="spin" />
        : icon && <span className="btn__icon">{icon}</span>
      }
      {children}
    </button>
  );
}

// ── Card ─────────────────────────────────────────
export function Card({ children, className, ...props }) {
  return (
    <div className={cn('card', className)} {...props}>
      {children}
    </div>
  );
}

// ── Badge ─────────────────────────────────────────
export function Badge({ children, variant = 'default', className }) {
  return (
    <span className={cn('badge', `badge--${variant}`, className)}>
      {children}
    </span>
  );
}

// ── Input ─────────────────────────────────────────
export function Input({ label, error, className, ...props }) {
  return (
    <div className={cn('form-field', className)}>
      {label && <label className="form-label">{label}</label>}
      <input className={cn('form-input', error && 'form-input--error')} {...props} />
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

// ── Select ────────────────────────────────────────
export function Select({ label, error, children, className, ...props }) {
  return (
    <div className={cn('form-field', className)}>
      {label && <label className="form-label">{label}</label>}
      <select className={cn('form-select', error && 'form-input--error')} {...props}>
        {children}
      </select>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

// ── Textarea ──────────────────────────────────────
export function Textarea({ label, error, className, ...props }) {
  return (
    <div className={cn('form-field', className)}>
      {label && <label className="form-label">{label}</label>}
      <textarea className={cn('form-input', error && 'form-input--error')} rows={3} {...props} />
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

// ── SearchInput ───────────────────────────────────
export function SearchInput({ className, ...props }) {
  return (
    <div className={cn('search-wrap', className)}>
      <Search size={15} className="search-icon" />
      <input className="search-input" {...props} />
    </div>
  );
}

// ── Spinner ───────────────────────────────────────
export function Spinner({ size = 24 }) {
  return <Loader2 size={size} className="spin" style={{ color: 'var(--accent)' }} />;
}

// ── Loading state ─────────────────────────────────
export function LoadingState() {
  return (
    <div className="state-center">
      <Spinner />
    </div>
  );
}

// ── Empty state ───────────────────────────────────
export function EmptyState({ message = 'Aucune donnée disponible', icon }) {
  return (
    <div className="state-center">
      {icon && <div className="state-icon">{icon}</div>}
      <p className="state-text">{message}</p>
    </div>
  );
}

// ── Error state ───────────────────────────────────
export function ErrorState({ message }) {
  return (
    <div className="state-center">
      <AlertCircle size={36} style={{ color: 'var(--danger)' }} />
      <p className="state-text">{message || 'Erreur lors du chargement'}</p>
    </div>
  );
}

// ── Modal ─────────────────────────────────────────
export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className={cn('modal', `modal--${size}`)}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal__header">
          <h3 className="modal__title">{title}</h3>
          <button className="modal__close" onClick={onClose}>×</button>
        </div>
        <div className="modal__body">
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Page header ───────────────────────────────────
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

// ── Stat card ─────────────────────────────────────
export function StatCard({ label, value, trend, trendValue, icon, color = 'default' }) {
  return (
    <Card className={cn('stat-card', `stat-card--${color}`)}>
      <div className="stat-card__header">
        <span className="stat-card__label">{label}</span>
        {icon && <div className="stat-card__icon">{icon}</div>}
      </div>
      <div className="stat-card__value">{value}</div>
      {(trend !== undefined) && (
        <div className={cn('stat-card__trend', trend >= 0 ? 'trend--up' : 'trend--down')}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trendValue || trend)}%
        </div>
      )}
    </Card>
  );
}

// ── Table ─────────────────────────────────────────
export function Table({ headers, children, className }) {
  return (
    <div className={cn('table-wrap', className)}>
      <table className="table">
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="table__th">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className }) {
  return <td className={cn('table__td', className)}>{children}</td>;
}

// ── Confirm dialog ────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, message, loading }) {
  return (
    <Modal open={open} onClose={onClose} title="Confirmation" size="sm">
      <p style={{ marginBottom: 20, color: 'var(--text-2)' }}>{message}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <Button variant="ghost" onClick={onClose}>Annuler</Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          Confirmer
        </Button>
      </div>
    </Modal>
  );
}

// ── Toast ─────────────────────────────────────────
export function Toast({ message, type = 'success', onClose }) {
  return (
    <div className={cn('toast', `toast--${type}`)}>
      <span>{message}</span>
      <button onClick={onClose}>×</button>
    </div>
  );
}
