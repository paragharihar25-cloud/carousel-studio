import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  KeyRound,
  Loader2,
  Moon,
  RotateCcw,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';
import { LANGUAGES } from '../data/platforms';
import { downloadBackupJson, type BackupBundle } from '../utils/storage';
import { testGeminiConnection } from '../utils/gemini';

export function SettingsModal() {
  const settingsOpen = useStudioStore((s) => s.settingsOpen);
  if (!settingsOpen) return null;
  return <SettingsModalInner />;
}

function SettingsModalInner() {
  const {
    settings,
    updateSettings,
    setModal,
    getBackupBundle,
    restoreBackupBundle,
    resetWorkspace,
    toast,
  } = useStudioStore();

  const [keyInput, setKeyInput] = useState(settings.geminiApiKey);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSaveKey = () => {
    updateSettings({ geminiApiKey: keyInput.trim() });
    toast(keyInput.trim() ? 'Gemini API key saved locally in browser' : 'API key cleared (Demo Mode active)');
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const msg = await testGeminiConnection(keyInput.trim(), settings.geminiModel);
      updateSettings({ geminiApiKey: keyInput.trim() });
      setTestResult({ ok: true, msg });
    } catch (err) {
      setTestResult({ ok: false, msg: err instanceof Error ? err.message : 'Connection failed' });
    } finally {
      setTesting(false);
    }
  };

  const handleExportBackup = () => {
    downloadBackupJson(getBackupBundle());
    toast('Full backup JSON downloaded');
  };

  const handleImportBackup = async (file?: File) => {
    if (!file) return;
    try {
      const text = await file.text();
      const bundle = JSON.parse(text) as BackupBundle;
      await restoreBackupBundle(bundle);
      setModal('settingsOpen', false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Invalid backup JSON');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        className="animate-modal-in flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--ui-border)' }}>
          <h2 className="text-base font-bold">Settings & Backup</h2>
          <button onClick={() => setModal('settingsOpen', false)} className="rounded-lg p-1.5 hover:bg-[var(--ui-surface-hover)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="studio-scroll space-y-5 overflow-y-auto p-5">
          {/* Gemini API Key */}
          <div className="space-y-2.5 rounded-xl border p-4" style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                <KeyRound className="h-4 w-4" style={{ color: 'var(--ui-accent)' }} />
                Google Gemini API Key (BYOK)
              </div>
              <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: keyInput.trim() ? 'var(--ui-success-soft)' : 'var(--ui-warning-soft)', color: keyInput.trim() ? 'var(--ui-success)' : 'var(--ui-warning)' }}>
                {keyInput.trim() ? 'Live AI' : 'Demo Mode'}
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ui-muted)' }}>
              Stored strictly in your browser&apos;s <code className="font-mono">localStorage</code>. Never sent to any third-party server. Without a key, Demo Mode generates realistic sample decks so every feature works right away.
            </p>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIzaSy…"
              className="ui-input w-full px-3 py-2 font-mono text-xs"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select
                value={settings.geminiModel}
                onChange={(e) => updateSettings({ geminiModel: e.target.value })}
                className="ui-input px-3 py-2 text-xs font-medium"
              >
                <option value="gemini-2.5-flash">gemini-2.5-flash (Recommended)</option>
                <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                <option value="gemini-2.5-pro">gemini-2.5-pro</option>
              </select>
              <div className="flex gap-2">
                <button onClick={handleSaveKey} className="ui-btn-primary flex-1 py-2 text-xs">
                  Save Key
                </button>
                <button
                  onClick={handleTest}
                  disabled={testing || !keyInput.trim()}
                  className="ui-btn-secondary flex items-center justify-center gap-1 px-3 py-2 text-xs"
                >
                  {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Test'}
                </button>
              </div>
            </div>
            {testResult && (
              <div
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium"
                style={{
                  background: testResult.ok ? 'var(--ui-success-soft)' : 'var(--ui-danger-soft)',
                  color: testResult.ok ? 'var(--ui-success)' : 'var(--ui-danger)',
                }}
              >
                {testResult.ok && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                <span>{testResult.msg}</span>
              </div>
            )}
          </div>

          {/* Appearance & Defaults */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
              Studio Preferences
            </h3>
            <div className="flex items-center justify-between rounded-xl border p-3" style={{ borderColor: 'var(--ui-border)' }}>
              <div>
                <div className="text-xs font-semibold">Studio UI Theme</div>
                <div className="text-[11px]" style={{ color: 'var(--ui-muted)' }}>Switch editor between crisp Light and Dark mode</div>
              </div>
              <button
                onClick={() =>
                  updateSettings({ uiTheme: settings.uiTheme === 'light' ? 'dark' : 'light' })
                }
                className="ui-btn-secondary flex items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                {settings.uiTheme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                {settings.uiTheme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </button>
            </div>

            <label className="flex items-center justify-between rounded-xl border p-3" style={{ borderColor: 'var(--ui-border)' }}>
              <div>
                <div className="text-xs font-semibold">Default Language</div>
                <div className="text-[11px]" style={{ color: 'var(--ui-muted)' }}>Used for new carousels</div>
              </div>
              <select
                value={settings.defaultLanguage}
                onChange={(e) => updateSettings({ defaultLanguage: e.target.value })}
                className="ui-input px-3 py-1.5 text-xs font-medium"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>

          {/* 1-Click Backup / Restore */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--ui-muted)' }}>
              Local Data & Cross-Device Backup (IndexedDB)
            </h3>
            <p className="text-xs" style={{ color: 'var(--ui-muted)' }}>
              Export all projects, unlimited Brand Kits, Custom Ghostwriters, Saved Themes, and Feed Planner grids as a single <code className="font-mono">.json</code> file to move between laptop and phone anytime. (API key is intentionally excluded from backup files.)
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                onClick={handleExportBackup}
                className="ui-btn-secondary flex items-center justify-center gap-2 py-2.5 text-xs font-semibold"
              >
                <Download className="h-4 w-4" />
                Export All Data (.json)
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="ui-btn-secondary flex items-center justify-center gap-2 py-2.5 text-xs font-semibold"
              >
                <Upload className="h-4 w-4" />
                Import Backup (.json)
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => handleImportBackup(e.target.files?.[0])}
              />
            </div>

            <button
              onClick={() => {
                if (window.confirm('Reset all local projects to the starter demo decks?')) {
                  resetWorkspace();
                }
              }}
              className="flex items-center gap-1.5 text-xs font-medium transition hover:underline"
              style={{ color: 'var(--ui-danger)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset workspace to starter decks
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
