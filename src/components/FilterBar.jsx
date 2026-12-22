import { Star } from 'lucide-react';
import { FILTER_ALL, FILTER_FAVORITES } from '../constants';

export default function FilterBar({
  categories,
  activeFilter,
  onFilterChange,
  totalCount,
  filteredCount,
  favoriteCount,
}) {
  return (
    <div className="filter-bar">
      <div className="filter-pills" role="tablist" aria-label="Filter kategori tautan">
        <button
          type="button"
          role="tab"
          aria-selected={activeFilter === FILTER_ALL}
          className={`pill ${activeFilter === FILTER_ALL ? 'active' : ''}`}
          onClick={() => onFilterChange(FILTER_ALL)}
        >
          Semua ({totalCount})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeFilter === FILTER_FAVORITES}
          className={`pill pill-fav ${activeFilter === FILTER_FAVORITES ? 'active' : ''}`}
          onClick={() => onFilterChange(FILTER_FAVORITES)}
        >
          <Star size={13} fill={activeFilter === FILTER_FAVORITES ? 'currentColor' : 'none'} />
          Favorit ({favoriteCount})
        </button>

        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={activeFilter === cat}
            className={`pill ${activeFilter === cat ? 'active' : ''}`}
            onClick={() => onFilterChange(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <span className="filter-meta">
        Menampilkan {filteredCount} dari {totalCount} tautan
      </span>
    </div>
  );
}
