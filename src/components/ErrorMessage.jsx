import { AlertCircle, X } from 'lucide-react';
import { cn } from '../lib/cn';

export default function ErrorMessage({ message, title = 'Something went wrong', onDismiss, className }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800',
        className,
      )}
    >
      <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-500" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 break-words text-rose-700">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md p-0.5 text-rose-500 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          aria-label="Dismiss error"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
