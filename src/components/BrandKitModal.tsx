import { useRef, useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';
import { FONT_PAIRINGS } from '../data/themes';
import { uid } from '../data/demoContent';
import type { BrandKit } from '../types';

export function BrandKitModal() {
  const {
    brandKits,
    brandKitModalOpen,
    saveBrandKit,
    deleteBrandKit,
    updateActiveProject,
    setModal,
  } = useStudioStore();

  const [editing, setEditing] = useState<BrandKit | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!brandKitModalOpen) return null;

  const activeEdit = editing || brandKits[0];

  const startNew = () => {
    setEditing({
      id: uid('brand'),
      name: 'New Brand Kit',
      handle: '@yourhandle',
      role: 'Creator',
      signature: 'Save this post for later.',
      primaryColor: '#191816',
      secondaryColor: '#68635A',
      accentColor: '#D94E28',
      headingFont: FONT_PAIRINGS[0].heading,
      bodyFont: FONT_PAIRINGS[0].body,
      showAvatar: true,
      showHandle: true,
      showSlideNumber: true,
      showSwipeHint: true,
      showSignature: true,
    });
  };

  const handleAvatarUpload = (file?: File) => {
    if (!file || !activeEdit) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditing({ ...activeEdit, avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!activeEdit) return;
    saveBrandKit(activeEdit);
    updateActiveProject({ brandKitId: activeEdit.id }, false);
    setEditing(activeEdit);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        className="animate-modal-in flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
      >
        <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: 'var(--ui-border)' }}>
          <div>
            <h2 className="text-base font-bold">Unlimited Brand Kits</h2>
            <p className="text-xs" style={{ color: 'var(--ui-muted)' }}>Create as many personal or client identities as you need.</p>
          </div>
          <button onClick={() => setModal('brandKitModalOpen', false)} className="rounded-lg p-1.5 hover:bg-[var(--ui-surface-hover)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-[220px_1fr]">
          {/* Kit List */}
          <div className="studio-scroll space-y-1.5 overflow-y-auto border-b p-3 md:border-b-0 md:border-r" style={{ borderColor: 'var(--ui-border)', background: 'var(--ui-surface-2)' }}>
            <button onClick={startNew} className="ui-btn-primary mb-2 flex w-full items-center justify-center gap-1.5 py-2 text-xs">
              <Plus className="h-3.5 w-3.5" />
              New Brand Kit
            </button>
            {brandKits.map((kit) => (
              <button
                key={kit.id}
                onClick={() => setEditing(kit)}
                className="flex w-full items-center gap-2.5 rounded-xl border p-2 text-left transition"
                style={{
                  background: activeEdit?.id === kit.id ? 'var(--ui-surface)' : 'transparent',
                  borderColor: activeEdit?.id === kit.id ? 'var(--ui-accent)' : 'transparent',
                }}
              >
                {kit.avatarUrl ? (
                  <img src={kit.avatarUrl} alt={kit.name} className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: kit.accentColor }}>
                    {kit.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold">{kit.name}</div>
                  <div className="truncate font-mono text-[10px]" style={{ color: 'var(--ui-muted)' }}>{kit.handle}</div>
                </div>
              </button>
            ))}
          </div>

          {/* Editor Form */}
          {activeEdit && (
            <div className="studio-scroll space-y-4 overflow-y-auto p-5">
              {/* Avatar Upload */}
              <div className="flex items-center gap-4">
                {activeEdit.avatarUrl ? (
                  <img src={activeEdit.avatarUrl} alt={activeEdit.name} className="h-14 w-14 rounded-full border object-cover" />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-extrabold text-white" style={{ background: activeEdit.accentColor }}>
                    {activeEdit.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="ui-btn-secondary flex items-center gap-1.5 px-3 py-1.5 text-xs"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload Photo / Logo
                  </button>
                  {activeEdit.avatarUrl && (
                    <button
                      onClick={() => setEditing({ ...activeEdit, avatarUrl: undefined })}
                      className="ui-btn-secondary px-3 py-1.5 text-xs"
                    >
                      Remove
                    </button>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-medium">
                  Display Name
                  <input
                    value={activeEdit.name}
                    onChange={(e) => setEditing({ ...activeEdit, name: e.target.value })}
                    className="ui-input w-full px-3 py-2 text-xs"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium">
                  Handle
                  <input
                    value={activeEdit.handle}
                    onChange={(e) => setEditing({ ...activeEdit, handle: e.target.value })}
                    className="ui-input w-full px-3 py-2 font-mono text-xs"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium">
                  Role / Tagline
                  <input
                    value={activeEdit.role || ''}
                    onChange={(e) => setEditing({ ...activeEdit, role: e.target.value })}
                    className="ui-input w-full px-3 py-2 text-xs"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium">
                  Footer Signature Line
                  <input
                    value={activeEdit.signature}
                    onChange={(e) => setEditing({ ...activeEdit, signature: e.target.value })}
                    className="ui-input w-full px-3 py-2 text-xs"
                  />
                </label>
              </div>

              {/* Colors */}
              <div className="grid grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-medium">
                  Primary
                  <input
                    type="color"
                    value={activeEdit.primaryColor}
                    onChange={(e) => setEditing({ ...activeEdit, primaryColor: e.target.value })}
                    className="h-9 w-full cursor-pointer rounded-lg border bg-transparent p-0.5"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium">
                  Secondary
                  <input
                    type="color"
                    value={activeEdit.secondaryColor}
                    onChange={(e) => setEditing({ ...activeEdit, secondaryColor: e.target.value })}
                    className="h-9 w-full cursor-pointer rounded-lg border bg-transparent p-0.5"
                  />
                </label>
                <label className="space-y-1 text-xs font-medium">
                  Accent
                  <input
                    type="color"
                    value={activeEdit.accentColor}
                    onChange={(e) => setEditing({ ...activeEdit, accentColor: e.target.value })}
                    className="h-9 w-full cursor-pointer rounded-lg border bg-transparent p-0.5"
                  />
                </label>
              </div>

              {/* Font Pairing */}
              <label className="block space-y-1 text-xs font-medium">
                Brand Font Pairing
                <select
                  value={
                    FONT_PAIRINGS.find((fp) => fp.heading === activeEdit.headingFont)?.id ||
                    FONT_PAIRINGS[0].id
                  }
                  onChange={(e) => {
                    const fp = FONT_PAIRINGS.find((p) => p.id === e.target.value);
                    if (fp) {
                      setEditing({ ...activeEdit, headingFont: fp.heading, bodyFont: fp.body });
                    }
                  }}
                  className="ui-input w-full px-3 py-2 text-xs"
                >
                  {FONT_PAIRINGS.map((fp) => (
                    <option key={fp.id} value={fp.id}>
                      {fp.label}
                    </option>
                  ))}
                </select>
              </label>

              {/* Visibility Toggles */}
              <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                {[
                  ['showAvatar', 'Show Avatar'],
                  ['showHandle', 'Show Handle'],
                  ['showSlideNumber', 'Slide Numbers'],
                  ['showSwipeHint', 'Swipe Hint'],
                  ['showSignature', 'Signature Line'],
                ].map(([key, label]) => {
                  const k = key as keyof BrandKit;
                  return (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2"
                      style={{ borderColor: 'var(--ui-border)' }}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(activeEdit[k])}
                        onChange={(e) => setEditing({ ...activeEdit, [k]: e.target.checked })}
                        className="accent-[var(--ui-accent)]"
                      />
                      <span>{label}</span>
                    </label>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t pt-4" style={{ borderColor: 'var(--ui-border)' }}>
                {brandKits.some((b) => b.id === activeEdit.id) ? (
                  <button
                    onClick={() => {
                      deleteBrandKit(activeEdit.id);
                      setEditing(null);
                    }}
                    className="flex items-center gap-1.5 text-xs font-semibold"
                    style={{ color: 'var(--ui-danger)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Kit
                  </button>
                ) : (
                  <span />
                )}
                <button onClick={handleSave} className="ui-btn-primary px-5 py-2 text-xs">
                  Save & Apply Kit
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
