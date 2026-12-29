import { useEffect, useState } from 'react';
import {
  Download,
  Eye,
  FolderOpen,
  Layers,
  Moon,
  Palette,
  Plus,
  Settings,
  Sparkles,
  Sun,
  Wrench,
} from 'lucide-react';
import { useStudioStore } from './store/useStudioStore';
import { StudioCanvas } from './components/StudioCanvas';
import { LeftInspector } from './components/LeftInspector';
import { RightTray } from './components/RightTray';
import { CreateHub } from './components/CreateHub';
import { FreeToolsHub } from './components/FreeToolsHub';
import { PreviewModal } from './components/PreviewModal';
import { ExportModal } from './components/ExportModal';
import { SettingsModal } from './components/SettingsModal';
import { BrandKitModal } from './components/BrandKitModal';
import { GhostwriterModal } from './components/GhostwriterModal';
import { ProjectsDrawer } from './components/ProjectsDrawer';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const {
    hydrated,
    projects,
    activeProjectId,
    settings,
    view,
    mobileTab,
    toastMessage,
    hydrate,
    setView,
    setMobileTab,
    setModal,
    updateActiveProject,
    updateSettings,
    toast,
  } = useStudioStore();

  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const activeProject = projects.find((p) => p.id === activeProjectId);

  const handleInstallPwa = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === 'accepted') {
      toast('Carousel Studio installed!');
      setInstallEvent(null);
    }
  };

  if (!hydrated) {
    return (
      <div className="flex h-full items-center justify-center" style={{ background: 'var(--ui-bg)' }}>
        <div className="flex items-center gap-2.5 text-sm font-semibold" style={{ color: 'var(--ui-muted)' }}>
          <div className="h-3 w-3 animate-ping rounded-full" style={{ background: 'var(--ui-accent)' }} />
          Loading Carousel Studio…
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden" style={{ background: 'var(--ui-bg)', color: 'var(--ui-ink)' }}>
      {/* Top Global App Bar */}
      <header
        className="pt-safe z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-4"
        style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
      >
        {/* Left: Brand + Projects Drawer */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            onClick={() => setModal('projectsDrawerOpen', true)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition hover:opacity-90"
            style={{ background: 'var(--ui-ink)', color: 'var(--ui-surface)' }}
            title="Open Saved Projects"
          >
            <Layers className="h-4 w-4" />
          </button>

          <div className="hidden min-w-0 flex-col md:flex">
            <span className="text-xs font-extrabold tracking-tight" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
              Carousel Studio
            </span>
            <input
              value={activeProject?.title || ''}
              onChange={(e) => updateActiveProject({ title: e.target.value }, false)}
              className="w-48 truncate bg-transparent text-[11px] font-medium outline-none hover:underline focus:underline lg:w-64"
              style={{ color: 'var(--ui-muted)' }}
              aria-label="Project title"
            />
          </div>

          <button
            onClick={() => setModal('projectsDrawerOpen', true)}
            className="ui-btn-secondary flex items-center gap-1.5 px-2.5 py-1.5 text-xs md:hidden"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span className="max-w-[96px] truncate">{activeProject?.title || 'Decks'}</span>
          </button>
        </div>

        {/* Center: Desktop View Switcher */}
        <nav className="hidden items-center gap-1 rounded-xl border p-1 md:flex" style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}>
          {[
            { id: 'create' as const, label: 'Create / Import', icon: Sparkles },
            { id: 'studio' as const, label: 'Slide Studio', icon: Layers },
            { id: 'tools' as const, label: 'Free Tools', icon: Wrench },
          ].map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => setView(item.id)}
                className="flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition"
                style={{
                  background: active ? 'var(--ui-surface)' : 'transparent',
                  color: active ? 'var(--ui-ink)' : 'var(--ui-muted)',
                  boxShadow: active ? 'var(--ui-shadow-sm)' : 'none',
                }}
              >
                <Icon className="h-3.5 w-3.5" style={{ color: active ? 'var(--ui-accent)' : 'currentColor' }} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-1.5">
          {installEvent && (
            <button
              onClick={handleInstallPwa}
              className="hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold lg:flex"
              style={{ background: 'var(--ui-accent-soft)', borderColor: 'var(--ui-accent)', color: 'var(--ui-accent)' }}
            >
              <Plus className="h-3.5 w-3.5" />
              Install App
            </button>
          )}

          <button
            onClick={() =>
              updateSettings({ uiTheme: settings.uiTheme === 'light' ? 'dark' : 'light' })
            }
            className="rounded-lg border p-2 transition hover:bg-[var(--ui-surface-hover)]"
            style={{ borderColor: 'var(--ui-border)' }}
            title="Toggle Light / Dark UI"
          >
            {settings.uiTheme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <button
            id="open-settings-btn"
            onClick={() => setModal('settingsOpen', true)}
            className="ui-btn-secondary flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
            title="Gemini API Key & Backup Settings"
          >
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{settings.geminiApiKey ? 'AI Ready' : 'Demo / Key'}</span>
          </button>

          <button
            onClick={() => setModal('exportOpen', true)}
            className="ui-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative min-h-0 flex-1 overflow-hidden">
        {view === 'create' && <CreateHub />}
        {view === 'tools' && <FreeToolsHub />}
        {view === 'studio' && (
          <div className="flex h-full min-h-0 pb-16 md:grid md:grid-cols-[276px_1fr_268px] md:pb-0 lg:grid-cols-[296px_1fr_284px]">
            <div className={mobileTab === 'theme' ? 'h-full min-h-0 w-full overflow-hidden md:block' : 'hidden h-full min-h-0 overflow-hidden md:block'}>
              <LeftInspector />
            </div>
            <div className={mobileTab === 'theme' ? 'hidden h-full min-h-0 overflow-hidden md:block' : 'h-full min-h-0 w-full overflow-hidden md:block'}>
              <StudioCanvas />
            </div>
            <div className="hidden h-full min-h-0 overflow-hidden md:block">
              <RightTray />
            </div>
          </div>
        )}
      </main>

      {/* Mobile Sticky Bottom Navigation */}
      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t md:hidden"
        style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
      >
        {[
          { id: 'create' as const, label: 'Create', icon: Sparkles },
          { id: 'canvas' as const, label: 'Canvas', icon: Layers },
          { id: 'theme' as const, label: 'Theme', icon: Palette },
          { id: 'preview' as const, label: 'Preview', icon: Eye },
          { id: 'tools' as const, label: 'Tools', icon: Wrench },
        ].map((item) => {
          const Icon = item.icon;
          const active = mobileTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setMobileTab(item.id)}
              className="flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold transition"
              style={{ color: active ? 'var(--ui-accent)' : 'var(--ui-muted)' }}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Global Modals & Drawers */}
      <PreviewModal />
      <ExportModal />
      <SettingsModal />
      <BrandKitModal />
      <GhostwriterModal />
      <ProjectsDrawer />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          className="animate-toast-in fixed bottom-20 left-1/2 z-[60] max-w-[90vw] -translate-x-1/2 rounded-full px-4 py-2 text-center text-xs font-semibold shadow-xl md:bottom-6"
          style={{ background: 'var(--ui-ink)', color: 'var(--ui-surface)' }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
