// Markdown frontmatter stores dates like "2024-07-06 21:00:00"; HTML <time> expects
// "YYYY-MM-DDTHH:mm:ss" so machines can parse them consistently.
export function toDateTimeAttribute(value: string): string | undefined {
  const trimmed = value.trim();
  const normalized = trimmed.replace(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}(?::\d{2})?)$/, "$1T$2");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?$/.test(normalized)) {
    return undefined;
  }
  return Number.isNaN(Date.parse(normalized)) ? undefined : normalized;
}
