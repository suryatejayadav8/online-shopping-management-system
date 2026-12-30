import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { extractErrorMessage, orderApi } from '../services/api';
import type { Order } from '../types';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../utils/format';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    orderApi
      .listMine()
      .then(setOrders)
      .catch((err) => setError(extractErrorMessage(err, 'Unable to load order history.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">Order History</span>
      <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A]">My Orders</h1>
      <p className="mt-1 text-sm text-[#777777]">Track delivery status and inspect past electronics purchases.</p>

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Loading your orders..." />
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">{error}</div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#EEE7DF] bg-[#FFF9F3] p-14 text-center">
            <Package className="mx-auto h-12 w-12 text-[#EF8954]" />
            <h2 className="mt-4 font-display text-xl font-bold text-[#172C3A]">No orders placed yet</h2>
            <p className="mt-1 text-sm text-[#777777]">Your completed and active orders will appear here.</p>
            <Link to="/products" className="mt-6 inline-block rounded-xl bg-[#EF8954] px-6 py-3 text-sm font-bold text-white">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const badge = ORDER_STATUS_META[order.orderStatus];
              return (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EEE7DF] bg-white p-5 shadow-card transition hover:border-[#EF8954] hover:shadow-soft sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-sm font-bold text-[#172C3A]">{order.orderNumber}</span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${badge.color}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#777777]">
                      Placed on {formatDateTime(order.createdAt)} · {order.items.length} item(s)
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="block text-base font-extrabold text-[#172C3A]">
                        {formatCurrency(order.totalAmount)}
                      </span>
                      <span className="text-xs text-[#777777]">{order.paymentMethod.replaceAll('_', ' ')}</span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-[#777777]" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
