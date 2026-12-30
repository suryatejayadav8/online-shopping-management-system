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
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">Directory</span>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A]">Registered Customers</h1>
        <p className="text-sm text-[#777777]">View customer accounts and control account access.</p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading customer directory..." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#EEE7DF] bg-white shadow-card">
          <table className="min-w-full divide-y divide-[#EEE7DF] text-left text-sm">
            <thead className="bg-[#FFF9F3] text-xs font-bold uppercase tracking-wider text-[#777777]">
              <tr>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Verified</th>
                <th className="px-4 py-3.5">Joined</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE7DF]">
              {customers.map((c) => (
                <tr key={c.id} className="transition hover:bg-[#FFF9F3]/60">
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#172C3A]">{c.fullName || 'Customer'}</p>
                    <p className="text-xs text-[#777777]">{c.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-emerald-700">
                    {c.emailVerified ? 'OTP Verified' : 'Pending'}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#777777]">{formatDateTime(c.createdAt)}</td>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${c.accountStatus === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {c.accountStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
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
