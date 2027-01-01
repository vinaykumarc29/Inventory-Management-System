export function formatShortDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function formatShortId(uuid: string): string {
  return `RET-${uuid.slice(0, 6).toUpperCase()}`;
}
