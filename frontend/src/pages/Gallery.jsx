import { useContent } from '../context/ContentContext.jsx';
import { API_URL } from '../api.js';
import useReveal from '../hooks/useReveal.js';
import { useState } from 'react';

const FALLBACK = 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=70';
function resolve(src) {
  if (!src || typeof src !== 'string') return FALLBACK;
  return src.startsWith('http') ? src : `${API_URL}${src}`;
}

export default function Gallery() {
  const { data } = useContent();
  const items = data.gallery || [];
  const [filter, setFilter] = useState('all');
  const [lightbox, setLightbox] = useState(null);
  const cats = ['all', 'bore-wells', 'blankets', 'children', 'bibles', 'sewing', 'church-work', 'conference'];
  const filtered = filter === 'all' ? items : items.filter(g => g.category === filter);
  useReveal([data, filter]);

  return <>
    <section className="hero"><div className="container"><p className="eyebrow">Gallery — Moments of service & dignity</p><h1>See love in action across South India.</h1><p className="lead">Bore wells, blanket outreaches, Bible gifts, sewing machines, village churches & conferences. Click any image to view. Every image editable from admin.</p></div></section>
    <section className="section"><div className="container">
      <div className="filter-tabs" role="tablist">
        {cats.map(c => <button key={c} role="tab" aria-selected={filter === c} className={filter === c ? 'active' : ''} onClick={() => setFilter(c)}>{c === 'all' ? 'All' : c.replace(/-/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase())}</button>)}
      </div>
      <div className="gallery-grid">
        {filtered.map((g, i) => <figure key={i} className="gallery-item reveal visible" onClick={() => setLightbox(g)}>
          <img src={resolve(g.src)} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }} alt={g.alt || 'ministry gallery'} loading="lazy" />
        </figure>)}
      </div>
      {!filtered.length && <p className="small-note">No images in this category yet.</p>}
    </div></section>
    <div className={`lightbox ${lightbox ? 'open' : ''}`} onClick={e => e.target.classList.contains('lightbox') && setLightbox(null)}>
      <button className="icon-btn close-lightbox" onClick={() => setLightbox(null)} aria-label="Close image">✕</button>
      {lightbox && <img src={resolve(lightbox.src)} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }} alt={lightbox.alt || 'gallery preview'} />}
    </div>
  </>;
}
