import * as pdfjsLib from 'pdfjs-dist';
// Vite bundles the pdf.js worker cleanly as a local asset URL
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ExtractedPdfResult {
  pageCount: number;
  fullText: string;
  pages: string[];
}

export async function extractTextFromPdf(file: File): Promise<ExtractedPdfResult> {
  const arrayBuffer = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (text) pages.push(text);
  }

  return {
    pageCount: doc.numPages,
    fullText: pages.join('\n\n'),
    pages,
  };
}

export async function renderPdfToImages(
  file: File,
  options: { scale?: number; quality?: number; format?: 'image/jpeg' | 'image/png'; maxPages?: number } = {},
  onProgress?: (current: number, total: number) => void
): Promise<{ dataUrl: string; width: number; height: number; pageNumber: number }[]> {
  const { scale = 1.6, quality = 0.78, format = 'image/jpeg', maxPages = 40 } = options;
  const arrayBuffer = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const total = Math.min(doc.numPages, maxPages);
  const results: { dataUrl: string; width: number; height: number; pageNumber: number }[] = [];

  for (let i = 1; i <= total; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport,
      canvas,
    }).promise;

    results.push({
      dataUrl: canvas.toDataURL(format, quality),
      width: canvas.width,
      height: canvas.height,
      pageNumber: i,
    });
    onProgress?.(i, total);
  }

  return results;
}
