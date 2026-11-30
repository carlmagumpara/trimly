import { ACCEPTED_MIME_TYPES, MAX_FILE_SIZE } from './constants';

const EXTENSION_PATTERN = /\.(png|jpe?g|webp)$/i;

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  return `${value >= 10 || index === 0 ? Math.round(value) : value.toFixed(1)} ${units[index]}`;
}

export function formatDimensions(width, height) {
  if (!width || !height) return 'Unknown size';
  return `${width} × ${height} px`;
}

/**
 * Client-side validation. The model performs its own decoding checks as well,
 * but rejecting bad files early gives users faster, clearer feedback.
 */
export function validateImageFile(file) {
  if (!file) {
    return { ok: false, message: 'Please choose an image file.' };
  }

  const hasValidType = ACCEPTED_MIME_TYPES.includes(file.type);
  const hasValidExtension = EXTENSION_PATTERN.test(file.name || '');
  if (!hasValidType && !(file.type === '' && hasValidExtension)) {
    return {
      ok: false,
      message: 'Unsupported file type. Please upload a PNG, JPG, JPEG, or WebP image.',
    };
  }

  if (file.size === 0) {
    return { ok: false, message: 'This file is empty. Please choose another image.' };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      ok: false,
      message: `Image is too large (${formatBytes(file.size)}). The maximum size is ${formatBytes(MAX_FILE_SIZE)}.`,
    };
  }

  return { ok: true };
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('The image could not be decoded. Try a different file.'));
    image.src = src;
  });
}

/** Decode a File to get its intrinsic dimensions without keeping a URL around. */
export async function readImageDimensions(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    return { width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function drawImageCover(context, image, width, height) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawnWidth = image.naturalWidth * scale;
  const drawnHeight = image.naturalHeight * scale;
  context.drawImage(image, (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight);
}

function paintGradient(context, value, width, height) {
  const [from, to] = String(value || '').split(',');
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, from?.trim() || '#fb7185');
  gradient.addColorStop(1, to?.trim() || '#f59e0b');
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
}

/**
 * Composite the cut-out subject over the selected background at full
 * resolution. Transparent backgrounds leave the canvas alpha untouched, so
 * PNG/WebP exports keep genuine transparency.
 */
export async function renderComposite({ subjectUrl, width, height, background }) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, width, height);

  if (background.type === 'color') {
    context.fillStyle = background.value;
    context.fillRect(0, 0, width, height);
  } else if (background.type === 'gradient') {
    paintGradient(context, background.value, width, height);
  } else if (background.type === 'image' && background.value) {
    const backdrop = await loadImage(background.value);
    drawImageCover(context, backdrop, width, height);
  }

  const subject = await loadImage(subjectUrl);
  context.drawImage(subject, 0, 0, width, height);
  return canvas;
}

export function canvasToBlob(canvas, mimeType, quality = 0.92) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Your browser could not encode the image in that format.'));
      },
      mimeType,
      quality,
    );
  });
}

/**
 * Create the final download blob. JPEG cannot store alpha, so a transparent
 * canvas is flattened onto white first; PNG and WebP keep real transparency.
 */
export async function createExportBlob({ canvas, format, quality, flattenTransparency }) {
  let target = canvas;

  if (format === 'image/jpeg' && flattenTransparency) {
    const flattened = document.createElement('canvas');
    flattened.width = canvas.width;
    flattened.height = canvas.height;
    const context = flattened.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(canvas, 0, 0);
    target = flattened;
  }

  return canvasToBlob(target, format, quality);
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser time to start the download before releasing the URL.
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
