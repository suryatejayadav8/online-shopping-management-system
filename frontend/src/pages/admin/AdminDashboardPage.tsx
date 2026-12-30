import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Package, ShoppingCart, IndianRupee, AlertTriangle } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';
import type { AdminDashboardStats } from '../../types';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/format';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .dashboard()
      .then(setStats)
      .catch((err) => setError(extractErrorMessage(err, 'Unable to load admin dashboard.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading admin telemetry..." />;
  if (error || !stats) {
    return <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">{error}</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">Store Overview</span>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A]">Admin Dashboard</h1>
        <p className="text-sm text-[#777777]">Live electronics store metrics backed by MySQL 8.4.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#EEE7DF] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between text-[#777777]">
            <span className="text-xs font-bold uppercase tracking-wider">Total Customers</span>
            <Users className="h-5 w-5 text-[#EF8954]" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#172C3A]">{stats.totalCustomers}</p>
        </div>

        <div className="rounded-2xl border border-[#EEE7DF] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between text-[#777777]">
            <span className="text-xs font-bold uppercase tracking-wider">Products (Active / Total)</span>
            <Package className="h-5 w-5 text-[#EF8954]" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#172C3A]">
            {stats.activeProducts} <span className="text-base font-medium text-[#777777]">/ {stats.totalProducts}</span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#EEE7DF] bg-white p-5 shadow-card">
          <div className="flex items-center justify-between text-[#777777]">
            <span className="text-xs font-bold uppercase tracking-wider">Total Orders</span>
            <ShoppingCart className="h-5 w-5 text-[#EF8954]" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#172C3A]">{stats.totalOrders}</p>
          <p className="mt-1 text-xs text-[#777777]">{stats.pendingOrders} awaiting dispatch</p>
        </div>

        <div className="rounded-2xl border border-[#EF8954]/40 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between text-[#777777]">
            <span className="text-xs font-bold uppercase tracking-wider">Completed Revenue</span>
            <IndianRupee className="h-5 w-5 text-[#EF8954]" />
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#EF8954]">
            {formatCurrency(stats.completedRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#777777]">Active pipeline: {formatCurrency(stats.pipelineRevenue)}</p>
        </div>
      </div>

      {/* Sales Overview by Status */}
      <div className="rounded-2xl border border-[#EEE7DF] bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-[#172C3A]">Order Pipeline Overview</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {Object.entries(stats.ordersByStatus).map(([status, count]) => (
            <div key={status} className="rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] p-3 text-center">
              <span className="block text-xl font-extrabold text-[#172C3A]">{count}</span>
              <span className="mt-1 block text-[11px] font-semibold text-[#777777]">{status.replaceAll('_', ' ')}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent Orders */}
        <section className="rounded-2xl border border-[#EEE7DF] bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#172C3A]">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-[#EF8954] hover:underline">
              Manage All &rarr;
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#EEE7DF]">
            {stats.recentOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#777777]">No orders placed yet.</p>
            ) : (
              stats.recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-mono font-bold text-[#172C3A]">{order.orderNumber}</p>
                    <p className="text-xs text-[#777777]">
                      {order.customerEmail} · {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#172C3A]">{formatCurrency(order.totalAmount)}</p>
                    <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${ORDER_STATUS_META[order.orderStatus].color}`}>
                      {ORDER_STATUS_META[order.orderStatus].label}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Low Stock Products */}
        <section className="rounded-2xl border border-[#EEE7DF] bg-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#EF8954]" />
              <h2 className="font-display text-lg font-bold text-[#172C3A]">Low Stock Alerts (&le; 10 units)</h2>
            </div>
            <Link to="/admin/products" className="text-xs font-bold text-[#EF8954] hover:underline">
              Manage Inventory &rarr;
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#EEE7DF]">
            {stats.lowStockProducts.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#777777]">All active products have healthy stock levels.</p>
            ) : (
              stats.lowStockProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-bold text-[#172C3A]">{p.name}</p>
                    <p className="font-mono text-xs text-[#777777]">SKU: {p.sku}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.stockQuantity <= 5 ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-[#F8E5D6] text-[#172C3A]'}`}>
                    {p.stockQuantity} left
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
