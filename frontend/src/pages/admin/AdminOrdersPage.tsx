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
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Manage Orders</h1>
          <p className="text-sm text-slate-500">Inspect customer orders and update fulfillment status.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            placeholder="Search order # or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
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
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No matching orders found.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const locked = order.orderStatus === 'DELIVERED' || order.orderStatus === 'CANCELLED';
            return (
              <div key={order.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-extrabold text-slate-900">{order.orderNumber}</span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${ORDER_STATUS_META[order.orderStatus].color}`}>
                        {ORDER_STATUS_META[order.orderStatus].label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Customer: <strong>{order.customerName}</strong> ({order.customerEmail}) · {formatDateTime(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="block text-base font-extrabold text-slate-900">{formatCurrency(order.totalAmount)}</span>
                      <span className="text-xs text-slate-500">{order.paymentStatus}</span>
                    </div>
                    <select
                      aria-label={`Update status for ${order.orderNumber}`}
                      disabled={locked}
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:bg-slate-100"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                  <div>
                    <strong>Ship To:</strong> {order.shippingName}, {order.shippingAddress}, {order.shippingCity}, {order.shippingState} ({order.shippingPhone})
                  </div>
                  <div>
                    <strong>Items:</strong> {order.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')}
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
