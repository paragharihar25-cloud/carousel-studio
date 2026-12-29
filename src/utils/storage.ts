import { get, set } from 'idb-keyval';
import type {
  AppSettings,
  BrandKit,
  FeedPlanItem,
  GhostwriterPersona,
  Project,
  ThemePreset,
} from '../types';

const SETTINGS_KEY = 'carousel_studio_settings_v1';
const API_KEY_STORAGE = 'carousel_studio_gemini_key_v1';

const IDB_KEYS = {
  projects: 'cs_projects_v1',
  brandKits: 'cs_brand_kits_v1',
  customWriters: 'cs_custom_writers_v1',
  customThemes: 'cs_custom_themes_v1',
  feedPlan: 'cs_feed_plan_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  uiTheme: 'light',
  defaultLanguage: 'English',
  showSafeZoneByDefault: false,
  autoSave: true,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    const savedKey = localStorage.getItem(API_KEY_STORAGE) || '';
    if (!raw) return { ...DEFAULT_SETTINGS, geminiApiKey: savedKey };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      geminiApiKey: savedKey || parsed.geminiApiKey || '',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(API_KEY_STORAGE, settings.geminiApiKey || '');
    const { geminiApiKey: _key, ...rest } = settings;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(rest));
  } catch {
    // Ignore storage quota errors
  }
}

export interface PersistedWorkspace {
  projects: Project[] | null;
  brandKits: BrandKit[] | null;
  customWriters: GhostwriterPersona[] | null;
  customThemes: ThemePreset[] | null;
  feedPlan: FeedPlanItem[] | null;
}

export async function loadWorkspaceFromIDB(): Promise<PersistedWorkspace> {
  try {
    const [projects, brandKits, customWriters, customThemes, feedPlan] = await Promise.all([
      get<Project[]>(IDB_KEYS.projects),
      get<BrandKit[]>(IDB_KEYS.brandKits),
      get<GhostwriterPersona[]>(IDB_KEYS.customWriters),
      get<ThemePreset[]>(IDB_KEYS.customThemes),
      get<FeedPlanItem[]>(IDB_KEYS.feedPlan),
    ]);
    return {
      projects: projects ?? null,
      brandKits: brandKits ?? null,
      customWriters: customWriters ?? null,
      customThemes: customThemes ?? null,
      feedPlan: feedPlan ?? null,
    };
  } catch {
    return {
      projects: null,
      brandKits: null,
      customWriters: null,
      customThemes: null,
      feedPlan: null,
    };
  }
}

export async function saveProjectsIDB(projects: Project[]): Promise<void> {
  await set(IDB_KEYS.projects, projects);
}

export async function saveBrandKitsIDB(brandKits: BrandKit[]): Promise<void> {
  await set(IDB_KEYS.brandKits, brandKits);
}

export async function saveCustomWritersIDB(writers: GhostwriterPersona[]): Promise<void> {
  await set(IDB_KEYS.customWriters, writers);
}

export async function saveCustomThemesIDB(themes: ThemePreset[]): Promise<void> {
  await set(IDB_KEYS.customThemes, themes);
}

export async function saveFeedPlanIDB(items: FeedPlanItem[]): Promise<void> {
  await set(IDB_KEYS.feedPlan, items);
}

export interface BackupBundle {
  version: number;
  exportedAt: string;
  projects: Project[];
  brandKits: BrandKit[];
  customWriters: GhostwriterPersona[];
  customThemes: ThemePreset[];
  feedPlan: FeedPlanItem[];
  settings?: Omit<AppSettings, 'geminiApiKey'>;
}

export function downloadBackupJson(bundle: BackupBundle): void {
  const blob = new Blob([JSON.stringify(bundle, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `carousel-studio-backup-${stamp}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
