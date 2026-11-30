import { useCallback, useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, RotateCcw, ScanLine, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import BackgroundToolbar from './components/BackgroundToolbar';
import Button from './components/Button';
import ErrorMessage from './components/ErrorMessage';
import ExportControls from './components/ExportControls';
import FeaturesSection from './components/FeaturesSection';
import Footer from './components/Footer';
import HeroSection from './components/HeroSection';
import ImagePreview from './components/ImagePreview';
import ImageUploader from './components/ImageUploader';
import Navbar from './components/Navbar';
import ProcessingIndicator from './components/ProcessingIndicator';
import Toast from './components/Toast';
import BeforeAfterSlider from './components/BeforeAfterSlider';
import { useBackgroundRemoval } from './hooks/useBackgroundRemoval';
import { useCompositePreview } from './hooks/useCompositePreview';
import { useImageUpload } from './hooks/useImageUpload';
import { useToast } from './hooks/useToast';
import { cn } from './lib/cn';
import { DEFAULT_BACKGROUND, EXPORT_FORMATS } from './lib/constants';
import { createExportBlob, downloadBlob, formatBytes, validateImageFile } from './lib/imageUtils';

const ZOOM_LEVELS = [0.5, 0.75, 1, 1.5, 2, 3];

const VIEW_MODES = [
  { id: 'compare', label: 'Compare', icon: ScanLine },
  { id: 'original', label: 'Original', icon: ImageIcon },
  { id: 'processed', label: 'Result', icon: Sparkles },
];

export default function App() {
  const upload = useImageUpload();
  const removal = useBackgroundRemoval();
  const { toast, showToast, dismissToast } = useToast();

  const [background, setBackground] = useState(DEFAULT_BACKGROUND);
  const [customBackground, setCustomBackground] = useState(null);
  const customBackgroundUrlRef = useRef(null);

  const [viewMode, setViewMode] = useState('compare');
  const [sliderPercent, setSliderPercent] = useState(50);
  const [zoomIndex, setZoomIndex] = useState(2);
  const [exportFormat, setExportFormat] = useState('image/png');
  const [exportQuality, setExportQuality] = useState(0.92);
  const [isExporting, setIsExporting] = useState(false);

  const composite = useCompositePreview({
    subjectUrl: removal.result?.url || null,
    width: upload.image?.width || 0,
    height: upload.image?.height || 0,
    background,
  });

  const zoom = ZOOM_LEVELS[zoomIndex];

  const clearCustomBackground = useCallback(() => {
    if (customBackgroundUrlRef.current) {
      URL.revokeObjectURL(customBackgroundUrlRef.current);
      customBackgroundUrlRef.current = null;
    }
    setCustomBackground(null);
  }, []);

  useEffect(() => () => {
    if (customBackgroundUrlRef.current) URL.revokeObjectURL(customBackgroundUrlRef.current);
  }, []);

  const handleFileSelect = async (file) => {
    if (removal.isProcessing) {
      showToast('Please wait for the current image to finish processing.', 'info');
      return;
    }
    const accepted = await upload.selectFile(file);
    if (!accepted) return;

    removal.reset();
    setBackground(DEFAULT_BACKGROUND);
    clearCustomBackground();
    setViewMode('compare');
    setSliderPercent(50);
    setZoomIndex(2);
    showToast('Image ready — click “Remove background” to start.', 'info');
  };

  const handleRemoveBackground = async () => {
    if (!upload.image || removal.isProcessing) return;
    const result = await removal.remove(upload.image.file);
    if (result) showToast('Background removed successfully.', 'success');
  };

  const handleCustomBackgroundFile = (file) => {
    const validation = validateImageFile(file);
    if (!validation.ok) {
      showToast(validation.message, 'error');
      return;
    }

    if (customBackgroundUrlRef.current) URL.revokeObjectURL(customBackgroundUrlRef.current);
    const url = URL.createObjectURL(file);
    customBackgroundUrlRef.current = url;
    setCustomBackground({ url, name: file.name || 'custom background' });
    setBackground({ type: 'image', value: url, label: file.name || 'Custom image' });
    showToast('Custom background applied.', 'success');
  };

  const handleResetWorkspace = () => {
    if (removal.isProcessing) return;
    clearCustomBackground();
    upload.clearImage();
    removal.reset();
    setBackground(DEFAULT_BACKGROUND);
    setViewMode('compare');
    setSliderPercent(50);
    setZoomIndex(2);
    document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDownload = async () => {
    const canvas = composite.canvasRef.current;
    if (!canvas || composite.isRendering || isExporting) return;

    setIsExporting(true);
    try {
      const formatInfo = EXPORT_FORMATS.find((option) => option.value === exportFormat) || EXPORT_FORMATS[0];
      const blob = await createExportBlob({
        canvas,
        format: exportFormat,
        quality: exportQuality,
        flattenTransparency: background.type === 'transparent',
      });
      downloadBlob(blob, `background-removed.${formatInfo.extension}`);
      showToast(`Saved background-removed.${formatInfo.extension} (${formatBytes(blob.size)})`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not export the image.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const hasResult = Boolean(removal.result && composite.url && upload.image);
  const previewSrc = viewMode === 'original' ? upload.image?.url : composite.url;

  return (
    <div className="min-h-screen bg-zinc-50">
      <Navbar />
      <main>
        <HeroSection />

        <section id="workspace" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-600">Workspace</span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">Make your image stand out</h2>
              <p className="mt-1.5 text-sm text-zinc-500">Upload, remove, customise and download — all in one place.</p>
            </div>
            {upload.image && removal.status === 'success' && (
              <Button variant="secondary" onClick={handleResetWorkspace}>
                <RotateCcw size={15} aria-hidden="true" />
                Start over
              </Button>
            )}
          </div>

          {!upload.image ? (
            <div className="mx-auto max-w-3xl">
              <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
                <ImageUploader
                  image={null}
                  error={upload.error}
                  isReading={upload.isReading}
                  onFile={handleFileSelect}
                  onClearError={() => upload.setError('')}
                />
              </div>
              <p className="mt-4 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-zinc-400">
                <Sparkles size={14} className="mt-0.5 shrink-0 text-violet-500" aria-hidden="true" />
                Your image stays on your device. Processing runs locally in your browser — no uploads, no storage, no sign-up.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <ImageUploader
                compact
                image={upload.image}
                error={upload.error}
                sizeLabel={upload.sizeLabel}
                isReading={upload.isReading}
                isBusy={removal.isProcessing}
                onFile={handleFileSelect}
                onRemove={handleResetWorkspace}
                onClearError={() => upload.setError('')}
              />

              {removal.status === 'processing' && <ProcessingIndicator progress={removal.progress} />}

              {removal.status === 'error' && (
                <div className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <ErrorMessage message={removal.error} title="Could not remove the background" className="flex-1 border-0 bg-transparent px-0 py-0" />
                  <Button onClick={handleRemoveBackground} variant="secondary" className="shrink-0">
                    <RotateCcw size={15} aria-hidden="true" />
                    Try again
                  </Button>
                </div>
              )}

              {removal.status === 'idle' && (
                <div className="flex flex-col items-center rounded-2xl border border-violet-200 bg-gradient-to-b from-violet-50/70 to-white px-6 py-10 text-center shadow-sm">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-violet-100 text-violet-600">
                    <Sparkles size={22} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-zinc-900">Ready when you are</h3>
                  <p className="mt-1 max-w-md text-sm text-zinc-500">
                    Our AI will find the subject and erase the background at its original resolution — 100% free, with
                    no quality loss. The first run loads the model (~80 MB) from this site.
                  </p>
                  <Button size="lg" className="mt-5" onClick={handleRemoveBackground}>
                    <Sparkles size={18} aria-hidden="true" />
                    Remove Background
                  </Button>
                </div>
              )}

              {hasResult && (
                <>
                  <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Image comparison">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex rounded-xl bg-zinc-100 p-1" role="group" aria-label="Preview mode">
                        {VIEW_MODES.map((mode) => {
                          const Icon = mode.icon;
                          const active = viewMode === mode.id;
                          return (
                            <button
                              key={mode.id}
                              type="button"
                              onClick={() => setViewMode(mode.id)}
                              aria-pressed={active}
                              className={cn(
                                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500',
                                active ? 'bg-white text-violet-700 shadow-sm' : 'text-zinc-500 hover:text-zinc-800',
                              )}
                            >
                              <Icon size={14} aria-hidden="true" />
                              {mode.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1.5" role="group" aria-label="Zoom controls">
                        <button
                          type="button"
                          onClick={() => setZoomIndex((index) => Math.max(0, index - 1))}
                          disabled={zoomIndex === 0}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                          aria-label="Zoom out"
                        >
                          <ZoomOut size={15} aria-hidden="true" />
                        </button>
                        <span className="w-12 text-center text-xs font-medium tabular-nums text-zinc-500">{Math.round(zoom * 100)}%</span>
                        <button
                          type="button"
                          onClick={() => setZoomIndex((index) => Math.min(ZOOM_LEVELS.length - 1, index + 1))}
                          disabled={zoomIndex === ZOOM_LEVELS.length - 1}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                          aria-label="Zoom in"
                        >
                          <ZoomIn size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setZoomIndex(2)}
                          className="ml-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-violet-600 hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                        >
                          Fit
                        </button>
                      </div>
                    </div>

                    <div className="max-h-[70vh] overflow-auto rounded-xl bg-zinc-50 p-2 sm:p-4">
                      <div
                        className="mx-auto w-full max-w-3xl"
                        style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
                      >
                        {viewMode === 'compare' ? (
                          <BeforeAfterSlider
                            originalSrc={upload.image.url}
                            processedSrc={composite.url}
                            width={upload.image.width}
                            height={upload.image.height}
                            value={sliderPercent}
                            onChange={setSliderPercent}
                          />
                        ) : (
                          <div className="relative w-full" style={{ aspectRatio: `${upload.image.width} / ${upload.image.height}` }}>
                            <ImagePreview
                              src={previewSrc}
                              alt={viewMode === 'original' ? 'Original image' : 'Processed image with selected background'}
                              checkerboard={viewMode === 'processed' && background.type === 'transparent'}
                              label={viewMode === 'original' ? 'Original' : 'Result'}
                              className="h-full w-full"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 text-center text-xs text-zinc-400">
                      {viewMode === 'compare'
                        ? 'Drag the handle or use arrow keys to compare before and after.'
                        : `${upload.image.width} × ${upload.image.height} px · ${upload.sizeLabel}`}
                    </p>
                  </section>

                  <BackgroundToolbar
                    background={background}
                    onBackgroundChange={setBackground}
                    customBackground={customBackground}
                    onCustomImageFile={handleCustomBackgroundFile}
                    onClearCustomImage={() => {
                      clearCustomBackground();
                      setBackground(DEFAULT_BACKGROUND);
                    }}
                    onReset={() => setBackground(DEFAULT_BACKGROUND)}
                    isRendering={composite.isRendering}
                    renderError={composite.error}
                  />

                  <ExportControls
                    format={exportFormat}
                    onFormatChange={setExportFormat}
                    quality={exportQuality}
                    onQualityChange={setExportQuality}
                    onDownload={handleDownload}
                    isExporting={isExporting}
                    disabled={composite.isRendering || !composite.url}
                    backgroundType={background.type}
                    sizeLabel={upload.sizeLabel}
                  />
                </>
              )}
            </div>
          )}
        </section>

        <FeaturesSection />
      </main>
      <Footer />
      <Toast toast={toast} onClose={dismissToast} />
    </div>
  );
}
