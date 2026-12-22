/**
 * Menormalkan input URL pengguna:
 * - Memangkas spasi di awal/akhir
 * - Menambahkan https:// jika belum ada protokol
 */
export function normalizeUrl(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';

  // Jika sudah punya skema (mis. http://, https://, javascript:, ftp://)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

/**
 * Memvalidasi bahwa URL benar-benar valid dan hanya menggunakan HTTP atau HTTPS.
 * Mengembalikan { valid: boolean, url: string, error?: string }.
 */
export function validateUrl(rawInput) {
  const normalized = normalizeUrl(rawInput);

  if (!normalized) {
    return {
      valid: false,
      url: '',
      error: 'URL wajib diisi.',
    };
  }

  let parsed;
  try {
    parsed = new URL(normalized);
  } catch {
    return {
      valid: false,
      url: normalized,
      error: 'Format URL tidak valid. Contoh yang benar: github.com atau https://example.com',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      url: normalized,
      error: 'Hanya tautan dengan protokol HTTP atau HTTPS yang diperbolehkan.',
    };
  }

  // Pastikan hostname memiliki format domain yang masuk akal (mengandung titik atau localhost)
  const hostname = parsed.hostname;
  const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
  if (!hostname || (!isLocalhost && !hostname.includes('.'))) {
    return {
      valid: false,
      url: normalized,
      error: 'Nama domain tidak valid. Contoh: developer.mozilla.org',
    };
  }

  return {
    valid: true,
    url: parsed.href,
  };
}

/**
 * Mengambil nama domain yang bersih (tanpa www.) untuk ditampilkan di kartu.
 */
export function getDomain(url) {
  try {
    const { hostname } = new URL(url);
    return hostname.replace(/^www\./i, '');
  } catch {
    return url;
  }
}

/**
 * URL favicon menggunakan layanan Google S2 favicons.
 * Komponen LinkCard memiliki ikon cadangan jika gagal dimuat.
 */
export function getFaviconUrl(url) {
  try {
    const { hostname } = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=64`;
  } catch {
    return '';
  }
}
