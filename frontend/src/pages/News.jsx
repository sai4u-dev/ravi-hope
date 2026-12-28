import { useContent } from '../context/ContentContext.jsx';
import { Link } from 'react-router-dom';
import useReveal from '../hooks/useReveal.js';

export default function News() {
  const { data } = useContent();
  const news = data.news || [];
  const faqs = data.faqs || [];
  const pn = data.pages?.news || {};
  const org = data.org || {};
  useReveal([data]);
  return <>
    <section className="hero"><div className="container">
      {pn.eyebrow && <p className="eyebrow">{pn.eyebrow}</p>}
      {pn.title && <h1>{pn.title}</h1>}
      {pn.lead && <p className="lead">{pn.lead}</p>}
    </div></section>
    <section className="section"><div className="container grid grid-3">
      {news.length ? news.map((n, i) => <article key={i} className="card reveal"><span className="badge">{n.type} • {n.date}</span><h3 style={{ marginTop: 8 }}>{n.title}</h3><p className="small-note">{n.excerpt}</p>{pn.readMore && <Link to="/contact" className="small-note" style={{ color: 'var(--green)', fontWeight: 700 }}>{pn.readMore}</Link>}</article>) : (pn.empty ? <p className="small-note">{pn.empty}</p> : null)}
    </div></section>
    <section className="section"><div className="container">
      {pn.faqsTitle && <h2>{pn.faqsTitle}</h2>}
      {(pn.faqsNote || org.address || org.phone) && (
        <p className="small-note">
          {pn.faqsNote} {org.address}{org.phone ? ` · ${org.phone}` : ''}
        </p>
      )}
      <div style={{ maxWidth: 760, marginTop: 10 }}>
        {faqs.length ? faqs.map((f, i) => <details key={i} className="card reveal" style={{ marginBottom: 10 }}><summary style={{ fontWeight: 700, cursor: 'pointer' }}>{f.q}</summary><p className="small-note" style={{ marginTop: 8 }}>{f.a}</p></details>) : (pn.faqsEmpty ? <p className="small-note">{pn.faqsEmpty}</p> : null)}
      </div>
    </div></section>
  </>;
}
