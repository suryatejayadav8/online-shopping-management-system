import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { CartItemRow } from '../components/CartItemRow';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { formatCurrency } from '../utils/format';

export function CartPage() {
  const { cart, loading, updateQuantity, removeItem, clearCart } = useCart();
  const [confirmClear, setConfirmClear] = useState(false);

  if (loading && !cart) {
    return <LoadingSpinner label="Loading your shopping cart..." />;
  }

  const items = cart?.items ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3 text-xs font-semibold">
        <span className="rounded-full bg-[#EF8954] px-3 py-1 text-white">1. Cart</span>
        <span className="text-[#777777]">&rarr;</span>
        <span className="rounded-full border border-[#EEE7DF] bg-[#FFF9F3] px-3 py-1 text-[#777777]">2. Checkout</span>
        <span className="text-[#777777]">&rarr;</span>
        <span className="rounded-full border border-[#EEE7DF] bg-[#FFF9F3] px-3 py-1 text-[#777777]">3. Confirmed</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEE7DF] pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#172C3A]">Shopping Cart</h1>
          <p className="mt-1 text-sm text-[#777777]">
            {cart?.totalItems ?? 0} item(s) persisted in your account cart.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-[#EEE7DF] bg-[#FFF9F3] p-14 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-[#EF8954]" />
          <h2 className="mt-4 font-display text-2xl font-bold text-[#172C3A]">Your cart is empty</h2>
          <p className="mt-1.5 text-sm text-[#777777]">Explore our electronics catalog and add items you love.</p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#EF8954] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#E2743D]"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>

          <aside className="h-fit rounded-3xl border border-[#EEE7DF] bg-[#FFF9F3] p-6 shadow-card">
            <h2 className="font-display text-xl font-bold text-[#172C3A]">Order Summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-[#777777]">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-[#172C3A]">{formatCurrency(cart?.subtotalAmount)}</dd>
              </div>
              <div className="flex justify-between text-emerald-700">
                <dt>Catalog Savings</dt>
                <dd className="font-semibold">-{formatCurrency(cart?.discountAmount)}</dd>
              </div>
              <div className="flex justify-between text-[#777777]">
                <dt>Delivery Charges</dt>
                <dd className="font-semibold text-[#172C3A]">
                  {cart && cart.shippingAmount === 0 ? 'FREE' : formatCurrency(cart?.shippingAmount)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#EEE7DF] pt-3.5 text-base font-extrabold text-[#172C3A]">
                <dt>Total</dt>
                <dd className="text-xl text-[#172C3A]">{formatCurrency(cart?.totalAmount)}</dd>
              </div>
            </dl>

            <Link
              to="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#EF8954] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E2743D]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-3 text-center text-xs text-[#777777]">
              Free delivery on orders &#8377;999 or above. Prices are verified on our server.
            </p>
          </aside>
        </div>
      )}

      <ConfirmationDialog
        open={confirmClear}
        title="Clear shopping cart?"
        message="This will remove all items currently in your cart."
        confirmLabel="Clear Cart"
        danger
        onConfirm={async () => {
          setConfirmClear(false);
          await clearCart();
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
