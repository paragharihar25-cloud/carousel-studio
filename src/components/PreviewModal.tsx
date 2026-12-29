import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  X,
} from 'lucide-react';
import { useStudioStore, getAllThemes } from '../store/useStudioStore';
import { ASPECT_RATIOS, PLATFORMS, PLATFORM_LIST } from '../data/platforms';
import { SlideRenderer } from './SlideRenderer';

export function PreviewModal() {
  const {
    projects,
    activeProjectId,
    brandKits,
    customThemes,
    previewOpen,
    setModal,
    switchPlatform,
  } = useStudioStore();

  const [slideIdx, setSlideIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);

  if (!previewOpen) return null;
  const project = projects.find((p) => p.id === activeProjectId);
  if (!project) return null;

  const allThemes = getAllThemes(customThemes);
  const theme = allThemes.find((t) => t.id === project.themeId) || allThemes[0];
  const brandKit = brandKits.find((b) => b.id === project.brandKitId) || brandKits[0];
  const spec = PLATFORMS[project.platform];
  const ratio = ASPECT_RATIOS[project.aspectRatio];
  const safeIdx = Math.min(slideIdx, project.slides.length - 1);
  const activeSlide = project.slides[safeIdx];

  const captionLen = project.caption.length;
  const needsTruncate = captionLen > spec.truncateAt && !expanded;
  const visibleCaption = needsTruncate
    ? project.caption.slice(0, spec.truncateAt).trimEnd()
    : project.caption;

  // Ready to Post checklist
  const checks = [
    {
      label: `Caption within ${spec.name} limit (${captionLen}/${spec.captionLimit})`,
      ok: captionLen > 0 && captionLen <= spec.captionLimit,
    },
    {
      label: `Cover headline punchy (under 14 words)`,
      ok: (project.slides[0]?.title || '').split(/\s+/).filter(Boolean).length <= 14,
    },
    {
      label: `Brand Kit configured (${brandKit.name} • ${brandKit.handle})`,
      ok: Boolean(brandKit.name && brandKit.handle),
    },
    {
      label: `Slide count fits ${spec.name} (${project.slides.length} slides)`,
      ok: project.slides.length >= 2 && project.slides.length <= 20,
    },
    {
      label: `Closing slide includes a CTA prompt`,
      ok: Boolean(project.slides[project.slides.length - 1]?.ctaText || project.slides[project.slides.length - 1]?.layout.startsWith('cta')),
    },
  ];
  const passedCount = checks.filter((c) => c.ok).length;

  const cardWidth = 360;
  const previewScale = cardWidth / ratio.width;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6">
      <div
        className="animate-modal-in flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: 'var(--ui-border)' }}>
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold sm:text-base">Live Feed Preview & Ready-to-Post Check</h2>
            <span className="rounded-full px-2 py-0.5 font-mono text-[11px] font-bold" style={{ background: passedCount === checks.length ? 'var(--ui-success-soft)' : 'var(--ui-warning-soft)', color: passedCount === checks.length ? 'var(--ui-success)' : 'var(--ui-warning)' }}>
              {passedCount}/{checks.length} Ready
            </span>
          </div>
          <button onClick={() => setModal('previewOpen', false)} className="rounded-lg p-1.5 hover:bg-[var(--ui-surface-hover)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Platform Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b px-4 py-2" style={{ borderColor: 'var(--ui-border)', background: 'var(--ui-surface-2)' }}>
          {PLATFORM_LIST.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                switchPlatform(p.id);
                setExpanded(false);
              }}
              className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition"
              style={{
                background: project.platform === p.id ? 'var(--ui-ink)' : 'transparent',
                color: project.platform === p.id ? 'var(--ui-surface)' : 'var(--ui-ink-2)',
              }}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="studio-scroll grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-5 md:grid-cols-[1fr_290px]">
          {/* Realistic Social Card */}
          <div className="flex flex-col items-center">
            <div
              className="w-full max-w-[360px] overflow-hidden rounded-xl border shadow-md"
              style={{ background: '#ffffff', color: '#171717', borderColor: '#e5e5e5' }}
            >
              {/* Post header */}
              <div className="flex items-center gap-2.5 px-3.5 py-3">
                {brandKit.avatarUrl ? (
                  <img src={brandKit.avatarUrl} alt={brandKit.name} className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: brandKit.accentColor }}>
                    {brandKit.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-neutral-900">{brandKit.name}</div>
                  <div className="truncate text-[11px] text-neutral-500">
                    {project.platform === 'linkedin' ? `${brandKit.role || 'Creator'} • Just now` : `${brandKit.handle} • Just now`}
                  </div>
                </div>
                <span className="text-[11px] font-semibold" style={{ color: spec.color }}>
                  {spec.name}
                </span>
              </div>

              {/* LinkedIn / X / Threads caption above image */}
              {project.platform !== 'instagram' && project.platform !== 'tiktok' && (
                <div className="px-3.5 pb-3 text-[12px] leading-relaxed text-neutral-800 whitespace-pre-wrap">
                  {visibleCaption}
                  {needsTruncate && (
                    <button
                      onClick={() => setExpanded(true)}
                      className="ml-1 font-semibold text-neutral-500 hover:underline"
                    >
                      …more
                    </button>
                  )}
                </div>
              )}

              {/* Slide Carousel Frame */}
              <div
                className="relative overflow-hidden bg-neutral-100"
                style={{ width: '100%', height: Math.round(ratio.height * previewScale) }}
              >
                <div
                  style={{
                    width: ratio.width,
                    height: ratio.height,
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <SlideRenderer
                    slide={activeSlide}
                    slideIndex={safeIdx}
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

                {/* Carousel Controls */}
                <div className="absolute right-2.5 top-2.5 rounded-full bg-black/60 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                  {safeIdx + 1}/{project.slides.length}
                </div>
                {safeIdx > 0 && (
                  <button
                    onClick={() => setSlideIdx(safeIdx - 1)}
                    className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                )}
                {safeIdx < project.slides.length - 1 && (
                  <button
                    onClick={() => setSlideIdx(safeIdx + 1)}
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Instagram / TikTok caption below image */}
              {(project.platform === 'instagram' || project.platform === 'tiktok') && (
                <div className="px-3.5 py-3 text-[12px] leading-relaxed text-neutral-800 whitespace-pre-wrap">
                  <span className="mr-1.5 font-bold">{brandKit.handle.replace(/^@/, '')}</span>
                  {visibleCaption}
                  {needsTruncate && (
                    <button
                      onClick={() => setExpanded(true)}
                      className="ml-1 font-semibold text-neutral-500"
                    >
                      …more
                    </button>
                  )}
                </div>
              )}

              {/* Dots footer */}
              <div className="flex items-center justify-center gap-1 border-t border-neutral-100 py-2">
                {project.slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlideIdx(i)}
                    className="h-1.5 rounded-full transition-all"
                    style={{
                      width: i === safeIdx ? 14 : 6,
                      background: i === safeIdx ? spec.color : '#d4d4d4',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Pre-Post Checklist */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                Ready to Post? Checklist
              </h3>
              <div className="mt-2.5 space-y-2">
                {checks.map((c, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 rounded-xl border p-2.5 text-xs"
                    style={{
                      background: 'var(--ui-surface-2)',
                      borderColor: c.ok ? 'var(--ui-border)' : 'var(--ui-warning)',
                    }}
                  >
                    {c.ok ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--ui-success)' }} />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--ui-warning)' }} />
                    )}
                    <span className="leading-snug">{c.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border p-3 text-xs" style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}>
              <div className="font-semibold">Export Specs ({spec.name})</div>
              <div className="mt-1 space-y-1 font-mono text-[11px]" style={{ color: 'var(--ui-muted)' }}>
                <div>Ratio: {project.aspectRatio}</div>
                <div>Output Width: 2160 px (2× Hi-DPI)</div>
                <div>Watermark: None</div>
                <div>Caption: {captionLen} / {spec.captionLimit} chars</div>
              </div>
            </div>

            <button
              onClick={() => {
                setModal('previewOpen', false);
                setModal('exportOpen', true);
              }}
              className="ui-btn-primary flex w-full items-center justify-center gap-2 py-2.5 text-xs"
            >
              <Download className="h-4 w-4" />
              Proceed to Clean Export
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
