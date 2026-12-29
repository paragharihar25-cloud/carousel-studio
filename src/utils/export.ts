import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import type { AspectRatioId, ScanFilter, ScanPage } from '../types';
import { ASPECT_RATIOS } from '../data/platforms';

function sanitizeFilename(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'carousel-studio'
  );
}

export async function waitForFonts(): Promise<void> {
  if ('fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font load rejection
    }
  }
  await new Promise((resolve) => setTimeout(resolve, 60));
}

export async function renderSlideNodeToPng(
  node: HTMLElement,
  aspectRatio: AspectRatioId
): Promise<string> {
  const spec = ASPECT_RATIOS[aspectRatio];
  await waitForFonts();

  return await toPng(node, {
    width: spec.width,
    height: spec.height,
    pixelRatio: 2, // Produces exact 2160px wide PNGs!
    cacheBust: false,
    skipFonts: false,
    style: {
      transform: 'none',
      margin: '0',
    },
  });
}

export async function exportSingleSlidePng(
  node: HTMLElement,
  aspectRatio: AspectRatioId,
  projectTitle: string,
  slideIndex: number
): Promise<void> {
  const dataUrl = await renderSlideNodeToPng(node, aspectRatio);
  const blob = await (await fetch(dataUrl)).blob();
  saveAs(blob, `${sanitizeFilename(projectTitle)}-slide-${String(slideIndex + 1).padStart(2, '0')}.png`);
}

export async function exportAllSlidesZip(
  nodes: HTMLElement[],
  aspectRatio: AspectRatioId,
  projectTitle: string,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const zip = new JSZip();
  const base = sanitizeFilename(projectTitle);

  for (let i = 0; i < nodes.length; i++) {
    onProgress?.(i + 1, nodes.length);
    const dataUrl = await renderSlideNodeToPng(nodes[i], aspectRatio);
    const base64 = dataUrl.split(',')[1];
    zip.file(`${base}-slide-${String(i + 1).padStart(2, '0')}.png`, base64, { base64: true });
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, `${base}-slides-2160px.zip`);
}

export async function exportSlidesPdf(
  nodes: HTMLElement[],
  aspectRatio: AspectRatioId,
  projectTitle: string,
  onProgress?: (current: number, total: number) => void
): Promise<void> {
  const spec = ASPECT_RATIOS[aspectRatio];
  // Scale to crisp 2160px logical point width/height matching exact aspect ratio
  const pdfW = spec.width * 2;
  const pdfH = spec.height * 2;
  const orientation = pdfW >= pdfH ? 'landscape' : 'portrait';

  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [pdfW, pdfH],
    hotfixes: ['px_scaling'],
    compress: true,
  });

  for (let i = 0; i < nodes.length; i++) {
    onProgress?.(i + 1, nodes.length);
    const dataUrl = await renderSlideNodeToPng(nodes[i], aspectRatio);
    if (i > 0) pdf.addPage([pdfW, pdfH], orientation);
    pdf.addImage(dataUrl, 'PNG', 0, 0, pdfW, pdfH, undefined, 'FAST');
  }

  pdf.save(`${sanitizeFilename(projectTitle)}.pdf`);
}

export async function applyScanTransform(
  dataUrl: string,
  rotation: number,
  filter: ScanFilter,
  quality = 0.88
): Promise<{ dataUrl: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const normalizedRot = ((rotation % 360) + 360) % 360;
      const swap = normalizedRot === 90 || normalizedRot === 270;
      const cw = swap ? img.naturalHeight : img.naturalWidth;
      const ch = swap ? img.naturalWidth : img.naturalHeight;

      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not initialize canvas context'));
        return;
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, cw, ch);

      if (filter === 'greyscale') {
        ctx.filter = 'grayscale(100%) contrast(108%)';
      } else if (filter === 'high-contrast') {
        ctx.filter = 'grayscale(100%) contrast(185%) brightness(112%)';
      } else {
        ctx.filter = 'none';
      }

      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate((normalizedRot * Math.PI) / 180);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();

      resolve({
        dataUrl: canvas.toDataURL('image/jpeg', quality),
        width: cw,
        height: ch,
      });
    };
    img.onerror = () => reject(new Error('Failed to load image for scanning'));
    img.src = dataUrl;
  });
}

export async function exportScanPagesToPdf(
  pages: ScanPage[],
  pageSize: 'a4' | 'letter' | 'fit',
  fileName = 'scanned-document'
): Promise<void> {
  if (pages.length === 0) return;

  const first = await applyScanTransform(pages[0].originalDataUrl, pages[0].rotation, pages[0].filter);
  let pdf: jsPDF;

  if (pageSize === 'fit') {
    const orient = first.width >= first.height ? 'landscape' : 'portrait';
    pdf = new jsPDF({
      orientation: orient,
      unit: 'px',
      format: [first.width, first.height],
      hotfixes: ['px_scaling'],
      compress: true,
    });
    pdf.addImage(first.dataUrl, 'JPEG', 0, 0, first.width, first.height, undefined, 'FAST');
  } else {
    pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: pageSize,
      compress: true,
    });
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();
    const margin = 6;
    const scale = Math.min((pw - margin * 2) / first.width, (ph - margin * 2) / first.height);
    const dw = first.width * scale;
    const dh = first.height * scale;
    pdf.addImage(first.dataUrl, 'JPEG', (pw - dw) / 2, (ph - dh) / 2, dw, dh, undefined, 'FAST');
  }

  for (let i = 1; i < pages.length; i++) {
    const transformed = await applyScanTransform(
      pages[i].originalDataUrl,
      pages[i].rotation,
      pages[i].filter
    );
    if (pageSize === 'fit') {
      const orient = transformed.width >= transformed.height ? 'landscape' : 'portrait';
      pdf.addPage([transformed.width, transformed.height], orient);
      pdf.addImage(transformed.dataUrl, 'JPEG', 0, 0, transformed.width, transformed.height, undefined, 'FAST');
    } else {
      pdf.addPage(pageSize, 'portrait');
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const margin = 6;
      const scale = Math.min((pw - margin * 2) / transformed.width, (ph - margin * 2) / transformed.height);
      const dw = transformed.width * scale;
      const dh = transformed.height * scale;
      pdf.addImage(transformed.dataUrl, 'JPEG', (pw - dw) / 2, (ph - dh) / 2, dw, dh, undefined, 'FAST');
    }
  }

  pdf.save(`${sanitizeFilename(fileName)}.pdf`);
}

export async function exportImageListToPdf(
  images: { dataUrl: string; width: number; height: number }[],
  fileName: string
): Promise<void> {
  if (images.length === 0) return;
  const first = images[0];
  const orient = first.width >= first.height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation: orient,
    unit: 'px',
    format: [first.width, first.height],
    hotfixes: ['px_scaling'],
    compress: true,
  });
  pdf.addImage(first.dataUrl, 'JPEG', 0, 0, first.width, first.height, undefined, 'FAST');

  for (let i = 1; i < images.length; i++) {
    const img = images[i];
    const o = img.width >= img.height ? 'landscape' : 'portrait';
    pdf.addPage([img.width, img.height], o);
    pdf.addImage(img.dataUrl, 'JPEG', 0, 0, img.width, img.height, undefined, 'FAST');
  }

  pdf.save(`${sanitizeFilename(fileName)}.pdf`);
}

export async function exportImageListToZip(
  images: { dataUrl: string; pageNumber: number }[],
  fileName: string,
  ext = 'jpg'
): Promise<void> {
  const zip = new JSZip();
  const base = sanitizeFilename(fileName);
  images.forEach((img) => {
    const b64 = img.dataUrl.split(',')[1];
    zip.file(`${base}-page-${String(img.pageNumber).padStart(2, '0')}.${ext}`, b64, {
      base64: true,
    });
  });
  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, `${base}-images.zip`);
}
