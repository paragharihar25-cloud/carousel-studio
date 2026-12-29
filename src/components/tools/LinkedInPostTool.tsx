import { useState } from 'react';
import { ArrowRight, Check, Copy, Loader2, Sparkles } from 'lucide-react';
import { useStudioStore, getAllGhostwriters } from '../../store/useStudioStore';
import { PLATFORM_LIST, PLATFORMS } from '../../data/platforms';
import { generateStandalonePostWithGemini } from '../../utils/gemini';
import type { PlatformId } from '../../types';

const HOOK_TEMPLATES = [
  'Unpopular truth: [common belief] is costing you [real outcome].',
  'I tested [approach] for 30 days. Here is the honest breakdown:',
  'Stop doing [habit]. Do this simpler default instead:',
  '3 quiet lessons I learned after [milestone/experience]:',
  'Everyone focuses on [shiny lever]. Almost nobody fixes [core lever].',
  'If I were starting from zero today, here is my exact 5-step plan:',
];

export function LinkedInPostTool() {
  const { customWriters, settings, sendTextToCreateHub, toast } = useStudioStore();
  const allWriters = getAllGhostwriters(customWriters);

  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState<PlatformId>('linkedin');
  const [writerId, setWriterId] = useState(allWriters[0]?.id || 'calm-operator');
  const [hook, setHook] = useState(HOOK_TEMPLATES[0]);
  const [output, setOutput] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const writer = allWriters.find((w) => w.id === writerId) || allWriters[0];
  const spec = PLATFORMS[platform];

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast('Enter a topic or rough thought first');
      return;
    }
    setBusy(true);
    try {
      if (settings.geminiApiKey.trim()) {
        const post = await generateStandalonePostWithGemini({
          apiKey: settings.geminiApiKey,
          model: settings.geminiModel,
          topic,
          hookTemplate: hook,
          ghostwriter: writer,
          platform,
          language: settings.defaultLanguage,
        });
        setOutput(post);
        toast(`Post generated in ${writer.name} voice`);
      } else {
        setOutput(
          `${hook.replace('[common belief]', topic).replace('[approach]', topic).replace('[habit]', topic).replace('[milestone/experience]', topic).replace('[shiny lever]', 'tools').replace('[core lever]', 'clarity').replace('[real outcome]', 'hours every week')}\n\nHere is what actually works:\n\n→ Focus on the single bottleneck first.\n→ Cut 50% of the steps before optimizing speed.\n→ Build a 15-minute weekly review loop.\n\nSmall systems beat bursts of willpower every single time.\n\nWhat would you add from your own experience?\n\n— Voice: ${writer.name} (Demo Mode)`
        );
        toast('Demo Mode post created (add Gemini key in Settings for AI)');
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Post generation failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">Standalone Post Generator</h2>
        <p className="text-xs" style={{ color: 'var(--ui-muted)' }}>
          Craft scroll-stopping text posts using all 19+ Ghostwriter personas and proven hook templates.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-semibold">
          Target Platform
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as PlatformId)}
            className="ui-input w-full px-3 py-2 text-xs"
          >
            {PLATFORM_LIST.map((p) => (
              <option key={p.id} value={p.id}>{p.name} (max {p.captionLimit})</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs font-semibold">
          Ghostwriter Persona
          <select
            value={writerId}
            onChange={(e) => setWriterId(e.target.value)}
            className="ui-input w-full px-3 py-2 text-xs"
          >
            {allWriters.map((w) => (
              <option key={w.id} value={w.id}>{w.isCustom ? '★ ' : ''}{w.name}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-semibold">Hook Template</span>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {HOOK_TEMPLATES.map((t, i) => (
            <button
              key={i}
              onClick={() => setHook(t)}
              className="rounded-lg border p-2 text-left text-[11px] leading-snug transition"
              style={{
                background: hook === t ? 'var(--ui-accent-soft)' : 'var(--ui-surface-2)',
                borderColor: hook === t ? 'var(--ui-accent)' : 'var(--ui-border)',
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <textarea
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        rows={3}
        placeholder="What is the core idea, lesson, or story?"
        className="ui-input w-full p-3 text-sm"
      />

      <button
        onClick={handleGenerate}
        disabled={busy}
        className="ui-btn-primary flex w-full items-center justify-center gap-2 py-2.5 text-xs sm:w-auto sm:px-5"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        Generate {spec.name} Post
      </button>

      {output && (
        <div className="space-y-2.5 rounded-xl border p-4" style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}>
          <div className="flex items-center justify-between text-xs font-mono" style={{ color: output.length > spec.captionLimit ? 'var(--ui-danger)' : 'var(--ui-muted)' }}>
            <span>Ready to publish</span>
            <span>{output.length} / {spec.captionLimit} chars</span>
          </div>
          <textarea
            value={output}
            onChange={(e) => setOutput(e.target.value)}
            rows={9}
            className="ui-input w-full p-3 text-sm leading-relaxed"
          />
          <div className="flex flex-wrap gap-2">
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(output);
                setCopied(true);
                toast('Post copied!');
                setTimeout(() => setCopied(false), 1600);
              }}
              className="ui-btn-secondary flex items-center gap-1.5 px-3 py-2 text-xs"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Post'}
            </button>
            <button
              onClick={() => sendTextToCreateHub(output)}
              className="ui-btn-primary flex items-center gap-1.5 px-3 py-2 text-xs"
            >
              Turn Into Carousel
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
