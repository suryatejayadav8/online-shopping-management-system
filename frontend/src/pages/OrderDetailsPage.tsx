import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { extractErrorMessage, orderApi } from '../services/api';
import type { Order, OrderStatus } from '../types';
import { formatCurrency, formatDateTime, ORDER_STATUS_META, resolveImageUrl } from '../utils/format';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { useNotification } from '../context/NotificationContext';

const TRACK_STEPS: OrderStatus[] = [
  'PLACED',
  'CONFIRMED',
  'PACKED',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

export function OrderDetailsPage() {
  const { id } = useParams();
  const { notify } = useNotification();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    if (!id) return;
    orderApi
      .getMine(Number(id))
      .then(setOrder)
      .catch((err) => setError(extractErrorMessage(err, 'Order not found.')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading order details..." />;
  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <p className="text-rose-600">{error || 'Order not found.'}</p>
        <Link to="/orders" className="mt-4 inline-block text-sm font-semibold text-[#EF8954]">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const canCancel = ['PLACED', 'CONFIRMED', 'PACKED'].includes(order.orderStatus);
  const activeStepIndex = TRACK_STEPS.indexOf(order.orderStatus);
  const badge = ORDER_STATUS_META[order.orderStatus];

  const handleCancel = async () => {
    setConfirmCancel(false);
    try {
      const updated = await orderApi.cancelMine(order.id);
      setOrder(updated);
      notify('Order cancelled and inventory restored.', 'info');
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to cancel order.'), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#777777] transition hover:text-[#EF8954]">
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#EEE7DF] bg-white p-6 shadow-card">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-bold text-[#172C3A]">{order.orderNumber}</h1>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${badge.color}`}>
              {badge.label}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#777777]">Placed on {formatDateTime(order.createdAt)}</p>
        </div>

        {canCancel && (
          <button
            type="button"
            onClick={() => setConfirmCancel(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            <XCircle className="h-4 w-4" />
            Cancel Order
          </button>
        )}
      </div>

      {order.orderStatus !== 'CANCELLED' && (
        <div className="mt-6 rounded-3xl border border-[#EEE7DF] bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-[#172C3A]">Order Tracking</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-6">
            {TRACK_STEPS.map((step, idx) => {
              const reached = activeStepIndex >= idx;
              return (
                <div
                  key={step}
                  className={`rounded-2xl border p-3 text-center text-xs font-semibold ${
                    reached
                      ? 'border-[#EF8954]/50 bg-[#FFF9F3] text-[#172C3A]'
                      : 'border-[#EEE7DF] bg-white text-[#777777]'
                  }`}
                >
                  <CheckCircle2 className={`mx-auto mb-1.5 h-5 w-5 ${reached ? 'text-[#EF8954]' : 'text-[#EEE7DF]'}`} />
                  {ORDER_STATUS_META[step].label}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-3 rounded-3xl border border-[#EEE7DF] bg-white p-6 shadow-card lg:col-span-2">
          <h2 className="font-display text-lg font-bold text-[#172C3A]">Items Ordered</h2>
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4 border-b border-[#EEE7DF] py-3 last:border-b-0">
              <img
                src={resolveImageUrl(item.productImage)}
                alt={item.productName}
                className="h-16 w-16 rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] object-cover"
              />
              <div className="min-w-0 flex-1">
                <Link to={`/products/${item.productId}`} className="font-bold text-[#172C3A] hover:text-[#EF8954]">
                  {item.productName}
                </Link>
                <p className="text-xs text-[#777777]">
                  SKU: {item.productSku} · Qty: {item.quantity} &times; {formatCurrency(item.unitPrice)}
                </p>
              </div>
              <span className="font-bold text-[#172C3A]">{formatCurrency(item.subtotal)}</span>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-[#EEE7DF] bg-[#FFF9F3] p-6 text-sm shadow-card">
            <h2 className="font-display text-lg font-bold text-[#172C3A]">Shipping Address</h2>
            <p className="mt-3 font-bold text-[#172C3A]">{order.shippingName}</p>
            <p className="text-[#777777]">{order.shippingAddress}</p>
            <p className="text-[#777777]">{order.shippingCity}, {order.shippingState} - {order.shippingPostalCode}</p>
            <p className="text-[#777777]">{order.shippingCountry}</p>
            <p className="mt-2 text-xs text-[#777777]">Phone: {order.shippingPhone}</p>
          </div>

          <div className="rounded-3xl border border-[#EEE7DF] bg-[#FFF9F3] p-6 text-sm shadow-card">
            <h2 className="font-display text-lg font-bold text-[#172C3A]">Payment Summary</h2>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between text-[#777777]">
                <dt>Subtotal</dt>
                <dd className="text-[#172C3A]">{formatCurrency(order.subtotalAmount)}</dd>
              </div>
              <div className="flex justify-between text-[#777777]">
                <dt>Shipping</dt>
                <dd className="text-[#172C3A]">{order.shippingAmount === 0 ? 'FREE' : formatCurrency(order.shippingAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#EEE7DF] pt-2 font-extrabold text-[#172C3A]">
                <dt>Total</dt>
                <dd>{formatCurrency(order.totalAmount)}</dd>
              </div>
              <div className="pt-2 text-xs text-[#777777]">
                Method: {order.paymentMethod.replaceAll('_', ' ')} ({order.paymentStatus})
              </div>
            </dl>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        open={confirmCancel}
        title="Cancel this order?"
        message="Cancelling this order will immediately restore the items back to store inventory."
        confirmLabel="Yes, Cancel Order"
        danger
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  );
}
