import { useState } from 'react';
import { Loader2, Sparkles, Trash2, X } from 'lucide-react';
import { useStudioStore, getAllGhostwriters } from '../store/useStudioStore';
import { trainGhostwriterWithGemini } from '../utils/gemini';
import { uid } from '../data/demoContent';

export function GhostwriterModal() {
  const {
    customWriters,
    settings,
    ghostwriterModalOpen,
    saveCustomWriter,
    deleteCustomWriter,
    updateActiveProject,
    setModal,
    toast,
  } = useStudioStore();

  const [tab, setTab] = useState<'train' | 'library'>('train');
  const [name, setName] = useState('');
  const [samples, setSamples] = useState('');
  const [busy, setBusy] = useState(false);

  if (!ghostwriterModalOpen) return null;

  const allWriters = getAllGhostwriters(customWriters);

  const handleTrain = async () => {
    if (!name.trim() || samples.trim().length < 30) {
      toast('Enter a writer name and paste 1–3 sample posts');
      return;
    }

    setBusy(true);
    try {
      if (settings.geminiApiKey.trim()) {
        const trained = await trainGhostwriterWithGemini({
          apiKey: settings.geminiApiKey,
          model: settings.geminiModel,
          name,
          samples,
        });
        saveCustomWriter(trained);
        updateActiveProject({ ghostwriterId: trained.id }, false);
      } else {
        // Instant local profile extractor fallback
        const firstLine = samples.split('\n').map((s) => s.trim()).find(Boolean) || samples.slice(0, 80);
        const avgLen = Math.round(samples.split(/\s+/).length / Math.max(1, samples.split(/\n+/).length));
        const custom = {
          id: uid('writer'),
          name: name.trim(),
          category: 'Custom' as const,
          tagline: 'Custom voice profile saved from sample posts',
          tone: 'Natural, direct, mirrors pasted sample cadence',
          hookStyle: `Opens similarly to: "${firstLine.slice(0, 64)}"`,
          pacing: avgLen <= 14 ? 'Punchy short lines and crisp breaks' : 'Measured narrative flow with clear transitions',
          avoid: 'Generic corporate buzzwords and filler intros',
          sampleLine: firstLine.slice(0, 110),
          isCustom: true,
        };
        saveCustomWriter(custom);
        updateActiveProject({ ghostwriterId: custom.id }, false);
        toast('Demo Mode: voice profile extracted locally (add Gemini key for deep analysis)');
      }
      setName('');
      setSamples('');
      setTab('library');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Training failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        className="animate-modal-in flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--ui-border)' }}>
          <div>
            <h2 className="text-base font-bold">Ghostwriter Trainer & Library</h2>
            <p className="text-xs" style={{ color: 'var(--ui-muted)' }}>
              19 built-in personas + unlimited custom trained voices saved locally.
            </p>
          </div>
          <button onClick={() => setModal('ghostwriterModalOpen', false)} className="rounded-lg p-1.5 hover:bg-[var(--ui-surface-hover)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1 border-b p-2" style={{ borderColor: 'var(--ui-border)', background: 'var(--ui-surface-2)' }}>
          <button
            onClick={() => setTab('train')}
            className="flex-1 rounded-lg py-2 text-xs font-semibold transition"
            style={{
              background: tab === 'train' ? 'var(--ui-surface)' : 'transparent',
              color: tab === 'train' ? 'var(--ui-accent)' : 'var(--ui-ink-2)',
            }}
          >
            Train Custom Voice
          </button>
          <button
            onClick={() => setTab('library')}
            className="flex-1 rounded-lg py-2 text-xs font-semibold transition"
            style={{
              background: tab === 'library' ? 'var(--ui-surface)' : 'transparent',
              color: tab === 'library' ? 'var(--ui-accent)' : 'var(--ui-ink-2)',
            }}
          >
            All Voices ({allWriters.length})
          </button>
        </div>

        <div className="studio-scroll flex-1 overflow-y-auto p-5">
          {tab === 'train' ? (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ui-muted)' }}>
                Paste 1–3 of your favorite posts below. {settings.geminiApiKey ? 'Gemini will extract' : 'We will extract'} your reusable tone, hook style, pacing, and taboo words so every carousel sounds genuinely like you.
              </p>
              <label className="block space-y-1 text-xs font-semibold">
                Voice Name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., My Founder Voice"
                  className="ui-input w-full px-3 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1 text-xs font-semibold">
                Sample Posts (1–3 posts)
                <textarea
                  value={samples}
                  onChange={(e) => setSamples(e.target.value)}
                  rows={8}
                  placeholder="Paste 1 to 3 posts that sound just like you…"
                  className="ui-input w-full p-3 text-xs leading-relaxed"
                />
              </label>
              <button
                onClick={handleTrain}
                disabled={busy}
                className="ui-btn-primary flex w-full items-center justify-center gap-2 py-2.5 text-sm"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {settings.geminiApiKey ? 'Extract Voice Profile with Gemini' : 'Extract Voice Profile (Local)'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {allWriters.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-col justify-between rounded-xl border p-3"
                  style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{w.name}</span>
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: w.isCustom ? 'var(--ui-accent-soft)' : 'var(--ui-surface)', color: w.isCustom ? 'var(--ui-accent)' : 'var(--ui-muted)' }}>
                        {w.isCustom ? 'Custom' : w.category}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px]" style={{ color: 'var(--ui-muted)' }}>{w.tagline}</p>
                    <p className="mt-2 rounded-lg p-2 text-[11px] italic" style={{ background: 'var(--ui-surface)', color: 'var(--ui-ink-2)' }}>
                      “{w.sampleLine}”
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <button
                      onClick={() => {
                        updateActiveProject({ ghostwriterId: w.id }, false);
                        toast(`Switched active voice to ${w.name}`);
                        setModal('ghostwriterModalOpen', false);
                      }}
                      className="text-xs font-semibold hover:underline"
                      style={{ color: 'var(--ui-accent)' }}
                    >
                      Use Voice
                    </button>
                    {w.isCustom && (
                      <button
                        onClick={() => deleteCustomWriter(w.id)}
                        className="rounded p-1 hover:bg-[var(--ui-danger-soft)] hover:text-[var(--ui-danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
