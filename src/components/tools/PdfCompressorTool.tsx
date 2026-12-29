import { useRef, useState } from 'react';
import { Download, FileArchive, FileUp, Loader2 } from 'lucide-react';
import { renderPdfToImages } from '../../utils/pdfTools';
import { exportImageListToPdf, exportImageListToZip } from '../../utils/export';
import { useStudioStore } from '../../store/useStudioStore';

export function PdfCompressorTool() {
  const { toast } = useStudioStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [scale, setScale] = useState(1.25);
  const [quality, setQuality] = useState(0.68);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ cur: number; total: number } | null>(null);
  const [rendered, setRendered] = useState<
    { dataUrl: string; width: number; height: number; pageNumber: number }[]
  >([]);

  const handleProcess = async () => {
    if (!file) return;
    setBusy(true);
    setProgress({ cur: 0, total: 1 });
    try {
      const imgs = await renderPdfToImages(
        file,
        { scale, quality, format: 'image/jpeg' },
        (cur, total) => setProgress({ cur, total })
      );
      setRendered(imgs);
      toast(`Rendered ${imgs.length} compressed page(s)`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'PDF rendering failed');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const approxSizeKb = rendered.reduce((sum, img) => sum + Math.round((img.dataUrl.length * 0.75) / 1024), 0);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold">PDF Compressor & Image Converter</h2>
        <p className="text-xs" style={{ color: 'var(--ui-muted)' }}>
          Shrink heavy PDF decks or convert every page to compressed JPEGs right inside your browser — zero uploads.
        </p>
      </div>

      <div
        onClick={() => fileRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition hover:border-[var(--ui-accent)]"
        style={{ borderColor: 'var(--ui-border-strong)', background: 'var(--ui-surface-2)' }}
      >
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setFile(f);
              setRendered([]);
            }
          }}
        />
        <FileUp className="h-7 w-7" style={{ color: 'var(--ui-accent)' }} />
        <div className="text-sm font-semibold">{file ? file.name : 'Click to pick a PDF file'}</div>
        <div className="font-mono text-xs" style={{ color: 'var(--ui-muted)' }}>
          {file ? `Original size: ${(file.size / 1024).toFixed(0)} KB` : '100% client-side via pdf.js'}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border p-4 sm:grid-cols-2" style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}>
        <label className="space-y-1 text-xs font-semibold">
          <div className="flex justify-between">
            <span>JPEG Quality</span>
            <span className="font-mono">{Math.round(quality * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.35}
            max={0.95}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-[var(--ui-accent)]"
          />
        </label>
        <label className="space-y-1 text-xs font-semibold">
          <div className="flex justify-between">
            <span>Resolution Scale</span>
            <span className="font-mono">{scale.toFixed(2)}×</span>
          </div>
          <input
            type="range"
            min={0.8}
            max={2.2}
            step={0.1}
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="w-full accent-[var(--ui-accent)]"
          />
        </label>
      </div>

      <button
        onClick={handleProcess}
        disabled={!file || busy}
        className="ui-btn-primary flex items-center justify-center gap-2 px-5 py-2.5 text-xs"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {progress ? `Processing ${progress.cur}/${progress.total}…` : 'Process PDF Pages'}
      </button>

      {rendered.length > 0 && (
        <div className="space-y-4 rounded-xl border p-4" style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold">
              {rendered.length} pages ready • Estimated image payload:{' '}
              <span className="font-mono" style={{ color: 'var(--ui-accent)' }}>~{approxSizeKb} KB</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => exportImageListToPdf(rendered, `${file?.name.replace(/\.pdf$/i, '') || 'doc'}-compressed`)}
                className="ui-btn-primary flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                Download Compressed PDF
              </button>
              <button
                onClick={() => exportImageListToZip(rendered, file?.name.replace(/\.pdf$/i, '') || 'doc', 'jpg')}
                className="ui-btn-secondary flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <FileArchive className="h-3.5 w-3.5" />
                Download JPEGs (ZIP)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {rendered.slice(0, 10).map((img) => (
              <div key={img.pageNumber} className="overflow-hidden rounded-lg border bg-white" style={{ borderColor: 'var(--ui-border)' }}>
                <img src={img.dataUrl} alt={`Page ${img.pageNumber}`} className="w-full object-contain" />
                <div className="py-1 text-center font-mono text-[10px]" style={{ color: 'var(--ui-muted)' }}>
                  P{img.pageNumber}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
