export type PlatformId = 'linkedin' | 'instagram' | 'tiktok' | 'x' | 'threads';

export type AspectRatioId = '4:5' | '1:1' | '3:4' | '9:16';

export type PostFormat =
  | 'Auto'
  | 'How-To'
  | 'List of Tips'
  | 'Framework'
  | 'Personal Story'
  | 'Building in Public'
  | 'Case Study'
  | 'Myth vs Fact'
  | 'Satire';

export type PostMode = 'carousel' | 'single' | 'text';

export type CreateSourceTab =
  | 'idea'
  | 'notes'
  | 'outline'
  | 'article'
  | 'youtube'
  | 'pdf'
  | 'json';

export type SlideLayoutId =
  // Cover / Hook (6)
  | 'cover-bold'
  | 'cover-split'
  | 'cover-minimal'
  | 'cover-centered'
  | 'cover-editorial'
  | 'cover-badge'
  // Lists & Steps (6)
  | 'bullet-list'
  | 'bullet-cards'
  | 'numbered-steps'
  | 'step-highlight'
  | 'checklist'
  | 'two-column-list'
  // Comparisons (4)
  | 'compare-before-after'
  | 'compare-do-dont'
  | 'compare-myth-fact'
  | 'compare-vs'
  // Data & Visuals (5)
  | 'big-stat'
  | 'stat-trio'
  | 'table-grid'
  | 'progress-bars'
  | 'chart-callout'
  // Editorial & Quotes (4)
  | 'quote-card'
  | 'quote-minimal'
  | 'story-text'
  | 'callout-highlight'
  // Frameworks & Flow (4)
  | 'timeline'
  | 'framework-pillars'
  | 'framework-matrix'
  | 'pyramid-layers'
  // Closing / CTA (3)
  | 'cta-card'
  | 'cta-minimal'
  | 'cta-summary';

export interface SlideStat {
  value: string;
  label: string;
}

export interface SlideColumn {
  heading: string;
  items: string[];
}

export interface Slide {
  id: string;
  layout: SlideLayoutId;
  eyebrow: string;
  title: string;
  subtitle?: string;
  body: string;
  bullets: string[];
  ctaText?: string;
  footnote?: string;
  statValue?: string;
  statLabel?: string;
  stats?: SlideStat[];
  leftColumn?: SlideColumn;
  rightColumn?: SlideColumn;
  tableHeaders?: string[];
  tableRows?: string[][];
  progressItems?: { label: string; value: number }[];
  imageUrl?: string;
  accentOverride?: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  category: 'Light' | 'Dark' | 'Editorial' | 'Bold';
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  border: string;
  headingFont: string;
  bodyFont: string;
  monoFont?: string;
  borderWidth: number;
  borderRadius: number;
  pattern?: 'none' | 'dots' | 'grid' | 'paper' | 'diagonal' | 'corner-glow' | 'frame';
  isCustom?: boolean;
}

export interface BrandKit {
  id: string;
  name: string;
  handle: string;
  role?: string;
  avatarUrl?: string;
  signature: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  headingFont: string;
  bodyFont: string;
  showAvatar: boolean;
  showHandle: boolean;
  showSlideNumber: boolean;
  showSwipeHint: boolean;
  showSignature: boolean;
}

export interface GhostwriterPersona {
  id: string;
  name: string;
  tagline: string;
  category: 'Strategy' | 'Story' | 'Tactical' | 'Bold' | 'Custom';
  tone: string;
  hookStyle: string;
  pacing: string;
  avoid: string;
  sampleLine: string;
  isCustom?: boolean;
}

export interface Project {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  platform: PlatformId;
  aspectRatio: AspectRatioId;
  themeId: string;
  brandKitId: string;
  ghostwriterId: string;
  postMode: PostMode;
  format: PostFormat;
  language: string;
  slides: Slide[];
  caption: string;
  hashtags: string[];
  accentOverride?: string;
  customBgOverride?: string;
  fontScale?: number;
  paddingScale?: number;
}

export interface FeedPlanItem {
  id: string;
  title: string;
  imageUrl: string;
  platform: 'instagram' | 'linkedin';
  createdAt: number;
}

export type ScanFilter = 'original' | 'greyscale' | 'high-contrast';

export interface ScanPage {
  id: string;
  originalDataUrl: string;
  rotation: number; // 0, 90, 180, 270
  filter: ScanFilter;
  name: string;
}

export interface AppSettings {
  geminiApiKey: string;
  geminiModel: string;
  uiTheme: 'light' | 'dark';
  defaultLanguage: string;
  showSafeZoneByDefault: boolean;
  autoSave: boolean;
}

export type AiActionType =
  | 'rewrite'
  | 'shorten'
  | 'expand'
  | 'punchier_hook'
  | 'custom';

export type AppView = 'studio' | 'create' | 'tools' | 'projects';

export type MobileTab = 'create' | 'canvas' | 'theme' | 'preview' | 'tools';

export type FreeToolId =
  | 'unicode'
  | 'linkedin-post'
  | 'feed-planner'
  | 'scan-pdf'
  | 'pdf-compressor'
  | 'safe-zone';
