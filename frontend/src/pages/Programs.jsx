import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import { API_URL } from '../api.js';
import useReveal from '../hooks/useReveal.js';

const FALLBACK = 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=70';
function resolve(src) {
  if (!src || typeof src !== 'string') return FALLBACK;
  return src.startsWith('http') ? src : `${API_URL}${src}`;
}

export default function Programs() {
  const { data } = useContent();
  const programs = data.programs || [];
  const location = useLocation();
  useReveal([data]);

  // Scroll to ministry card when arriving via /programs#key (fixes hash links appearing broken)
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      // wait a tick for reveal/paint
      const t = setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => clearTimeout(t);
    }
  }, [location.hash]);

  return <>
    <section className="hero"><div className="container"><p className="eyebrow">Ministries — Seven expressions of love</p><h1>From wells to Bibles to widows: practical gospel.</h1><p className="lead">Each ministry serves poor churches & villages in Andhra Pradesh — spiritually and morally strengthening where the Gospel is not known.</p></div></section>
    <section className="section"><div className="container grid grid-2">
      {programs.length ? programs.map(p => <article key={p.key} id={p.key} className="card reveal" style={{ scrollMarginTop: 90 }}>
        <div className="program-icon">{p.icon}</div>
        <h2>{p.title}</h2>
        {(p.date || p.time) && <p className="small-note" style={{ margin: '4px 0', color: 'var(--green)', fontWeight: 700 }}>{p.date || 'Date TBA'}{p.time ? ` · ${p.time}` : ''}</p>}
        <p className="small-note">{p.description}</p>
        {p.image && <img src={resolve(p.image)} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }} alt={p.title} style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 12, marginTop: 10, border: '1px solid var(--border)' }} />}
        <div style={{ marginTop: 10 }}><Link className="btn btn-primary" to={`/donate?purpose=${encodeURIComponent(p.title)}`}>Sponsor {p.title} →</Link></div>
      </article>) : <p className="small-note">Ministries loading… if empty, publish from Admin → Content → Programs.</p>}
    </div></section>
    <section className="section"><div className="container">
      <div className="card reveal" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div><h3 style={{ margin: 0 }}>Ready to fund hope?</h3><p className="small-note">Choose Bore Wells, Blankets, Children, Bibles, Sewing Machines, Church Work or Bible Conference on the donation page.</p></div>
        <Link className="btn btn-primary" to="/donate">Donate to a Ministry →</Link>
      </div>
    </div></section>
  </>;
}
