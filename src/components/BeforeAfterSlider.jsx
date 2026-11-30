import { useRef } from 'react';
import { GripVertical } from 'lucide-react';
import { cn } from '../lib/cn';

const clamp = (value) => Math.min(100, Math.max(0, value));

export default function BeforeAfterSlider({ originalSrc, processedSrc, width, height, value, onChange, disabled = false }) {
  const containerRef = useRef(null);
  const draggingRef = useRef(false);
  const percent = clamp(value);

  const updateFromPointer = (clientX) => {
    if (disabled || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (!rect.width) return;
    onChange(clamp(Math.round(((clientX - rect.left) / rect.width) * 100)));
  };

  const handlePointerDown = (event) => {
    if (disabled) return;
    draggingRef.current = true;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateFromPointer(event.clientX);
  };

  const handlePointerMove = (event) => {
    if (draggingRef.current) updateFromPointer(event.clientX);
  };

  const handlePointerUp = (event) => {
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event) => {
    if (disabled) return;
    const steps = {
      ArrowLeft: -2,
      ArrowDown: -2,
      ArrowRight: 2,
      ArrowUp: 2,
      PageDown: -10,
      PageUp: 10,
    };
    if (event.key === 'Home') {
      event.preventDefault();
      onChange(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      onChange(100);
    } else if (steps[event.key] !== undefined) {
      event.preventDefault();
      onChange(clamp(percent + steps[event.key]));
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ aspectRatio: `${width} / ${height}`, touchAction: 'none' }}
      className={cn(
        'relative w-full select-none overflow-hidden rounded-xl bg-zinc-100',
        disabled ? 'cursor-default' : 'cursor-ew-resize',
      )}
      aria-label="Before and after image comparison"
    >
      {/* Original image fills the frame. */}
      <img src={originalSrc} alt="Original image before background removal" className="absolute inset-0 h-full w-full object-contain" draggable="false" />

      {/* Processed image is revealed on the right of the handle. */}
      <div className="checkerboard absolute inset-0" style={{ clipPath: `inset(0 0 0 ${percent}%)` }}>
        <img
          src={processedSrc}
          alt="Image after background removal"
          className="absolute inset-0 h-full w-full object-contain"
          draggable="false"
        />
      </div>

      <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-zinc-900/70 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
        Before
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-md bg-violet-600/85 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
        After
      </span>

      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_6px_rgba(0,0,0,0.35)]"
        style={{ left: `${percent}%` }}
      />

      <button
        type="button"
        role="slider"
        aria-label="Comparison slider — drag or use arrow keys to reveal the result"
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${percent}% original and ${100 - percent}% result visible`}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        style={{ left: `${percent}%` }}
        className="absolute top-1/2 z-10 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-violet-600 bg-white text-violet-600 shadow-lg transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300 active:scale-95"
      >
        <GripVertical size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
