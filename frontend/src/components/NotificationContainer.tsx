import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useNotification } from '../context/NotificationContext';

export function NotificationContainer() {
  const { toasts, dismiss } = useNotification();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2.5"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const styles =
          toast.type === 'success'
            ? 'border-[#EF8954]/40 bg-white text-[#172C3A]'
            : toast.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-[#EEE7DF] bg-[#FFF9F3] text-[#172C3A]';
        const iconColor =
          toast.type === 'success'
            ? 'text-[#EF8954]'
            : toast.type === 'error'
              ? 'text-rose-600'
              : 'text-[#172C3A]';
        const Icon =
          toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? AlertCircle : Info;

        return (
          <div
            key={toast.id}
            role="alert"
            className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-soft transition-all ${styles}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
            <p className="flex-1 text-sm font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-[#777777] transition hover:text-[#172C3A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
