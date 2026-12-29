import { Copy, FolderOpen, Plus, Trash2, X } from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';
import { PLATFORMS } from '../data/platforms';

export function ProjectsDrawer() {
  const {
    projects,
    activeProjectId,
    projectsDrawerOpen,
    selectProject,
    createBlankProject,
    duplicateProject,
    deleteProject,
    setModal,
  } = useStudioStore();

  if (!projectsDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-start bg-black/50 backdrop-blur-xs" onClick={() => setModal('projectsDrawerOpen', false)}>
      <div
        className="flex h-full w-full max-w-sm flex-col border-r shadow-2xl"
        style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-4 py-3.5" style={{ borderColor: 'var(--ui-border)' }}>
          <div className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4" style={{ color: 'var(--ui-accent)' }} />
            <h2 className="text-sm font-bold">Saved Projects ({projects.length})</h2>
          </div>
          <button onClick={() => setModal('projectsDrawerOpen', false)} className="rounded-lg p-1.5 hover:bg-[var(--ui-surface-hover)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-3">
          <button
            onClick={() => {
              createBlankProject();
              setModal('projectsDrawerOpen', false);
            }}
            className="ui-btn-primary flex w-full items-center justify-center gap-2 py-2.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            New Blank Carousel
          </button>
        </div>

        <div className="studio-scroll flex-1 space-y-2 overflow-y-auto px-3 pb-6">
          {projects.map((p) => {
            const active = p.id === activeProjectId;
            const spec = PLATFORMS[p.platform];
            return (
              <div
                key={p.id}
                onClick={() => selectProject(p.id)}
                className="cursor-pointer rounded-xl border p-3 transition"
                style={{
                  background: active ? 'var(--ui-accent-soft)' : 'var(--ui-surface-2)',
                  borderColor: active ? 'var(--ui-accent)' : 'var(--ui-border)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">{p.title}</div>
                    <div className="mt-1 flex items-center gap-2 font-mono text-[10px]" style={{ color: 'var(--ui-muted)' }}>
                      <span>{spec.name}</span>
                      <span>•</span>
                      <span>{p.aspectRatio}</span>
                      <span>•</span>
                      <span>{p.slides.length} slides</span>
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[10px]" style={{ color: 'var(--ui-muted)' }}>
                  <span>{new Date(p.updatedAt).toLocaleDateString()}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateProject(p.id);
                      }}
                      className="rounded p-1 hover:bg-[var(--ui-surface)]"
                      title="Duplicate project"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteProject(p.id);
                      }}
                      className="rounded p-1 hover:bg-[var(--ui-danger-soft)] hover:text-[var(--ui-danger)]"
                      title="Delete project"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
