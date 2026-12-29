import { useRef, useState } from 'react';
import { GripVertical, Layers, Plus, Trash2, Upload } from 'lucide-react';
import { useStudioStore, getAllThemes } from '../../store/useStudioStore';
import { renderSlideNodeToPng } from '../../utils/export';
import { SlideRenderer } from '../SlideRenderer';

export function FeedPlannerTool() {
  const {
    feedPlan,
    projects,
    brandKits,
    customThemes,
    addFeedPlanItem,
    reorderFeedPlan,
    deleteFeedPlanItem,
    toast,
  } = useStudioStore();

  const fileRef = useRef<HTMLInputElement>(null);
  const captureRef = useRef<HTMLDivElement>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [capturingId, setCapturingId] = useState<string | null>(null);
  const [pendingProject, setPendingProject] = useState<(typeof projects)[number] | null>(null);

  const allThemes = getAllThemes(customThemes);

  const handleUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          addFeedPlanItem({
            title: file.name.replace(/\.[^.]+$/, ''),
            imageUrl: reader.result,
            platform: 'instagram',
          });
        }
      };
      reader.readAsDataURL(file);
    });
    toast(`Added ${files.length} cover(s) to grid`);
  };

  const handleAddProjectCover = async (proj: (typeof projects)[number]) => {
    setCapturingId(proj.id);
    setPendingProject(proj);
    setTimeout(async () => {
      try {
        if (!captureRef.current) return;
        const dataUrl = await renderSlideNodeToPng(captureRef.current, proj.aspectRatio);
        addFeedPlanItem({
          title: proj.title,
          imageUrl: dataUrl,
          platform: 'instagram',
        });
        toast(`Added "${proj.title}" cover to grid`);
      } catch {
        toast('Could not capture cover preview');
      } finally {
        setCapturingId(null);
        setPendingProject(null);
      }
    }, 140);
  };

  const pendingTheme = pendingProject
    ? allThemes.find((t) => t.id === pendingProject.themeId) || allThemes[0]
    : allThemes[0];
  const pendingBrand = pendingProject
    ? brandKits.find((b) => b.id === pendingProject.brandKitId) || brandKits[0]
    : brandKits[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Instagram 3-Column Feed Grid Planner</h2>
          <p className="text-xs" style={{ color: 'var(--ui-muted)' }}>
            Drag and drop covers to preview visual balance and rhythm before posting.
          </p>
        </div>
        <button
          onClick={() => fileRef.current?.click()}
          className="ui-btn-primary flex items-center gap-2 px-3.5 py-2 text-xs"
        >
          <Upload className="h-3.5 w-3.5" />
          Upload Cover Images
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />
      </div>

      {/* Quick pull from saved decks */}
      <div className="space-y-2 rounded-xl border p-3" style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}>
        <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
          Pull Cover From Saved Carousels
        </div>
        <div className="flex flex-wrap gap-2">
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => handleAddProjectCover(p)}
              disabled={capturingId !== null}
              className="ui-btn-secondary flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              <Plus className="h-3 w-3" />
              {capturingId === p.id ? 'Adding…' : p.title.slice(0, 28)}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Profile Grid */}
      <div className="mx-auto max-w-md rounded-2xl border p-3 shadow-sm" style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}>
        <div className="mb-3 flex items-center gap-3 border-b pb-3" style={{ borderColor: 'var(--ui-border)' }}>
          <div className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: brandKits[0]?.accentColor || '#d94e28' }}>
            {(brandKits[0]?.name || 'CS').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-bold">{brandKits[0]?.handle || '@yourhandle'}</div>
            <div className="text-[11px]" style={{ color: 'var(--ui-muted)' }}>{feedPlan.length} planned posts • Drag tiles to reorder</div>
          </div>
        </div>

        {feedPlan.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-center" style={{ color: 'var(--ui-muted)' }}>
            <Layers className="h-7 w-7 opacity-40" />
            <div className="text-xs font-medium">Add carousel covers above or upload images to plan your 3×N grid.</div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {feedPlan.map((item, idx) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIdx !== null && dragIdx !== idx) {
                    reorderFeedPlan(dragIdx, idx);
                  }
                  setDragIdx(null);
                }}
                onDragEnd={() => setDragIdx(null)}
                className="group relative aspect-[4/5] cursor-grab overflow-hidden rounded-sm bg-neutral-200"
              >
                <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent p-1 opacity-0 transition group-hover:opacity-100">
                  <GripVertical className="h-3.5 w-3.5 text-white" />
                  <button
                    onClick={() => deleteFeedPlanItem(item.id)}
                    className="rounded bg-red-600/90 p-1 text-white"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Off-screen cover capture helper */}
      {pendingProject && (
        <div style={{ position: 'fixed', left: '-99999px', top: 0, pointerEvents: 'none' }} aria-hidden="true">
          <SlideRenderer
            innerRef={captureRef}
            slide={pendingProject.slides[0]}
            slideIndex={0}
            totalSlides={pendingProject.slides.length}
            theme={pendingTheme}
            brandKit={pendingBrand}
            aspectRatio={pendingProject.aspectRatio}
            accentOverride={pendingProject.accentOverride}
            customBgOverride={pendingProject.customBgOverride}
            editable={false}
          />
        </div>
      )}
    </div>
  );
}
