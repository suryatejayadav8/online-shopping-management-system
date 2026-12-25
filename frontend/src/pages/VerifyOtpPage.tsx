import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, RefreshCw, ArrowLeft } from 'lucide-react';
import { authApi, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

interface VerifyLocationState {
  email?: string;
  fullName?: string;
  cooldown?: number;
  from?: string;
}

export function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const { notify } = useNotification();

  const state = (location.state as VerifyLocationState | null) ?? {};
  const [email, setEmail] = useState(state.email || '');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(state.cooldown ?? 60);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit numeric verification code.');
      return;
    }

    setVerifying(true);
    try {
      const res = await authApi.verifyOtp({
        email: email.trim(),
        otp: otp.trim(),
        fullName: state.fullName,
      });
      loginWithToken(res.token, res.user);
      notify(res.message, 'success');
      if (res.user.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate(state.from || '/', { replace: true });
      }
    } catch (err) {
      const msg = extractErrorMessage(err, 'OTP verification failed.');
      setError(msg);
      notify(msg, 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !email.trim()) return;
    setError(null);
    setResending(true);
    try {
      const res = await authApi.resendOtp({ email: email.trim(), fullName: state.fullName });
      setCooldown(res.resendCooldownSeconds);
      notify('A new verification code has been dispatched.', 'success');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to resend verification code.');
      setError(msg);
      notify(msg, 'error');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="flex items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-brand-600">
            <KeyRound className="h-6 w-6" />
          </span>
        </div>

        <h1 className="mt-4 text-center font-display text-2xl font-extrabold text-slate-900">
          Verify Email OTP
        </h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          Enter the 6-digit code sent to <strong className="text-slate-800">{email || 'your email'}</strong>.
        </p>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify} className="mt-6 space-y-4" noValidate>
          {!state.email && (
            <div>
              <label htmlFor="verify-email" className="block text-sm font-semibold text-slate-700">
                Email Address
              </label>
              <input
                id="verify-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="otp-code" className="block text-sm font-semibold text-slate-700">
              6-Digit Verification Code
            </label>
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.5em] text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={verifying}
            className="w-full rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
          >
            {verifying ? 'Verifying...' : 'Verify & Sign In'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs">
          <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900">
            <ArrowLeft className="h-3.5 w-3.5" />
            Change email
          </Link>

          <button
            type="button"
            disabled={cooldown > 0 || resending}
            onClick={handleResend}
            className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700 disabled:cursor-not-allowed disabled:text-slate-400"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
          </button>
        </div>
      </div>
    </div>
  );
}
