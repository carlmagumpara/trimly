import { useEffect, useRef, useState } from 'react';
import { canvasToBlob, renderComposite } from '../lib/imageUtils';

/**
 * Rebuilds the full-resolution preview whenever the cut-out or the selected
 * background changes. The original cut-out is never modified, so switching
 * backgrounds cannot lose the user's result.
 */
export function useCompositePreview({ subjectUrl, width, height, background }) {
  const [url, setUrl] = useState(null);
  const [isRendering, setIsRendering] = useState(false);
  const [error, setError] = useState('');
  const canvasRef = useRef(null);
  const urlRef = useRef(null);

  useEffect(() => {
    if (!subjectUrl || !width || !height) {
      canvasRef.current = null;
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }
      return undefined;
    }

    let cancelled = false;

    // Small debounce keeps dragging the colour picker smooth.
    const timer = window.setTimeout(async () => {
      setIsRendering(true);
      setError('');
      try {
        const canvas = await renderComposite({ subjectUrl, width, height, background });
        const blob = await canvasToBlob(canvas, 'image/png');
        if (cancelled) return;

        canvasRef.current = canvas;
        const nextUrl = URL.createObjectURL(blob);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = nextUrl;
        setUrl(nextUrl);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not render the preview.');
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [subjectUrl, width, height, background]);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  return { url, isRendering, error, canvasRef };
}
