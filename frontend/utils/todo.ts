export const DATE_FMT = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  timeZone: "UTC", // or your app's canonical TZ, e.g. "Europe/Helsinki"
});

export function fmtDate(iso?: string) {
  if (!iso) return "";
  return DATE_FMT.format(new Date(iso));
}

export function hexWithAlpha(hex: string, alpha: number) {
  // Normalize: #RGB or #RRGGBB
  let h = hex.replace("#", "");
  if (h.length === 3) {
    h = h.split("").map((c) => c + c).join("");
  }
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
