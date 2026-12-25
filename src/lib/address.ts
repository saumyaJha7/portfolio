export function resolveAddress(raw: string) {
  const text = raw.trim();
  if (!text || text.length > 2048 || /[\x00-\x1f\x7f\\]/.test(text)) return null;
  const web = /^https?:\/\/[^/]/i.test(text);
  const domain = /^(?:[\p{L}\d-]+\.)+[\p{L}\d-]+(?::\d{1,5})?(?:[/?#]\S*)?$/u.test(text);
  if (!web && !domain) {
    if (/^[a-z][\w+.-]*\s*:/i.test(text) || text.startsWith("//")) return null;
    return "https://www.google.com/search?q=" + encodeURIComponent(text);
  }
  try {
    const url = new URL(web ? text : "https://" + text);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || !url.hostname)
      return null;
    return url.href;
  } catch {
    return null;
  }
}

// Cross-origin frame failures cannot be identified from a load event.
export function externalOnly(address: string, origin: string) {
  const url = new URL(address);
  return (
    url.origin === origin ||
    (origin.startsWith("https:") && url.protocol === "http:") ||
    /(^|\.)(github\.com|linkedin\.com|x\.com|twitter\.com|google\.com)$/i.test(url.hostname)
  );
}
