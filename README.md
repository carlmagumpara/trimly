# Trimly — AI Image Background Remover

A polished React + Vite web app that removes image backgrounds with a **real AI model**, lets you replace the background, and exports full-resolution images. **100% free**, with no watermarks and no quality loss. Everything runs in the browser — no account, no uploaded images, no API keys, and no external model CDN.

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
```

Node.js 22+ is recommended (the project is developed on Node 24).

## How background removal works

Processing uses [`@imgly/background-removal`](https://www.npmjs.com/package/@imgly/background-removal), an open-source **on-device ONNX segmentation model**. The image is decoded in the browser, the model produces an alpha matte, and the cut-out PNG blob is composited locally.

- **No secret API key is required**, so there is no backend endpoint and nothing to expose in frontend environment variables.
- **Images are never uploaded.** The model and runtime assets are bundled in `public/models/` and served from `/models/` on this site; the browser caches them after the first use. No third-party CDN is contacted.
- First run loads roughly **80 MB** (`isnet_fp16`, the default) or **40 MB** (`isnet_quint8`) from this site. Progress is shown during loading and inference.
- Processing has a 4-minute timeout to accommodate slow first downloads.
- **100% free:** no sign-up, no watermarks, no paid API and no usage quota.
- **No quality loss:** the model config uses `rescale: true`, so the alpha matte is generated at the source resolution. The cut-out is exported as a lossless PNG at the original dimensions — no downscaling and no re-compression. JPG/WebP are opt-in lossy formats with a user-controlled quality slider.

### Optional configuration

Environment variables are **non-secret build-time settings**:

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_BG_REMOVAL_MODEL` | `isnet_fp16` | Model variant: `isnet_fp16` (best quality), `isnet` or `isnet_quint8` (smaller/faster). |
| `VITE_BG_REMOVAL_ASSET_BASE` | `/models/` | URL (with trailing slash) of the model/wasm assets. Change it to load them from a different host or CDN. |

Copy `.env.example` to `.env.local` to set them. There is no paid API, no usage quota, and no server-side credential to manage. The full asset set in `public/models/` is about 328 MB (all model variants plus the ONNX runtime); it is copied into the static build and cached aggressively because the chunk files are content-hashed.

## Features

- Drag-and-drop or file-picker upload with type/size validation (PNG, JPG, JPEG, WebP, up to 12 MB and 12,000 px per dimension).
- Real AI cut-out with progress, timeout, retry, and graceful error states. No simulated or CSS-only results.
- Before/after comparison slider with keyboard support, zoom, fit-to-screen, and original/result/compare modes.
- Background editor: transparent, solid presets, custom hex/colour picker, gradients, uploaded background image, and reset.
- Full-resolution, no-quality-loss exports: transparent PNG (genuine alpha, lossless), plus optional JPG (white flattening when transparent) and WebP (alpha supported) with a quality slider.
- File metadata, descriptive filenames, toasts, privacy notice, responsive layout, focus states, and reduced-motion support.

## Project structure

```
public/
  models/                     # self-hosted ONNX model weights + WASM runtime (~328 MB)
src/
  App.jsx                     # workspace orchestration
  components/                 # presentational, reusable UI components
  hooks/
    useImageUpload.js         # validation + source image URL lifetime
    useBackgroundRemoval.js   # real model invocation + progress/errors
    useCompositePreview.js    # full-resolution canvas compositing
    useToast.js               # notifications
  lib/
    constants.js              # limits, presets, env config
    imageUtils.js             # validation, canvas rendering, encoding, download
    cn.js                     # tailwind-merge helper
```

## Deploying to Vercel

The app is a static Vite build, so no serverless functions, database, or Firebase are needed.

### Git integration (recommended)

1. Push the project to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Vercel detects Vite and uses the settings in `vercel.json`: `npm ci` → `npm run build` → `dist/`.
3. Set build-time environment variables in **Project Settings → Environment Variables** if you want to change the model or self-host its assets (see the table above). They are plain public config values — never put secrets in `VITE_*` variables.
4. Every push to a branch produces a preview deployment; the production branch deploys automatically.

`vercel.json` also adds an SPA fallback rewrite, immutable caching for hashed `/assets/*` and `/models/*` files, and baseline security headers. It sets COOP/COEP cross-origin isolation so the ONNX runtime can use multi-threaded WASM; the model assets are same-origin, so COEP require-corp does not block them. No CSP is set, since it would require careful allow-listing of WASM blob workers.

### CLI

```bash
npm i -g vercel@latest
vercel          # preview deployment
vercel --prod   # production promotion
```

### Other static hosts

`npm run build` produces a static `dist/` folder that works on Netlify, GitHub Pages, or any static host. Configure SPA fallback to `index.html`. The model assets in `public/models/` are copied to `dist/models/` and served from `/models/` automatically. To refresh them, download `https://staticimgly.com/@imgly/background-removal-data/<version>/package.tgz` and replace the contents of `public/models/` with `package/dist/` (the version must match `@imgly/background-removal`); to serve them from elsewhere, set `VITE_BG_REMOVAL_ASSET_BASE` to that URL.

## Security note

`npm audit` reports a high-severity advisory for `zod` v3, a transitive dependency of `@imgly/background-removal`. It concerns memory exhaustion when validating oversized *constrained collections*. This app only parses a small, developer-controlled config object through that schema, so the advisory is not reachable from user input. Upgrading to zod 4 breaks the library (it still uses the removed `z.function().args()` API), so the dependency is kept at its compatible version.

## Verification performed

- Production build and lint complete successfully.
- Invalid type and 13 MB files are rejected with clear messages.
- Drag-and-drop and file-picker uploads both work.
- Real model processed a 600 × 900 photo in-browser; progress reached 100% with no console errors.
- All model/runtime requests resolve to the local `/models/` path; no third-party CDN requests are made.
- Slider keyboard interaction, solid presets, custom hex colour, custom background image, and workspace reset all work.
- Exported PNG has an RGBA colour type with genuine alpha transparency; JPG and WebP exports are valid files with correct signatures.
- Desktop and 390 px mobile layouts render correctly.
