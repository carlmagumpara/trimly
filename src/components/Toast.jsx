import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../lib/cn';

const styles = {
  success: { icon: CheckCircle2, iconClass: 'text-emerald-500', ring: 'border-emerald-200' },
  error: { icon: AlertCircle, iconClass: 'text-rose-500', ring: 'border-rose-200' },
  info: { icon: Info, iconClass: 'text-violet-500', ring: 'border-violet-200' },
};

export default function Toast({ toast, onClose }) {
  const config = styles[toast?.type] || styles.info;
  const Icon = config.icon;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-6 sm:justify-end" aria-live="polite">
      {toast && (
        <div
          key={toast.id}
          role={toast.type === 'error' ? 'alert' : 'status'}
          className={cn(
            'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg shadow-zinc-900/10',
            config.ring,
          )}
        >
          <Icon size={19} className={cn('mt-0.5 shrink-0', config.iconClass)} aria-hidden="true" />
          <p className="flex-1 text-sm font-medium text-zinc-800">{toast.message}</p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            aria-label="Dismiss notification"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
