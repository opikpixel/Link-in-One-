import { Bookmark, Plus, SearchX } from 'lucide-react';

export default function EmptyState({ hasLinks, onOpenAdd, onResetFilter }) {
  if (hasLinks) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <SearchX size={26} />
        </div>
        <h2 className="empty-title">Tidak ada tautan yang cocok</h2>
        <p className="empty-desc">
          Coba gunakan kata kunci lain atau pilih kategori &ldquo;Semua&rdquo; untuk melihat seluruh
          tautanmu.
        </p>
        <button type="button" className="btn btn-secondary" onClick={onResetFilter}>
          Tampilkan Semua Tautan
        </button>
      </div>
    );
  }

  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        <Bookmark size={26} />
      </div>
      <h2 className="empty-title">Belum ada tautan. Tambahkan tautan pertamamu.</h2>
      <p className="empty-desc">
        Simpan situs favorit, referensi belajar, atau alat kerja agar mudah diakses kembali dalam
        satu tempat.
      </p>
      <button type="button" className="btn btn-primary" onClick={onOpenAdd}>
        <Plus size={18} />
        <span>Tambah Tautan Pertama</span>
      </button>
    </div>
  );
}
