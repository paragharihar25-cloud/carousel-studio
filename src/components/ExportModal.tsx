import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  FileArchive,
  FileText,
  Image as ImageIcon,
  Loader2,
  X,
} from 'lucide-react';
import { useStudioStore, getAllThemes } from '../store/useStudioStore';
import { ASPECT_RATIOS, PLATFORMS } from '../data/platforms';
import { SlideRenderer } from './SlideRenderer';
import {
  exportAllSlidesZip,
  exportSingleSlidePng,
  exportSlidesPdf,
} from '../utils/export';

export function ExportModal() {
  const {
    projects,
    activeProjectId,
    activeSlideIndex,
    brandKits,
    customThemes,
    exportOpen,
    setModal,
    toast,
  } = useStudioStore();

  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [busyMode, setBusyMode] = useState<'pdf' | 'zip' | 'single' | null>(null);
  const [progress, setProgress] = useState<{ cur: number; total: number } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!exportOpen) return null;
  const project = projects.find((p) => p.id === activeProjectId);
  if (!project) return null;

  const allThemes = getAllThemes(customThemes);
  const theme = allThemes.find((t) => t.id === project.themeId) || allThemes[0];
  const brandKit = brandKits.find((b) => b.id === project.brandKitId) || brandKits[0];
  const aspectSpec = ASPECT_RATIOS[project.aspectRatio];
  const platformSpec = PLATFORMS[project.platform];

  const getValidNodes = () => slideRefs.current.filter((n): n is HTMLDivElement => n !== null);

  const handleExportPdf = async () => {
    const nodes = getValidNodes();
    if (nodes.length === 0) return;
    setBusyMode('pdf');
    setProgress({ cur: 0, total: nodes.length });
    try {
      await exportSlidesPdf(nodes, project.aspectRatio, project.title, (cur, total) =>
        setProgress({ cur, total })
      );
      toast('Clean PDF downloaded (2160px width, zero watermarks)');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'PDF export failed');
    } finally {
      setBusyMode(null);
      setProgress(null);
    }
  };

  const handleExportZip = async () => {
    const nodes = getValidNodes();
    if (nodes.length === 0) return;
    setBusyMode('zip');
    setProgress({ cur: 0, total: nodes.length });
    try {
      await exportAllSlidesZip(nodes, project.aspectRatio, project.title, (cur, total) =>
        setProgress({ cur, total })
      );
      toast(`Downloaded ${nodes.length} high-res PNG slides as ZIP`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'ZIP export failed');
    } finally {
      setBusyMode(null);
      setProgress(null);
    }
  };

  const handleExportSingle = async () => {
    const node = slideRefs.current[activeSlideIndex];
    if (!node) return;
    setBusyMode('single');
    try {
      await exportSingleSlidePng(node, project.aspectRatio, project.title, activeSlideIndex);
      toast(`Downloaded Slide ${activeSlideIndex + 1} PNG (2160px wide)`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'PNG export failed');
    } finally {
      setBusyMode(null);
    }
  };

  const handleCopyCaption = async () => {
    const text = project.hashtags.length
      ? `${project.caption}\n\n${project.hashtags.join(' ')}`
      : project.caption;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast('Formatted caption copied!');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        className="animate-modal-in w-full max-w-lg overflow-hidden rounded-2xl border shadow-2xl"
        style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--ui-border)' }}>
          <div>
            <h2 className="text-base font-bold">Watermark-Free Export</h2>
            <p className="font-mono text-[11px]" style={{ color: 'var(--ui-muted)' }}>
              {platformSpec.name} • {project.aspectRatio} • 2160 × {aspectSpec.height * 2} px • {project.slides.length} slides
            </p>
          </div>
          <button
            onClick={() => setModal('exportOpen', false)}
            disabled={busyMode !== null}
            className="rounded-lg p-1.5 hover:bg-[var(--ui-surface-hover)] disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-5">
          {progress && (
            <div className="space-y-1.5 rounded-xl border p-3" style={{ background: 'var(--ui-accent-soft)', borderColor: 'var(--ui-accent)' }}>
              <div className="flex justify-between text-xs font-semibold" style={{ color: 'var(--ui-accent)' }}>
                <span>Rendering clean high-DPI slides…</span>
                <span className="font-mono">{progress.cur}/{progress.total}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-black/10">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.round((progress.cur / Math.max(1, progress.total)) * 100)}%`,
                    background: 'var(--ui-accent)',
                  }}
                />
              </div>
            </div>
          )}

          <button
            onClick={handleExportPdf}
            disabled={busyMode !== null}
            className="flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition hover:border-[var(--ui-accent)]"
            style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: 'var(--ui-accent)' }}>
              {busyMode === 'pdf' ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileText className="h-5 w-5" />}
            </div>
            <div className="flex-1">
              <div className="text-sm font-bold">Download PDF (LinkedIn Ready)</div>
              <div className="text-xs" style={{ color: 'var(--ui-muted)' }}>
                Multi-page crisp PDF at 2160px equivalent width • Zero watermarks
              </div>
            </div>
          </button>

          <button
            onClick={handleExportZip}
            disabled={busyMode !== null}
            className="flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition hover:border-[var(--ui-accent)]"
            style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: 'var(--ui-ink)', color: 'var(--ui-surface)' }}>
              {busyMode === 'zip' ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileArchive className="h-5 w-5" />}
            </div>
            <div className="flex-1">
              <div className="text-sm font-bold">Download All PNGs (ZIP)</div>
              <div className="text-xs" style={{ color: 'var(--ui-muted)' }}>
                All {project.slides.length} slides bundled at 2160px resolution for Instagram & TikTok
              </div>
            </div>
          </button>

          <button
            onClick={handleExportSingle}
            disabled={busyMode !== null}
            className="flex w-full items-center gap-3.5 rounded-xl border p-4 text-left transition hover:border-[var(--ui-accent)]"
            style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border" style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border-strong)' }}>
              {busyMode === 'single' ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImageIcon className="h-5 w-5" />}
            </div>
            <div className="flex-1">
              <div className="text-sm font-bold">Single Image Post (Slide {activeSlideIndex + 1} PNG)</div>
              <div className="text-xs" style={{ color: 'var(--ui-muted)' }}>
                Export only the active slide as a standalone crisp graphic
              </div>
            </div>
          </button>

          <button
            onClick={handleCopyCaption}
            className="ui-btn-secondary flex w-full items-center justify-center gap-2 py-2.5 text-xs font-semibold"
          >
            {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : `Copy Formatted Caption (${project.caption.length}/${platformSpec.captionLimit} chars)`}
          </button>
        </div>
      </div>

      {/* Off-screen pristine render deck (no editor borders, selection outlines, or safe-zone guides) */}
      <div
        style={{
          position: 'fixed',
          left: '-99999px',
          top: 0,
          pointerEvents: 'none',
          zIndex: -1,
        }}
        aria-hidden="true"
      >
        {project.slides.map((s, idx) => (
          <div key={s.id} style={{ marginBottom: 40 }}>
            <SlideRenderer
              innerRef={(el) => {
                slideRefs.current[idx] = el;
              }}
              slide={s}
              slideIndex={idx}
              totalSlides={project.slides.length}
              theme={theme}
              brandKit={brandKit}
              aspectRatio={project.aspectRatio}
              accentOverride={project.accentOverride}
              customBgOverride={project.customBgOverride}
              fontScale={project.fontScale}
              paddingScale={project.paddingScale}
              editable={false}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
