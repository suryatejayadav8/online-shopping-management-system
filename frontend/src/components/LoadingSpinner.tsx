import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-[#777777]" role="status" aria-live="polite">
      <Loader2 className="h-8 w-8 animate-spin text-[#EF8954]" />
      <span className="mt-3 text-sm font-medium text-[#172C3A]">{label}</span>
    </div>
  );
}
