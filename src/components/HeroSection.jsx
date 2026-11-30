import { ArrowDown, BadgeCheck, LockKeyhole, Sparkles, WandSparkles } from 'lucide-react';

export default function HeroSection() {
  return (
    <section id="home" className="hero-glow relative overflow-hidden">
      <div className="mx-auto max-w-4xl px-4 pb-10 pt-16 text-center sm:px-6 sm:pb-14 sm:pt-24">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-violet-700 shadow-sm">
          <Sparkles size={14} aria-hidden="true" />
          100% Free · On-device · No sign-up
        </div>

        <h1 className="text-balance text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
          Remove Image Backgrounds <span className="bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent">in Seconds.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-zinc-600 sm:text-lg">
          Cut out any subject with precision, change the background in a click, and export a crisp transparent PNG at
          its original resolution — 100% free, all inside your browser. Your images never leave your device.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#workspace"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition-colors hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
          >
            <WandSparkles size={17} aria-hidden="true" />
            Try it free
          </a>
          <a
            href="#features"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2"
          >
            See how it works
            <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            <LockKeyhole size={14} className="text-violet-500" aria-hidden="true" />
            100% private processing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck size={14} className="text-violet-500" aria-hidden="true" />
            No quality loss · no watermarks
          </span>
          <span>PNG · JPG · WebP</span>
          <span>Up to 12 MB per image</span>
        </div>
      </div>
    </section>
  );
}
