import { useEffect, useRef, useState } from 'react';
import {
  FileJson,
  FileText,
  FileUp,
  Globe,
  Lightbulb,
  List,
  Loader2,
  Sparkles,
  Video,
  KeyRound,
} from 'lucide-react';
import { useStudioStore, getAllGhostwriters } from '../store/useStudioStore';
import { LANGUAGES, PLATFORMS, PLATFORM_LIST } from '../data/platforms';
import { generateDemoCarousel } from '../data/demoContent';
import { generateCarouselWithGemini } from '../utils/gemini';
import { extractTextFromPdf } from '../utils/pdfTools';
import type { CreateSourceTab, PlatformId, PostFormat, PostMode } from '../types';

const SOURCE_TABS: { id: CreateSourceTab; label: string; icon: typeof Lightbulb; placeholder: string; hint: string }[] = [
  {
    id: 'idea',
    label: 'Idea / Topic',
    icon: Lightbulb,
    placeholder: 'e.g., 7 subtle mistakes solo founders make in their first 90 days…',
    hint: 'Short topic or hook idea → full multi-slide carousel with tailored caption.',
  },
  {
    id: 'notes',
    label: 'Notes / Draft',
    icon: FileText,
    placeholder: 'Paste rough voice notes, bullets, meeting highlights, or a messy draft…',
    hint: 'Rough brain-dump → cleanly structured slides with strong pacing.',
  },
  {
    id: 'outline',
    label: 'Outline',
    icon: List,
    placeholder: 'One slide per line:\nCover: Why tiny habits win\nProblem: Motivation fades by Wednesday\nStep 1: Lock your first 90 minutes\nCTA: Save this checklist',
    hint: 'Enter one line per slide to expand directly into a styled deck.',
  },
  {
    id: 'article',
    label: 'Article / URL',
    icon: Globe,
    placeholder: 'Paste the article text here if the site blocks browser fetching (CORS)…',
    hint: 'Enter a URL to try fetching, or paste the article content directly below.',
  },
  {
    id: 'youtube',
    label: 'YouTube URL',
    icon: Video,
    placeholder: 'Paste video transcript or key timestamps here to convert into slides…',
    hint: 'Paste the YouTube link + transcript so the AI keeps every key point intact.',
  },
  {
    id: 'pdf',
    label: 'PDF Upload',
    icon: FileUp,
    placeholder: 'Upload a PDF above — extracted text will appear here for review or editing…',
    hint: '100% client-side text extraction powered by pdf.js. Nothing leaves your browser.',
  },
  {
    id: 'json',
    label: 'JSON / Markdown',
    icon: FileJson,
    placeholder: '# Cover Headline\nSubtitle line\n---\n# Second Slide\n- Point A\n- Point B\n\nOr paste structured JSON from ChatGPT / Claude…',
    hint: 'Map Markdown headings (`---` / `#`) or ChatGPT/Claude JSON straight into slides.',
  },
];

const POST_FORMATS: PostFormat[] = [
  'Auto',
  'How-To',
  'List of Tips',
  'Framework',
  'Personal Story',
  'Building in Public',
  'Case Study',
  'Myth vs Fact',
  'Satire',
];

export function CreateHub() {
  const {
    settings,
    brandKits,
    customWriters,
    createPrefillText,
    createPrefillTab,
    clearCreatePrefill,
    createProjectFromData,
    setModal,
    toast,
  } = useStudioStore();

  const allWriters = getAllGhostwriters(customWriters);

  const [sourceTab, setSourceTab] = useState<CreateSourceTab>(
    () => createPrefillTab || 'idea'
  );
  const [postMode, setPostMode] = useState<PostMode>('carousel');
  const [platform, setPlatform] = useState<PlatformId>('linkedin');
  const [format, setFormat] = useState<PostFormat>('Auto');
  const [slideCount, setSlideCount] = useState<number | 'auto'>('auto');
  const [language, setLanguage] = useState<string>(settings.defaultLanguage || 'English');
  const [ghostwriterId, setGhostwriterId] = useState<string>(allWriters[0]?.id || 'calm-operator');
  const [urlInput, setUrlInput] = useState('');
  const [content, setContent] = useState(() => createPrefillText || '');
  const [titleHint, setTitleHint] = useState('');
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [fetchBusy, setFetchBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (createPrefillText) {
      clearCreatePrefill();
      toast('Text loaded into Create Hub!');
    }
  }, [createPrefillText, clearCreatePrefill, toast]);

  const activeSpec = SOURCE_TABS.find((t) => t.id === sourceTab) || SOURCE_TABS[0];
  const ghostwriter = allWriters.find((w) => w.id === ghostwriterId) || allWriters[0];

  const handlePdfUpload = async (file?: File) => {
    if (!file) return;
    setPdfBusy(true);
    try {
      const res = await extractTextFromPdf(file);
      setTitleHint(file.name.replace(/\.pdf$/i, ''));
      setContent(res.fullText || '');
      toast(`Extracted text from ${res.pageCount} PDF page(s)`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not read PDF file');
    } finally {
      setPdfBusy(false);
    }
  };

  const handleTryFetchUrl = async () => {
    if (!urlInput.trim()) return;
    setFetchBusy(true);
    try {
      const res = await fetch(urlInput.trim());
      if (!res.ok) throw new Error('Blocked');
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc.querySelectorAll('script, style, nav, footer, header').forEach((n) => n.remove());
      const title = doc.title || '';
      const text = (doc.body?.innerText || '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 12000);
      if (title) setTitleHint(title);
      if (text.length > 80) {
        setContent(text);
        toast('Article content fetched!');
      } else {
        throw new Error('Minimal text');
      }
    } catch {
      toast('Site blocked direct fetch (CORS). Paste the article content below — works instantly!');
    } finally {
      setFetchBusy(false);
    }
  };

  const handleGenerate = async (forceDemo = false) => {
    const combinedInput =
      sourceTab === 'youtube' && urlInput.trim() && !content.includes(urlInput.trim())
        ? `YouTube URL: ${urlInput.trim()}\n\n${content}`
        : sourceTab === 'article' && urlInput.trim() && !content.includes(urlInput.trim())
        ? `Source URL: ${urlInput.trim()}\n\n${content}`
        : content;

    if (!combinedInput.trim() && !titleHint.trim()) {
      toast('Enter a topic, notes, outline, or upload a PDF first');
      return;
    }

    setBusy(true);
    try {
      const useGemini = !forceDemo && Boolean(settings.geminiApiKey.trim()) && sourceTab !== 'json';
      let result;

      if (useGemini) {
        result = await generateCarouselWithGemini({
          apiKey: settings.geminiApiKey,
          model: settings.geminiModel,
          sourceTab,
          input: combinedInput || titleHint,
          titleHint,
          platform,
          format,
          slideCount,
          ghostwriter,
          language,
          postMode,
        });
      } else {
        // Demo / Instant Preview Mode OR direct JSON/Markdown import
        result = generateDemoCarousel({
          sourceTab,
          input: combinedInput || titleHint,
          titleHint,
          platform,
          format,
          slideCount,
          ghostwriterName: ghostwriter.name,
          language,
          postMode,
        });
      }

      createProjectFromData({
        title: result.title,
        platform,
        aspectRatio: PLATFORMS[platform].defaultRatio,
        themeId: 'soft-studio',
        brandKitId: brandKits[0]?.id || 'default-brand',
        ghostwriterId,
        postMode,
        format,
        language,
        slides: result.slides,
        caption: result.caption,
        hashtags: result.hashtags,
      });

      toast(
        sourceTab === 'json'
          ? `Imported ${result.slides.length} slides!`
          : useGemini
          ? `Generated ${result.slides.length} slides with Gemini!`
          : `Demo Mode: created ${result.slides.length}-slide preview deck`
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="studio-scroll h-full overflow-y-auto px-4 py-6 pb-24 sm:px-6 lg:py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
              Create / Import Hub
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--ui-muted)' }}>
              Turn ideas, rough notes, outlines, URLs, transcripts, PDFs, or Markdown/JSON into ready-to-post decks.
            </p>
          </div>
          <button
            onClick={() => setModal('settingsOpen', true)}
            className="ui-btn-secondary flex shrink-0 items-center gap-2 self-start px-3 py-2 text-xs sm:self-auto"
          >
            <KeyRound className="h-3.5 w-3.5" style={{ color: settings.geminiApiKey ? 'var(--ui-success)' : 'var(--ui-accent)' }} />
            {settings.geminiApiKey ? 'Gemini Key Active' : 'Demo Mode • Add Key'}
          </button>
        </div>

        {/* Post Mode Selector */}
        <div className="inline-flex rounded-xl border p-1" style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}>
          {[
            { id: 'carousel' as PostMode, label: 'Carousel Deck' },
            { id: 'single' as PostMode, label: 'Single Image Post' },
            { id: 'text' as PostMode, label: 'Text Post + Deck' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setPostMode(m.id)}
              className="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition"
              style={{
                background: postMode === m.id ? 'var(--ui-ink)' : 'transparent',
                color: postMode === m.id ? 'var(--ui-surface)' : 'var(--ui-ink-2)',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Source Tabs Card */}
        <div
          className="overflow-hidden rounded-2xl border shadow-sm"
          style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
        >
          <div
            className="flex gap-1 overflow-x-auto border-b p-2"
            style={{ borderColor: 'var(--ui-border)', background: 'var(--ui-surface-2)' }}
          >
            {SOURCE_TABS.map((t) => {
              const Icon = t.icon;
              const active = sourceTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setSourceTab(t.id)}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition"
                  style={{
                    background: active ? 'var(--ui-surface)' : 'transparent',
                    color: active ? 'var(--ui-accent)' : 'var(--ui-ink-2)',
                    boxShadow: active ? 'var(--ui-shadow-sm)' : 'none',
                  }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-4 p-5">
            <p className="text-xs font-medium" style={{ color: 'var(--ui-muted)' }}>
              {activeSpec.hint}
            </p>

            {/* Optional URL bar for Article / YouTube */}
            {(sourceTab === 'article' || sourceTab === 'youtube') && (
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder={sourceTab === 'youtube' ? 'https://youtube.com/watch?v=…' : 'https://example.com/article'}
                  className="ui-input flex-1 px-3.5 py-2.5 text-sm"
                />
                {sourceTab === 'article' && (
                  <button
                    onClick={handleTryFetchUrl}
                    disabled={fetchBusy || !urlInput.trim()}
                    className="ui-btn-secondary flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold"
                  >
                    {fetchBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Globe className="h-3.5 w-3.5" />}
                    Try Fetch
                  </button>
                )}
              </div>
            )}

            {/* PDF Upload Dropzone */}
            {sourceTab === 'pdf' && (
              <div
                onClick={() => fileRef.current?.click()}
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition hover:border-[var(--ui-accent)]"
                style={{ borderColor: 'var(--ui-border-strong)', background: 'var(--ui-surface-2)' }}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => handlePdfUpload(e.target.files?.[0])}
                />
                {pdfBusy ? (
                  <Loader2 className="h-7 w-7 animate-spin" style={{ color: 'var(--ui-accent)' }} />
                ) : (
                  <FileUp className="h-7 w-7" style={{ color: 'var(--ui-accent)' }} />
                )}
                <div className="text-sm font-semibold">
                  {pdfBusy ? 'Extracting PDF text locally…' : 'Click to upload a PDF file'}
                </div>
                <div className="text-xs" style={{ color: 'var(--ui-muted)' }}>
                  Processed privately inside your browser with pdf.js
                </div>
              </div>
            )}

            <input
              type="text"
              value={titleHint}
              onChange={(e) => setTitleHint(e.target.value)}
              placeholder="Optional deck title / angle (e.g., 'Beginner Friendly Guide')"
              className="ui-input w-full px-3.5 py-2 text-sm"
            />

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={sourceTab === 'idea' ? 4 : 7}
              placeholder={activeSpec.placeholder}
              className="ui-input w-full resize-y p-3.5 text-sm leading-relaxed"
            />

            {/* Controls Grid */}
            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                  Platform
                </span>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as PlatformId)}
                  className="ui-input w-full px-3 py-2 text-xs font-medium"
                >
                  {PLATFORM_LIST.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.defaultRatio})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                  Format
                </span>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as PostFormat)}
                  className="ui-input w-full px-3 py-2 text-xs font-medium"
                >
                  {POST_FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                  Slide Count
                </span>
                <select
                  value={slideCount}
                  onChange={(e) =>
                    setSlideCount(e.target.value === 'auto' ? 'auto' : Number(e.target.value))
                  }
                  disabled={postMode === 'single'}
                  className="ui-input w-full px-3 py-2 text-xs font-medium disabled:opacity-50"
                >
                  <option value="auto">Auto (6–10 slides)</option>
                  {[5, 6, 7, 8, 9, 10, 12, 15, 18, 20, 25].map((n) => (
                    <option key={n} value={n}>
                      {n} slides
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                  Language
                </span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="ui-input w-full px-3 py-2 text-xs font-medium"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Ghostwriter Picker */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
                  AI Ghostwriter Persona ({allWriters.length})
                </span>
                <button
                  onClick={() => setModal('ghostwriterModalOpen', true)}
                  className="text-xs font-semibold"
                  style={{ color: 'var(--ui-accent)' }}
                >
                  + Train Custom Voice
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                <select
                  value={ghostwriterId}
                  onChange={(e) => setGhostwriterId(e.target.value)}
                  className="ui-input px-3 py-2.5 text-xs font-semibold sm:col-span-2 lg:col-span-1"
                >
                  {allWriters.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.isCustom ? '★ ' : ''}{w.name} ({w.category})
                    </option>
                  ))}
                </select>
                <div
                  className="flex items-center rounded-xl border px-3 py-2 text-xs sm:col-span-2"
                  style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)', color: 'var(--ui-ink-2)' }}
                >
                  <span className="italic">“{ghostwriter.sampleLine}”</span>
                </div>
              </div>
            </div>

            {/* Submit Actions */}
            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
              <button
                id="generate-carousel-btn"
                onClick={() => handleGenerate(false)}
                disabled={busy}
                className="ui-btn-primary flex flex-1 items-center justify-center gap-2 py-3 text-sm"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {sourceTab === 'json'
                  ? 'Import Into Slide Studio'
                  : settings.geminiApiKey
                  ? 'Generate with Gemini AI'
                  : 'Generate Instant Demo Deck'}
              </button>
              {settings.geminiApiKey && sourceTab !== 'json' && (
                <button
                  onClick={() => handleGenerate(true)}
                  disabled={busy}
                  className="ui-btn-secondary px-4 py-3 text-xs font-semibold"
                >
                  Use Instant Demo
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
