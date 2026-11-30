import { Download, Loader2 } from 'lucide-react';
import { EXPORT_FORMATS } from '../lib/constants';
import { cn } from '../lib/cn';
import Button from './Button';

export default function ExportControls({
  format,
  onFormatChange,
  quality,
  onQualityChange,
  onDownload,
  isExporting,
  disabled,
  backgroundType,
  sizeLabel,
}) {
  const selected = EXPORT_FORMATS.find((option) => option.value === format) || EXPORT_FORMATS[0];
  const keepAlpha = format !== 'image/jpeg' && backgroundType === 'transparent';

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="export-title">
      <h3 id="export-title" className="text-base font-semibold text-zinc-900">Export your image</h3>
      <p className="mt-1 text-xs text-zinc-500">100% free · Full resolution · No quality loss · {sizeLabel}</p>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-zinc-500">Output format</span>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Output format">
            {EXPORT_FORMATS.map((option) => {
              const active = option.value === format;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onFormatChange(option.value)}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500',
                    active
                      ? 'border-violet-500 bg-violet-50 ring-1 ring-violet-400'
                      : 'border-zinc-200 bg-white hover:border-violet-300 hover:bg-zinc-50',
                  )}
                >
                  <span className={cn('block text-sm font-semibold', active ? 'text-violet-700' : 'text-zinc-800')}>{option.label}</span>
                  <span className="mt-0.5 block text-[10px] leading-tight text-zinc-500">{option.hint}</span>
                </button>
              );
            })}
          </div>

          {format !== 'image/png' && (
            <div className="mt-4">
              <label htmlFor="export-quality" className="flex items-center justify-between text-xs font-medium text-zinc-600">
                <span>Quality</span>
                <span className="tabular-nums text-zinc-500">{Math.round(quality * 100)}%</span>
              </label>
              <input
                id="export-quality"
                type="range"
                min="0.6"
                max="1"
                step="0.02"
                value={quality}
                onChange={(event) => onQualityChange(Number(event.target.value))}
                className="mt-2 h-2 w-full cursor-pointer accent-violet-600"
              />
            </div>
          )}
        </div>

        <Button size="lg" onClick={onDownload} disabled={disabled || isExporting} className="w-full lg:w-auto">
          {isExporting ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Download size={18} aria-hidden="true" />}
          {isExporting ? 'Preparing…' : `Download ${selected.label}`}
        </Button>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-zinc-400">
        {format === 'image/jpeg' && backgroundType === 'transparent'
          ? 'JPG cannot store transparency, so a white background is added automatically. JPG is lossy — choose PNG for zero quality loss.'
          : keepAlpha
            ? 'Lossless PNG: genuine transparency, original resolution and no quality reduction.'
            : 'Your selected background is baked into the exported file. JPG/WebP are lossy — choose PNG for zero quality loss.'}
      </p>
    </section>
  );
}
