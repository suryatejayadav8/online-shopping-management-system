import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Truck, CheckCircle2 } from 'lucide-react';
import { addressApi, extractErrorMessage, orderApi } from '../services/api';
import type { Address } from '../types';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/format';

const INPUT_CLASS =
  'mt-1 w-full rounded-xl border border-[#EEE7DF] bg-white px-3 py-2 text-sm text-[#172C3A] placeholder:text-[#777777] focus:border-[#EF8954] focus:outline-none';

export function CheckoutPage() {
  const { cart, refreshCart } = useCart();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | 'new'>('new');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    label: 'Home',
    defaultAddress: true,
  });

  useEffect(() => {
    addressApi
      .list()
      .then((list) => {
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.defaultAddress) || list[0];
          setSelectedAddressId(def.id);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Preparing checkout..." />;

  const items = cart?.items ?? [];
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#172C3A]">Your cart is empty</h1>
        <p className="mt-2 text-sm text-[#777777]">Add products to your cart before proceeding to checkout.</p>
        <Link to="/products" className="mt-6 inline-block rounded-xl bg-[#EF8954] px-6 py-3 text-sm font-bold text-white">
          Shop Products
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedAddressId === 'new') {
      if (!form.fullName.trim() || !form.phone.trim() || !form.addressLine.trim() || !form.city.trim() || !form.state.trim() || !form.postalCode.trim()) {
        setError('Please complete all required shipping address fields.');
        return;
      }
    }

    setPlacing(true);
    try {
      const order = await orderApi.placeOrder({
        addressId: selectedAddressId !== 'new' ? selectedAddressId : undefined,
        newAddress: selectedAddressId === 'new' ? form : undefined,
        paymentMethod: 'CASH_ON_DELIVERY',
        notes: notes.trim() || undefined,
      });
      await refreshCart();
      notify(`Order ${order.orderNumber} placed successfully!`, 'success');
      navigate('/order-confirmation', { state: { order }, replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to place order.');
      setError(msg);
      notify(msg, 'error');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3 text-xs font-semibold">
        <Link to="/cart" className="rounded-full border border-[#F8E5D6] bg-[#FFF9F3] px-3 py-1 text-[#EF8954]">
          1. Cart
        </Link>
        <span className="text-[#777777]">&rarr;</span>
        <span className="rounded-full bg-[#EF8954] px-3 py-1 text-white">2. Checkout</span>
        <span className="text-[#777777]">&rarr;</span>
        <span className="rounded-full border border-[#EEE7DF] bg-[#FFF9F3] px-3 py-1 text-[#777777]">3. Confirmed</span>
      </div>

      <h1 className="font-display text-3xl font-bold text-[#172C3A]">Checkout</h1>
      <p className="mt-1 text-sm text-[#777777]">Confirm your delivery address, contact details, and Cash on Delivery order.</p>

      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Saved Addresses */}
          <section className="rounded-3xl border border-[#EEE7DF] bg-white p-6 shadow-card">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#EF8954]" />
              <h2 className="font-display text-xl font-bold text-[#172C3A]">Delivery Address</h2>
            </div>

            {addresses.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`cursor-pointer rounded-2xl border p-4 transition ${
                      selectedAddressId === addr.id
                        ? 'border-[#EF8954] bg-[#FFF9F3] ring-2 ring-[#F8E5D6]'
                        : 'border-[#EEE7DF] bg-white hover:border-[#EF8954]/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="addressChoice"
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-[#F8E5D6] px-2 py-0.5 text-xs font-bold text-[#172C3A]">
                        {addr.label}
                      </span>
                      {addr.defaultAddress && (
                        <span className="text-xs font-semibold text-[#EF8954]">Default</span>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-bold text-[#172C3A]">{addr.fullName}</p>
                    <p className="text-xs text-[#777777]">{addr.addressLine}</p>
                    <p className="text-xs text-[#777777]">
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                    <p className="mt-1 text-xs text-[#777777]">Phone: {addr.phone}</p>
                  </label>
                ))}
              </div>
            )}

            <div className="mt-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#EF8954]">
                <input
                  type="radio"
                  name="addressChoice"
                  checked={selectedAddressId === 'new'}
                  onChange={() => setSelectedAddressId('new')}
                  className="accent-[#EF8954]"
                />
                <span>Use a new delivery address</span>
              </label>
            </div>

            {selectedAddressId === 'new' && (
              <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#172C3A]">Full Name *</label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172C3A]">Phone *</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#172C3A]">Address Line *</label>
                  <input
                    type="text"
                    value={form.addressLine}
                    onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172C3A]">City *</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172C3A]">State *</label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172C3A]">Postal Code *</label>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172C3A]">Label</label>
                  <input
                    type="text"
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="rounded-3xl border border-[#EEE7DF] bg-white p-6 shadow-card">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-[#EF8954]" />
              <h2 className="font-display text-xl font-bold text-[#172C3A]">Payment Method</h2>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#EF8954]/40 bg-[#FFF9F3] p-4">
              <div>
                <p className="font-bold text-[#172C3A]">Cash on Delivery (COD)</p>
                <p className="text-xs text-[#777777]">Pay via cash or UPI at the time of delivery. Zero card info collected.</p>
              </div>
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#EF8954]" />
            </div>

            <div className="mt-4">
              <label htmlFor="order-notes" className="block text-xs font-semibold text-[#172C3A]">
                Delivery Instructions (optional)
              </label>
              <textarea
                id="order-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Landmark or preferred delivery window..."
                className={INPUT_CLASS}
              />
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-3xl border border-[#EEE7DF] bg-[#FFF9F3] p-6 shadow-card">
          <h2 className="font-display text-xl font-bold text-[#172C3A]">Order Summary</h2>
          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#172C3A]">{item.productName}</p>
                  <p className="text-[#777777]">Qty: {item.quantity}</p>
                </div>
                <span className="font-bold text-[#172C3A]">{formatCurrency(item.lineTotal)}</span>
              </div>
            ))}
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-[#EEE7DF] pt-4 text-sm">
            <div className="flex justify-between text-[#777777]">
              <dt>Subtotal</dt>
              <dd className="font-semibold text-[#172C3A]">{formatCurrency(cart?.subtotalAmount)}</dd>
            </div>
            <div className="flex justify-between text-[#777777]">
              <dt>Delivery Charges</dt>
              <dd className="font-semibold text-[#172C3A]">
                {cart && cart.shippingAmount === 0 ? 'FREE' : formatCurrency(cart?.shippingAmount)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[#EEE7DF] pt-3 text-base font-extrabold text-[#172C3A]">
              <dt>Final Payable</dt>
              <dd className="text-xl text-[#172C3A]">{formatCurrency(cart?.totalAmount)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={placing}
            className="mt-6 w-full rounded-xl bg-[#EF8954] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E2743D] disabled:opacity-60"
          >
            {placing ? 'Placing Order...' : 'Place Order (COD)'}
          </button>
        </aside>
      </form>
    </div>
  );
}
