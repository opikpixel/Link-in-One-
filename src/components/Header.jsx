import { Link2, Moon, Plus, Search, Settings, Sun, X } from 'lucide-react';

export default function Header({
  searchQuery,
  onSearchChange,
  onOpenAdd,
  onOpenSettings,
  theme,
  onToggleTheme,
}) {
  return (
    <header className="app-header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <Link2 size={20} strokeWidth={2.2} />
          </div>
          <div className="brand-text">
            <span className="brand-name">Link in One</span>
            <span className="brand-tagline">Tautan pribadi dalam satu tempat</span>
          </div>
        </div>

        <div className="search-wrap" role="search">
          <Search size={16} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Cari judul, URL, atau catatan..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Cari tautan berdasarkan judul, URL, atau catatan"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Hapus pencarian"
              title="Hapus pencarian"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn-icon"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
            title={theme === 'dark' ? 'Tema terang' : 'Tema gelap'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            className="btn-icon"
            onClick={onOpenSettings}
            aria-label="Buka pengaturan dan cadangan data"
            title="Pengaturan"
          >
            <Settings size={18} />
          </button>

          <button type="button" className="btn btn-primary" onClick={onOpenAdd}>
            <Plus size={18} />
            <span className="btn-add-label">Tambah Tautan</span>
          </button>
        </div>
      </div>
    </header>
  );
}
