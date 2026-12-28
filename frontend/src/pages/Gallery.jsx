import { useContent } from '../context/ContentContext.jsx';
import useReveal from '../hooks/useReveal.js';
import { useState } from 'react';
import { imgUrl, hideBroken } from '../utils/img.js';

export default function Gallery() {
  const { data } = useContent();
  const items = (data.gallery || []).filter(g => g && g.src);
  const pg = data.pages?.gallery || {};
  const [filter, setFilter] = useState('all');
  const [lightbox, setLightbox] = useState(null);
  const cats = ['all', ...Array.from(new Set(items.map(g => g.category).filter(Boolean)))];
  const filtered = filter === 'all' ? items : items.filter(g => g.category === filter);
  useReveal([data, filter]);

  return <>
    <section className="hero"><div className="container">
      {pg.eyebrow && <p className="eyebrow">{pg.eyebrow}</p>}
      {pg.title && <h1>{pg.title}</h1>}
      {pg.lead && <p className="lead">{pg.lead}</p>}
    </div></section>
    <section className="section"><div className="container">
      {cats.length > 1 && (
        <div className="filter-tabs" role="tablist">
          {cats.map(c => <button key={c} role="tab" aria-selected={filter === c} className={filter === c ? 'active' : ''} onClick={() => setFilter(c)}>{c === 'all' ? 'All' : c.replace(/-/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase())}</button>)}
        </div>
      )}
      <div className="gallery-grid">
        {filtered.map((g, i) => <figure key={i} className="gallery-item reveal visible" onClick={() => setLightbox(g)}>
          <img src={imgUrl(g.src)} onError={hideBroken} alt={g.alt || ''} loading="lazy" />
        </figure>)}
      </div>
      {!filtered.length && pg.empty && <p className="small-note">{pg.empty}</p>}
    </div></section>
    <div className={`lightbox ${lightbox ? 'open' : ''}`} onClick={e => e.target.classList.contains('lightbox') && setLightbox(null)}>
      <button className="icon-btn close-lightbox" onClick={() => setLightbox(null)} aria-label="Close image">✕</button>
      {lightbox && lightbox.src && <img src={imgUrl(lightbox.src)} onError={hideBroken} alt={lightbox.alt || ''} />}
    </div>
  </>;
}
