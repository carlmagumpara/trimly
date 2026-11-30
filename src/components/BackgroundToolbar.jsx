import { Layers3, RotateCcw } from 'lucide-react';
import BackgroundPresets from './BackgroundPresets';
import Button from './Button';
import ColorPicker from './ColorPicker';

export default function BackgroundToolbar({
  background,
  onBackgroundChange,
  customBackground,
  onCustomImageFile,
  onClearCustomImage,
  onReset,
  isRendering,
  renderError,
}) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="background-editor-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600">
            <Layers3 size={18} aria-hidden="true" />
          </span>
          <div>
            <h3 id="background-editor-title" className="text-base font-semibold text-zinc-900">Background editor</h3>
            <p className="mt-0.5 text-xs text-zinc-500">
              Current: <span className="font-medium text-zinc-700">{background.label || 'Transparent'}</span>
              {isRendering && <span className="ml-2 text-violet-600">· updating…</span>}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw size={14} aria-hidden="true" />
          Reset to transparent
        </Button>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-8">
        <BackgroundPresets
          background={background}
          onSelect={onBackgroundChange}
          onCustomImageFile={onCustomImageFile}
          customBackground={customBackground}
          onClearCustomImage={onClearCustomImage}
        />
        <div className="flex flex-col gap-4">
          <ColorPicker
            value={background.type === 'color' ? background.value : '#7c3aed'}
            onChange={(value) => onBackgroundChange({ type: 'color', value, label: 'Custom colour' })}
          />
          <div className="rounded-xl bg-zinc-50 px-3 py-2.5 text-xs leading-relaxed text-zinc-500">
            The cut-out stays transparent — your chosen background is placed behind the subject, never over it.
          </div>
        </div>
      </div>

      {renderError && (
        <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700" role="alert">
          {renderError}
        </p>
      )}
    </section>
  );
}
