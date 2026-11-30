import { Loader2 } from 'lucide-react';

export default function ProcessingIndicator({ progress }) {
  const percent = Math.max(0, Math.min(100, Math.round(progress?.percent || 0)));

  return (
    <div className="w-full rounded-2xl border border-violet-200 bg-white p-6 shadow-sm sm:p-8" role="status" aria-live="polite">
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <div className="relative grid h-14 w-14 place-items-center rounded-2xl bg-violet-50 text-violet-600">
          <Loader2 size={26} className="animate-spin" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-zinc-900">Removing background</h3>
        <p className="mt-1 text-sm text-zinc-500">{progress?.label || 'Preparing the AI model…'}</p>

        <div className="mt-5 w-full">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>AI processing</span>
            <span>{percent}%</span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-zinc-100"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Background removal progress"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-[width] duration-300 ease-out motion-reduce:transition-none"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-zinc-400">
          First use loads the AI model (~80 MB) from this site and caches it in your browser. Your image keeps its
          original resolution — no downscaling, no re-compression, no quality loss.
        </p>
      </div>
    </div>
  );
}
