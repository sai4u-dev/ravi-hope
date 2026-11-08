import { useContent } from '../context/ContentContext.jsx';
import { Link } from 'react-router-dom';
import useReveal from '../hooks/useReveal.js';

export default function News() {
  const { data } = useContent();
  const news = data.news || [];
  const faqs = data.faqs || [];
  useReveal([data]);
  return <>
    <section className="hero"><div className="container"><p className="eyebrow">Updates — News, reports & prayer letters</p><h1>Stewardship means honest, timely stories.</h1><p className="lead">Wells dedicated, blankets shared, pastors united — follow the fruit of your prayers and gifts.</p></div></section>
    <section className="section"><div className="container grid grid-3">
      {news.length ? news.map((n, i) => <article key={i} className="card reveal"><span className="badge">{n.type} • {n.date}</span><h3 style={{ marginTop: 8 }}>{n.title}</h3><p className="small-note">{n.excerpt}</p><Link to="/contact" className="small-note" style={{ color: 'var(--green)', fontWeight: 700 }}>Ask about this →</Link></article>) : <p className="small-note">No news yet. Publish from Admin → Content → News.</p>}
    </div></section>
    <section className="section"><div className="container">
      <h2>Frequently asked</h2>
      <p className="small-note">Mail gifts to: Dwell for Christ, Pathamaguluru, Prakasam District, AP 523302. Call {data.org?.phone}.</p>
      <div style={{ maxWidth: 760, marginTop: 10 }}>
        {faqs.length ? faqs.map((f, i) => <details key={i} className="card reveal" style={{ marginBottom: 10 }}><summary style={{ fontWeight: 700, cursor: 'pointer' }}>{f.q}</summary><p className="small-note" style={{ marginTop: 8 }}>{f.a}</p></details>) : <p className="small-note">FAQs loading…</p>}
      </div>
    </div></section>
  </>;
}
