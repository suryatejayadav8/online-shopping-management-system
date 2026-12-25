import { useEffect, useState } from 'react';
import { adminApi, extractErrorMessage } from '../../services/api';
import type { AdminCustomer } from '../../types';
import { formatDateTime } from '../../utils/format';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useNotification } from '../../context/NotificationContext';

export function AdminCustomersPage() {
  const { notify } = useNotification();
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setCustomers(await adminApi.listCustomers());
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to load customers.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const toggleStatus = async (customer: AdminCustomer) => {
    const next = customer.accountStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      const updated = await adminApi.updateCustomerStatus(customer.id, next);
      setCustomers((prev) => prev.map((c) => (c.id === customer.id ? updated : c)));
      notify(`Customer ${customer.email} is now ${next}.`, 'success');
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to update customer status.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Registered Customers</h1>
        <p className="text-sm text-slate-500">View customer accounts and control account access.</p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading customer directory..." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Verified</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-900">{c.fullName || 'Customer'}</p>
                    <p className="text-xs text-slate-500">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-emerald-700">
                    {c.emailVerified ? 'OTP Verified' : 'Pending'}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(c.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${c.accountStatus === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {c.accountStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(c)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                        c.accountStatus === 'ACTIVE'
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {c.accountStatus === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
