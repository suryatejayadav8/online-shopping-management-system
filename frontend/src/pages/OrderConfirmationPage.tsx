import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import type { Order } from '../types';
import { formatCurrency } from '../utils/format';

export function OrderConfirmationPage() {
  const location = useLocation();
  const order = (location.state as { order?: Order } | null)?.order;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-[#EEE7DF] bg-white p-8 text-center shadow-soft">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F8E5D6] text-[#EF8954]">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-[#172C3A]">Order Confirmed!</h1>
        <p className="mt-2 text-sm text-[#777777]">
          Thank you for shopping with ELECTROHUB. Your Cash on Delivery order has been recorded.
        </p>

        {order && (
          <div className="mt-6 space-y-2.5 rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-5 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-[#777777]">Order Number</span>
              <span className="font-mono font-bold text-[#172C3A]">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777777]">Total Payable (COD)</span>
              <span className="font-extrabold text-[#172C3A]">{formatCurrency(order.totalAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#777777]">Delivering To</span>
              <span className="font-semibold text-[#172C3A]">{order.shippingCity}, {order.shippingState}</span>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {order ? (
            <Link
              to={`/orders/${order.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#EF8954] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#E2743D]"
            >
              <Package className="h-4 w-4" />
              Track Order
            </Link>
          ) : (
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-[#EF8954] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#E2743D]"
            >
              View My Orders
            </Link>
          )}
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-5 py-3 text-sm font-bold text-[#172C3A] transition hover:border-[#EF8954]"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
