import type { SlideLayoutId } from '../types';

export type LayoutCategory =
  | 'Cover'
  | 'Lists'
  | 'Compare'
  | 'Data'
  | 'Editorial'
  | 'Frameworks'
  | 'CTA';

export interface LayoutMeta {
  id: SlideLayoutId;
  name: string;
  category: LayoutCategory;
  description: string;
  glyph: string;
}

export const LAYOUT_CATEGORIES: LayoutCategory[] = [
  'Cover',
  'Lists',
  'Compare',
  'Data',
  'Editorial',
  'Frameworks',
  'CTA',
];

export const SLIDE_LAYOUTS: LayoutMeta[] = [
  // Cover / Hook (6)
  { id: 'cover-bold', name: 'Bold Cover', category: 'Cover', description: 'Oversized hook headline with eyebrow pill', glyph: '▣' },
  { id: 'cover-split', name: 'Split Cover', category: 'Cover', description: 'Top accent block with lower headline stack', glyph: '⬒' },
  { id: 'cover-minimal', name: 'Minimal Cover', category: 'Cover', description: 'Clean generous whitespace and sharp typography', glyph: '▭' },
  { id: 'cover-centered', name: 'Centered Cover', category: 'Cover', description: 'Symmetrical poster hook with swipe badge', glyph: '◈' },
  { id: 'cover-editorial', name: 'Editorial Cover', category: 'Cover', description: 'Magazine masthead style with divider rule', glyph: '▤' },
  { id: 'cover-badge', name: 'Badge Cover', category: 'Cover', description: 'Punchy headline with framed takeaway strip', glyph: '◫' },

  // Lists & Steps (6)
  { id: 'bullet-list', name: 'Bullet List', category: 'Lists', description: 'Clean accented bullets with ample breathing room', glyph: '☰' },
  { id: 'bullet-cards', name: 'Bullet Cards', category: 'Lists', description: 'Each point framed in its own subtle surface card', glyph: '⊟' },
  { id: 'numbered-steps', name: 'Numbered Steps', category: 'Lists', description: 'Large step numerals beside actionable points', glyph: '①' },
  { id: 'step-highlight', name: 'Step Spotlight', category: 'Lists', description: 'One giant step number with headline & takeaway', glyph: '1' },
  { id: 'checklist', name: 'Checklist', category: 'Lists', description: 'Ticked actionable checklist cards', glyph: '☑' },
  { id: 'two-column-list', name: 'Two-Column', category: 'Lists', description: 'Compact side-by-side key points', glyph: '◫' },

  // Comparisons (4)
  { id: 'compare-before-after', name: 'Before / After', category: 'Compare', description: 'Contrast old approach vs transformed result', glyph: '⇄' },
  { id: 'compare-do-dont', name: 'Do / Don’t', category: 'Compare', description: 'Clear green vs red tactical guidelines', glyph: '✓✕' },
  { id: 'compare-myth-fact', name: 'Myth vs Fact', category: 'Compare', description: 'Debunk misconceptions with crisp proof', glyph: '≠' },
  { id: 'compare-vs', name: 'Option A vs B', category: 'Compare', description: 'Head-to-head split with centered VS badge', glyph: 'VS' },

  // Data & Visuals (5)
  { id: 'big-stat', name: 'Big Stat', category: 'Data', description: 'Single dramatic metric with context copy', glyph: '%' },
  { id: 'stat-trio', name: 'Stat Trio', category: 'Data', description: 'Three stacked or grouped proof metrics', glyph: '3×' },
  { id: 'table-grid', name: 'Table / Grid', category: 'Data', description: 'Structured comparison table with header row', glyph: '▦' },
  { id: 'progress-bars', name: 'Progress Bars', category: 'Data', description: 'Visual horizontal percentage bars', glyph: '▬' },
  { id: 'chart-callout', name: 'Chart Callout', category: 'Data', description: 'Mini vertical bar chart with headline insight', glyph: '▁▃▆' },

  // Editorial & Quotes (4)
  { id: 'quote-card', name: 'Quote Card', category: 'Editorial', description: 'Framed pull quote with large opening mark', glyph: '“”' },
  { id: 'quote-minimal', name: 'Minimal Quote', category: 'Editorial', description: 'Oversized serif quote with subtle attribution', glyph: '❞' },
  { id: 'story-text', name: 'Story Slide', category: 'Editorial', description: 'Narrative paragraph flow for personal stories', glyph: '¶' },
  { id: 'callout-highlight', name: 'Callout Insight', category: 'Editorial', description: 'Bold left-accented insight box and thesis', glyph: '▎' },

  // Frameworks & Flow (4)
  { id: 'timeline', name: 'Timeline', category: 'Frameworks', description: 'Vertical connected nodes showing sequence', glyph: '⋮' },
  { id: 'framework-pillars', name: '3 Pillars', category: 'Frameworks', description: 'Core framework split into distinct pillars', glyph: '⫼' },
  { id: 'framework-matrix', name: '2×2 Matrix', category: 'Frameworks', description: 'Four-quadrant strategic grid', glyph: '⊞' },
  { id: 'pyramid-layers', name: 'Pyramid Layers', category: 'Frameworks', description: 'Tiered hierarchy from base to peak', glyph: '△' },

  // Closing / CTA (3)
  { id: 'cta-card', name: 'CTA Card', category: 'CTA', description: 'Bold closing card with action button & profile', glyph: '→' },
  { id: 'cta-minimal', name: 'Minimal CTA', category: 'CTA', description: 'Clean conversation-starter ending', glyph: '✦' },
  { id: 'cta-summary', name: 'Recap + CTA', category: 'CTA', description: 'TL;DR bullets paired with follow/save prompt', glyph: '★' },
];
