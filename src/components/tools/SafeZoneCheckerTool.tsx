import { useRef, useState } from 'react';
import { Shield, Upload } from 'lucide-react';
import { PLATFORM_LIST, PLATFORMS } from '../../data/platforms';
import { SafeZoneOverlay } from '../SafeZoneOverlay';
import type { PlatformId } from '../../types';

export function SafeZoneCheckerTool() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [platform, setPlatform] = useState<PlatformId>('tiktok');
  const [showOverlay, setShowOverlay] = useState(true);

  const handleUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const spec = PLATFORMS[platform];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Social Safe-Zone & Profile Previewer</h2>
          <p className="text-xs" style={{ color: 'var(--ui-muted)' }}>
            Upload any image or slide to test where platform buttons, captions, and crop bars overlap.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowOverlay(!showOverlay)}
            className="ui-btn-secondary flex items-center gap-1.5 px-3 py-2 text-xs font-semibold"
          >
            <Shield className="h-3.5 w-3.5" style={{ color: showOverlay ? 'var(--ui-danger)' : 'var(--ui-muted)' }} />
            {showOverlay ? 'Hide Overlay' : 'Show Overlay'}
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="ui-btn-primary flex items-center gap-1.5 px-3.5 py-2 text-xs"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload Image
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files?.[0])}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PLATFORM_LIST.map((p) => (
          <button
            key={p.id}
            onClick={() => setPlatform(p.id)}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
            style={{
              background: platform === p.id ? 'var(--ui-ink)' : 'var(--ui-surface-2)',
              color: platform === p.id ? 'var(--ui-surface)' : 'var(--ui-ink-2)',
            }}
          >
            {p.name} ({p.defaultRatio})
          </button>
        ))}
      </div>

      <div className="flex justify-center rounded-2xl border p-6" style={{ background: 'var(--ui-canvas)', borderColor: 'var(--ui-border)' }}>
        <div
          className="relative overflow-hidden rounded-xl border bg-neutral-900 shadow-xl"
          style={{
            width: platform === 'tiktok' ? 290 : 340,
            aspectRatio: spec.defaultRatio === '9:16' ? '9 / 16' : '4 / 5',
            borderColor: 'var(--ui-border-strong)',
          }}
        >
          {imageUrl ? (
            <img src={imageUrl} alt="Safe zone test" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-white/75">
              <Upload className="h-8 w-8 opacity-60" />
              <div className="text-sm font-semibold">Upload a slide or graphic</div>
              <div className="text-xs opacity-75">Preview {spec.name} UI overlays before you publish.</div>
            </div>
          )}
          {showOverlay && <SafeZoneOverlay platform={platform} />}
        </div>
      </div>
    </div>
  );
}
