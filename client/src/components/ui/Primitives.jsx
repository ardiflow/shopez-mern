import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Star,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  PackageOpen,
  X,
} from 'lucide-react';

export const Badge = ({ children, variant = 'neutral', className = '' }) => {
  const styles = {
    primary: 'bg-blue-50 text-blue-700 border-blue-200',
    discount: 'bg-red-500 text-white border-red-500',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[variant] || styles.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
};

export const OrderStatusBadge = ({ status }) => {
  const map = {
    'order placed': { label: 'Pesanan Dibuat', variant: 'primary' },
    processing: { label: 'Diproses', variant: 'warning' },
    'In-transit': { label: 'Dalam Pengiriman', variant: 'warning' },
    delivered: { label: 'Terkirim', variant: 'success' },
    cancelled: { label: 'Dibatalkan', variant: 'danger' },
  };
  const cfg = map[status] || { label: status || 'Menunggu', variant: 'neutral' };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
};

export const RatingStars = ({ rating = 4.5, count, size = 'sm' }) => {
  const num = Number(rating) || 0;
  const iconCls = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  return (
    <div className="inline-flex items-center gap-1" aria-label={`Rated ${num} out of 5 stars`}>
      <div className="flex items-center text-amber-400">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconCls} ${
              star <= Math.round(num)
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-200 text-slate-200'
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-semibold text-slate-600 tabular-nums">
        ({num.toFixed(1)}
        {count !== undefined ? ` · ${count}` : ''})
      </span>
    </div>
  );
};

export const Breadcrumbs = ({ items = [] }) => (
  <nav aria-label="Breadcrumb" className="mb-5">
    <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500">
      <li>
        <Link to="/" className="hover:text-blue-600 transition-colors font-medium">
          Beranda
        </Link>
      </li>
      {items.map((item, idx) => (
        <li key={item.label} className="inline-flex items-center gap-1.5">
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          {item.to && idx < items.length - 1 ? (
            <Link to={item.to} className="hover:text-blue-600 transition-colors font-medium">
              {item.label}
            </Link>
          ) : (
            <span className="text-slate-800 font-semibold line-clamp-1 max-w-[240px]">
              {item.label}
            </span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);

export const ProductCardSkeleton = () => (
  <div className="shopez-card p-3.5 animate-pulse">
    <div className="aspect-square rounded-xl bg-slate-100 mb-3" />
    <div className="h-3 bg-slate-100 rounded w-1/3 mb-2" />
    <div className="h-4 bg-slate-200 rounded w-5/6 mb-2" />
    <div className="h-3 bg-slate-100 rounded w-1/2 mb-3" />
    <div className="h-5 bg-slate-200 rounded w-2/5 mb-3" />
    <div className="h-9 bg-slate-200 rounded-full w-full" />
  </div>
);

export const PageLoader = ({ label = 'Memuat ShopEZ...' }) => (
  <div className="min-h-[45vh] flex flex-col items-center justify-center gap-3 py-16">
    <div
      className="w-10 h-10 rounded-full border-3 border-blue-100 border-t-blue-600 animate-spin"
      role="status"
      aria-label={label}
    />
    <p className="text-sm font-medium text-slate-500">{label}</p>
  </div>
);

export const EmptyState = ({
  icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) => {
  const Icon = icon || PackageOpen;
  return (
    <div className="shopez-card p-8 sm:p-12 text-center max-w-lg mx-auto my-6">
      <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-1.5">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed mb-6">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export const ErrorState = ({ message, onRetry }) => (
  <div className="shopez-card p-8 text-center max-w-md mx-auto my-6 border-red-200 bg-red-50/40">
    <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
      <AlertTriangle className="w-6 h-6" />
    </div>
    <h3 className="text-base font-bold text-slate-900 mb-1">Gagal Memuat Konten</h3>
    <p className="text-sm text-slate-600 mb-4">{message || 'Periksa koneksi internet Anda lalu coba lagi.'}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
      >
        Coba Lagi
      </button>
    )}
  </div>
);

export const Pagination = ({ page = 1, pages = 1, onPageChange }) => {
  if (pages <= 1) return null;
  const pageNumbers = Array.from({ length: pages }, (_, i) => i + 1);

  return (
    <nav aria-label="Catalog pagination" className="flex items-center justify-center gap-1.5 mt-8">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="Halaman sebelumnya"
        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:border-blue-300 hover:text-blue-600 disabled:opacity-40"
      >
        <ChevronLeft className="w-4 h-4" /> Sebelumnya
      </button>
      {pageNumbers.map((num) => (
        <button
          key={num}
          type="button"
          onClick={() => onPageChange(num)}
          aria-current={num === page ? 'page' : undefined}
          className={`w-9 h-9 rounded-full text-sm font-semibold tabular-nums transition-colors ${
            num === page
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600'
          }`}
        >
          {num}
        </button>
      ))}
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
        aria-label="Halaman berikutnya"
        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:border-blue-300 hover:text-blue-600 disabled:opacity-40"
      >
        Berikutnya <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
};

export const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${maxWidth} bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
