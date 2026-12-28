import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import useReveal from '../hooks/useReveal.js';
import { imgUrl, hideBroken } from '../utils/img.js';

export default function Programs() {
  const { data } = useContent();
  const programs = data.programs || [];
  const pp = data.pages?.programs || {};
  const location = useLocation();
  useReveal([data]);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      const t = setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => clearTimeout(t);
    }
  }, [location.hash]);

  return <>
    <section className="hero"><div className="container">
      {pp.eyebrow && <p className="eyebrow">{pp.eyebrow}</p>}
      {pp.title && <h1>{pp.title}</h1>}
      {pp.lead && <p className="lead">{pp.lead}</p>}
    </div></section>
    <section className="section"><div className="container grid grid-2">
      {programs.length ? programs.map(p => <article key={p.key} id={p.key} className="card reveal" style={{ scrollMarginTop: 90 }}>
        <div className="program-icon">{p.icon}</div>
        <h2>{p.title}</h2>
        {(p.date || p.time) && <p className="small-note" style={{ margin: '4px 0', color: 'var(--green)', fontWeight: 700 }}>{p.date || 'Date TBA'}{p.time ? ` · ${p.time}` : ''}</p>}
        <p className="small-note">{p.description}</p>
        {p.image && <img src={imgUrl(p.image)} onError={hideBroken} alt={p.title || ''} style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 12, marginTop: 10, border: '1px solid var(--border)' }} />}
        {pp.detailLearnMore && <Link to={`/programs/${p.key}`} className="small-note" style={{ color: 'var(--green)', fontWeight: 700, marginTop: 8, display: 'inline-block' }}>{pp.detailLearnMore}</Link>}
      </article>) : (pp.empty ? <p className="small-note">{pp.empty}</p> : null)}
    </div></section>
    {(pp.ctaTitle || pp.ctaText) && (
      <section className="section"><div className="container">
        <div className="card reveal" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            {pp.ctaTitle && <h3 style={{ margin: 0 }}>{pp.ctaTitle}</h3>}
            {pp.ctaText && <p className="small-note">{pp.ctaText}</p>}
          </div>
        </div>
      </div></section>
    )}
  </>;
}
