import { Download, ShieldCheck, WandSparkles } from 'lucide-react';

const features = [
  {
    icon: WandSparkles,
    title: 'Accurate AI cut-outs',
    description:
      'An on-device neural network separates the subject from its background, preserving hair, soft edges and fine detail.',
  },
  {
    icon: ShieldCheck,
    title: 'Fast & private',
    description:
      'Images are processed entirely in your browser. Nothing is uploaded, no account is needed, and model files are cached after the first run.',
  },
  {
    icon: Download,
    title: 'Clean exports',
    description:
      'Download a full-resolution PNG with genuine transparency and zero quality loss, or choose JPG/WebP for smaller files with your custom background baked in.',
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="border-t border-zinc-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-600">Why Trimly</span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">Everything you need, nothing you don’t.</h2>
          <p className="mt-4 text-base text-zinc-500">
            A focused editor that does one job well — cut out your subject and make it yours. 100% free, with no
            watermarks and no quality loss.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article key={feature.title} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-600">
                  <Icon size={21} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-zinc-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">{feature.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
