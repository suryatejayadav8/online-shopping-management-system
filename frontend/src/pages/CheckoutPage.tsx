import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Truck, CheckCircle2 } from 'lucide-react';
import { addressApi, extractErrorMessage, orderApi } from '../services/api';
import type { Address } from '../types';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatCurrency } from '../utils/format';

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
        <h1 className="text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-500">Add products to your cart before proceeding to checkout.</p>
        <Link to="/products" className="mt-6 inline-block rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white">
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
      <h1 className="font-display text-3xl font-extrabold text-slate-900">Checkout</h1>
      <p className="mt-1 text-sm text-slate-500">Select your delivery address and review your Cash on Delivery order.</p>

      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Saved Addresses */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-brand-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">Delivery Address</h2>
            </div>

            {addresses.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`cursor-pointer rounded-2xl border p-4 transition ${
                      selectedAddressId === addr.id
                        ? 'border-brand-600 bg-brand-50/40 ring-2 ring-brand-600/20'
                        : 'border-slate-200 hover:border-slate-300'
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
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                        {addr.label}
                      </span>
                      {addr.defaultAddress && (
                        <span className="text-xs font-semibold text-brand-600">Default</span>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-bold text-slate-900">{addr.fullName}</p>
                    <p className="text-xs text-slate-600">{addr.addressLine}</p>
                    <p className="text-xs text-slate-600">
                      {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Phone: {addr.phone}</p>
                  </label>
                ))}
              </div>
            )}

            <div className="mt-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-brand-600">
                <input
                  type="radio"
                  name="addressChoice"
                  checked={selectedAddressId === 'new'}
                  onChange={() => setSelectedAddressId('new')}
                />
                <span>Use a new delivery address</span>
              </label>
            </div>

            {selectedAddressId === 'new' && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Phone *</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">Address Line *</label>
                  <input
                    type="text"
                    value={form.addressLine}
                    onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">City *</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">State *</label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Postal Code *</label>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Label</label>
                  <input
                    type="text"
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-emerald-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">Payment Method</h2>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-300 bg-emerald-50/60 p-4">
              <div>
                <p className="font-bold text-slate-900">Cash on Delivery (COD)</p>
                <p className="text-xs text-slate-600">Pay via cash or UPI at the time of delivery. Zero card info collected.</p>
              </div>
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>

            <div className="mt-4">
              <label htmlFor="order-notes" className="block text-xs font-semibold text-slate-700">
                Delivery Instructions (optional)
              </label>
              <textarea
                id="order-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Landmark or preferred delivery window..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-extrabold text-slate-900">Order Summary</h2>
          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-800">{item.productName}</p>
                  <p className="text-slate-500">Qty: {item.quantity}</p>
                </div>
                <span className="font-bold text-slate-900">{formatCurrency(item.lineTotal)}</span>
              </div>
            ))}
          </div>

          <dl className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <dt>Subtotal</dt>
              <dd className="font-semibold text-slate-900">{formatCurrency(cart?.subtotalAmount)}</dd>
            </div>
            <div className="flex justify-between text-slate-600">
              <dt>Shipping</dt>
              <dd className="font-semibold text-slate-900">
                {cart && cart.shippingAmount === 0 ? 'FREE' : formatCurrency(cart?.shippingAmount)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <dt>Total Payable</dt>
              <dd>{formatCurrency(cart?.totalAmount)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={placing}
            className="mt-6 w-full rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-bold text-white shadow hover:bg-brand-700 disabled:opacity-60"
          >
            {placing ? 'Placing Order...' : 'Place Order (COD)'}
          </button>
        </aside>
      </form>
    </div>
  );
}
