import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { User, MapPin, Package, ShieldCheck, Heart } from 'lucide-react';
import { authApi, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { formatDateTime } from '../utils/format';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { notify } = useNotification();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      notify('Full name must be at least 2 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      await authApi.updateProfile({ fullName: fullName.trim(), phone: phone.trim() || undefined });
      await refreshUser();
      notify('Profile updated successfully.', 'success');
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">Account Dashboard</span>
      <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A]">My Profile</h1>
      <p className="mt-1 text-sm text-[#777777]">Manage your verified account details and shortcuts.</p>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        <form onSubmit={handleSave} className="space-y-4 rounded-3xl border border-[#EEE7DF] bg-white p-6 shadow-card md:col-span-2">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#F8E5D6] bg-[#FFF9F3] text-[#EF8954]">
              <User className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold text-[#172C3A]">{user?.email}</p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified via Email OTP · {user?.role}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="profile-name" className="block text-sm font-semibold text-[#172C3A]">Full Name</label>
            <input
              id="profile-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-3.5 py-2.5 text-sm text-[#172C3A] focus:border-[#EF8954] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-phone" className="block text-sm font-semibold text-[#172C3A]">Phone Number</label>
            <input
              id="profile-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="mt-1 w-full rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-3.5 py-2.5 text-sm text-[#172C3A] focus:border-[#EF8954] focus:bg-white focus:outline-none"
            />
          </div>

          <p className="text-xs text-[#777777]">
            Last sign-in: {formatDateTime(user?.lastLoginAt)}
          </p>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#EF8954] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#E2743D] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="space-y-4">
          <Link to="/orders" className="flex items-center gap-3 rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-5 shadow-card transition hover:border-[#EF8954]">
            <Package className="h-5 w-5 text-[#EF8954]" />
            <div>
              <p className="font-bold text-[#172C3A]">My Orders</p>
              <p className="text-xs text-[#777777]">View order history &amp; tracking</p>
            </div>
          </Link>
          <Link to="/addresses" className="flex items-center gap-3 rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-5 shadow-card transition hover:border-[#EF8954]">
            <MapPin className="h-5 w-5 text-[#EF8954]" />
            <div>
              <p className="font-bold text-[#172C3A]">Saved Addresses</p>
              <p className="text-xs text-[#777777]">Manage delivery destinations</p>
            </div>
          </Link>
          <Link to="/wishlist" className="flex items-center gap-3 rounded-2xl border border-[#EEE7DF] bg-[#FFF9F3] p-5 shadow-card transition hover:border-[#EF8954]">
            <Heart className="h-5 w-5 text-[#EF8954]" />
            <div>
              <p className="font-bold text-[#172C3A]">Wishlist</p>
              <p className="text-xs text-[#777777]">Saved electronics &amp; gear</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
