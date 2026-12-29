import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  GripVertical,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useStudioStore, getAllGhostwriters } from '../store/useStudioStore';
import { PLATFORMS } from '../data/platforms';
import { regenerateCaptionWithGemini } from '../utils/gemini';

export function RightTray() {
  const {
    projects,
    activeProjectId,
    activeSlideIndex,
    customWriters,
    settings,
    setActiveSlideIndex,
    addSlide,
    duplicateSlide,
    deleteSlide,
    reorderSlides,
    updateActiveProject,
    setModal,
    toast,
  } = useStudioStore();

  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [regenBusy, setRegenBusy] = useState(false);

  const project = projects.find((p) => p.id === activeProjectId);
  if (!project) return null;

  const platformSpec = PLATFORMS[project.platform];
  const captionLen = project.caption.length;
  const overLimit = captionLen > platformSpec.captionLimit;
  const allWriters = getAllGhostwriters(customWriters);
  const ghostwriter = allWriters.find((w) => w.id === project.ghostwriterId) || allWriters[0];

  const handleCopyCaption = async () => {
    const fullText = project.hashtags.length
      ? `${project.caption}\n\n${project.hashtags.join(' ')}`
      : project.caption;
    await navigator.clipboard.writeText(fullText);
    setCopiedCaption(true);
    toast('Formatted caption copied!');
    setTimeout(() => setCopiedCaption(false), 1800);
  };

  const handleRegenCaption = async () => {
    if (!settings.geminiApiKey.trim()) {
      setModal('settingsOpen', true);
      toast('Add your Gemini API key in Settings to regenerate captions with AI');
      return;
    }
    setRegenBusy(true);
    try {
      const res = await regenerateCaptionWithGemini({
        apiKey: settings.geminiApiKey,
        model: settings.geminiModel,
        title: project.title,
        slides: project.slides,
        platform: project.platform,
        ghostwriter,
        language: project.language,
      });
      updateActiveProject({ caption: res.caption, hashtags: res.hashtags });
      toast(`New ${platformSpec.name} caption generated`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Caption generation failed');
    } finally {
      setRegenBusy(false);
    }
  };

  return (
    <aside
      className="flex h-full flex-col overflow-hidden border-l"
      style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
    >
      {/* Slides Header */}
      <div
        className="flex items-center justify-between border-b px-3 py-2.5"
        style={{ borderColor: 'var(--ui-border)' }}
      >
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
            Slides
          </h3>
          <span className="rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold" style={{ background: 'var(--ui-surface-2)', color: 'var(--ui-ink-2)' }}>
            {project.slides.length}
          </span>
        </div>
        <button
          onClick={() => addSlide(activeSlideIndex)}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition"
          style={{ background: 'var(--ui-accent-soft)', color: 'var(--ui-accent)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Slide
        </button>
      </div>

      {/* Reorderable Slide List */}
      <div className="studio-scroll flex-1 space-y-1.5 overflow-y-auto p-2.5">
        {project.slides.map((s, idx) => {
          const active = idx === activeSlideIndex;
          const isOver = overIdx === idx && dragIdx !== idx;
          return (
            <div
              key={s.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => {
                e.preventDefault();
                setOverIdx(idx);
              }}
              onDragLeave={() => setOverIdx(null)}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIdx !== null && dragIdx !== idx) {
                  reorderSlides(dragIdx, idx);
                }
                setDragIdx(null);
                setOverIdx(null);
              }}
              onDragEnd={() => {
                setDragIdx(null);
                setOverIdx(null);
              }}
              onClick={() => setActiveSlideIndex(idx)}
              className="group cursor-pointer rounded-xl border p-2 transition"
              style={{
                background: active ? 'var(--ui-accent-soft)' : 'var(--ui-surface-2)',
                borderColor: isOver ? 'var(--ui-accent)' : active ? 'var(--ui-accent)' : 'var(--ui-border)',
                borderStyle: isOver ? 'dashed' : 'solid',
              }}
            >
              <div className="flex items-start gap-2">
                <div className="mt-0.5 flex flex-col items-center gap-0.5 text-[var(--ui-muted)]">
                  <GripVertical className="h-3.5 w-3.5 cursor-grab" />
                  <span className="font-mono text-[10px] font-bold">{String(idx + 1).padStart(2, '0')}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[10px] font-bold uppercase tracking-wider" style={{ color: active ? 'var(--ui-accent)' : 'var(--ui-muted)' }}>
                    {s.layout.replace(/-/g, ' ')}
                  </div>
                  <div className="line-clamp-2 text-xs font-semibold leading-snug" style={{ color: 'var(--ui-ink)' }}>
                    {s.title || 'Untitled slide'}
                  </div>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-end gap-1 opacity-85">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    reorderSlides(idx, idx - 1);
                  }}
                  disabled={idx === 0}
                  className="rounded p-1 hover:bg-[var(--ui-surface)] disabled:opacity-25"
                  title="Move up"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    reorderSlides(idx, idx + 1);
                  }}
                  disabled={idx === project.slides.length - 1}
                  className="rounded p-1 hover:bg-[var(--ui-surface)] disabled:opacity-25"
                  title="Move down"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicateSlide(idx);
                  }}
                  className="rounded p-1 hover:bg-[var(--ui-surface)]"
                  title="Duplicate slide"
                >
                  <Copy className="h-3 w-3" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSlide(idx);
                  }}
                  className="rounded p-1 hover:bg-[var(--ui-danger-soft)] hover:text-[var(--ui-danger)]"
                  title="Delete slide"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Caption Box */}
      <div
        className="space-y-2 border-t p-3"
        style={{ borderColor: 'var(--ui-border)', background: 'var(--ui-surface-2)' }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
            {platformSpec.name} Caption
          </span>
          <span
            className="font-mono text-[11px] font-semibold"
            style={{ color: overLimit ? 'var(--ui-danger)' : 'var(--ui-muted)' }}
          >
            {captionLen}/{platformSpec.captionLimit}
          </span>
        </div>
        <textarea
          value={project.caption}
          onChange={(e) => updateActiveProject({ caption: e.target.value }, false)}
          rows={4}
          className="ui-input w-full resize-none p-2 text-xs leading-relaxed"
          placeholder="Write or generate your post caption…"
        />
        <div className="flex gap-1.5">
          <button
            onClick={handleCopyCaption}
            className="ui-btn-secondary flex flex-1 items-center justify-center gap-1.5 py-1.5 text-xs"
          >
            {copiedCaption ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedCaption ? 'Copied' : 'Copy'}
          </button>
          <button
            onClick={handleRegenCaption}
            disabled={regenBusy}
            className="ui-btn-secondary flex flex-1 items-center justify-center gap-1.5 py-1.5 text-xs"
          >
            {regenBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
            AI Write
          </button>
        </div>

        <button
          onClick={() => setModal('exportOpen', true)}
          className="ui-btn-primary flex w-full items-center justify-center gap-2 py-2.5 text-xs"
        >
          <Download className="h-3.5 w-3.5" />
          Export Clean Deck (PDF / PNG)
        </button>
      </div>
    </aside>
  );
}
