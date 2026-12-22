/**
 * Memformat tanggal ISO menjadi format Indonesia yang ringkas dan mudah dibaca.
 */
export function formatDateAdded(isoString) {
  if (!isoString) return 'Tanggal tidak diketahui';

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Tanggal tidak diketahui';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMs >= 0 && diffMinutes < 1) return 'Baru saja';
  if (diffMs >= 0 && diffMinutes < 60) return `${diffMinutes} menit lalu`;
  if (diffMs >= 0 && diffHours < 24) return `${diffHours} jam lalu`;
  if (diffMs >= 0 && diffDays === 1) return 'Kemarin';
  if (diffMs >= 0 && diffDays < 7) return `${diffDays} hari lalu`;

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Format tanggal lengkap untuk tooltip (title attribute).
 */
export function formatFullDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
