import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_CATEGORIES, FILTER_ALL, FILTER_FAVORITES } from './constants';
import {
  loadCustomCategories,
  loadLinks,
  loadTheme,
  saveCustomCategories,
  saveLinks,
  saveTheme,
} from './utils/storage';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import LinkCard from './components/LinkCard';
import LinkModal from './components/LinkModal';
import SettingsModal from './components/SettingsModal';
import ConfirmDialog from './components/ConfirmDialog';
import EmptyState from './components/EmptyState';
import Toast from './components/Toast';

export default function App() {
  const [links, setLinks] = useState(() => loadLinks());
  const [customCategories, setCustomCategories] = useState(() => loadCustomCategories());
  const [theme, setTheme] = useState(() => loadTheme());

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState(FILTER_ALL);

  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [confirmState, setConfirmState] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  useEffect(() => {
    saveLinks(links);
  }, [links]);

  useEffect(() => {
    saveCustomCategories(customCategories);
  }, [customCategories]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const categories = useMemo(() => {
    const merged = new Set([...DEFAULT_CATEGORIES, ...customCategories]);
    links.forEach((l) => {
      if (l.category && l.category.trim()) merged.add(l.category.trim());
    });
    return Array.from(merged);
  }, [customCategories, links]);

  const favoriteCount = useMemo(
    () => links.filter((l) => l.isFavorite).length,
    [links],
  );

  const filteredLinks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return links
      .filter((link) => {
        if (activeFilter === FILTER_FAVORITES && !link.isFavorite) return false;
        if (
          activeFilter !== FILTER_ALL &&
          activeFilter !== FILTER_FAVORITES &&
          link.category !== activeFilter
        ) {
          return false;
        }

        if (!query) return true;
        return (
          link.title.toLowerCase().includes(query) ||
          link.url.toLowerCase().includes(query) ||
          (link.note || '').toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [links, activeFilter, searchQuery]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleOpenAdd = () => {
    setEditingLink(null);
    setIsLinkModalOpen(true);
  };

  const handleOpenEdit = (link) => {
    setEditingLink(link);
    setIsLinkModalOpen(true);
  };

  const handleSaveLink = (payload) => {
    if (payload.isCustomCategory && !DEFAULT_CATEGORIES.includes(payload.category)) {
      setCustomCategories((prev) =>
        prev.includes(payload.category) ? prev : [...prev, payload.category],
      );
    }

    if (payload.id) {
      setLinks((prev) =>
        prev.map((item) =>
          item.id === payload.id
            ? {
                ...item,
                title: payload.title,
                url: payload.url,
                category: payload.category,
                note: payload.note,
                isFavorite: payload.isFavorite,
              }
            : item,
        ),
      );
      notify('Tautan berhasil diperbarui.');
    } else {
      const newLink = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        title: payload.title,
        url: payload.url,
        category: payload.category,
        note: payload.note,
        isFavorite: payload.isFavorite,
        createdAt: new Date().toISOString(),
      };
      setLinks((prev) => [newLink, ...prev]);
      notify('Tautan berhasil ditambahkan.');
    }

    setIsLinkModalOpen(false);
    setEditingLink(null);
  };

  const handleToggleFavorite = (id) => {
    setLinks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item,
      ),
    );
  };

  const handleRequestDeleteLink = (link) => {
    setConfirmState({
      title: 'Hapus Tautan?',
      message: `Tautan "${link.title}" akan dihapus dari daftar ini.`,
      confirmLabel: 'Hapus',
      variant: 'danger',
      onConfirm: () => {
        setLinks((prev) => prev.filter((item) => item.id !== link.id));
        setConfirmState(null);
        notify('Tautan berhasil dihapus.');
      },
    });
  };

  const handleRequestDeleteAll = () => {
    setIsSettingsOpen(false);
    setConfirmState({
      title: 'Hapus Semua Tautan?',
      message: `Semua ${links.length} tautan yang tersimpan akan dihapus secara permanen dari browser ini. Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Hapus Semua',
      variant: 'danger',
      onConfirm: () => {
        setLinks([]);
        setActiveFilter(FILTER_ALL);
        setSearchQuery('');
        setConfirmState(null);
        notify('Semua tautan telah dihapus.');
      },
    });
  };

  const handleRequestImport = (importedLinks, skippedCount) => {
    const applyImport = () => {
      setLinks(importedLinks);
      const newCustom = importedLinks
        .map((l) => l.category)
        .filter((c) => c && !DEFAULT_CATEGORIES.includes(c));
      setCustomCategories(Array.from(new Set(newCustom)));
      setActiveFilter(FILTER_ALL);
      setSearchQuery('');
      setConfirmState(null);
      setIsSettingsOpen(false);

      const skippedMsg =
        skippedCount > 0 ? ` (${skippedCount} entri tidak valid dilewati)` : '';
      notify(`Berhasil mengimpor ${importedLinks.length} tautan${skippedMsg}.`);
    };

    if (links.length === 0) {
      applyImport();
      return;
    }

    setIsSettingsOpen(false);
    setConfirmState({
      title: 'Timpa Data yang Ada?',
      message: `File berisi ${importedLinks.length} tautan valid${
        skippedCount > 0 ? ` (${skippedCount} tidak valid dilewati)` : ''
      }. Melanjutkan akan mengganti ${links.length} tautan yang saat ini tersimpan.`,
      confirmLabel: 'Ya, Timpa Data',
      variant: 'primary',
      onConfirm: applyImport,
    });
  };

  const handleResetFilter = () => {
    setSearchQuery('');
    setActiveFilter(FILTER_ALL);
  };

  return (
    <div className="app-shell">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAdd={handleOpenAdd}
        onOpenSettings={() => setIsSettingsOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="app-main">
        <div className="container">
          <FilterBar
            categories={categories}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            totalCount={links.length}
            filteredCount={filteredLinks.length}
            favoriteCount={favoriteCount}
          />

          {filteredLinks.length > 0 ? (
            <section className="links-grid" aria-label="Daftar tautan tersimpan">
              {filteredLinks.map((link) => (
                <LinkCard
                  key={link.id}
                  link={link}
                  onToggleFavorite={handleToggleFavorite}
                  onEdit={handleOpenEdit}
                  onDelete={handleRequestDeleteLink}
                />
              ))}
            </section>
          ) : (
            <EmptyState
              hasLinks={links.length > 0}
              onOpenAdd={handleOpenAdd}
              onResetFilter={handleResetFilter}
            />
          )}
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          Link in One — Disimpan secara lokal di browser ini tanpa akun atau server.
        </div>
      </footer>

      <LinkModal
        isOpen={isLinkModalOpen}
        editingLink={editingLink}
        categories={categories}
        onClose={() => {
          setIsLinkModalOpen(false);
          setEditingLink(null);
        }}
        onSave={handleSaveLink}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        links={links}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onClose={() => setIsSettingsOpen(false)}
        onRequestImport={handleRequestImport}
        onRequestDeleteAll={handleRequestDeleteAll}
        onNotify={notify}
      />

      <ConfirmDialog
        isOpen={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel={confirmState?.confirmLabel}
        variant={confirmState?.variant}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />

      <Toast toast={toast} />
    </div>
  );
}
