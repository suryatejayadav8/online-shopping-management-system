import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  ArrowLeft,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationContainer } from '../components/NotificationContainer';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-[#FFF9F3] text-[#172C3A]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#EEE7DF] bg-white lg:flex">
        <div className="flex items-center gap-3 border-b border-[#EEE7DF] px-6 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8E5D6] text-[#EF8954]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <span className="block font-display text-base font-bold text-[#172C3A]">ELECTROHUB Admin</span>
            <span className="block text-[11px] uppercase tracking-wider text-[#777777]">Operations Console</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 p-4" aria-label="Admin Navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#EF8954] text-white shadow-sm'
                    : 'text-[#777777] hover:bg-[#FFF9F3] hover:text-[#172C3A]'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[#EEE7DF] p-4">
          <div className="mb-3 rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] p-3 text-xs">
            <div className="font-semibold text-[#172C3A]">{user?.fullName}</div>
            <div className="truncate text-[#777777]">{user?.email}</div>
          </div>
          <Link
            to="/"
            className="mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#172C3A] transition hover:bg-[#FFF9F3] hover:text-[#EF8954]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#EEE7DF] bg-white px-4 py-3 lg:hidden">
          <span className="font-display font-bold text-[#172C3A]">ELECTROHUB Admin</span>
          <div className="flex items-center gap-2 overflow-x-auto text-xs font-semibold">
            {NAV_ITEMS.map(({ to, label }) => (
              <Link key={to} to={to} className="rounded-lg border border-[#EEE7DF] bg-[#FFF9F3] px-2.5 py-1.5 text-[#172C3A]">
                {label}
              </Link>
            ))}
            <Link to="/" className="rounded-lg bg-[#EF8954] px-2.5 py-1.5 font-bold text-white">
              Store
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <NotificationContainer />
    </div>
  );
}
