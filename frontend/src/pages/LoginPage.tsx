import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, ShieldCheck, ArrowRight, UserPlus } from 'lucide-react';
import { authApi, extractErrorMessage } from '../services/api';
import { useNotification } from '../context/NotificationContext';

export function LoginPage() {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useNotification();
  const redirectFrom = (location.state as { from?: string } | null)?.from || '/';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'REGISTER' && fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.sendOtp({
        email: trimmedEmail,
        fullName: mode === 'REGISTER' ? fullName.trim() : undefined,
        purpose: mode,
      });
      notify(res.message, 'success');
      navigate('/verify-otp', {
        state: {
          email: trimmedEmail,
          fullName: mode === 'REGISTER' ? fullName.trim() : undefined,
          cooldown: res.resendCooldownSeconds,
          expiresIn: res.expiresInSeconds,
          from: redirectFrom,
        },
      });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to send verification code.');
      setError(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-[#EEE7DF] bg-white p-8 shadow-soft">
        <div className="flex items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF9F3] border border-[#F8E5D6] text-[#EF8954]">
            {mode === 'REGISTER' ? <UserPlus className="h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
          </span>
        </div>

        <h1 className="mt-4 text-center font-display text-2xl font-bold text-[#172C3A]">
          {mode === 'REGISTER' ? 'Create Your ELECTROHUB Account' : 'Sign In with Email OTP'}
        </h1>
        <p className="mt-2 text-center text-sm text-[#777777]">
          Passwordless, secure 6-digit verification delivered directly to your inbox.
        </p>

        <div className="mt-6 grid grid-cols-2 rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('LOGIN');
              setError(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'LOGIN' ? 'bg-white text-[#172C3A] shadow-sm' : 'text-[#777777] hover:text-[#172C3A]'
            }`}
          >
            Existing Customer
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('REGISTER');
              setError(null);
            }}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              mode === 'REGISTER' ? 'bg-white text-[#172C3A] shadow-sm' : 'text-[#777777] hover:text-[#172C3A]'
            }`}
          >
            New Registration
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {mode === 'REGISTER' && (
            <div>
              <label htmlFor="fullName" className="block text-sm font-semibold text-[#172C3A]">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Surya Teja Yadav"
                className="mt-1.5 w-full rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-3.5 py-2.5 text-sm text-[#172C3A] focus:border-[#EF8954] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F8E5D6]"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-[#172C3A]">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#777777]" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] py-2.5 pl-10 pr-3.5 text-sm text-[#172C3A] focus:border-[#EF8954] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F8E5D6]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#EF8954] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E2743D] disabled:opacity-60"
          >
            <span>{submitting ? 'Sending OTP...' : 'Send OTP'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#777777]">
          Your 6-digit code expires in 5 minutes and can only be used once.
        </p>
      </div>
    </div>
  );
}
