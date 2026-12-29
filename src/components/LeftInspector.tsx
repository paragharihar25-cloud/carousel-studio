import { useState } from 'react';
import {
  BookmarkPlus,
  LayoutGrid,
  Palette,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useStudioStore, getAllGhostwriters, getAllThemes } from '../store/useStudioStore';
import { LAYOUT_CATEGORIES, SLIDE_LAYOUTS, type LayoutCategory } from '../data/layouts';
import { uid } from '../data/demoContent';

export function LeftInspector() {
  const {
    projects,
    activeProjectId,
    activeSlideIndex,
    brandKits,
    customThemes,
    customWriters,
    leftTab,
    setLeftTab,
    setSlideLayout,
    updateActiveProject,
    saveCustomTheme,
    deleteCustomTheme,
    setModal,
    toast,
  } = useStudioStore();

  const [layoutCat, setLayoutCat] = useState<LayoutCategory | 'All'>('All');
  const [themeCat, setThemeCat] = useState<'All' | 'Light' | 'Dark' | 'Editorial' | 'Bold'>('All');
  const [newThemeName, setNewThemeName] = useState('');

  const project = projects.find((p) => p.id === activeProjectId);
  if (!project) return null;
  const activeSlide = project.slides[activeSlideIndex];
  const allThemes = getAllThemes(customThemes);
  const allWriters = getAllGhostwriters(customWriters);
  const currentTheme = allThemes.find((t) => t.id === project.themeId) || allThemes[0];

  const filteredLayouts =
    layoutCat === 'All' ? SLIDE_LAYOUTS : SLIDE_LAYOUTS.filter((l) => l.category === layoutCat);
  const filteredThemes =
    themeCat === 'All' ? allThemes : allThemes.filter((t) => t.category === themeCat || t.isCustom);

  const handleSaveCurrentTheme = () => {
    const name = newThemeName.trim() || `${currentTheme.name} Custom`;
    saveCustomTheme({
      ...currentTheme,
      id: uid('theme'),
      name,
      background: project.customBgOverride || currentTheme.background,
      accent: project.accentOverride || currentTheme.accent,
      isCustom: true,
    });
    setNewThemeName('');
    updateActiveProject({ themeId: currentTheme.id }, false);
  };

  return (
    <aside
      className="flex h-full flex-col overflow-hidden border-r"
      style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
    >
      {/* Inspector Tab Bar */}
      <div
        className="grid grid-cols-4 border-b p-1.5"
        style={{ borderColor: 'var(--ui-border)', background: 'var(--ui-surface-2)' }}
      >
        {[
          { id: 'layout' as const, label: 'Layout', icon: LayoutGrid },
          { id: 'theme' as const, label: 'Theme', icon: Palette },
          { id: 'brand' as const, label: 'Brand', icon: UserCheck },
          { id: 'ai' as const, label: 'Voice', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = leftTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setLeftTab(tab.id)}
              className="flex flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition"
              style={{
                background: active ? 'var(--ui-surface)' : 'transparent',
                color: active ? 'var(--ui-accent)' : 'var(--ui-muted)',
                boxShadow: active ? 'var(--ui-shadow-sm)' : 'none',
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="studio-scroll flex-1 overflow-y-auto p-3">
        {leftTab === 'layout' && activeSlide && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                32 Slide Layouts
              </h3>
              <span className="font-mono text-[11px]" style={{ color: 'var(--ui-muted)' }}>
                Slide {activeSlideIndex + 1}
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {(['All', ...LAYOUT_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setLayoutCat(cat)}
                  className="rounded-md px-2 py-1 text-[11px] font-medium transition"
                  style={{
                    background: layoutCat === cat ? 'var(--ui-ink)' : 'var(--ui-surface-2)',
                    color: layoutCat === cat ? 'var(--ui-surface)' : 'var(--ui-ink-2)',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {filteredLayouts.map((layout) => {
                const active = activeSlide.layout === layout.id;
                return (
                  <button
                    key={layout.id}
                    onClick={() => setSlideLayout(activeSlideIndex, layout.id)}
                    className="flex flex-col items-start gap-1.5 rounded-xl border p-2.5 text-left transition hover:border-[var(--ui-accent)]"
                    style={{
                      background: active ? 'var(--ui-accent-soft)' : 'var(--ui-surface-2)',
                      borderColor: active ? 'var(--ui-accent)' : 'var(--ui-border)',
                    }}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-md font-mono text-xs font-bold"
                        style={{
                          background: active ? 'var(--ui-accent)' : 'var(--ui-surface)',
                          color: active ? '#fff' : 'var(--ui-ink)',
                        }}
                      >
                        {layout.glyph}
                      </span>
                      <span className="text-[10px] font-medium" style={{ color: 'var(--ui-muted)' }}>
                        {layout.category}
                      </span>
                    </div>
                    <div className="text-xs font-semibold leading-tight" style={{ color: 'var(--ui-ink)' }}>
                      {layout.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {leftTab === 'theme' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                Global Themes ({allThemes.length})
              </h3>
            </div>

            <div className="flex flex-wrap gap-1">
              {(['All', 'Light', 'Dark', 'Editorial', 'Bold'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setThemeCat(cat)}
                  className="rounded-md px-2 py-1 text-[11px] font-medium transition"
                  style={{
                    background: themeCat === cat ? 'var(--ui-ink)' : 'var(--ui-surface-2)',
                    color: themeCat === cat ? 'var(--ui-surface)' : 'var(--ui-ink-2)',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {filteredThemes.map((t) => {
                const active = project.themeId === t.id;
                return (
                  <div key={t.id} className="group relative">
                    <button
                      onClick={() =>
                        updateActiveProject({
                          themeId: t.id,
                          accentOverride: undefined,
                          customBgOverride: undefined,
                        })
                      }
                      className="flex w-full flex-col overflow-hidden rounded-xl border text-left transition hover:scale-[1.01]"
                      style={{
                        borderColor: active ? 'var(--ui-accent)' : 'var(--ui-border)',
                        boxShadow: active ? '0 0 0 2px color-mix(in srgb, var(--ui-accent) 28%, transparent)' : 'none',
                      }}
                    >
                      <div
                        className="flex h-14 w-full items-center justify-between overflow-hidden px-2.5"
                        style={{ background: t.background, color: t.text }}
                      >
                        <span style={{ fontFamily: t.headingFont, fontWeight: 800, fontSize: 18, lineHeight: 1.1 }}>
                          Aa
                        </span>
                        <div className="flex gap-1">
                          <span className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ background: t.accent }} />
                          <span className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ background: t.surface }} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between px-2 py-1.5" style={{ background: 'var(--ui-surface)' }}>
                        <span className="truncate text-[11px] font-semibold">{t.name}</span>
                        {t.isCustom && (
                          <span className="rounded px-1 text-[9px] font-bold" style={{ background: 'var(--ui-accent-soft)', color: 'var(--ui-accent)' }}>
                            YOU
                          </span>
                        )}
                      </div>
                    </button>
                    {t.isCustom && (
                      <button
                        onClick={() => deleteCustomTheme(t.id)}
                        className="absolute right-1 top-1 hidden rounded bg-black/70 p-1 text-white group-hover:block"
                        title="Delete custom theme"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quick overrides + Save Custom Theme */}
            <div className="space-y-3 rounded-xl border p-3" style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}>
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                Fine-Tune Deck
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 text-[11px] font-medium">
                  Accent
                  <input
                    type="color"
                    value={project.accentOverride || currentTheme.accent}
                    onChange={(e) => updateActiveProject({ accentOverride: e.target.value }, false)}
                    className="h-8 w-full cursor-pointer rounded-lg border bg-transparent p-0.5"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-medium">
                  Background
                  <input
                    type="color"
                    value={project.customBgOverride || currentTheme.background}
                    onChange={(e) => updateActiveProject({ customBgOverride: e.target.value }, false)}
                    className="h-8 w-full cursor-pointer rounded-lg border bg-transparent p-0.5"
                  />
                </label>
              </div>

              <label className="block text-[11px] font-medium">
                <div className="mb-1 flex justify-between">
                  <span>Text Scale</span>
                  <span className="font-mono">{Math.round((project.fontScale ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.78}
                  max={1.22}
                  step={0.02}
                  value={project.fontScale ?? 1}
                  onChange={(e) => updateActiveProject({ fontScale: Number(e.target.value) }, false)}
                  className="w-full accent-[var(--ui-accent)]"
                />
              </label>

              <label className="block text-[11px] font-medium">
                <div className="mb-1 flex justify-between">
                  <span>Slide Padding</span>
                  <span className="font-mono">{Math.round((project.paddingScale ?? 1) * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.25}
                  step={0.05}
                  value={project.paddingScale ?? 1}
                  onChange={(e) => updateActiveProject({ paddingScale: Number(e.target.value) }, false)}
                  className="w-full accent-[var(--ui-accent)]"
                />
              </label>

              <div className="flex gap-1.5 pt-1">
                <input
                  type="text"
                  value={newThemeName}
                  onChange={(e) => setNewThemeName(e.target.value)}
                  placeholder="Save preset name…"
                  className="ui-input min-w-0 flex-1 px-2.5 py-1.5 text-xs"
                />
                <button
                  onClick={handleSaveCurrentTheme}
                  className="ui-btn-secondary flex shrink-0 items-center gap-1 px-2.5 py-1.5 text-xs"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        {leftTab === 'brand' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                Brand Kits ({brandKits.length})
              </h3>
              <button
                onClick={() => setModal('brandKitModalOpen', true)}
                className="flex items-center gap-1 text-xs font-semibold"
                style={{ color: 'var(--ui-accent)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                Manage
              </button>
            </div>

            <div className="space-y-2">
              {brandKits.map((kit) => {
                const active = project.brandKitId === kit.id;
                return (
                  <button
                    key={kit.id}
                    onClick={() => {
                      updateActiveProject({ brandKitId: kit.id });
                      toast(`Switched Brand Kit to ${kit.name}`);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl border p-3 text-left transition"
                    style={{
                      background: active ? 'var(--ui-accent-soft)' : 'var(--ui-surface-2)',
                      borderColor: active ? 'var(--ui-accent)' : 'var(--ui-border)',
                    }}
                  >
                    {kit.avatarUrl ? (
                      <img src={kit.avatarUrl} alt={kit.name} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                        style={{ background: kit.accentColor }}
                      >
                        {kit.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{kit.name}</div>
                      <div className="truncate font-mono text-[11px]" style={{ color: 'var(--ui-muted)' }}>
                        {kit.handle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setModal('brandKitModalOpen', true)}
              className="ui-btn-secondary w-full py-2 text-xs"
            >
              + Create or Edit Brand Kits
            </button>
          </div>
        )}

        {leftTab === 'ai' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                Ghostwriters ({allWriters.length})
              </h3>
              <button
                onClick={() => setModal('ghostwriterModalOpen', true)}
                className="flex items-center gap-1 text-xs font-semibold"
                style={{ color: 'var(--ui-accent)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                Train
              </button>
            </div>

            <div className="space-y-1.5">
              {allWriters.map((w) => {
                const active = project.ghostwriterId === w.id;
                return (
                  <button
                    key={w.id}
                    onClick={() => {
                      updateActiveProject({ ghostwriterId: w.id }, false);
                      toast(`Voice set to ${w.name}`);
                    }}
                    className="w-full rounded-xl border p-2.5 text-left transition"
                    style={{
                      background: active ? 'var(--ui-accent-soft)' : 'var(--ui-surface-2)',
                      borderColor: active ? 'var(--ui-accent)' : 'var(--ui-border)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{w.name}</span>
                      <span className="text-[10px] font-medium" style={{ color: w.isCustom ? 'var(--ui-accent)' : 'var(--ui-muted)' }}>
                        {w.isCustom ? 'Custom' : w.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug" style={{ color: 'var(--ui-muted)' }}>
                      {w.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
