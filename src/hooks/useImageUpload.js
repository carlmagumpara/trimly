import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_IMAGE_DIMENSION } from '../lib/constants';
import { formatBytes, formatDimensions, readImageDimensions, validateImageFile } from '../lib/imageUtils';

/**
 * Handles file validation, decoding and object-URL lifetime for the source
 * image. Keeping this separate from components makes the upload flow reusable
 * and ensures URLs are always released.
 */
export function useImageUpload() {
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [isReading, setIsReading] = useState(false);
  const urlRef = useRef(null);

  const releaseUrl = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const selectFile = useCallback(
    async (file) => {
      setError('');
      const validation = validateImageFile(file);
      if (!validation.ok) {
        setError(validation.message);
        return false;
      }

      setIsReading(true);
      let previewUrl = null;
      try {
        const { width, height } = await readImageDimensions(file);
        if (!width || !height) {
          throw new Error('Could not read the image dimensions. Please try another file.');
        }
        if (Math.max(width, height) > MAX_IMAGE_DIMENSION) {
          throw new Error(
            `Image is too large (${formatDimensions(width, height)}). Maximum supported dimension is ${MAX_IMAGE_DIMENSION} px.`,
          );
        }

        previewUrl = URL.createObjectURL(file);
        releaseUrl();
        urlRef.current = previewUrl;
        setImage({
          file,
          url: previewUrl,
          name: file.name || 'image',
          size: file.size,
          type: file.type,
          width,
          height,
        });
        return true;
      } catch (err) {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setError(err instanceof Error ? err.message : 'Could not read this image. Please try another file.');
        return false;
      } finally {
        setIsReading(false);
      }
    },
    [releaseUrl],
  );

  const clearImage = useCallback(() => {
    releaseUrl();
    setImage(null);
    setError('');
  }, [releaseUrl]);

  useEffect(() => () => releaseUrl(), [releaseUrl]);

  return { image, error, isReading, selectFile, clearImage, setError, sizeLabel: image ? formatBytes(image.size) : '' };
}
