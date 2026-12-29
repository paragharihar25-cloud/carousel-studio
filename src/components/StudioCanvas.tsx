import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Loader2,
  Redo2,
  Send,
  Shield,
  Sparkles,
  Undo2,
  Wand2,
  Minimize2,
  Maximize2,
  Zap,
  ListOrdered,
  X,
} from 'lucide-react';
import { useStudioStore, getAllGhostwriters, getAllThemes } from '../store/useStudioStore';
import { ASPECT_RATIOS, PLATFORMS, PLATFORM_LIST } from '../data/platforms';
import { SlideRenderer } from './SlideRenderer';
import { SafeZoneOverlay } from './SafeZoneOverlay';
import { RightTray } from './RightTray';
import { runSlideAiAction } from '../utils/gemini';
import { exportSingleSlidePng } from '../utils/export';
import type { AiActionType } from '../types';

export function StudioCanvas() {
  const {
    projects,
    activeProjectId,
    activeSlideIndex,
    brandKits,
    customThemes,
    customWriters,
    settings,
    showSafeZone,
    past,
    future,
    setShowSafeZone,
    switchPlatform,
    switchAspectRatio,
    setActiveSlideIndex,
    updateSlide,
    undo,
    redo,
    setModal,
    toast,
  } = useStudioStore();

  const project = projects.find((p) => p.id === activeProjectId);
  const allThemes = getAllThemes(customThemes);
  const allWriters = getAllGhostwriters(customWriters);

  const containerRef = useRef<HTMLDivElement>(null);
  const exportNodeRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.42);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [aiBusy, setAiBusy] = useState<string | null>(null);
  const [askAiOpen, setAskAiOpen] = useState(false);
  const [askPrompt, setAskPrompt] = useState('');
  const [exportingOne, setExportingOne] = useState(false);
  const [mobileTrayOpen, setMobileTrayOpen] = useState(false);

  const aspectSpec = project ? ASPECT_RATIOS[project.aspectRatio] : ASPECT_RATIOS['4:5'];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const recalc = () => {
      const availW = Math.max(220, el.clientWidth - 40);
      const availH = Math.max(260, el.clientHeight - 40);
      const nextScale = Math.min(availW / aspectSpec.width, availH / aspectSpec.height, 0.72);
      setScale(Math.max(0.18, nextScale));
    };
    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspectSpec.width, aspectSpec.height]);

  const handleOverflow = useCallback((overflow: boolean) => {
    setIsOverflowing(overflow);
  }, []);

  if (!project) return null;
  const slide = project.slides[activeSlideIndex] || project.slides[0];
  if (!slide) return null;

  const theme = allThemes.find((t) => t.id === project.themeId) || allThemes[0];
  const brandKit = brandKits.find((b) => b.id === project.brandKitId) || brandKits[0];
  const ghostwriter = allWriters.find((w) => w.id === project.ghostwriterId) || allWriters[0];
  const platformSpec = PLATFORMS[project.platform];

  const handleAiAction = async (action: AiActionType, customPrompt?: string) => {
    if (!settings.geminiApiKey.trim()) {
      // Instant demo fallback so users can try inline actions immediately
      if (action === 'shorten') {
        updateSlide(activeSlideIndex, {
          title: slide.title.length > 52 ? slide.title.slice(0, 50).replace(/\s+\S*$/, '') + '…' : slide.title,
          body: slide.body ? slide.body.slice(0, 110).replace(/\s+\S*$/, '') + '…' : '',
          bullets: slide.bullets.slice(0, 3).map((b) => (b.length > 56 ? b.slice(0, 54).replace(/\s+\S*$/, '') + '…' : b)),
        });
        toast('Demo Mode: shortened slide copy (add Gemini key in Settings for AI)');
      } else if (action === 'punchier_hook') {
        updateSlide(activeSlideIndex, {
          title: slide.title.includes('Stop') ? slide.title : `Stop Doing This: ${slide.title.slice(0, 48)}`,
          eyebrow: 'READ THIS FIRST',
        });
        toast('Demo Mode: sharpened hook (add Gemini key in Settings for AI)');
      } else {
        setModal('settingsOpen', true);
        toast('Add your free Gemini API key in Settings to unlock live AI edits');
      }
      return;
    }

    setAiBusy(action);
    try {
      const patch = await runSlideAiAction({
        apiKey: settings.geminiApiKey,
        model: settings.geminiModel,
        slide,
        action,
        customPrompt,
        ghostwriter,
        language: project.language,
      });
      updateSlide(activeSlideIndex, patch);
      setAskAiOpen(false);
      setAskPrompt('');
      toast(action === 'shorten' ? 'Slide shortened cleanly' : 'Slide updated with Gemini');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'AI edit failed');
    } finally {
      setAiBusy(null);
    }
  };

  const handleQuickExportSingle = async () => {
    if (!exportNodeRef.current) return;
    setExportingOne(true);
    try {
      await exportSingleSlidePng(exportNodeRef.current, project.aspectRatio, project.title, activeSlideIndex);
      toast(`Exported slide ${activeSlideIndex + 1} (2160px PNG)`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setExportingOne(false);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Top Studio Controls Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2"
        style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
      >
        {/* Platform Switcher */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {PLATFORM_LIST.map((p) => {
            const active = project.platform === p.id;
            return (
              <button
                key={p.id}
                id={`platform-btn-${p.id}`}
                onClick={() => switchPlatform(p.id)}
                className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition"
                style={{
                  background: active ? 'var(--ui-ink)' : 'transparent',
                  color: active ? 'var(--ui-surface)' : 'var(--ui-ink-2)',
                }}
                title={`${p.name} • Max caption ${p.captionLimit}`}
              >
                <span>{p.shortName}</span>
                <span className="hidden sm:inline">{p.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Aspect Ratio + Safe Zone + Undo/Redo */}
        <div className="flex items-center gap-1.5">
          <div className="hidden items-center rounded-lg border p-0.5 sm:flex" style={{ borderColor: 'var(--ui-border)', background: 'var(--ui-surface-2)' }}>
            {platformSpec.allowedRatios.map((r) => (
              <button
                key={r}
                onClick={() => switchAspectRatio(r)}
                className="rounded-md px-2 py-1 text-[11px] font-semibold transition"
                style={{
                  background: project.aspectRatio === r ? 'var(--ui-surface)' : 'transparent',
                  color: project.aspectRatio === r ? 'var(--ui-ink)' : 'var(--ui-muted)',
                  boxShadow: project.aspectRatio === r ? 'var(--ui-shadow-sm)' : 'none',
                }}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            id="toggle-safe-zone"
            onClick={() => setShowSafeZone(!showSafeZone)}
            className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition"
            style={{
              background: showSafeZone ? 'var(--ui-danger-soft)' : 'var(--ui-surface)',
              borderColor: showSafeZone ? 'var(--ui-danger)' : 'var(--ui-border)',
              color: showSafeZone ? 'var(--ui-danger)' : 'var(--ui-ink-2)',
            }}
            title="Toggle platform UI safe-zone overlay (excluded from exports)"
          >
            <Shield className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Safe Zone</span>
          </button>

          <div className="flex items-center gap-0.5">
            <button
              onClick={undo}
              disabled={past.length === 0}
              className="rounded-lg p-1.5 transition hover:bg-[var(--ui-surface-hover)] disabled:opacity-35"
              title="Undo"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              onClick={redo}
              disabled={future.length === 0}
              className="rounded-lg p-1.5 transition hover:bg-[var(--ui-surface-hover)] disabled:opacity-35"
              title="Redo"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas Stage */}
      <div
        ref={containerRef}
        className="canvas-dots relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden p-4"
      >
        {/* Overflow Warning Badge */}
        {isOverflowing && (
          <div
            className="absolute top-3 z-40 flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-md"
            style={{
              background: 'var(--ui-danger-soft)',
              borderColor: 'var(--ui-danger)',
              color: 'var(--ui-danger)',
            }}
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>Text overflows slide bounds</span>
            <button
              onClick={() => handleAiAction('shorten')}
              disabled={aiBusy !== null}
              className="ml-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white transition hover:bg-red-700"
            >
              {aiBusy === 'shorten' ? 'Shortening…' : 'Auto-Shorten with AI'}
            </button>
          </div>
        )}

        {/* Scaled Slide Wrapper */}
        <div
          className="relative shrink-0 overflow-hidden rounded-lg transition-all duration-150"
          style={{
            width: Math.round(aspectSpec.width * scale),
            height: Math.round(aspectSpec.height * scale),
            boxShadow: 'var(--ui-shadow-lg)',
          }}
        >
          <div
            style={{
              width: aspectSpec.width,
              height: aspectSpec.height,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <SlideRenderer
              slide={slide}
              slideIndex={activeSlideIndex}
              totalSlides={project.slides.length}
              theme={theme}
              brandKit={brandKit}
              aspectRatio={project.aspectRatio}
              accentOverride={project.accentOverride}
              customBgOverride={project.customBgOverride}
              fontScale={project.fontScale}
              paddingScale={project.paddingScale}
              editable
              onChange={(patch) => updateSlide(activeSlideIndex, patch)}
              onOverflowChange={handleOverflow}
            />
          </div>

          {showSafeZone && <SafeZoneOverlay platform={project.platform} />}
        </div>

        {/* Floating slide step controls */}
        <div className="mt-3 flex items-center gap-2 rounded-full border px-2 py-1 shadow-sm" style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}>
          <button
            onClick={() => setActiveSlideIndex(activeSlideIndex - 1)}
            disabled={activeSlideIndex === 0}
            className="rounded-full p-1 transition hover:bg-[var(--ui-surface-hover)] disabled:opacity-30"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 font-mono text-xs font-semibold tabular-nums">
            {activeSlideIndex + 1} / {project.slides.length}
          </span>
          <button
            onClick={() => setActiveSlideIndex(activeSlideIndex + 1)}
            disabled={activeSlideIndex >= project.slides.length - 1}
            className="rounded-full p-1 transition hover:bg-[var(--ui-surface-hover)] disabled:opacity-30"
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="h-4 w-px" style={{ background: 'var(--ui-border)' }} />
          <button
            onClick={() => setModal('previewOpen', true)}
            className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold transition hover:bg-[var(--ui-surface-hover)]"
            title="Live Feed Preview"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </button>
          <button
            onClick={handleQuickExportSingle}
            disabled={exportingOne}
            className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold transition hover:bg-[var(--ui-surface-hover)]"
            title="Export Active Slide as 2160px PNG"
          >
            {exportingOne ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">PNG</span>
          </button>
          <button
            onClick={() => setMobileTrayOpen(true)}
            className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold transition hover:bg-[var(--ui-surface-hover)] md:hidden"
            title="Manage Slides & Caption"
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Mobile Slides & Caption Slide-Over Sheet */}
        {mobileTrayOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50 md:hidden" onClick={() => setMobileTrayOpen(false)}>
            <div className="flex h-full w-full max-w-xs flex-col shadow-2xl" style={{ background: 'var(--ui-surface)' }} onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between border-b px-3 py-2.5" style={{ borderColor: 'var(--ui-border)' }}>
                <span className="text-xs font-bold">Slides & Caption</span>
                <button onClick={() => setMobileTrayOpen(false)} className="rounded-lg p-1 hover:bg-[var(--ui-surface-hover)]">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">
                <RightTray />
              </div>
            </div>
          </div>
        )}

        {/* Off-screen pristine node for 1-click single slide PNG export */}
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
          <SlideRenderer
            innerRef={exportNodeRef}
            slide={slide}
            slideIndex={activeSlideIndex}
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
      </div>

      {/* Bottom Inline AI Quick Actions Bar */}
      <div
        className="border-t px-3 py-2"
        style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
      >
        {askAiOpen ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAiAction('custom', askPrompt);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={askPrompt}
              onChange={(e) => setAskPrompt(e.target.value)}
              placeholder="Ask AI to tweak this slide (e.g., 'make it sound more data-driven')…"
              className="ui-input flex-1 px-3 py-1.5 text-xs"
              autoFocus
            />
            <button
              type="submit"
              disabled={aiBusy !== null || !askPrompt.trim()}
              className="ui-btn-primary flex items-center gap-1 px-3 py-1.5 text-xs"
            >
              {aiBusy === 'custom' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Apply
            </button>
            <button
              type="button"
              onClick={() => setAskAiOpen(false)}
              className="ui-btn-secondary px-2.5 py-1.5 text-xs"
            >
              Cancel
            </button>
          </form>
        ) : (
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="mr-1 flex shrink-0 items-center gap-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
              <Sparkles className="h-3 w-3" style={{ color: 'var(--ui-accent)' }} />
              AI Edit
            </span>
            {[
              { id: 'rewrite' as AiActionType, label: 'Rewrite', icon: Wand2 },
              { id: 'shorten' as AiActionType, label: 'Shorten', icon: Minimize2 },
              { id: 'expand' as AiActionType, label: 'Expand', icon: Maximize2 },
              { id: 'punchier_hook' as AiActionType, label: 'Punchier Hook', icon: Zap },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleAiAction(item.id)}
                  disabled={aiBusy !== null}
                  className="ui-btn-secondary flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 text-xs"
                >
                  {aiBusy === item.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Icon className="h-3 w-3" style={{ color: 'var(--ui-accent)' }} />
                  )}
                  {item.label}
                </button>
              );
            })}
            <button
              onClick={() => setAskAiOpen(true)}
              className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition"
              style={{ background: 'var(--ui-accent-soft)', color: 'var(--ui-accent)' }}
            >
              <Sparkles className="h-3 w-3" />
              Ask AI…
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
