import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-slate-500" role="status" aria-live="polite">
      <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      <span className="mt-3 text-sm font-medium">{label}</span>
    </div>
  );
}
