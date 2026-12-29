import type {
  BrandKit,
  CreateSourceTab,
  PlatformId,
  PostFormat,
  PostMode,
  Project,
  Slide,
  SlideLayoutId,
} from '../types';

export const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export const DEFAULT_BRAND_KIT: BrandKit = {
  id: 'default-brand',
  name: 'Aarav Mehta',
  handle: '@aaravbuilds',
  role: 'Product & Design Notes',
  signature: 'Save this for your next sprint.',
  primaryColor: '#191816',
  secondaryColor: '#68635A',
  accentColor: '#D94E28',
  headingFont: "'Bricolage Grotesque', sans-serif",
  bodyFont: "'Plus Jakarta Sans', sans-serif",
  showAvatar: true,
  showHandle: true,
  showSlideNumber: true,
  showSwipeHint: true,
  showSignature: true,
};

export const SECONDARY_BRAND_KIT: BrandKit = {
  id: 'studio-lab',
  name: 'Studio Field Notes',
  handle: '@studiofieldnotes',
  role: 'Weekly Systems Dispatch',
  signature: 'Follow for practical breakdowns.',
  primaryColor: '#0F172A',
  secondaryColor: '#526071',
  accentColor: '#0E7490',
  headingFont: "'Fraunces', serif",
  bodyFont: "'Inter', sans-serif",
  showAvatar: true,
  showHandle: true,
  showSlideNumber: true,
  showSwipeHint: true,
  showSignature: true,
};

export const STARTER_PROJECTS: Project[] = [
  {
    id: 'starter-systems',
    title: '7 Tiny Habits That Save 6 Hours a Week',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
    updatedAt: Date.now() - 1000 * 60 * 15,
    platform: 'linkedin',
    aspectRatio: '4:5',
    themeId: 'soft-studio',
    brandKitId: 'default-brand',
    ghostwriterId: 'calm-operator',
    postMode: 'carousel',
    format: 'Framework',
    language: 'English',
    caption:
      'Most productivity advice tells you to work faster.\n\nIn reality, the fastest week of your year usually comes from deleting 3 quiet bottlenecks.\n\nI audited my last 90 days and kept only the 7 habits that actually gave me hours back—without waking up at 5 AM or buying another planner.\n\nSwipe through the full system. Which habit are you stealing first?',
    hashtags: ['#Productivity', '#Systems', '#DeepWork', '#PersonalGrowth'],
    slides: [
      {
        id: 's1',
        layout: 'cover-bold',
        eyebrow: 'OPERATING SYSTEM • 2026',
        title: '7 Tiny Habits That Save 6 Hours Every Week',
        subtitle: 'No 5 AM wake-ups. No complicated apps. Just cleaner defaults.',
        body: '',
        bullets: [],
        ctaText: 'Swipe to steal the playbook →',
      },
      {
        id: 's2',
        layout: 'big-stat',
        eyebrow: 'THE REAL BOTTLENECK',
        title: 'Context switching quietly eats your smartest hours',
        body: 'Every unplanned Slack ping or inbox glance costs far more than the 20 seconds it takes to read. Protect your morning block like a flight takeoff.',
        bullets: [],
        statValue: '23 min',
        statLabel: 'Average time required to regain deep focus after a single interruption',
      },
      {
        id: 's3',
        layout: 'compare-before-after',
        eyebrow: 'HABIT 01 • PLANNING',
        title: 'Stop writing wish-lists every morning',
        body: 'Pick the 2 outcomes that make today a win before you open email.',
        bullets: [],
        leftColumn: {
          heading: 'Old Default',
          items: [
            '14 unranked tasks in a messy note',
            'Checking messages before deciding priorities',
            'Ending the day busy but unfinished',
          ],
        },
        rightColumn: {
          heading: 'New Default',
          items: [
            '2 non-negotiable outcomes locked Sunday night',
            'First 90 minutes offline and heads-down',
            'Clear finish line by 5:30 PM',
          ],
        },
      },
      {
        id: 's4',
        layout: 'numbered-steps',
        eyebrow: 'HABITS 02–04 • EXECUTION',
        title: 'Three defaults that remove daily friction',
        body: 'Run these on autopilot so you spend energy on judgment, not logistics.',
        bullets: [
          'Batch all email & messages into two 20-minute windows (11:30 AM and 4:30 PM).',
          'Template every reply you have typed more than twice in a quick snippet file.',
          'Default every new meeting invite to 25 minutes instead of 60.',
        ],
      },
      {
        id: 's5',
        layout: 'framework-pillars',
        eyebrow: 'THE 3-BUCKET RULE',
        title: 'Where every task actually belongs',
        body: 'If an item enters your week without a bucket, it turns into mental clutter.',
        bullets: [],
        leftColumn: {
          heading: 'Deep Build',
          items: ['Creative drafts, strategy, shipping work'],
        },
        rightColumn: {
          heading: 'Shallow Ops',
          items: ['Approvals, scheduling, quick edits'],
        },
        stats: [
          { value: '60%', label: 'Deep Build' },
          { value: '25%', label: 'Shallow Ops' },
          { value: '15%', label: 'Buffer & Rest' },
        ],
      },
      {
        id: 's6',
        layout: 'checklist',
        eyebrow: 'FRIDAY RESET • 15 MINS',
        title: 'Close the week clean in 4 checks',
        body: 'Monday becomes effortless when Friday leaves zero loose threads.',
        bullets: [
          'Archive tabs, screenshots, and finished threads',
          'Write down the single metric that moved this week',
          'Flag one meeting you can convert to an async note',
          'Block two uninterrupted maker sessions for Monday',
        ],
      },
      {
        id: 's7',
        layout: 'quote-minimal',
        eyebrow: 'PRINCIPLE',
        title: 'You don’t need more hours in the day. You need fewer open loops competing for the hours you already have.',
        body: '— Field Notes on Calm Execution',
        bullets: [],
      },
      {
        id: 's8',
        layout: 'cta-summary',
        eyebrow: 'QUICK RECAP',
        title: 'Start with just ONE habit this week',
        body: 'Small systems beat heroic willpower every single time.',
        bullets: [
          'Protect your first 90 minutes',
          'Batch reactive work into two windows',
          'Run the 15-minute Friday reset',
        ],
        ctaText: 'Save this post & drop which habit you’ll try ↓',
      },
    ],
  },
  {
    id: 'starter-ig-design',
    title: '5 Design Fixes That Make Slides Instantly Readable',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
    updatedAt: Date.now() - 1000 * 60 * 60 * 8,
    platform: 'instagram',
    aspectRatio: '4:5',
    themeId: 'warm-paper',
    brandKitId: 'studio-lab',
    ghostwriterId: 'ux-product-mind',
    postMode: 'carousel',
    format: 'List of Tips',
    language: 'English',
    caption:
      'Your readers decide whether to swipe in 0.8 seconds.\n\nBefore rewriting your hook, check these 5 layout habits. Good typography quietly doubles saves.',
    hashtags: ['#DesignTips', '#CarouselDesign', '#Typography', '#ContentCreator'],
    slides: [
      {
        id: 'd1',
        layout: 'cover-editorial',
        eyebrow: 'DESIGN TEARDOWN • 01',
        title: '5 Tiny Fixes That Make Carousels Impossible to Scroll Past',
        subtitle: 'Why clean spacing beats flashy gradients every single time.',
        body: '',
        bullets: [],
        ctaText: 'Swipe →',
      },
      {
        id: 'd2',
        layout: 'compare-do-dont',
        eyebrow: 'RULE 01 • HIERARCHY',
        title: 'Give your headline room to breathe',
        body: 'Crowded slides force readers to work too hard.',
        bullets: [],
        leftColumn: {
          heading: 'Don’t',
          items: [
            'Shrink text to jam 90 words on one slide',
            'Use 4 competing font colors at once',
            'Push copy right against the screen edges',
          ],
        },
        rightColumn: {
          heading: 'Do',
          items: [
            'Keep one sharp idea per slide (under 35 words)',
            'Stick to 1 accent color + neutral ink',
            'Leave generous side margins & padding',
          ],
        },
      },
      {
        id: 'd3',
        layout: 'progress-bars',
        eyebrow: 'ATTENTION BREAKDOWN',
        title: 'What readers actually notice first',
        body: 'Contrast and whitespace do 80% of the heavy lifting before a word is read.',
        bullets: [],
        progressItems: [
          { label: 'Headline Contrast & Scale', value: 92 },
          { label: 'Whitespace & Margins', value: 84 },
          { label: 'Consistent Layout Rhythm', value: 74 },
          { label: 'Decorative Graphics', value: 26 },
        ],
      },
      {
        id: 'd4',
        layout: 'cta-card',
        eyebrow: 'NEXT STEP',
        title: 'Save this checklist before your next post',
        body: 'Switch themes in one click inside the Studio and test contrast on mobile.',
        bullets: [],
        ctaText: 'Bookmark & follow for weekly teardowns',
      },
    ],
  },
];

function cleanLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length > 2);
}

function smartTruncate(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen).replace(/\s+\S*$/, '') + '…';
}

export function generateDemoCarousel(params: {
  sourceTab: CreateSourceTab;
  input: string;
  titleHint?: string;
  platform: PlatformId;
  format: PostFormat;
  slideCount: number | 'auto';
  ghostwriterName: string;
  language: string;
  postMode: PostMode;
}): { title: string; slides: Slide[]; caption: string; hashtags: string[] } {
  const raw = params.input.trim();
  const desiredCount = params.slideCount === 'auto' ? 7 : Math.max(3, Math.min(25, params.slideCount));
  const lines = cleanLines(raw);

  // Derive topic title cleanly
  const firstSentence =
    params.titleHint?.trim() ||
    (lines[0] ? smartTruncate(lines[0], 68) : 'How to Build Better Systems That Stick');
  const topic = firstSentence.replace(/[.?!]+$/, '');

  // If JSON or Markdown import was pasted, parse directly!
  if (params.sourceTab === 'json' && raw.length > 5) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.slides) && parsed.slides.length > 0) {
        return {
          title: parsed.title || topic,
          caption: parsed.caption || `Breakdown: ${parsed.title || topic}`,
          hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : ['#Carousel', '#Insights'],
          slides: parsed.slides.map((s: Partial<Slide>, idx: number) => ({
            id: uid('slide'),
            layout:
              s.layout ||
              (idx === 0 ? 'cover-bold' : idx === parsed.slides.length - 1 ? 'cta-card' : 'bullet-cards'),
            eyebrow: s.eyebrow || `SLIDE ${String(idx + 1).padStart(2, '0')}`,
            title: s.title || `Point ${idx + 1}`,
            subtitle: s.subtitle || '',
            body: s.body || '',
            bullets: Array.isArray(s.bullets) ? s.bullets : [],
            ctaText: s.ctaText || (idx === parsed.slides.length - 1 ? 'Save & share this deck' : ''),
            statValue: s.statValue,
            statLabel: s.statLabel,
            leftColumn: s.leftColumn,
            rightColumn: s.rightColumn,
          })),
        };
      }
    } catch {
      // Fall through to Markdown section parser
    }

    // Parse Markdown headings (`#` / `---`) into slides
    const sections = raw
      .split(/(?:\n-{3,}\n|^#{1,3}\s+)/m)
      .map((s) => s.trim())
      .filter(Boolean);
    if (sections.length >= 2) {
      const slides: Slide[] = sections.slice(0, 25).map((section, idx) => {
        const sLines = section.split('\n').map((l) => l.trim()).filter(Boolean);
        const heading = sLines[0].replace(/^#+\s*/, '');
        const bullets = sLines
          .slice(1)
          .filter((l) => /^[-*•\d.)]/.test(l))
          .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim());
        const bodyLines = sLines.slice(1).filter((l) => !/^[-*•\d.)]/.test(l));
        return {
          id: uid('slide'),
          layout:
            idx === 0
              ? 'cover-bold'
              : idx === sections.length - 1
              ? 'cta-card'
              : bullets.length > 0
              ? 'bullet-cards'
              : 'story-text',
          eyebrow: idx === 0 ? 'IMPORTED DECK' : `STEP ${String(idx).padStart(2, '0')}`,
          title: heading,
          subtitle: idx === 0 ? bodyLines.join(' ') : undefined,
          body: idx === 0 ? '' : bodyLines.join(' '),
          bullets,
          ctaText: idx === 0 ? 'Swipe →' : idx === sections.length - 1 ? 'Save this breakdown' : undefined,
        };
      });
      return {
        title: slides[0].title,
        slides,
        caption: `${slides[0].title}\n\nImported and structured into ${slides.length} clean slides. Swipe through and let me know your favorite takeaway.`,
        hashtags: ['#Notes', '#Breakdown', '#Carousel'],
      };
    }
  }

  // Single image post mode
  if (params.postMode === 'single') {
    return {
      title: topic,
      caption: `${topic}\n\n${raw.slice(0, 260) || 'A sharp reminder worth saving for later.'}\n\nWhat would you add?`,
      hashtags: ['#Insights', '#Focus', '#Growth'],
      slides: [
        {
          id: uid('slide'),
          layout: 'callout-highlight',
          eyebrow: params.ghostwriterName.toUpperCase(),
          title: topic,
          body:
            raw.length > topic.length + 10
              ? smartTruncate(raw, 220)
              : 'Clarity compounds faster than effort. Simplify the workflow before you try to scale the output.',
          bullets: lines.slice(1, 4).map((l) => smartTruncate(l, 70)),
        },
      ],
    };
  }

  // Outline mode: 1 line = 1 slide
  if (params.sourceTab === 'outline' && lines.length >= 2) {
    const slides: Slide[] = lines.slice(0, 25).map((line, idx) => ({
      id: uid('slide'),
      layout:
        idx === 0
          ? 'cover-bold'
          : idx === lines.length - 1
          ? 'cta-summary'
          : idx % 3 === 1
          ? 'step-highlight'
          : idx % 3 === 2
          ? 'bullet-cards'
          : 'callout-highlight',
      eyebrow: idx === 0 ? 'OUTLINE DECK' : `0${idx}`.slice(-2) + ' • KEY IDEA',
      title: smartTruncate(line, 74),
      subtitle: idx === 0 ? `Written in the voice of ${params.ghostwriterName}` : undefined,
      body:
        idx === 0
          ? ''
          : 'Expand this insight with a concrete example, number, or real moment from your own work so readers immediately see why it matters.',
      bullets:
        idx % 3 === 2
          ? ['Start with the smallest visible action', 'Cut unnecessary steps before automating', 'Measure progress weekly, not hourly']
          : [],
      ctaText: idx === 0 ? 'Swipe →' : idx === lines.length - 1 ? 'Save & share with someone building this' : undefined,
    }));
    return {
      title: smartTruncate(lines[0], 60),
      slides,
      caption: `${lines[0]}\n\nI turned my outline into a ${slides.length}-slide breakdown. Save this for reference and tell me which point hits closest to home.`,
      hashtags: ['#Framework', '#ActionableTips', '#Learning'],
    };
  }

  // Default rich multi-layout demo generator
  const middleLayouts: SlideLayoutId[] =
    params.format === 'Myth vs Fact'
      ? ['compare-myth-fact', 'big-stat', 'compare-before-after', 'checklist', 'quote-card', 'compare-do-dont']
      : params.format === 'Framework'
      ? ['framework-pillars', 'numbered-steps', 'framework-matrix', 'progress-bars', 'timeline', 'table-grid']
      : params.format === 'Personal Story'
      ? ['story-text', 'big-stat', 'quote-minimal', 'compare-before-after', 'callout-highlight', 'numbered-steps']
      : ['big-stat', 'numbered-steps', 'compare-before-after', 'bullet-cards', 'framework-pillars', 'checklist', 'progress-bars', 'timeline', 'quote-card'];

  const slides: Slide[] = [
    {
      id: uid('slide'),
      layout: 'cover-bold',
      eyebrow: `${params.format === 'Auto' ? 'PLAYBOOK' : params.format.toUpperCase()} • ${params.language.toUpperCase()}`,
      title: topic,
      subtitle:
        params.sourceTab === 'youtube'
          ? 'Key takeaways distilled from the video transcript'
          : params.sourceTab === 'pdf'
          ? 'Structured directly from your uploaded PDF document'
          : params.sourceTab === 'article'
          ? 'Crisp executive summary crafted for fast swiping'
          : `Demo preview in the voice of ${params.ghostwriterName} — connect Gemini API key in Settings for live AI generation.`,
      body: '',
      bullets: [],
      ctaText: 'Swipe through →',
    },
  ];

  const sourceSnippets = lines.length > 1 ? lines.slice(1) : [];

  for (let i = 1; i < desiredCount - 1; i++) {
    const layout = middleLayouts[(i - 1) % middleLayouts.length];
    const snippet = sourceSnippets[i - 1];
    const numStr = String(i).padStart(2, '0');

    const slide: Slide = {
      id: uid('slide'),
      layout,
      eyebrow: `POINT ${numStr}`,
      title: snippet
        ? smartTruncate(snippet, 64)
        : [
            'Most people focus on the wrong first lever',
            'Start with a repeatable baseline workflow',
            'Trade old friction for clear defaults',
            'Make progress visible in under 10 minutes',
            'Stack three pillars instead of chasing hacks',
            'Audit what actually moved the needle',
          ][(i - 1) % 6],
      body:
        snippet && snippet.length > 64
          ? smartTruncate(snippet, 190)
          : 'When you remove decision fatigue from the middle of a task, finishing feels lighter and quality naturally climbs.',
      bullets: [
        'Clarify the single outcome before opening tools',
        'Keep each step small enough to finish in one sitting',
        'Save winning patterns as reusable templates',
      ],
    };

    if (layout === 'big-stat') {
      slide.statValue = '3.4×';
      slide.statLabel = 'Higher completion rate when complex goals are split into crisp daily defaults';
    } else if (layout === 'stat-trio') {
      slide.stats = [
        { value: '10m', label: 'Daily setup' },
        { value: '2×', label: 'Faster output' },
        { value: '0', label: 'Extra apps' },
      ];
    } else if (layout === 'progress-bars') {
      slide.progressItems = [
        { label: 'Clear Goal & Scope', value: 90 },
        { label: 'Repeatable Template', value: 78 },
        { label: 'Weekly Feedback Loop', value: 66 },
        { label: 'Tool Optimization', value: 28 },
      ];
    } else if (layout === 'compare-before-after' || layout === 'compare-do-dont' || layout === 'compare-myth-fact' || layout === 'compare-vs') {
      slide.leftColumn = {
        heading: layout === 'compare-myth-fact' ? 'Myth' : layout === 'compare-do-dont' ? 'Don’t' : 'Before',
        items: ['Relying on bursts of motivation', 'Starting from a blank page every time', 'Measuring busyness instead of finish lines'],
      };
      slide.rightColumn = {
        heading: layout === 'compare-myth-fact' ? 'Fact' : layout === 'compare-do-dont' ? 'Do' : 'After',
        items: ['Operating from calm repeatable defaults', 'Reusing clean checklists & templates', 'Shipping consistent value every week'],
      };
    } else if (layout === 'framework-pillars') {
      slide.stats = [
        { value: '01', label: 'Capture Signal' },
        { value: '02', label: 'Simplify Flow' },
        { value: '03', label: 'Review Weekly' },
      ];
    } else if (layout === 'table-grid') {
      slide.tableHeaders = ['Stage', 'Common Habit', 'Better Move'];
      slide.tableRows = [
        ['Start', 'Over-research', 'Draft rough v1'],
        ['Build', 'Multitask', '90-min focus block'],
        ['Share', 'Wait for perfect', 'Ship & refine'],
      ];
    }
    slides.push(slide);
  }

  slides.push({
    id: uid('slide'),
    layout: 'cta-summary',
    eyebrow: 'KEY TAKEAWAY',
    title: 'Small upgrades beat giant overhauls',
    body: 'Pick one slide from this deck and apply it before the end of the week.',
    bullets: [
      smartTruncate(topic, 52),
      'Keep the loop simple enough to repeat',
      'Review what worked next Friday',
    ],
    ctaText: 'Save this deck & share your #1 takeaway ↓',
  });

  return {
    title: topic,
    slides,
    caption: `${topic}\n\nMost people overcomplicate this. Here is a crisp ${slides.length}-slide breakdown written in the ${params.ghostwriterName} voice.\n\nSwipe through and bookmark for later. Which slide stood out most?`,
    hashtags: ['#CarouselStudio', '#Strategy', '#Systems', '#CreatorTips'],
  };
}
