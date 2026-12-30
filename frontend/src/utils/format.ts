import type { OrderStatus } from '../types';

export function formatCurrency(amount: number | undefined | null): string {
  const val = typeof amount === 'number' ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(val);
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function resolveImageUrl(url?: string | null): string {
  if (!url) return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
  if (url.startsWith('/uploads/')) {
    const base = import.meta.env.VITE_API_BASE_URL || '';
    if (base.startsWith('http')) {
      return base.replace(/\/api\/?$/, '') + url;
    }
  }
  return url;
}

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; color: string }> = {
  PLACED: { label: 'Placed', color: 'bg-[#FFF9F3] text-[#172C3A] border-[#EEE7DF]' },
  CONFIRMED: { label: 'Confirmed', color: 'bg-[#F8E5D6] text-[#172C3A] border-[#EF8954]/40' },
  PACKED: { label: 'Packed', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  SHIPPED: { label: 'Shipped', color: 'bg-sky-50 text-sky-800 border-sky-200' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', color: 'bg-orange-50 text-[#C85A24] border-[#EF8954]/40' },
  DELIVERED: { label: 'Delivered', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  CANCELLED: { label: 'Cancelled', color: 'bg-rose-50 text-rose-700 border-rose-200' },
};
