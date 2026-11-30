import { LockKeyhole, Sparkles } from 'lucide-react';
import { NAV_LINKS } from '../lib/constants';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="about" className="border-t border-zinc-200 bg-zinc-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-500 text-white">
                <Sparkles size={17} aria-hidden="true" />
              </span>
              <span className="text-base font-semibold text-zinc-900">Trimly</span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-500">
              100% free, private AI background removal with no quality loss. Built with React, Vite and an on-device
              segmentation model.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-800">Explore</h3>
            <ul className="mt-3 space-y-2">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-zinc-500 transition-colors hover:text-violet-600">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#workspace" className="text-sm text-zinc-500 transition-colors hover:text-violet-600">
                  Start editing
                </a>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-800">
              <LockKeyhole size={15} className="text-violet-600" aria-hidden="true" />
              Privacy first
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-500">
              Your images are decoded and processed locally with an ONNX model in your browser. They are never uploaded
              to a server or stored in a database. Temporary preview URLs are revoked when you replace or reset an
              image. On first use, the model and runtime files (hosted by IMG.LY) are downloaded and cached by your
              browser; no image data is sent with those requests.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-zinc-200 pt-6 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {CURRENT_YEAR} Trimly. Made for quick, private image editing.</p>
          <p>Powered by @imgly/background-removal · Runs entirely on your device</p>
        </div>
      </div>
    </footer>
  );
}
