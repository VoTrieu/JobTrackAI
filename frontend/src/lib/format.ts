// Wire values arrive as ISO strings / nullable numbers. Format only at display time.
export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  // "YYYY-MM-DD" -> local-readable; append T00:00 so it's parsed as local, not UTC.
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatSalaryRange(
  min: number | null,
  max: number | null,
): string {
  const fmt = (n: number) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "CAD",
      maximumFractionDigits: 0,
    }).format(n);

  if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`;
  if (min != null) return `${fmt(min)}+`;
  if (max != null) return `Up to ${fmt(max)}`;
  return "—";
}