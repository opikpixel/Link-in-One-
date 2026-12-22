import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { DEFAULT_CATEGORIES } from '../constants';
import { validateUrl } from '../utils/url';

const CUSTOM_OPTION = '__CUSTOM__';

export default function LinkModal({ isOpen, editingLink, categories, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [categorySelect, setCategorySelect] = useState(DEFAULT_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [note, setNote] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [errors, setErrors] = useState({});

  const titleInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingLink) {
      setTitle(editingLink.title || '');
      setUrl(editingLink.url || '');
      if (categories.includes(editingLink.category)) {
        setCategorySelect(editingLink.category);
        setCustomCategory('');
      } else {
        setCategorySelect(CUSTOM_OPTION);
        setCustomCategory(editingLink.category || '');
      }
      setNote(editingLink.note || '');
      setIsFavorite(Boolean(editingLink.isFavorite));
    } else {
      setTitle('');
      setUrl('');
      setCategorySelect(DEFAULT_CATEGORIES[0]);
      setCustomCategory('');
      setNote('');
      setIsFavorite(false);
    }
    setErrors({});

    const timer = setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);
    return () => clearTimeout(timer);
  }, [isOpen, editingLink, categories]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      nextErrors.title = 'Nama atau judul tautan wajib diisi.';
    }

    const urlResult = validateUrl(url);
    if (!urlResult.valid) {
      nextErrors.url = urlResult.error;
    }

    let finalCategory = categorySelect;
    if (categorySelect === CUSTOM_OPTION) {
      const cleanCustom = customCategory.trim();
      if (!cleanCustom) {
        nextErrors.category = 'Masukkan nama kategori baru.';
      } else {
        finalCategory = cleanCustom;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      id: editingLink?.id,
      title: cleanTitle,
      url: urlResult.url,
      category: finalCategory,
      note: note.trim(),
      isFavorite,
      isCustomCategory: categorySelect === CUSTOM_OPTION,
    });
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="link-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="link-modal-title" className="modal-title">
            {editingLink ? 'Edit Tautan' : 'Tambah Tautan Baru'}
          </h2>
          <button
            type="button"
            className="btn-icon-sm"
            onClick={onClose}
            aria-label="Tutup dialog"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="link-title" className="form-label">
              Nama / Judul
            </label>
            <input
              ref={titleInputRef}
              id="link-title"
              type="text"
              className={`form-input ${errors.title ? 'invalid' : ''}`}
              placeholder="Contoh: Dokumentasi React"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="link-url" className="form-label">
              URL
            </label>
            <input
              id="link-url"
              type="text"
              inputMode="url"
              className={`form-input ${errors.url ? 'invalid' : ''}`}
              placeholder="contoh.com atau https://contoh.com"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (errors.url) setErrors((prev) => ({ ...prev, url: '' }));
              }}
            />
            {errors.url ? (
              <span className="form-error">{errors.url}</span>
            ) : (
              <span className="form-hint">
                Protokol https:// ditambahkan otomatis jika tidak ditulis.
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="link-category" className="form-label">
              Kategori
            </label>
            <select
              id="link-category"
              className="form-select"
              value={categorySelect}
              onChange={(e) => {
                setCategorySelect(e.target.value);
                if (errors.category) setErrors((prev) => ({ ...prev, category: '' }));
              }}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value={CUSTOM_OPTION}>+ Buat kategori baru...</option>
            </select>
          </div>

          {categorySelect === CUSTOM_OPTION && (
            <div className="form-group">
              <label htmlFor="link-custom-category" className="form-label">
                Nama Kategori Baru
              </label>
              <input
                id="link-custom-category"
                type="text"
                className={`form-input ${errors.category ? 'invalid' : ''}`}
                placeholder="Contoh: Referensi Desain"
                value={customCategory}
                onChange={(e) => {
                  setCustomCategory(e.target.value);
                  if (errors.category) setErrors((prev) => ({ ...prev, category: '' }));
                }}
              />
              {errors.category && <span className="form-error">{errors.category}</span>}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="link-note" className="form-label">
              Catatan <span className="form-optional">(opsional)</span>
            </label>
            <textarea
              id="link-note"
              className="form-textarea"
              placeholder="Catatan singkat tentang tautan ini..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isFavorite}
              onChange={(e) => setIsFavorite(e.target.checked)}
            />
            <span>Tandai sebagai favorit</span>
          </label>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn btn-primary">
              {editingLink ? 'Simpan Perubahan' : 'Simpan Tautan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
