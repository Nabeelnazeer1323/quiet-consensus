/** Renders a DOM node to PNG and downloads it. Native: swap for Filesystem + Share. */
export async function downloadNodeAsPng(node: HTMLElement, filename: string): Promise<void> {
  const { toPng } = await import("html-to-image");
  const dataUrl = await toPng(node, { pixelRatio: 3, cacheBust: true });
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function hardReload(): void {
  window.location.replace("/");
}

/** Keep the current app URL when accepting a published update. */
export function reloadCurrentApp(): void {
  window.location.reload();
}
