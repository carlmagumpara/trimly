import { useState } from 'react';
import { Pipette } from 'lucide-react';
import { cn } from '../lib/cn';

const HEX_PATTERN = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

export default function ColorPicker({ value, onChange }) {
  const color = typeof value === 'string' && HEX_PATTERN.test(value) ? value : '#7c3aed';
  const [invalid, setInvalid] = useState(false);

  const commitDraft = (rawValue) => {
    const trimmed = rawValue.trim();
    const next = trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
    if (HEX_PATTERN.test(next)) {
      setInvalid(false);
      onChange(next.toLowerCase());
    } else {
      setInvalid(true);
    }
  };

  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-zinc-500" htmlFor="custom-color-hex">
        Custom colour
      </label>
      <div className="flex items-center gap-2">
        <label className="relative h-11 w-11 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-zinc-200 shadow-sm focus-within:ring-2 focus-within:ring-violet-500">
          <span className="sr-only">Choose a custom background colour</span>
          <input
            type="color"
            value={color}
            onChange={(event) => {
              setInvalid(false);
              onChange(event.target.value);
            }}
            className="absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] cursor-pointer border-0 bg-transparent p-0"
          />
        </label>
        <div className="relative flex-1">
          <Pipette size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
          <input
            key={color}
            id="custom-color-hex"
            type="text"
            defaultValue={color}
            maxLength={7}
            spellCheck={false}
            onChange={() => setInvalid(false)}
            onBlur={(event) => commitDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                commitDraft(event.currentTarget.value);
                event.currentTarget.blur();
              }
            }}
            aria-invalid={invalid}
            aria-describedby={invalid ? 'color-hex-error' : undefined}
            className={cn(
              'h-11 w-full rounded-xl border bg-white pl-9 pr-3 text-sm font-medium text-zinc-800 outline-none transition-colors focus:ring-2 focus:ring-violet-500',
              invalid ? 'border-rose-300' : 'border-zinc-200 focus:border-violet-400',
            )}
          />
        </div>
      </div>
      {invalid ? (
        <p id="color-hex-error" className="mt-2 text-xs text-rose-600">
          Enter a valid hex colour, for example #7c3aed.
        </p>
      ) : (
        <p className="mt-2 text-xs text-zinc-400">Pick a colour or type a hex value and press Enter.</p>
      )}
    </div>
  );
}
