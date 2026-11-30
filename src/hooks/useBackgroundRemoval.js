import { useCallback, useEffect, useRef, useState } from 'react';
import { removeBackground } from '@imgly/background-removal';
import { MODEL_ASSET_BASE, MODEL_NAME, PROCESSING_TIMEOUT_MS } from '../lib/constants';

const fetchProgress = new Map();

function buildConfig(onProgress) {
  const config = {
    // Keep the alpha matte at the source resolution and emit lossless PNG.
    // Disabling `rescale` would downsize the result to the model's input size.
    rescale: true,
    output: { format: 'image/png', quality: 1 },
    progress: (key, current, total) => {
      if (key.startsWith('fetch:')) {
        const fraction = total > 0 ? Math.min(current / total, 1) : 0;
        fetchProgress.set(key, fraction);
        const values = [...fetchProgress.values()];
        const average = values.reduce((sum, value) => sum + value, 0) / values.length;
        const isRuntime = key.toLowerCase().includes('wasm');
        onProgress({
          percent: Math.round(4 + average * 66),
          label: isRuntime ? 'Loading AI runtime…' : 'Loading AI model…',
        });
        return;
      }

      const stages = {
        'compute:decode': { percent: 74, label: 'Preparing your image…' },
        'compute:inference': { percent: 84, label: 'Finding the subject…' },
        'compute:mask': { percent: 92, label: 'Refining edges and fine details…' },
        'compute:encode': { percent: 97, label: 'Rendering transparent PNG…' },
      };
      onProgress(stages[key] || { percent: 96, label: 'Finishing up…' });
    },
  };

  if (MODEL_NAME) config.model = MODEL_NAME;
  if (MODEL_ASSET_BASE) {
    // The library resolves asset names with `new URL(name, publicPath)`, so
    // the base must be an absolute URL that ends in a slash.
    const base = MODEL_ASSET_BASE.endsWith('/') ? MODEL_ASSET_BASE : `${MODEL_ASSET_BASE}/`;
    config.publicPath = new URL(base, window.location.href).href;
  }
  return config;
}

function withTimeout(promise, timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new Error('The background removal took too long. Please try again.')),
      timeoutMs,
    );
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function normalizeError(error) {
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();

  if (lower.includes('took too long') || lower.includes('timeout')) {
    return 'Processing timed out. Check your connection and try again — the first run downloads the AI model.';
  }
  if (
    lower.includes('fetch') ||
    lower.includes('network') ||
    lower.includes('load failed') ||
    lower.includes('resource metadata')
  ) {
    return 'Could not load the AI model. Check your connection and try again. Model files are cached after the first load.';
  }
  if (lower.includes('memory') || lower.includes('allocate')) {
    return 'Your device ran out of memory while processing. Try a smaller image or close other tabs.';
  }
  return `Background removal failed: ${message}`;
}

/** Runs the real on-device segmentation model and owns the resulting blob URL. */
export function useBackgroundRemoval() {
  const [status, setStatus] = useState('idle');
  const [progress, setProgress] = useState({ percent: 0, label: '' });
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const inFlightRef = useRef(false);
  const resultUrlRef = useRef(null);

  const reset = useCallback(() => {
    if (inFlightRef.current) return;
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
    fetchProgress.clear();
    setResult(null);
    setStatus('idle');
    setError('');
    setProgress({ percent: 0, label: '' });
  }, []);

  const remove = useCallback(async (file) => {
    if (!file || inFlightRef.current) return null;

    inFlightRef.current = true;
    fetchProgress.clear();
    setStatus('processing');
    setError('');
    setProgress({ percent: 3, label: 'Starting the AI model…' });

    try {
      const blob = await withTimeout(
        removeBackground(file, buildConfig((value) => setProgress(value))),
        PROCESSING_TIMEOUT_MS,
      );
      if (!blob || blob.size < 100) {
        throw new Error('The model returned an empty result.');
      }

      const url = URL.createObjectURL(blob);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = url;
      setResult({ blob, url });
      setProgress({ percent: 100, label: 'Done!' });
      setStatus('success');
      return { blob, url };
    } catch (err) {
      setError(normalizeError(err));
      setStatus('error');
      return null;
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  useEffect(
    () => () => {
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    },
    [],
  );

  return { status, progress, error, result, isProcessing: status === 'processing', remove, reset };
}
