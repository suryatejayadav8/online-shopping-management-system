import { useEffect, useState, type FormEvent } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { addressApi, extractErrorMessage } from '../services/api';
import type { Address } from '../types';
import { useNotification } from '../context/NotificationContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmationDialog } from '../components/ConfirmationDialog';

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  addressLine: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  label: 'Home',
  defaultAddress: false,
};

export function AddressesPage() {
  const { notify } = useNotification();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadAddresses = async () => {
    setLoading(true);
    try {
      setAddresses(await addressApi.list());
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to load addresses.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAddresses();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await addressApi.update(editingId, form);
        notify('Address updated.', 'success');
      } else {
        await addressApi.create(form);
        notify('Address added.', 'success');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadAddresses();
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to save address.'), 'error');
    }
  };

  const handleEdit = (addr: Address) => {
    setEditingId(addr.id);
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      addressLine: addr.addressLine,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
      label: addr.label,
      defaultAddress: addr.defaultAddress,
    });
    setShowForm(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">Saved Addresses</h1>
          <p className="mt-1 text-sm text-slate-500">Manage delivery addresses for fast checkout.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_FORM);
            setShowForm(!showForm);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          Add Address
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-lg font-bold text-slate-900">
            {editingId ? 'Edit Delivery Address' : 'New Delivery Address'}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input required placeholder="Address Line" value={form.addressLine} onChange={(e) => setForm({ ...form, addressLine: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
            <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input required placeholder="Postal Code" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Label (Home / Work)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
              <input type="checkbox" checked={form.defaultAddress} onChange={(e) => setForm({ ...form, defaultAddress: e.target.checked })} />
              Set as default delivery address
            </label>
          </div>
          <div className="mt-5 flex gap-3">
            <button type="submit" className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white">Save Address</button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600">Cancel</button>
          </div>
        </form>
      )}

      <div className="mt-8">
        {loading ? (
          <LoadingSpinner label="Loading saved addresses..." />
        ) : addresses.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <MapPin className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-3 text-lg font-bold text-slate-800">No saved addresses yet</h2>
            <p className="mt-1 text-sm text-slate-500">Add a delivery address to speed up checkout.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {addresses.map((addr) => (
              <div key={addr.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">{addr.label}</span>
                    {addr.defaultAddress && <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">Default</span>}
                  </div>
                  <p className="mt-3 font-bold text-slate-900">{addr.fullName}</p>
                  <p className="text-sm text-slate-600">{addr.addressLine}</p>
                  <p className="text-sm text-slate-600">{addr.city}, {addr.state} - {addr.postalCode}</p>
                  <p className="mt-1 text-xs text-slate-500">Phone: {addr.phone}</p>
                </div>
                <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-3">
                  <button type="button" onClick={() => handleEdit(addr)} className="text-xs font-bold text-brand-600 hover:underline">
                    Edit
                  </button>
                  <button type="button" onClick={() => setDeleteId(addr.id)} className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline">
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmationDialog
        open={deleteId !== null}
        title="Delete address?"
        message="This saved address will be removed from your account."
        confirmLabel="Delete"
        danger
        onConfirm={async () => {
          if (deleteId !== null) {
            await addressApi.remove(deleteId);
            notify('Address deleted.', 'info');
            setDeleteId(null);
            await loadAddresses();
          }
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
