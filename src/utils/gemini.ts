import type {
  AiActionType,
  CreateSourceTab,
  GhostwriterPersona,
  PlatformId,
  PostFormat,
  PostMode,
  Slide,
} from '../types';
import { PLATFORMS } from '../data/platforms';
import { SLIDE_LAYOUTS } from '../data/layouts';
import { uid } from '../data/demoContent';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const ALLOWED_LAYOUTS = SLIDE_LAYOUTS.map((l) => l.id).join(', ');

async function callGeminiJson<T>(
  apiKey: string,
  model: string,
  systemInstruction: string,
  parts: Array<{ text: string } | { inline_data: { mime_type: string; data: string } }>
): Promise<T> {
  if (!apiKey.trim()) {
    throw new Error('No Gemini API key configured. Open Settings to add your free key.');
  }

  const endpoint = `${GEMINI_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.72,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    let msg = `Gemini API error (${res.status})`;
    try {
      const parsed = JSON.parse(errText);
      if (parsed?.error?.message) msg = parsed.error.message;
    } catch {
      if (errText) msg += `: ${errText.slice(0, 160)}`;
    }
    throw new Error(msg);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response. Try again.');
  }

  try {
    return JSON.parse(rawText) as T;
  } catch {
    const stripped = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    return JSON.parse(stripped) as T;
  }
}

export async function testGeminiConnection(apiKey: string, model: string): Promise<string> {
  const result = await callGeminiJson<{ ok: boolean; message: string }>(
    apiKey,
    model,
    'Respond with JSON: {"ok": true, "message": "Connected cleanly."}',
    [{ text: 'Ping' }]
  );
  return result.message || 'Connected cleanly.';
}

export async function generateCarouselWithGemini(params: {
  apiKey: string;
  model: string;
  sourceTab: CreateSourceTab;
  input: string;
  titleHint?: string;
  platform: PlatformId;
  format: PostFormat;
  slideCount: number | 'auto';
  ghostwriter: GhostwriterPersona;
  language: string;
  postMode: PostMode;
}): Promise<{ title: string; slides: Slide[]; caption: string; hashtags: string[] }> {
  const platformSpec = PLATFORMS[params.platform];
  const slideTarget =
    params.postMode === 'single'
      ? 'exactly 1 slide'
      : params.slideCount === 'auto'
      ? 'between 6 and 10 slides (choose the sharpest count)'
      : `exactly ${Math.max(3, Math.min(25, params.slideCount))} slides`;

  const systemInstruction = `You are an elite social media carousel ghostwriter and slide editor.
Write in the language: ${params.language}.
Adopt this Ghostwriter Persona strictly:
- Name: ${params.ghostwriter.name}
- Tone: ${params.ghostwriter.tone}
- Hook style: ${params.ghostwriter.hookStyle}
- Pacing: ${params.ghostwriter.pacing}
- Avoid: ${params.ghostwriter.avoid}

Output ONLY valid JSON matching this schema:
{
  "title": "Short project title",
  "caption": "Platform-tailored post caption under ${platformSpec.captionLimit} characters, crisp line breaks, zero fluff",
  "hashtags": ["#tag1", "#tag2", "#tag3"],
  "slides": [
    {
      "layout": "one of: ${ALLOWED_LAYOUTS}",
      "eyebrow": "SHORT 2-4 WORD UPPERCASE LABEL",
      "title": "Punchy headline (max 12 words)",
      "subtitle": "Optional short subtitle for cover slides",
      "body": "Short body text (max 32 words so it fits cleanly with generous whitespace)",
      "bullets": ["Optional short bullet 1", "Optional short bullet 2", "Optional short bullet 3"],
      "ctaText": "Optional CTA prompt on cover or final slide",
      "statValue": "Optional big number like 73% or 3.4x for big-stat layout",
      "statLabel": "Optional short label explaining statValue",
      "stats": [{"value": "01", "label": "Short label"}],
      "leftColumn": {"heading": "Before/Don't/Myth", "items": ["short item 1", "short item 2"]},
      "rightColumn": {"heading": "After/Do/Fact", "items": ["short item 1", "short item 2"]},
      "tableHeaders": ["Col A", "Col B", "Col C"],
      "tableRows": [["a", "b", "c"]],
      "progressItems": [{"label": "Metric", "value": 85}]
    }
  ]
}

Rules:
1. First slide must be a cover layout (cover-bold, cover-editorial, cover-split, cover-minimal, cover-centered, or cover-badge).
2. Final slide must be a CTA layout (cta-card, cta-minimal, or cta-summary).
3. Vary middle slide layouts for strong visual rhythm! Never repeat the same layout twice in a row.
4. Keep every slide concise and scannable so zero text overflows.
5. Never include placeholders, watermarks, or meta-commentary.`;

  const prompt = `Source type: ${params.sourceTab}
Format: ${params.format}
Platform: ${platformSpec.name} (caption limit ${platformSpec.captionLimit} chars)
Target slides: ${slideTarget}
${params.titleHint ? `Title hint: ${params.titleHint}\n` : ''}
Source material:
${params.input}`;

  const data = await callGeminiJson<{
    title: string;
    caption: string;
    hashtags?: string[];
    slides: Array<Partial<Slide>>;
  }>(params.apiKey, params.model, systemInstruction, [{ text: prompt }]);

  const slides: Slide[] = (data.slides || []).slice(0, 25).map((s, idx, arr) => ({
    id: uid('slide'),
    layout:
      s.layout ||
      (idx === 0 ? 'cover-bold' : idx === arr.length - 1 ? 'cta-card' : 'bullet-cards'),
    eyebrow: s.eyebrow || `SLIDE ${String(idx + 1).padStart(2, '0')}`,
    title: s.title || 'Untitled slide',
    subtitle: s.subtitle,
    body: s.body || '',
    bullets: Array.isArray(s.bullets) ? s.bullets : [],
    ctaText: s.ctaText,
    footnote: s.footnote,
    statValue: s.statValue,
    statLabel: s.statLabel,
    stats: s.stats,
    leftColumn: s.leftColumn,
    rightColumn: s.rightColumn,
    tableHeaders: s.tableHeaders,
    tableRows: s.tableRows,
    progressItems: s.progressItems,
  }));

  if (slides.length === 0) {
    throw new Error('Gemini returned zero slides. Please try again.');
  }

  return {
    title: data.title || params.titleHint || 'AI Carousel',
    caption: (data.caption || '').slice(0, platformSpec.captionLimit),
    hashtags: Array.isArray(data.hashtags) ? data.hashtags : [],
    slides,
  };
}

export async function runSlideAiAction(params: {
  apiKey: string;
  model: string;
  slide: Slide;
  action: AiActionType;
  customPrompt?: string;
  ghostwriter: GhostwriterPersona;
  language: string;
}): Promise<Partial<Slide>> {
  const actionGuide: Record<AiActionType, string> = {
    rewrite: 'Rewrite this slide so it is sharper, clearer, and more engaging while keeping the core message.',
    shorten: 'Aggressively shorten all text on this slide by ~40% so it fits effortlessly with generous whitespace and zero overflow.',
    expand: 'Add slightly more concrete specificity, clarity, and punchy examples while remaining concise for a carousel slide.',
    punchier_hook: 'Transform the headline and eyebrow into a thumb-stopping, high-retention hook (no clickbait, maximum curiosity and clarity).',
    custom: params.customPrompt?.trim() || 'Improve this slide for clarity and impact.',
  };

  const systemInstruction = `You edit a single carousel slide. Language: ${params.language}.
Voice: ${params.ghostwriter.name} (${params.ghostwriter.tone}). Avoid: ${params.ghostwriter.avoid}.
Return ONLY JSON with the updated fields (keep the same structure):
{
  "eyebrow": "string",
  "title": "string",
  "subtitle": "string or empty",
  "body": "string",
  "bullets": ["string"],
  "ctaText": "string or empty",
  "statValue": "string or empty",
  "statLabel": "string or empty",
  "leftColumn": {"heading": "string", "items": ["string"]},
  "rightColumn": {"heading": "string", "items": ["string"]}
}`;

  const result = await callGeminiJson<Partial<Slide>>(
    params.apiKey,
    params.model,
    systemInstruction,
    [
      {
        text: `Instruction: ${actionGuide[params.action]}\n\nCurrent slide JSON:\n${JSON.stringify({
          layout: params.slide.layout,
          eyebrow: params.slide.eyebrow,
          title: params.slide.title,
          subtitle: params.slide.subtitle,
          body: params.slide.body,
          bullets: params.slide.bullets,
          ctaText: params.slide.ctaText,
          statValue: params.slide.statValue,
          statLabel: params.slide.statLabel,
          leftColumn: params.slide.leftColumn,
          rightColumn: params.slide.rightColumn,
        })}`,
      },
    ]
  );

  return {
    eyebrow: result.eyebrow ?? params.slide.eyebrow,
    title: result.title ?? params.slide.title,
    subtitle: result.subtitle ?? params.slide.subtitle,
    body: result.body ?? params.slide.body,
    bullets: Array.isArray(result.bullets) ? result.bullets : params.slide.bullets,
    ctaText: result.ctaText ?? params.slide.ctaText,
    statValue: result.statValue ?? params.slide.statValue,
    statLabel: result.statLabel ?? params.slide.statLabel,
    leftColumn: result.leftColumn?.items?.length ? result.leftColumn : params.slide.leftColumn,
    rightColumn: result.rightColumn?.items?.length ? result.rightColumn : params.slide.rightColumn,
  };
}

export async function regenerateCaptionWithGemini(params: {
  apiKey: string;
  model: string;
  title: string;
  slides: Slide[];
  platform: PlatformId;
  ghostwriter: GhostwriterPersona;
  language: string;
}): Promise<{ caption: string; hashtags: string[] }> {
  const spec = PLATFORMS[params.platform];
  const digest = params.slides
    .map((s, i) => `${i + 1}. ${s.title}${s.body ? ' — ' + s.body : ''}`)
    .join('\n');

  const res = await callGeminiJson<{ caption: string; hashtags: string[] }>(
    params.apiKey,
    params.model,
    `Write a high-retention ${spec.name} caption (strictly under ${spec.captionLimit} chars) in ${params.language} using the voice of ${params.ghostwriter.name} (${params.ghostwriter.tone}). Return JSON: {"caption": "string", "hashtags": ["#tag1", "#tag2", "#tag3"]}.`,
    [{ text: `Deck title: ${params.title}\nSlides:\n${digest}` }]
  );

  return {
    caption: (res.caption || '').slice(0, spec.captionLimit),
    hashtags: Array.isArray(res.hashtags) ? res.hashtags : [],
  };
}

export async function trainGhostwriterWithGemini(params: {
  apiKey: string;
  model: string;
  name: string;
  samples: string;
}): Promise<GhostwriterPersona> {
  const res = await callGeminiJson<{
    tagline: string;
    tone: string;
    hookStyle: string;
    pacing: string;
    avoid: string;
    sampleLine: string;
  }>(
    params.apiKey,
    params.model,
    `Analyze the user's sample writing posts and extract a reusable ghostwriter voice profile. Return JSON with keys: tagline (short 5-8 word summary), tone, hookStyle, pacing, avoid, sampleLine (an original 1-line example written in their exact voice).`,
    [{ text: `Writer name: ${params.name}\n\nSample posts:\n${params.samples}` }]
  );

  return {
    id: uid('writer'),
    name: params.name.trim() || 'Custom Voice',
    category: 'Custom',
    tagline: res.tagline || 'Custom trained voice profile',
    tone: res.tone || 'Natural, crisp, authentic',
    hookStyle: res.hookStyle || 'Direct relatable opener',
    pacing: res.pacing || 'Short punchy paragraphs',
    avoid: res.avoid || 'Generic corporate clichés',
    sampleLine: res.sampleLine || '',
    isCustom: true,
  };
}

export async function extractTextWithGeminiVision(params: {
  apiKey: string;
  model: string;
  dataUrl: string;
}): Promise<string> {
  const match = params.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Invalid image format for OCR extraction.');
  }
  const [, mimeType, base64Data] = match;

  const res = await callGeminiJson<{ text: string }>(
    params.apiKey,
    params.model,
    'Extract all readable text cleanly from the provided image/document page. Preserve logical paragraphs and bullet points. Return JSON: {"text": "..."}.',
    [
      { text: 'Extract the clean editable text from this scanned page.' },
      { inline_data: { mime_type: mimeType, data: base64Data } },
    ]
  );

  return res.text || '';
}

export async function generateStandalonePostWithGemini(params: {
  apiKey: string;
  model: string;
  topic: string;
  hookTemplate: string;
  ghostwriter: GhostwriterPersona;
  platform: PlatformId;
  language: string;
}): Promise<string> {
  const spec = PLATFORMS[params.platform];
  const res = await callGeminiJson<{ post: string }>(
    params.apiKey,
    params.model,
    `Write a ready-to-post ${spec.name} post strictly under ${spec.captionLimit} characters in ${params.language}.
Voice: ${params.ghostwriter.name} (${params.ghostwriter.tone}). Avoid: ${params.ghostwriter.avoid}.
Hook pattern to adapt: ${params.hookTemplate}.
Return JSON: {"post": "string"}.`,
    [{ text: `Topic / raw idea: ${params.topic}` }]
  );
  return (res.post || '').slice(0, spec.captionLimit);
}
