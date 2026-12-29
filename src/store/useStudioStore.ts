import { create } from 'zustand';
import type {
  AppSettings,
  AppView,
  AspectRatioId,
  BrandKit,
  FeedPlanItem,
  FreeToolId,
  GhostwriterPersona,
  MobileTab,
  PlatformId,
  Project,
  ScanPage,
  Slide,
  SlideLayoutId,
  ThemePreset,
} from '../types';
import { BUILTIN_THEMES } from '../data/themes';
import { BUILTIN_GHOSTWRITERS } from '../data/ghostwriters';
import {
  DEFAULT_BRAND_KIT,
  SECONDARY_BRAND_KIT,
  STARTER_PROJECTS,
  uid,
} from '../data/demoContent';
import { PLATFORMS } from '../data/platforms';
import {
  loadSettings,
  loadWorkspaceFromIDB,
  saveBrandKitsIDB,
  saveCustomThemesIDB,
  saveCustomWritersIDB,
  saveFeedPlanIDB,
  saveProjectsIDB,
  saveSettings,
  type BackupBundle,
} from '../utils/storage';

const MAX_HISTORY = 35;

interface StudioState {
  hydrated: boolean;
  projects: Project[];
  activeProjectId: string;
  activeSlideIndex: number;
  past: Project[];
  future: Project[];

  brandKits: BrandKit[];
  customWriters: GhostwriterPersona[];
  customThemes: ThemePreset[];
  feedPlan: FeedPlanItem[];
  scanPages: ScanPage[];
  settings: AppSettings;

  // UI state
  view: AppView;
  mobileTab: MobileTab;
  activeTool: FreeToolId;
  showSafeZone: boolean;
  leftTab: 'layout' | 'theme' | 'brand' | 'ai';
  toastMessage: string | null;

  // Create Hub prefill (e.g., from Scan to PDF OCR)
  createPrefillText: string;
  createPrefillTab: 'notes' | 'idea' | null;

  // Modals
  settingsOpen: boolean;
  previewOpen: boolean;
  exportOpen: boolean;
  brandKitModalOpen: boolean;
  ghostwriterModalOpen: boolean;
  projectsDrawerOpen: boolean;

  // Actions
  hydrate: () => Promise<void>;
  toast: (msg: string) => void;
  setView: (view: AppView) => void;
  setMobileTab: (tab: MobileTab) => void;
  setActiveTool: (tool: FreeToolId) => void;
  setLeftTab: (tab: 'layout' | 'theme' | 'brand' | 'ai') => void;
  setShowSafeZone: (show: boolean) => void;
  setModal: (
    modal: 'settingsOpen' | 'previewOpen' | 'exportOpen' | 'brandKitModalOpen' | 'ghostwriterModalOpen' | 'projectsDrawerOpen',
    open: boolean
  ) => void;
  sendTextToCreateHub: (text: string) => void;
  clearCreatePrefill: () => void;

  // Settings
  updateSettings: (patch: Partial<AppSettings>) => void;

  // Projects
  createProjectFromData: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => void;
  createBlankProject: () => void;
  selectProject: (id: string) => void;
  duplicateProject: (id: string) => void;
  deleteProject: (id: string) => void;
  updateActiveProject: (patch: Partial<Project>, recordHistory?: boolean) => void;

  // Platform & sizing
  switchPlatform: (platform: PlatformId) => void;
  switchAspectRatio: (ratio: AspectRatioId) => void;

  // Slides
  setActiveSlideIndex: (idx: number) => void;
  updateSlide: (index: number, patch: Partial<Slide>, recordHistory?: boolean) => void;
  setSlideLayout: (index: number, layout: SlideLayoutId) => void;
  addSlide: (afterIndex?: number, layout?: SlideLayoutId) => void;
  duplicateSlide: (index: number) => void;
  deleteSlide: (index: number) => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;

  // Undo / Redo
  undo: () => void;
  redo: () => void;

  // Brand Kits
  saveBrandKit: (kit: BrandKit) => void;
  deleteBrandKit: (id: string) => void;

  // Custom Ghostwriters
  saveCustomWriter: (writer: GhostwriterPersona) => void;
  deleteCustomWriter: (id: string) => void;

  // Custom Themes
  saveCustomTheme: (theme: ThemePreset) => void;
  deleteCustomTheme: (id: string) => void;

  // Feed Planner
  addFeedPlanItem: (item: Omit<FeedPlanItem, 'id' | 'createdAt'>) => void;
  reorderFeedPlan: (fromIndex: number, toIndex: number) => void;
  deleteFeedPlanItem: (id: string) => void;

  // Scan Pages
  addScanPages: (pages: ScanPage[]) => void;
  updateScanPage: (id: string, patch: Partial<ScanPage>) => void;
  deleteScanPage: (id: string) => void;
  reorderScanPages: (fromIndex: number, toIndex: number) => void;
  clearScanPages: () => void;

  // Backup / Restore
  getBackupBundle: () => BackupBundle;
  restoreBackupBundle: (bundle: BackupBundle) => Promise<void>;
  resetWorkspace: () => Promise<void>;
}

const cloneProject = (p: Project): Project => JSON.parse(JSON.stringify(p));

let toastTimer: ReturnType<typeof setTimeout> | null = null;

function applyUiTheme(theme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-theme', theme);
}

const initialSettings = loadSettings();
applyUiTheme(initialSettings.uiTheme);

export const useStudioStore = create<StudioState>((set, get) => ({
  hydrated: false,
  projects: STARTER_PROJECTS,
  activeProjectId: STARTER_PROJECTS[0].id,
  activeSlideIndex: 0,
  past: [],
  future: [],

  brandKits: [DEFAULT_BRAND_KIT, SECONDARY_BRAND_KIT],
  customWriters: [],
  customThemes: [],
  feedPlan: [],
  scanPages: [],
  settings: initialSettings,

  view: 'studio',
  mobileTab: 'canvas',
  activeTool: 'unicode',
  showSafeZone: initialSettings.showSafeZoneByDefault,
  leftTab: 'layout',
  toastMessage: null,

  createPrefillText: '',
  createPrefillTab: null,

  settingsOpen: false,
  previewOpen: false,
  exportOpen: false,
  brandKitModalOpen: false,
  ghostwriterModalOpen: false,
  projectsDrawerOpen: false,

  hydrate: async () => {
    const data = await loadWorkspaceFromIDB();
    const projects =
      data.projects && data.projects.length > 0 ? data.projects : STARTER_PROJECTS;
    const brandKits =
      data.brandKits && data.brandKits.length > 0
        ? data.brandKits
        : [DEFAULT_BRAND_KIT, SECONDARY_BRAND_KIT];

    set({
      hydrated: true,
      projects,
      activeProjectId: projects[0].id,
      brandKits,
      customWriters: data.customWriters ?? [],
      customThemes: data.customThemes ?? [],
      feedPlan: data.feedPlan ?? [],
    });

    if (!data.projects) await saveProjectsIDB(projects);
    if (!data.brandKits) await saveBrandKitsIDB(brandKits);
  },

  toast: (msg) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toastMessage: msg });
    toastTimer = setTimeout(() => set({ toastMessage: null }), 2800);
  },

  setView: (view) => set({ view }),
  setMobileTab: (mobileTab) => {
    if (mobileTab === 'create') {
      set({ mobileTab, view: 'create' });
    } else if (mobileTab === 'tools') {
      set({ mobileTab, view: 'tools' });
    } else if (mobileTab === 'preview') {
      set({ mobileTab, previewOpen: true });
    } else {
      set({ mobileTab, view: 'studio' });
    }
  },
  setActiveTool: (activeTool) => set({ activeTool }),
  setLeftTab: (leftTab) => set({ leftTab }),
  setShowSafeZone: (showSafeZone) => set({ showSafeZone }),
  setModal: (modal, open) => set({ [modal]: open } as Partial<StudioState>),

  sendTextToCreateHub: (text) =>
    set({
      createPrefillText: text,
      createPrefillTab: 'notes',
      view: 'create',
      mobileTab: 'create',
    }),

  clearCreatePrefill: () => set({ createPrefillText: '', createPrefillTab: null }),

  updateSettings: (patch) => {
    const next = { ...get().settings, ...patch };
    saveSettings(next);
    if (patch.uiTheme) applyUiTheme(patch.uiTheme);
    set({ settings: next });
  },

  createProjectFromData: (data) => {
    const now = Date.now();
    const project: Project = {
      ...data,
      id: uid('proj'),
      createdAt: now,
      updatedAt: now,
    };
    const nextProjects = [project, ...get().projects];
    set({
      projects: nextProjects,
      activeProjectId: project.id,
      activeSlideIndex: 0,
      past: [],
      future: [],
      view: 'studio',
      mobileTab: 'canvas',
    });
    saveProjectsIDB(nextProjects);
  },

  createBlankProject: () => {
    const kit = get().brandKits[0] || DEFAULT_BRAND_KIT;
    get().createProjectFromData({
      title: 'Untitled Carousel',
      platform: 'linkedin',
      aspectRatio: '4:5',
      themeId: 'soft-studio',
      brandKitId: kit.id,
      ghostwriterId: 'calm-operator',
      postMode: 'carousel',
      format: 'Auto',
      language: get().settings.defaultLanguage,
      caption: 'Write your engaging caption here.',
      hashtags: ['#Carousel', '#Insights'],
      slides: [
        {
          id: uid('slide'),
          layout: 'cover-bold',
          eyebrow: 'NEW DECK',
          title: 'Write a Sharp Hook That Stops the Scroll',
          subtitle: 'Click any text on the slide to edit live.',
          body: '',
          bullets: [],
          ctaText: 'Swipe →',
        },
        {
          id: uid('slide'),
          layout: 'bullet-cards',
          eyebrow: 'KEY POINTS',
          title: 'Share 3 clear takeaways',
          body: '',
          bullets: [
            'First sharp insight goes here',
            'Second practical lesson goes here',
            'Third actionable takeaway goes here',
          ],
        },
        {
          id: uid('slide'),
          layout: 'cta-card',
          eyebrow: 'WRAP UP',
          title: 'Save this post for later',
          body: 'Follow for more practical breakdowns each week.',
          bullets: [],
          ctaText: 'What did you find most useful?',
        },
      ],
    });
    get().toast('New blank carousel created');
  },

  selectProject: (id) => {
    const found = get().projects.find((p) => p.id === id);
    if (!found) return;
    set({
      activeProjectId: id,
      activeSlideIndex: 0,
      past: [],
      future: [],
      view: 'studio',
      mobileTab: 'canvas',
      projectsDrawerOpen: false,
    });
  },

  duplicateProject: (id) => {
    const found = get().projects.find((p) => p.id === id);
    if (!found) return;
    const copy: Project = {
      ...cloneProject(found),
      id: uid('proj'),
      title: `${found.title} (Copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const nextProjects = [copy, ...get().projects];
    set({ projects: nextProjects, activeProjectId: copy.id, activeSlideIndex: 0 });
    saveProjectsIDB(nextProjects);
    get().toast('Project duplicated');
  },

  deleteProject: (id) => {
    const remaining = get().projects.filter((p) => p.id !== id);
    if (remaining.length === 0) {
      get().createBlankProject();
      return;
    }
    const nextActive = get().activeProjectId === id ? remaining[0].id : get().activeProjectId;
    set({ projects: remaining, activeProjectId: nextActive, activeSlideIndex: 0 });
    saveProjectsIDB(remaining);
    get().toast('Project deleted');
  },

  updateActiveProject: (patch, recordHistory = true) => {
    const { projects, activeProjectId, past } = get();
    const current = projects.find((p) => p.id === activeProjectId);
    if (!current) return;

    const updated: Project = { ...current, ...patch, updatedAt: Date.now() };
    const nextProjects = projects.map((p) => (p.id === activeProjectId ? updated : p));

    set({
      projects: nextProjects,
      past: recordHistory ? [...past.slice(-MAX_HISTORY + 1), cloneProject(current)] : past,
      future: recordHistory ? [] : get().future,
    });
    saveProjectsIDB(nextProjects);
  },

  switchPlatform: (platform) => {
    const current = get().projects.find((p) => p.id === get().activeProjectId);
    if (!current) return;
    const spec = PLATFORMS[platform];
    const nextRatio = spec.allowedRatios.includes(current.aspectRatio)
      ? current.aspectRatio
      : spec.defaultRatio;
    get().updateActiveProject({ platform, aspectRatio: nextRatio });
  },

  switchAspectRatio: (aspectRatio) => {
    get().updateActiveProject({ aspectRatio });
  },

  setActiveSlideIndex: (idx) => {
    const current = get().projects.find((p) => p.id === get().activeProjectId);
    if (!current) return;
    const clamped = Math.max(0, Math.min(current.slides.length - 1, idx));
    set({ activeSlideIndex: clamped });
  },

  updateSlide: (index, patch, recordHistory = true) => {
    const current = get().projects.find((p) => p.id === get().activeProjectId);
    if (!current || !current.slides[index]) return;
    const nextSlides = current.slides.map((s, i) => (i === index ? { ...s, ...patch } : s));
    get().updateActiveProject({ slides: nextSlides }, recordHistory);
  },

  setSlideLayout: (index, layout) => {
    const current = get().projects.find((p) => p.id === get().activeProjectId);
    if (!current || !current.slides[index]) return;
    const slide = { ...current.slides[index], layout };

    // Ensure layout-specific structured data exists so switching looks great instantly
    if (
      (layout === 'compare-before-after' ||
        layout === 'compare-do-dont' ||
        layout === 'compare-myth-fact' ||
        layout === 'compare-vs') &&
      (!slide.leftColumn || !slide.rightColumn)
    ) {
      slide.leftColumn = {
        heading: layout === 'compare-myth-fact' ? 'Myth' : layout === 'compare-do-dont' ? 'Don’t' : 'Before',
        items: ['Old friction-heavy default', 'Unfocused effort without clarity'],
      };
      slide.rightColumn = {
        heading: layout === 'compare-myth-fact' ? 'Fact' : layout === 'compare-do-dont' ? 'Do' : 'After',
        items: ['Simple repeatable workflow', 'Focused execution that compounds'],
      };
    }
    if (layout === 'big-stat' && !slide.statValue) {
      slide.statValue = '3.4×';
      slide.statLabel = 'Higher clarity and completion when simplified';
    }
    if ((layout === 'stat-trio' || layout === 'framework-pillars') && (!slide.stats || slide.stats.length < 3)) {
      slide.stats = [
        { value: '01', label: 'Clarity' },
        { value: '02', label: 'System' },
        { value: '03', label: 'Review' },
      ];
    }
    if (layout === 'progress-bars' && (!slide.progressItems || slide.progressItems.length === 0)) {
      slide.progressItems = [
        { label: 'Clear Focus', value: 92 },
        { label: 'Simple Workflow', value: 78 },
        { label: 'Consistent Habits', value: 68 },
      ];
    }
    if (layout === 'table-grid' && (!slide.tableHeaders || !slide.tableRows)) {
      slide.tableHeaders = ['Phase', 'Old Way', 'Better Way'];
      slide.tableRows = [
        ['Plan', 'Long wish-list', '2 key outcomes'],
        ['Build', 'Reactive pings', '90-min block'],
        ['Ship', 'Wait for perfect', 'Iterate fast'],
      ];
    }
    if (
      (layout === 'bullet-list' ||
        layout === 'bullet-cards' ||
        layout === 'numbered-steps' ||
        layout === 'checklist' ||
        layout === 'two-column-list' ||
        layout === 'timeline' ||
        layout === 'framework-matrix' ||
        layout === 'pyramid-layers' ||
        layout === 'cta-summary') &&
      slide.bullets.length === 0
    ) {
      slide.bullets = [
        'First clear, actionable point',
        'Second practical insight to apply',
        'Third takeaway worth saving',
      ];
    }

    get().updateSlide(index, slide);
  },

  addSlide: (afterIndex, layout = 'bullet-cards') => {
    const current = get().projects.find((p) => p.id === get().activeProjectId);
    if (!current) return;
    const insertAt = afterIndex !== undefined ? afterIndex + 1 : current.slides.length;
    const newSlide: Slide = {
      id: uid('slide'),
      layout,
      eyebrow: `SLIDE ${String(insertAt + 1).padStart(2, '0')}`,
      title: 'New insight worth highlighting',
      body: 'Click directly on any text to customize this slide in real time.',
      bullets: ['Point one', 'Point two', 'Point three'],
    };
    const nextSlides = [...current.slides];
    nextSlides.splice(insertAt, 0, newSlide);
    get().updateActiveProject({ slides: nextSlides });
    set({ activeSlideIndex: insertAt });
  },

  duplicateSlide: (index) => {
    const current = get().projects.find((p) => p.id === get().activeProjectId);
    if (!current || !current.slides[index]) return;
    const copy: Slide = {
      ...JSON.parse(JSON.stringify(current.slides[index])),
      id: uid('slide'),
    };
    const nextSlides = [...current.slides];
    nextSlides.splice(index + 1, 0, copy);
    get().updateActiveProject({ slides: nextSlides });
    set({ activeSlideIndex: index + 1 });
    get().toast('Slide duplicated');
  },

  deleteSlide: (index) => {
    const current = get().projects.find((p) => p.id === get().activeProjectId);
    if (!current || current.slides.length <= 1) {
      get().toast('A deck needs at least 1 slide');
      return;
    }
    const nextSlides = current.slides.filter((_, i) => i !== index);
    get().updateActiveProject({ slides: nextSlides });
    set({ activeSlideIndex: Math.max(0, Math.min(index, nextSlides.length - 1)) });
    get().toast('Slide deleted');
  },

  reorderSlides: (fromIndex, toIndex) => {
    const current = get().projects.find((p) => p.id === get().activeProjectId);
    if (!current || fromIndex === toIndex) return;
    if (toIndex < 0 || toIndex >= current.slides.length) return;
    const nextSlides = [...current.slides];
    const [moved] = nextSlides.splice(fromIndex, 1);
    nextSlides.splice(toIndex, 0, moved);
    get().updateActiveProject({ slides: nextSlides });
    set({ activeSlideIndex: toIndex });
  },

  undo: () => {
    const { past, future, projects, activeProjectId } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const current = projects.find((p) => p.id === activeProjectId);
    const nextProjects = projects.map((p) => (p.id === activeProjectId ? previous : p));
    set({
      projects: nextProjects,
      past: past.slice(0, -1),
      future: current ? [cloneProject(current), ...future.slice(0, MAX_HISTORY - 1)] : future,
      activeSlideIndex: Math.min(get().activeSlideIndex, previous.slides.length - 1),
    });
    saveProjectsIDB(nextProjects);
  },

  redo: () => {
    const { past, future, projects, activeProjectId } = get();
    if (future.length === 0) return;
    const next = future[0];
    const current = projects.find((p) => p.id === activeProjectId);
    const nextProjects = projects.map((p) => (p.id === activeProjectId ? next : p));
    set({
      projects: nextProjects,
      future: future.slice(1),
      past: current ? [...past.slice(-MAX_HISTORY + 1), cloneProject(current)] : past,
      activeSlideIndex: Math.min(get().activeSlideIndex, next.slides.length - 1),
    });
    saveProjectsIDB(nextProjects);
  },

  saveBrandKit: (kit) => {
    const existing = get().brandKits;
    const found = existing.some((b) => b.id === kit.id);
    const next = found ? existing.map((b) => (b.id === kit.id ? kit : b)) : [...existing, kit];
    set({ brandKits: next });
    saveBrandKitsIDB(next);
    get().toast(found ? 'Brand Kit updated' : 'Brand Kit created');
  },

  deleteBrandKit: (id) => {
    const existing = get().brandKits;
    if (existing.length <= 1) {
      get().toast('Keep at least one Brand Kit');
      return;
    }
    const next = existing.filter((b) => b.id !== id);
    const currentProj = get().projects.find((p) => p.id === get().activeProjectId);
    if (currentProj && currentProj.brandKitId === id) {
      get().updateActiveProject({ brandKitId: next[0].id }, false);
    }
    set({ brandKits: next });
    saveBrandKitsIDB(next);
    get().toast('Brand Kit removed');
  },

  saveCustomWriter: (writer) => {
    const existing = get().customWriters;
    const found = existing.some((w) => w.id === writer.id);
    const next = found ? existing.map((w) => (w.id === writer.id ? writer : w)) : [writer, ...existing];
    set({ customWriters: next });
    saveCustomWritersIDB(next);
    get().toast('Ghostwriter saved to library');
  },

  deleteCustomWriter: (id) => {
    const next = get().customWriters.filter((w) => w.id !== id);
    set({ customWriters: next });
    saveCustomWritersIDB(next);
    get().toast('Custom ghostwriter removed');
  },

  saveCustomTheme: (theme) => {
    const existing = get().customThemes;
    const found = existing.some((t) => t.id === theme.id);
    const next = found ? existing.map((t) => (t.id === theme.id ? theme : t)) : [theme, ...existing];
    set({ customThemes: next });
    saveCustomThemesIDB(next);
    get().toast('Theme saved');
  },

  deleteCustomTheme: (id) => {
    const next = get().customThemes.filter((t) => t.id !== id);
    set({ customThemes: next });
    saveCustomThemesIDB(next);
    get().toast('Custom theme deleted');
  },

  addFeedPlanItem: (item) => {
    const next: FeedPlanItem[] = [
      { ...item, id: uid('feed'), createdAt: Date.now() },
      ...get().feedPlan,
    ];
    set({ feedPlan: next });
    saveFeedPlanIDB(next);
  },

  reorderFeedPlan: (fromIndex, toIndex) => {
    if (fromIndex === toIndex) return;
    const next = [...get().feedPlan];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    set({ feedPlan: next });
    saveFeedPlanIDB(next);
  },

  deleteFeedPlanItem: (id) => {
    const next = get().feedPlan.filter((i) => i.id !== id);
    set({ feedPlan: next });
    saveFeedPlanIDB(next);
  },

  addScanPages: (pages) => set({ scanPages: [...get().scanPages, ...pages] }),
  updateScanPage: (id, patch) =>
    set({
      scanPages: get().scanPages.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }),
  deleteScanPage: (id) =>
    set({ scanPages: get().scanPages.filter((p) => p.id !== id) }),
  reorderScanPages: (fromIndex, toIndex) => {
    if (fromIndex === toIndex) return;
    const next = [...get().scanPages];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    set({ scanPages: next });
  },
  clearScanPages: () => set({ scanPages: [] }),

  getBackupBundle: () => {
    const { geminiApiKey: _key, ...safeSettings } = get().settings;
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      projects: get().projects,
      brandKits: get().brandKits,
      customWriters: get().customWriters,
      customThemes: get().customThemes,
      feedPlan: get().feedPlan,
      settings: safeSettings,
    };
  },

  restoreBackupBundle: async (bundle) => {
    if (!bundle || !Array.isArray(bundle.projects)) {
      throw new Error('Invalid backup file format.');
    }
    const projects = bundle.projects.length > 0 ? bundle.projects : STARTER_PROJECTS;
    const brandKits =
      bundle.brandKits && bundle.brandKits.length > 0 ? bundle.brandKits : [DEFAULT_BRAND_KIT];
    const customWriters = bundle.customWriters ?? [];
    const customThemes = bundle.customThemes ?? [];
    const feedPlan = bundle.feedPlan ?? [];

    await Promise.all([
      saveProjectsIDB(projects),
      saveBrandKitsIDB(brandKits),
      saveCustomWritersIDB(customWriters),
      saveCustomThemesIDB(customThemes),
      saveFeedPlanIDB(feedPlan),
    ]);

    if (bundle.settings) {
      get().updateSettings(bundle.settings);
    }

    set({
      projects,
      activeProjectId: projects[0].id,
      activeSlideIndex: 0,
      brandKits,
      customWriters,
      customThemes,
      feedPlan,
      past: [],
      future: [],
    });
    get().toast('Backup restored successfully');
  },

  resetWorkspace: async () => {
    await Promise.all([
      saveProjectsIDB(STARTER_PROJECTS),
      saveBrandKitsIDB([DEFAULT_BRAND_KIT, SECONDARY_BRAND_KIT]),
      saveCustomWritersIDB([]),
      saveCustomThemesIDB([]),
      saveFeedPlanIDB([]),
    ]);
    set({
      projects: STARTER_PROJECTS,
      activeProjectId: STARTER_PROJECTS[0].id,
      activeSlideIndex: 0,
      brandKits: [DEFAULT_BRAND_KIT, SECONDARY_BRAND_KIT],
      customWriters: [],
      customThemes: [],
      feedPlan: [],
      past: [],
      future: [],
    });
    get().toast('Workspace reset to starter decks');
  },
}));

export function getAllThemes(customThemes: ThemePreset[]): ThemePreset[] {
  return [...customThemes, ...BUILTIN_THEMES];
}

export function getAllGhostwriters(customWriters: GhostwriterPersona[]): GhostwriterPersona[] {
  return [...customWriters, ...BUILTIN_GHOSTWRITERS];
}
