import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import type { Order } from '../types';
import { formatCurrency } from '../utils/format';

export function OrderConfirmationPage() {
  const location = useLocation();
  const order = (location.state as { order?: Order } | null)?.order;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
        <h1 className="mt-4 font-display text-3xl font-extrabold text-slate-900">Order Confirmed!</h1>
        <p className="mt-2 text-sm text-slate-600">
          Thank you for shopping with NovaMart. Your Cash on Delivery order has been recorded.
        </p>

        {order && (
          <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Order Number</span>
              <span className="font-mono font-bold text-slate-900">{order.orderNumber}</span>
            </div>
            <div className="mt-2 flex justify-between">
              <span className="text-slate-500">Total Payable (COD)</span>
              <span className="font-extrabold text-slate-900">{formatCurrency(order.totalAmount)}</span>
            </div>
            <div className="mt-2 flex justify-between">
              <span className="text-slate-500">Delivering To</span>
              <span className="font-semibold text-slate-800">{order.shippingCity}, {order.shippingState}</span>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {order ? (
            <Link
              to={`/orders/${order.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-700"
            >
              <Package className="h-4 w-4" />
              Track Order
            </Link>
          ) : (
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-700"
            >
              View My Orders
            </Link>
          )}
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
