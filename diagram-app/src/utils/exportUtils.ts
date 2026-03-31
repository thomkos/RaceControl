import type { Diagram } from '../types/diagram';
import { SCHEMA_VERSION } from '../types/diagram';

/** Serialize diagram to downloadable JSON file */
export function exportJSON(diagram: Diagram): void {
  const payload = { $schema: SCHEMA_VERSION, ...diagram, updatedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `${diagram.name}.rcd.json`);
}

/** Export the SVG element as an SVG file */
export function exportSVG(svgEl: SVGSVGElement, name: string): void {
  // Clone so we can clean up viewport transform for export
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  const bbox = svgEl.getBBox?.() ?? { x: 0, y: 0, width: 800, height: 600 };
  const pad = 20;
  clone.setAttribute('viewBox', `${bbox.x - pad} ${bbox.y - pad} ${bbox.width + pad * 2} ${bbox.height + pad * 2}`);
  clone.setAttribute('width', String(bbox.width + pad * 2));
  clone.setAttribute('height', String(bbox.height + pad * 2));
  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(clone);
  const blob = new Blob([svgStr], { type: 'image/svg+xml' });
  triggerDownload(blob, `${name}.svg`);
}

/** Export the diagram canvas as PNG via canvas rasterization */
export async function exportPNG(svgEl: SVGSVGElement, name: string): Promise<void> {
  const bbox = svgEl.getBBox?.() ?? { x: 0, y: 0, width: 800, height: 600 };
  const pad = 20;
  const w = bbox.width + pad * 2;
  const h = bbox.height + pad * 2;
  const scale = 2; // retina

  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('viewBox', `${bbox.x - pad} ${bbox.y - pad} ${w} ${h}`);
  clone.setAttribute('width', String(w * scale));
  clone.setAttribute('height', String(h * scale));

  const svgStr = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.src = url;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
  });

  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  URL.revokeObjectURL(url);

  canvas.toBlob((blob) => {
    if (blob) triggerDownload(blob, `${name}.png`);
  }, 'image/png');
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
