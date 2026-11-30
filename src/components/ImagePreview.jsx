import { cn } from '../lib/cn';

export default function ImagePreview({ src, alt, checkerboard = false, label, className, imageClassName }) {
  return (
    <div className={cn('relative overflow-hidden rounded-xl', checkerboard ? 'checkerboard' : 'bg-zinc-100', className)}>
      <img src={src} alt={alt} className={cn('relative h-full w-full object-contain', imageClassName)} />
      {label && (
        <span className="absolute bottom-2 left-2 rounded-md bg-zinc-900/70 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
          {label}
        </span>
      )}
    </div>
  );
}
