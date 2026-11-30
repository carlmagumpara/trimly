import { useRef, useState } from 'react';
import { BadgeCheck, FileImage, ImagePlus, Loader2, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { ACCEPT_ATTRIBUTE, MAX_FILE_SIZE } from '../lib/constants';
import { cn } from '../lib/cn';
import { formatBytes, formatDimensions } from '../lib/imageUtils';
import Button from './Button';
import ErrorMessage from './ErrorMessage';

export default function ImageUploader({
  image,
  error,
  isReading,
  sizeLabel,
  onFile,
  onRemove,
  onClearError,
  isBusy = false,
  compact = false,
}) {
  const inputRef = useRef(null);
  const dragDepthRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleChange = (event) => {
    const file = event.target.files?.[0];
    if (file) onFile(file);
    // Reset so selecting the same file again still fires a change event.
    event.target.value = '';
  };

  const handleDragEnter = (event) => {
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) onFile(file);
  };

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept={ACCEPT_ATTRIBUTE}
      onChange={handleChange}
      className="sr-only"
      tabIndex={-1}
      aria-hidden="true"
    />
  );

  if (compact && image) {
    return (
      <div className="space-y-2">
        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:p-4">
          {input}
          <img
            src={image.url}
            alt="Uploaded original"
            className="h-14 w-14 shrink-0 rounded-lg border border-zinc-200 object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-zinc-800">{image.name}</p>
            <p className="mt-0.5 text-xs text-zinc-500">
              {formatDimensions(image.width, image.height)} · {sizeLabel}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={isBusy}
            >
              <RefreshCw size={14} aria-hidden="true" />
              Replace
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              disabled={isBusy}
              aria-label="Remove uploaded image and start over"
            >
              <Trash2 size={15} aria-hidden="true" />
              <span className="sm:hidden">Remove</span>
            </Button>
          </div>
        </div>
        <ErrorMessage message={error} title="Upload failed" onDismiss={onClearError} />
      </div>
    );
  }

  return (
    <div className="w-full">
      {input}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragEnter={handleDragEnter}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        disabled={isReading}
        aria-label="Upload an image by clicking or dragging and dropping it here"
        className={cn(
          'group flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 sm:py-20',
          isDragging
            ? 'border-violet-500 bg-violet-50/80 scale-[1.005]'
            : 'border-zinc-300 bg-white hover:border-violet-400 hover:bg-violet-50/40',
          isReading && 'cursor-wait opacity-70',
        )}
      >
        <span
          className={cn(
            'grid h-16 w-16 place-items-center rounded-2xl bg-violet-50 text-violet-600 ring-1 ring-violet-100 transition-transform duration-200 group-hover:scale-105',
            isDragging && 'bg-violet-100',
          )}
        >
          {isReading ? (
            <Loader2 size={28} className="animate-spin" aria-hidden="true" />
          ) : (
            <UploadCloud size={28} strokeWidth={1.8} aria-hidden="true" />
          )}
        </span>

        <span className="mt-5 text-lg font-semibold text-zinc-900 sm:text-xl">
          {isReading ? 'Reading your image…' : 'Drag & drop your image here'}
        </span>
        <span className="mt-2 flex flex-wrap items-center justify-center gap-1 text-sm text-zinc-500">
          or <span className="font-semibold text-violet-600 underline decoration-violet-300 underline-offset-2">browse files</span> from your device
        </span>
        <span className="mt-6 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-medium text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <FileImage size={14} aria-hidden="true" />
            PNG, JPG, JPEG, WebP
          </span>
          <span aria-hidden="true">·</span>
          <span>Max {formatBytes(MAX_FILE_SIZE)}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck size={14} aria-hidden="true" />
            100% free · no quality loss
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <ImagePlus size={14} aria-hidden="true" />
            Stays on your device
          </span>
        </span>
      </button>
      <ErrorMessage message={error} title="Upload failed" onDismiss={onClearError} className="mt-3" />
    </div>
  );
}
