import type { AspectRatioId, PlatformId } from '../types';

export interface PlatformSpec {
  id: PlatformId;
  name: string;
  shortName: string;
  allowedRatios: AspectRatioId[];
  defaultRatio: AspectRatioId;
  captionLimit: number;
  truncateAt: number;
  recommendedSlides: string;
  color: string;
  description: string;
}

export interface AspectRatioSpec {
  id: AspectRatioId;
  label: string;
  width: number;  // logical canvas width (exported at 2x = 2160px)
  height: number; // logical canvas height
  ratio: string;
}

export const ASPECT_RATIOS: Record<AspectRatioId, AspectRatioSpec> = {
  '4:5': { id: '4:5', label: '4:5 Portrait', width: 1080, height: 1350, ratio: '4 / 5' },
  '1:1': { id: '1:1', label: '1:1 Square', width: 1080, height: 1080, ratio: '1 / 1' },
  '3:4': { id: '3:4', label: '3:4 Editorial', width: 1080, height: 1440, ratio: '3 / 4' },
  '9:16': { id: '9:16', label: '9:16 Story / TikTok', width: 1080, height: 1920, ratio: '9 / 16' },
};

export const PLATFORMS: Record<PlatformId, PlatformSpec> = {
  linkedin: {
    id: 'linkedin',
    name: 'LinkedIn',
    shortName: 'LI',
    allowedRatios: ['4:5', '1:1'],
    defaultRatio: '4:5',
    captionLimit: 3000,
    truncateAt: 210,
    recommendedSlides: '7–12 slides (PDF)',
    color: '#0A66C2',
    description: 'Clean PDF document carousels built for feeds and saves.',
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    shortName: 'IG',
    allowedRatios: ['3:4', '4:5', '1:1', '9:16'],
    defaultRatio: '4:5',
    captionLimit: 2200,
    truncateAt: 125,
    recommendedSlides: '6–10 slides (PNG)',
    color: '#E1306C',
    description: 'Swipeable high-res portrait carousels and story decks.',
  },
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    shortName: 'TT',
    allowedRatios: ['9:16'],
    defaultRatio: '9:16',
    captionLimit: 4000,
    truncateAt: 140,
    recommendedSlides: '5–10 slides (9:16 Photo Mode)',
    color: '#111111',
    description: 'Vertical Photo Mode carousels safe from UI chrome.',
  },
  x: {
    id: 'x',
    name: 'X (Twitter)',
    shortName: 'X',
    allowedRatios: ['4:5', '1:1'],
    defaultRatio: '4:5',
    captionLimit: 280,
    truncateAt: 280,
    recommendedSlides: '4–8 visual cards',
    color: '#111111',
    description: 'Crisp single posts and multi-image visual threads.',
  },
  threads: {
    id: 'threads',
    name: 'Threads',
    shortName: 'TH',
    allowedRatios: ['4:5', '1:1'],
    defaultRatio: '4:5',
    captionLimit: 500,
    truncateAt: 500,
    recommendedSlides: '5–10 swipe cards',
    color: '#1A1A1A',
    description: 'Conversational swipe decks with punchy short captions.',
  },
};

export const PLATFORM_LIST: PlatformSpec[] = [
  PLATFORMS.linkedin,
  PLATFORMS.instagram,
  PLATFORMS.tiktok,
  PLATFORMS.x,
  PLATFORMS.threads,
];

export const LANGUAGES = [
  'English',
  'Hindi',
  'Hinglish',
  'Spanish',
  'French',
  'German',
  'Portuguese',
  'Italian',
  'Dutch',
  'Japanese',
  'Korean',
  'Arabic',
  'Indonesian',
  'Turkish',
];
