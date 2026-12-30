import { useEffect, useState } from 'react';
import { adminApi, extractErrorMessage } from '../../services/api';
import type { Order, OrderStatus } from '../../types';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/format';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useNotification } from '../../context/NotificationContext';

const ALL_STATUSES: OrderStatus[] = [
  'PLACED',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export function AdminOrdersPage() {
  const { notify } = useNotification();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);
    try {
      setOrders(await adminApi.listOrders());
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to load orders.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    try {
      const updated = await adminApi.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      notify(`Order ${updated.orderNumber} updated to ${ORDER_STATUS_META[status].label}.`, 'success');
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to update order status.'), 'error');
    }
  };

  const filtered = orders.filter((o) => {
    const matchesStatus = !filterStatus || o.orderStatus === filterStatus;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerEmail.toLowerCase().includes(q) ||
      o.shippingName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">Fulfillment</span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A]">Manage Orders</h1>
          <p className="text-sm text-[#777777]">Inspect customer orders and update fulfillment status.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            placeholder="Search order # or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-xl border border-[#EEE7DF] bg-white px-3 py-2 text-sm text-[#172C3A] focus:border-[#EF8954] focus:outline-none"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-[#EEE7DF] bg-white px-3 py-2 text-sm text-[#172C3A] focus:border-[#EF8954] focus:outline-none"
          >
            <option value="">All Statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading customer orders..." />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#EEE7DF] bg-white p-12 text-center text-sm text-[#777777]">
          No matching orders found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const locked = order.orderStatus === 'DELIVERED' || order.orderStatus === 'CANCELLED';
            return (
              <div key={order.id} className="rounded-2xl border border-[#EEE7DF] bg-white p-5 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEE7DF] pb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[#172C3A]">{order.orderNumber}</span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${ORDER_STATUS_META[order.orderStatus].color}`}>
                        {ORDER_STATUS_META[order.orderStatus].label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#777777]">
                      Customer: <strong className="text-[#172C3A]">{order.customerName}</strong> ({order.customerEmail}) · {formatDateTime(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="block text-base font-extrabold text-[#172C3A]">{formatCurrency(order.totalAmount)}</span>
                      <span className="text-xs text-[#777777]">{order.paymentStatus}</span>
                    </div>
                    <select
                      aria-label={`Update status for ${order.orderNumber}`}
                      disabled={locked}
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      className="rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-3 py-2 text-xs font-semibold text-[#172C3A] disabled:opacity-50"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#777777]">
                  <div>
                    <strong className="text-[#172C3A]">Ship To:</strong> {order.shippingName}, {order.shippingAddress}, {order.shippingCity}, {order.shippingState} ({order.shippingPhone})
                  </div>
                  <div>
                    <strong className="text-[#172C3A]">Items:</strong> {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
