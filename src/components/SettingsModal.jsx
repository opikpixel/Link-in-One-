import { useEffect, useRef, useState } from 'react';
import { Download, Info, Moon, Sun, Trash2, Upload, X } from 'lucide-react';
import { exportLinksToJson, parseAndValidateImport } from '../utils/backup';

export default function SettingsModal({
  isOpen,
  links,
  theme,
  onToggleTheme,
  onClose,
  onRequestImport,
  onRequestDeleteAll,
  onNotify,
}) {
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setImportError('');
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExport = () => {
    if (links.length === 0) {
      onNotify('Belum ada tautan untuk diekspor.', 'error');
      return;
    }
    exportLinksToJson(links);
    onNotify('Data berhasil diekspor ke file JSON.', 'success');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportError('');

    const reader = new FileReader();
    reader.onload = () => {
      const result = parseAndValidateImport(String(reader.result || ''));
      if (!result.valid) {
        setImportError(result.error);
        return;
      }
      onRequestImport(result.links, result.skippedCount);
    };
    reader.onerror = () => {
      setImportError('Gagal membaca file. Coba pilih file JSON lain.');
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="settings-modal-title" className="modal-title">
            Pengaturan & Data
          </h2>
          <button
            type="button"
            className="btn-icon-sm"
            onClick={onClose}
            aria-label="Tutup pengaturan"
          >
            <X size={18} />
          </button>
        </div>

        <div className="settings-section">
          <div className="settings-row">
            <div>
              <h3 className="settings-section-title">Tampilan</h3>
              <p className="settings-desc" style={{ marginBottom: 0 }}>
                Saat ini menggunakan tema {theme === 'dark' ? 'gelap' : 'terang'}.
              </p>
            </div>
            <button type="button" className="btn btn-secondary" onClick={onToggleTheme}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
            </button>
          </div>
        </div>

        <div className="settings-section">
          <h3 className="settings-section-title">Penyimpanan Lokal</h3>
          <div className="info-banner">
            <Info size={16} />
            <span>
              Semua tautan hanya disimpan secara lokal di browser ini (<code>localStorage</code>)
              tanpa akun atau server. Data dapat hilang jika data situs atau browser dihapus.
            </span>
          </div>
        </div>

        <div className="settings-section">
          <h3 className="settings-section-title">Cadangan & Pemulihan (JSON)</h3>
          <p className="settings-desc">
            Ekspor tautan untuk mencadangkan atau memindahkan ke perangkat lain. Saat mengimpor,
            kamu akan diminta konfirmasi sebelum data yang ada ditimpa.
          </p>
          <div className="settings-btn-group">
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={16} />
              <span>Ekspor JSON</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} />
              <span>Impor JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              style={{ display: 'none' }}
              aria-label="Pilih file JSON untuk diimpor"
            />
          </div>
          {importError && (
            <div className="error-banner" role="alert">
              {importError}
            </div>
          )}
        </div>

        <div className="settings-section">
          <h3 className="settings-section-title">Zona Berbahaya</h3>
          <p className="settings-desc">
            Hapus semua {links.length} tautan yang tersimpan di browser ini secara permanen.
          </p>
          <button
            type="button"
            className="btn btn-danger-outline"
            disabled={links.length === 0}
            style={links.length === 0 ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
            onClick={onRequestDeleteAll}
          >
            <Trash2 size={16} />
            <span>Hapus Semua Tautan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
