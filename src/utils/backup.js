import { APP_VERSION } from '../constants';
import { validateUrl } from './url';

/**
 * Mengekspor daftar tautan ke file JSON yang diunduh oleh browser.
 */
export function exportLinksToJson(links) {
  const payload = {
    app: 'Link in One',
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    links,
  };

  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `link-in-one-backup-${dateStamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Memvalidasi isi file JSON yang diimpor.
 * Mendukung format objek cadangan { links: [...] } maupun array langsung [...].
 * Mengembalikan { valid: boolean, links?: Array, skippedCount?: number, error?: string }.
 */
export function parseAndValidateImport(rawText) {
  if (!rawText || !rawText.trim()) {
    return {
      valid: false,
      error: 'File kosong. Pilih file cadangan JSON yang valid.',
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      valid: false,
      error: 'Format file tidak valid. Pastikan file berformat JSON yang benar dan tidak rusak.',
    };
  }

  let rawLinks = null;
  if (Array.isArray(parsed)) {
    rawLinks = parsed;
  } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.links)) {
    rawLinks = parsed.links;
  } else {
    return {
      valid: false,
      error:
        'Struktur data tidak dikenali. File harus berisi daftar tautan (properti "links") dari ekspor Link in One.',
    };
  }

  const validLinks = [];
  let skippedCount = 0;

  for (const item of rawLinks) {
    if (!item || typeof item !== 'object') {
      skippedCount += 1;
      continue;
    }

    const title = typeof item.title === 'string' ? item.title.trim() : '';
    const urlCheck = validateUrl(item.url);

    if (!title || !urlCheck.valid) {
      skippedCount += 1;
      continue;
    }

    const category =
      typeof item.category === 'string' && item.category.trim()
        ? item.category.trim()
        : 'Belajar';

    const note = typeof item.note === 'string' ? item.note.trim() : '';
    const isFavorite = Boolean(item.isFavorite);
    const createdAt =
      typeof item.createdAt === 'string' && !Number.isNaN(new Date(item.createdAt).getTime())
        ? item.createdAt
        : new Date().toISOString();

    const id =
      typeof item.id === 'string' && item.id.trim()
        ? item.id.trim()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    validLinks.push({
      id,
      title,
      url: urlCheck.url,
      category,
      note,
      isFavorite,
      createdAt,
    });
  }

  if (validLinks.length === 0) {
    return {
      valid: false,
      error:
        rawLinks.length === 0
          ? 'File cadangan tidak berisi tautan apa pun.'
          : 'Tidak ada tautan yang valid di dalam file tersebut. Pastikan setiap tautan memiliki judul dan URL HTTP/HTTPS yang benar.',
    };
  }

  return {
    valid: true,
    links: validLinks,
    skippedCount,
  };
}
