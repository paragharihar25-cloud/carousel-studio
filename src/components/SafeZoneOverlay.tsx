import type { PlatformId } from '../types';

interface SafeZoneOverlayProps {
  platform: PlatformId;
}

export function SafeZoneOverlay({ platform }: SafeZoneOverlayProps) {
  const isVertical = platform === 'tiktok';

  return (
    <div
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {/* Border guide */}
      <div className="absolute inset-0 border-2 border-dashed border-red-500/70" />

      {/* Top UI zone */}
      <div
        className="absolute inset-x-0 top-0 flex items-end justify-center pb-1.5"
        style={{
          height: isVertical ? '10%' : '6%',
          background: 'rgba(239, 68, 68, 0.16)',
          borderBottom: '1px dashed rgba(239, 68, 68, 0.85)',
        }}
      >
        <span className="rounded bg-red-600/90 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
          {platform === 'tiktok' ? 'Top Status / Following Tabs' : 'Top Feed Safe Zone'}
        </span>
      </div>

      {/* Right action rail for TikTok / IG Reels */}
      {(platform === 'tiktok' || platform === 'instagram') && (
        <div
          className="absolute right-0 flex flex-col items-center justify-center gap-2"
          style={{
            top: isVertical ? '38%' : '45%',
            bottom: isVertical ? '18%' : '14%',
            width: isVertical ? '15%' : '11%',
            background: 'rgba(239, 68, 68, 0.14)',
            borderLeft: '1px dashed rgba(239, 68, 68, 0.8)',
          }}
        >
          {['♥', '💬', '↗', '★'].map((sym, i) => (
            <div
              key={i}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-white/60 bg-black/40 text-[10px] text-white"
            >
              {sym}
            </div>
          ))}
        </div>
      )}

      {/* LinkedIn carousel arrows & page indicator */}
      {platform === 'linkedin' && (
        <>
          <div className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-xs font-bold text-white">
            ‹
          </div>
          <div className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-xs font-bold text-white">
            ›
          </div>
          <div className="absolute right-2.5 top-2.5 rounded bg-black/55 px-1.5 py-0.5 font-mono text-[10px] text-white">
            1 / 8
          </div>
        </>
      )}

      {/* Bottom UI zone */}
      <div
        className="absolute inset-x-0 bottom-0 flex items-start justify-center pt-1.5"
        style={{
          height: isVertical ? '18%' : '9%',
          background: 'rgba(239, 68, 68, 0.16)',
          borderTop: '1px dashed rgba(239, 68, 68, 0.85)',
        }}
      >
        <span className="rounded bg-red-600/90 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
          {platform === 'tiktok'
            ? 'Username • Caption • Audio Bar'
            : platform === 'linkedin'
            ? 'Document Progress Bar'
            : platform === 'instagram'
            ? 'Swipe Dots • Tag Icon'
            : 'Platform Chrome Margin'}
        </span>
      </div>
    </div>
  );
}
