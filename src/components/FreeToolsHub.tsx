import {
  Camera,
  FileDown,
  Grid,
  Shield,
  Sparkles,
  Type,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';
import { UnicodeFormatterTool } from './tools/UnicodeFormatterTool';
import { LinkedInPostTool } from './tools/LinkedInPostTool';
import { FeedPlannerTool } from './tools/FeedPlannerTool';
import { ScanToPdfTool } from './tools/ScanToPdfTool';
import { PdfCompressorTool } from './tools/PdfCompressorTool';
import { SafeZoneCheckerTool } from './tools/SafeZoneCheckerTool';
import type { FreeToolId } from '../types';

const TOOLS: { id: FreeToolId; label: string; desc: string; icon: typeof Type }[] = [
  { id: 'unicode', label: 'Unicode Formatter', desc: 'Bold/Italic for feeds', icon: Type },
  { id: 'linkedin-post', label: 'Post Generator', desc: 'Hooks + 19 voices', icon: Sparkles },
  { id: 'feed-planner', label: 'IG Grid Planner', desc: '3-col visual preview', icon: Grid },
  { id: 'scan-pdf', label: 'Scan to PDF', desc: 'Camera + OCR + filters', icon: Camera },
  { id: 'pdf-compressor', label: 'PDF Compressor', desc: 'Shrink & convert pages', icon: FileDown },
  { id: 'safe-zone', label: 'Safe-Zone Checker', desc: 'Test UI overlaps', icon: Shield },
];

export function FreeToolsHub() {
  const { activeTool, setActiveTool } = useStudioStore();

  return (
    <div className="studio-scroll h-full overflow-y-auto px-4 py-6 pb-24 sm:px-6 lg:py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl" style={{ fontFamily: "'Bricolage Grotesque', sans-serif" }}>
            Free Utilities Suite
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ui-muted)' }}>
            All 6 creator tools unlocked by default — 100% client-side, zero uploads, zero limits.
          </p>
        </div>

        {/* Tool Picker Grid */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {TOOLS.map((t) => {
            const Icon = t.icon;
            const active = activeTool === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTool(t.id)}
                className="flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition hover:border-[var(--ui-accent)]"
                style={{
                  background: active ? 'var(--ui-accent-soft)' : 'var(--ui-surface)',
                  borderColor: active ? 'var(--ui-accent)' : 'var(--ui-border)',
                }}
              >
                <Icon className="h-4 w-4" style={{ color: active ? 'var(--ui-accent)' : 'var(--ui-ink-2)' }} />
                <div className="text-xs font-bold leading-tight">{t.label}</div>
                <div className="text-[10px]" style={{ color: 'var(--ui-muted)' }}>{t.desc}</div>
              </button>
            );
          })}
        </div>

        {/* Active Tool Panel */}
        <div
          className="rounded-2xl border p-5 shadow-sm sm:p-6"
          style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}
        >
          {activeTool === 'unicode' && <UnicodeFormatterTool />}
          {activeTool === 'linkedin-post' && <LinkedInPostTool />}
          {activeTool === 'feed-planner' && <FeedPlannerTool />}
          {activeTool === 'scan-pdf' && <ScanToPdfTool />}
          {activeTool === 'pdf-compressor' && <PdfCompressorTool />}
          {activeTool === 'safe-zone' && <SafeZoneCheckerTool />}
        </div>
      </div>
    </div>
  );
}
