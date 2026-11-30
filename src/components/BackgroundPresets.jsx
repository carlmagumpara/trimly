import { useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { ACCEPT_ATTRIBUTE, BACKGROUND_PRESETS } from '../lib/constants';
import { cn } from '../lib/cn';

function isSelected(background, preset) {
  if (background.type !== preset.type) return false;
  if (preset.type === 'transparent') return true;
  return String(background.value || '').toLowerCase() === String(preset.value || '').toLowerCase();
}

export default function BackgroundPresets({ background, onSelect, onCustomImageFile, customBackground, onClearCustomImage }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) onCustomImageFile(file);
    event.target.value = '';
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Presets</h4>
        <span className="text-xs text-zinc-400">{BACKGROUND_PRESETS.length} options</span>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5">
        {BACKGROUND_PRESETS.map((preset) => {
          const selected = isSelected(background, preset);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelect({ type: preset.type, value: preset.value ?? null, label: preset.label })}
              aria-pressed={selected}
              title={preset.label}
              className={cn(
                'group flex flex-col items-center gap-1.5 rounded-xl border p-2 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500',
                selected
                  ? 'border-violet-500 bg-violet-50/70 ring-1 ring-violet-400'
                  : 'border-zinc-200 bg-white hover:border-violet-300 hover:bg-zinc-50',
              )}
            >
              <span
                className={cn(
                  'h-8 w-full rounded-md border border-black/5 shadow-inner',
                  preset.swatch === 'transparent' && 'checkerboard checkerboard-sm',
                )}
                style={preset.swatch === 'transparent' ? undefined : { background: preset.swatch }}
              />
              <span className={cn('text-[11px] font-medium leading-tight', selected ? 'text-violet-700' : 'text-zinc-600')}>
                {preset.label}
              </span>
            </button>
          );
        })}

        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT_ATTRIBUTE}
          onChange={handleFileChange}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />

        {customBackground ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-pressed={background.type === 'image'}
              title="Replace custom background image"
              className={cn(
                'flex h-full w-full flex-col items-center gap-1.5 rounded-xl border p-2 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500',
                background.type === 'image'
                  ? 'border-violet-500 bg-violet-50/70 ring-1 ring-violet-400'
                  : 'border-zinc-200 bg-white hover:border-violet-300 hover:bg-zinc-50',
              )}
            >
              <img src={customBackground.url} alt="Custom background thumbnail" className="h-8 w-full rounded-md border border-black/5 object-cover" />
              <span className="max-w-full truncate text-[11px] font-medium text-zinc-600">Custom</span>
            </button>
            <button
              type="button"
              onClick={onClearCustomImage}
              className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-500 shadow-sm hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              aria-label="Remove custom background image"
            >
              <X size={12} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="group flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 p-2 text-center transition-all hover:border-violet-400 hover:bg-violet-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <span className="grid h-8 w-full place-items-center rounded-md bg-white text-zinc-400 group-hover:text-violet-600">
              <ImagePlus size={17} aria-hidden="true" />
            </span>
            <span className="text-[11px] font-medium text-zinc-600">Your image</span>
          </button>
        )}
      </div>
    </div>
  );
}
