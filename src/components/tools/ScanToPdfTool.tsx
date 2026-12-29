import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Download,
  FileText,
  GripVertical,
  Loader2,
  RotateCw,
  ScanText,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { applyScanTransform, exportScanPagesToPdf } from '../../utils/export';
import { extractTextWithGeminiVision } from '../../utils/gemini';
import { uid } from '../../data/demoContent';
import type { ScanFilter } from '../../types';

export function ScanToPdfTool() {
  const {
    scanPages,
    settings,
    addScanPages,
    updateScanPage,
    deleteScanPage,
    reorderScanPages,
    clearScanPages,
    sendTextToCreateHub,
    toast,
  } = useStudioStore();

  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'fit'>('a4');
  const [busyPdf, setBusyPdf] = useState(false);
  const [ocrBusyId, setOcrBusyId] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState('');
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      toast('Camera access unavailable — use Upload Photos instead');
      fileRef.current?.click();
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 960;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    addScanPages([
      {
        id: uid('scan'),
        originalDataUrl: canvas.toDataURL('image/jpeg', 0.9),
        rotation: 0,
        filter: 'high-contrast',
        name: `Scan ${scanPages.length + 1}`,
      },
    ]);
    toast('Page captured!');
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file, i) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          addScanPages([
            {
              id: uid('scan'),
              originalDataUrl: reader.result,
              rotation: 0,
              filter: 'original',
              name: file.name || `Page ${scanPages.length + i + 1}`,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleExportPdf = async () => {
    if (scanPages.length === 0) return;
    setBusyPdf(true);
    try {
      await exportScanPagesToPdf(scanPages, pageSize, 'scanned-notes');
      toast(`Exported ${scanPages.length}-page ${pageSize.toUpperCase()} PDF!`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'PDF export failed');
    } finally {
      setBusyPdf(false);
    }
  };

  const handleOcr = async (pageId: string) => {
    const page = scanPages.find((p) => p.id === pageId);
    if (!page) return;
    setOcrBusyId(pageId);
    try {
      const transformed = await applyScanTransform(
        page.originalDataUrl,
        page.rotation,
        page.filter,
        0.92
      );
      if (!settings.geminiApiKey.trim()) {
        toast('Add your Gemini API key in Settings to run Vision OCR on scanned pages');
        return;
      }
      const text = await extractTextWithGeminiVision({
        apiKey: settings.geminiApiKey,
        model: settings.geminiModel,
        dataUrl: transformed.dataUrl,
      });
      setOcrText((prev) => (prev ? `${prev}\n\n${text}` : text));
      toast('Text extracted with Gemini Vision!');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'OCR failed');
    } finally {
      setOcrBusyId(null);
    }
  };

  const filterCss = (filter: ScanFilter) =>
    filter === 'greyscale'
      ? 'grayscale(100%) contrast(108%)'
      : filter === 'high-contrast'
      ? 'grayscale(100%) contrast(185%) brightness(112%)'
      : 'none';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Scan to PDF Studio</h2>
          <p className="text-xs" style={{ color: 'var(--ui-muted)' }}>
            Capture with camera or upload pages, rotate, apply crisp filters, run OCR, export PDF, or send straight to Carousel Creator.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={startCamera} className="ui-btn-primary flex items-center gap-1.5 px-3.5 py-2 text-xs">
            <Camera className="h-3.5 w-3.5" />
            Camera Scan
          </button>
          <button onClick={() => fileRef.current?.click()} className="ui-btn-secondary flex items-center gap-1.5 px-3.5 py-2 text-xs">
            <Upload className="h-3.5 w-3.5" />
            Upload Images
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      </div>

      {/* Live Camera Viewfinder */}
      {cameraOpen && (
        <div className="overflow-hidden rounded-2xl border bg-black" style={{ borderColor: 'var(--ui-border)' }}>
          <video ref={videoRef} className="max-h-80 w-full object-contain" playsInline muted />
          <div className="flex items-center justify-center gap-3 bg-neutral-900 p-3">
            <button onClick={captureFrame} className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black">
              Capture Page
            </button>
            <button onClick={stopCamera} className="flex items-center gap-1 rounded-full bg-neutral-700 px-4 py-2 text-xs font-semibold text-white">
              <X className="h-3.5 w-3.5" />
              Done
            </button>
          </div>
        </div>
      )}

      {/* Pages Grid */}
      {scanPages.length === 0 ? (
        <div
          onClick={() => fileRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-12 text-center"
          style={{ borderColor: 'var(--ui-border-strong)', background: 'var(--ui-surface-2)', color: 'var(--ui-muted)' }}
        >
          <FileText className="h-8 w-8 opacity-45" />
          <div className="text-sm font-semibold">No scanned pages yet</div>
          <div className="text-xs">Use Camera Scan on mobile or upload JPG/PNG photos of notes & whiteboards.</div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {scanPages.map((page, idx) => (
              <div
                key={page.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragIdx !== null && dragIdx !== idx) reorderScanPages(dragIdx, idx);
                  setDragIdx(null);
                }}
                className="flex flex-col overflow-hidden rounded-xl border"
                style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}
              >
                <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-white p-2">
                  <img
                    src={page.originalDataUrl}
                    alt={page.name}
                    className="max-h-full max-w-full object-contain transition-transform"
                    style={{
                      transform: `rotate(${page.rotation}deg)`,
                      filter: filterCss(page.filter),
                    }}
                  />
                  <div className="absolute left-2 top-2 flex items-center gap-1 rounded bg-black/65 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                    <GripVertical className="h-3 w-3 cursor-grab" />
                    Page {idx + 1}
                  </div>
                </div>

                <div className="space-y-2 p-2.5">
                  <div className="grid grid-cols-3 gap-1">
                    {(['original', 'greyscale', 'high-contrast'] as ScanFilter[]).map((f) => (
                      <button
                        key={f}
                        onClick={() => updateScanPage(page.id, { filter: f })}
                        className="rounded-md py-1 text-[10px] font-semibold capitalize transition"
                        style={{
                          background: page.filter === f ? 'var(--ui-ink)' : 'var(--ui-surface)',
                          color: page.filter === f ? 'var(--ui-surface)' : 'var(--ui-ink-2)',
                        }}
                      >
                        {f === 'high-contrast' ? 'B&W+' : f === 'greyscale' ? 'Gray' : 'Color'}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      onClick={() => updateScanPage(page.id, { rotation: (page.rotation + 90) % 360 })}
                      className="ui-btn-secondary flex items-center gap-1 px-2 py-1 text-[11px]"
                    >
                      <RotateCw className="h-3 w-3" />
                      90°
                    </button>
                    <button
                      onClick={() => handleOcr(page.id)}
                      disabled={ocrBusyId !== null}
                      className="ui-btn-secondary flex items-center gap-1 px-2 py-1 text-[11px]"
                    >
                      {ocrBusyId === page.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <ScanText className="h-3 w-3" />}
                      OCR
                    </button>
                    <button
                      onClick={() => deleteScanPage(page.id)}
                      className="rounded-lg p-1.5 hover:bg-[var(--ui-danger-soft)] hover:text-[var(--ui-danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Export Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5" style={{ background: 'var(--ui-surface)', borderColor: 'var(--ui-border)' }}>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold">Page Size:</span>
              {(['a4', 'letter', 'fit'] as const).map((sz) => (
                <button
                  key={sz}
                  onClick={() => setPageSize(sz)}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold uppercase"
                  style={{
                    background: pageSize === sz ? 'var(--ui-ink)' : 'var(--ui-surface-2)',
                    color: pageSize === sz ? 'var(--ui-surface)' : 'var(--ui-ink-2)',
                  }}
                >
                  {sz}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={clearScanPages} className="ui-btn-secondary px-3 py-2 text-xs">
                Clear All
              </button>
              <button
                onClick={handleExportPdf}
                disabled={busyPdf}
                className="ui-btn-primary flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                {busyPdf ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                Export PDF
              </button>
            </div>
          </div>
        </>
      )}

      {/* OCR Output & 1-Click Send to Carousel Creator */}
      <div className="space-y-2.5 rounded-xl border p-4" style={{ background: 'var(--ui-surface-2)', borderColor: 'var(--ui-border)' }}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold">Extracted OCR Text (Gemini Vision)</span>
          <button
            onClick={() => {
              if (!ocrText.trim()) {
                toast('Run OCR on a scanned page or paste text below first');
                return;
              }
              sendTextToCreateHub(ocrText);
            }}
            className="ui-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            Send to Carousel Creator
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <textarea
          value={ocrText}
          onChange={(e) => setOcrText(e.target.value)}
          rows={5}
          placeholder="Click OCR on any scanned page to extract clean editable text here (or paste notes manually)…"
          className="ui-input w-full p-3 text-xs leading-relaxed"
        />
      </div>
    </div>
  );
}
