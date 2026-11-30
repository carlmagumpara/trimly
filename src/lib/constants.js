// Upload constraints. Kept generous for large photos but bounded so a single
// file cannot exhaust browser memory during canvas compositing.
export const MAX_FILE_SIZE = 12 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 12000;
export const ACCEPTED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const ACCEPT_ATTRIBUTE = 'image/png,image/jpeg,image/webp';

// Background removal is performed locally by an ONNX model. The first run
// downloads model weights (~80 MB for fp16, ~40 MB for quint8) which are then
// cached by the browser. Allow a long timeout for that initial download.
export const PROCESSING_TIMEOUT_MS = 240000;
export const MODEL_NAME = (import.meta.env.VITE_BG_REMOVAL_MODEL || 'isnet_fp16').trim();
// Model weights and the ONNX WASM runtime are bundled in public/models/ and
// served from /models/, so no third-party CDN is needed. Override with an
// absolute URL (including a trailing slash) to load them from elsewhere.
export const MODEL_ASSET_BASE = (import.meta.env.VITE_BG_REMOVAL_ASSET_BASE ?? '/models/').trim();

export const EXPORT_FORMATS = [
  { value: 'image/png', label: 'PNG', extension: 'png', hint: 'Keeps transparency' },
  { value: 'image/jpeg', label: 'JPG', extension: 'jpg', hint: 'Smallest file' },
  { value: 'image/webp', label: 'WebP', extension: 'webp', hint: 'Transparency + small' },
];

export const BACKGROUND_PRESETS = [
  { id: 'transparent', label: 'Transparent', type: 'transparent', swatch: 'transparent' },
  { id: 'white', label: 'White', type: 'color', value: '#ffffff', swatch: '#ffffff' },
  { id: 'black', label: 'Black', type: 'color', value: '#000000', swatch: '#000000' },
  { id: 'slate', label: 'Slate', type: 'color', value: '#64748b', swatch: '#64748b' },
  { id: 'violet', label: 'Violet', type: 'color', value: '#7c3aed', swatch: '#7c3aed' },
  { id: 'sunset', label: 'Sunset', type: 'gradient', value: '#fb7185,#f59e0b', swatch: 'linear-gradient(135deg,#fb7185,#f59e0b)' },
  { id: 'ocean', label: 'Ocean', type: 'gradient', value: '#38bdf8,#4f46e5', swatch: 'linear-gradient(135deg,#38bdf8,#4f46e5)' },
  { id: 'mint', label: 'Mint', type: 'gradient', value: '#34d399,#0ea5e9', swatch: 'linear-gradient(135deg,#34d399,#0ea5e9)' },
];

export const DEFAULT_BACKGROUND = BACKGROUND_PRESETS[0];

export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Features', href: '#features' },
  { label: 'About', href: '#about' },
];
