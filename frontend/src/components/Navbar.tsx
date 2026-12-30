import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sun,
  ShoppingBag,
  Heart,
  User,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Truck,
  RotateCcw,
  MapPin,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { SearchBar } from './SearchBar';

const HEADER_CATEGORY_LINKS = [
  { label: 'Smartphones', to: '/products?category=Mobiles' },
  { label: 'Laptops', to: '/products?category=Laptops' },
  { label: 'Headphones', to: '/products?category=Headphones' },
  { label: 'Smartwatches', to: '/products?category=Smartwatches' },
  { label: 'Deals', to: '/products?featured=true', highlight: true },
  { label: 'All Electronics', to: '/products' },
];

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md">
      {/* Slim Coral-Orange Top Utility Bar */}
      <div className="bg-[#EF8954] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] font-medium sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" />
              Free Shipping on Orders Above &#8377;999
            </span>
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <RotateCcw className="h-3.5 w-3.5" />
              Easy 7-Day Returns
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/orders" className="inline-flex items-center gap-1 hover:underline">
              <MapPin className="h-3.5 w-3.5" />
              Track Order
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-1 hover:underline">
              <HelpCircle className="h-3.5 w-3.5" />
              Help &amp; Support
            </Link>
          </div>
        </div>
      </div>

      {/* Rounded White Main Navigation Bar */}
      <div className="border-b border-[#EEE7DF] bg-[#FFF9F3]/70 py-2.5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#EEE7DF] bg-white px-4 py-2.5 shadow-card">
            <Link to="/" className="flex shrink-0 items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF9F3] text-[#EF8954] border border-[#F8E5D6]">
                <Sun className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-bold tracking-wider text-[#172C3A]">
                ELECTROHUB
              </span>
            </Link>

            <nav className="hidden items-center gap-5 xl:flex" aria-label="Main navigation">
              {HEADER_CATEGORY_LINKS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`text-sm font-medium transition ${
                    item.highlight
                      ? 'font-semibold text-[#EF8954] hover:text-[#E2743D]'
                      : 'text-[#172C3A] hover:text-[#EF8954]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="hidden flex-1 max-w-xs md:block lg:max-w-sm">
              <SearchBar />
            </div>

            <div className="hidden items-center gap-2 md:flex">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 rounded-full bg-[#F8E5D6] px-3 py-1.5 text-xs font-bold text-[#172C3A] transition hover:bg-[#EF8954] hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#EF8954] group-hover:text-white" />
                  Admin
                </Link>
              )}

              <Link
                to={isAuthenticated ? '/profile' : '/login'}
                aria-label={isAuthenticated ? `Account: ${user?.fullName || 'Profile'}` : 'Sign in'}
                title={isAuthenticated ? user?.fullName || 'Profile' : 'Sign In with Email OTP'}
                className="inline-flex items-center gap-1.5 rounded-full p-2 text-[#172C3A] transition hover:bg-[#FFF9F3] hover:text-[#EF8954]"
              >
                <User className="h-5 w-5 stroke-[1.75]" />
                {isAuthenticated && (
                  <span className="hidden max-w-[80px] truncate text-xs font-semibold lg:inline">
                    {user?.fullName?.split(' ')[0] || 'Account'}
                  </span>
                )}
              </Link>

              <Link
                to="/wishlist"
                aria-label={`Wishlist with ${wishlistCount} saved items`}
                className="relative rounded-full p-2 text-[#172C3A] transition hover:bg-[#FFF9F3] hover:text-[#EF8954]"
              >
                <Heart className="h-5 w-5 stroke-[1.75]" />
                {wishlistCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EF8954] px-1 text-[10px] font-bold text-white">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                aria-label={`Shopping cart with ${itemCount} items`}
                className="relative rounded-full p-2 text-[#172C3A] transition hover:bg-[#FFF9F3] hover:text-[#EF8954]"
              >
                <ShoppingBag className="h-5 w-5 stroke-[1.75]" />
                {itemCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#172C3A] px-1 text-[10px] font-bold text-white">
                    {itemCount}
                  </span>
                )}
              </Link>

              {isAuthenticated && (
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  title="Sign Out"
                  className="rounded-full p-2 text-[#777777] transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle navigation menu"
                className="rounded-xl border border-[#EEE7DF] p-2 text-[#172C3A] transition hover:border-[#EF8954] xl:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>

            <div className="flex items-center gap-1.5 md:hidden">
              <Link to="/wishlist" className="relative rounded-full p-2 text-[#172C3A]" aria-label={`Wishlist with ${wishlistCount} saved items`}>
                <Heart className="h-5 w-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#EF8954] text-[10px] font-bold text-white">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link to="/cart" className="relative rounded-full p-2 text-[#172C3A]" aria-label="Cart">
                <ShoppingBag className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#172C3A] text-[10px] font-bold text-white">
                    {itemCount}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle navigation menu"
                className="rounded-xl border border-[#EEE7DF] p-2 text-[#172C3A]"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div className="mt-2.5 md:hidden">
            <SearchBar />
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-[#EEE7DF] bg-white px-4 py-4 shadow-soft xl:hidden">
          <div className="flex flex-col gap-1.5">
            {HEADER_CATEGORY_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2 text-sm font-semibold ${
                  item.highlight ? 'text-[#EF8954]' : 'text-[#172C3A] hover:bg-[#FFF9F3]'
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="my-1 border-t border-[#EEE7DF]" />
            <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold text-[#172C3A] hover:bg-[#FFF9F3]">
              Wishlist ({wishlistCount})
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium text-[#777777] hover:bg-[#FFF9F3]">
              About Us
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium text-[#777777] hover:bg-[#FFF9F3]">
              Help &amp; Support
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/orders" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold text-[#172C3A] hover:bg-[#FFF9F3]">
                  My Orders
                </Link>
                <Link to="/addresses" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold text-[#172C3A] hover:bg-[#FFF9F3]">
                  Saved Addresses
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold text-[#172C3A] hover:bg-[#FFF9F3]">
                  My Profile
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="rounded-xl bg-[#F8E5D6] px-3 py-2 text-sm font-bold text-[#172C3A]">
                    Admin Console
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 rounded-xl bg-rose-50 px-3 py-2 text-left text-sm font-semibold text-rose-700"
                >
                  Log Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-1 rounded-xl bg-[#EF8954] px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Sign In with Email OTP
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
