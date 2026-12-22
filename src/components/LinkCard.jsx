import { useState } from 'react';
import { ExternalLink, Globe, Pencil, Star, Trash2 } from 'lucide-react';
import { getDomain, getFaviconUrl } from '../utils/url';
import { formatDateAdded, formatFullDate } from '../utils/date';

export default function LinkCard({ link, onToggleFavorite, onEdit, onDelete }) {
  const [faviconError, setFaviconError] = useState(false);
  const domain = getDomain(link.url);
  const faviconUrl = getFaviconUrl(link.url);

  return (
    <article className="link-card">
      <div className="card-top">
        <div className="favicon-box" aria-hidden="true">
          {faviconUrl && !faviconError ? (
            <img
              src={faviconUrl}
              alt=""
              className="favicon-img"
              loading="lazy"
              onError={() => setFaviconError(true)}
            />
          ) : (
            <Globe size={20} />
          )}
        </div>

        <div className="card-heading">
          <h3 className="card-title" title={link.title}>
            {link.title}
          </h3>
          <span className="card-domain" title={link.url}>
            {domain}
          </span>
        </div>

        <button
          type="button"
          className={`fav-btn ${link.isFavorite ? 'is-fav' : ''}`}
          onClick={() => onToggleFavorite(link.id)}
          aria-label={link.isFavorite ? 'Hapus dari favorit' : 'Tandai sebagai favorit'}
          aria-pressed={link.isFavorite}
          title={link.isFavorite ? 'Hapus dari favorit' : 'Tandai favorit'}
        >
          <Star size={17} fill={link.isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      {link.note && <p className="card-note">{link.note}</p>}

      <div className="card-meta-row">
        <span className="category-badge">{link.category}</span>
        <span className="date-text" title={`Ditambahkan: ${formatFullDate(link.createdAt)}`}>
          {formatDateAdded(link.createdAt)}
        </span>
      </div>

      <div className="card-actions">
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="card-open-btn"
          aria-label={`Buka ${link.title} di tab baru`}
        >
          <ExternalLink size={15} />
          <span>Buka Tautan</span>
        </a>

        <button
          type="button"
          className="btn-icon-sm"
          onClick={() => onEdit(link)}
          aria-label={`Edit tautan ${link.title}`}
          title="Edit tautan"
        >
          <Pencil size={15} />
        </button>

        <button
          type="button"
          className="btn-icon-sm delete"
          onClick={() => onDelete(link)}
          aria-label={`Hapus tautan ${link.title}`}
          title="Hapus tautan"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  );
}
