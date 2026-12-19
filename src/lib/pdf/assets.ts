export function pdfjsAssetUrl(path: string): string {
  const relative = `${import.meta.env.BASE_URL}pdfjs/${path}`;
  return typeof location !== 'undefined' ? new URL(relative, location.origin).href : relative;
}
