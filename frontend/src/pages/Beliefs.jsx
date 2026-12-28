import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import useReveal from '../hooks/useReveal.js';

export default function Beliefs() {
  const { data } = useContent();
  const beliefs = data.beliefs || [];
  useReveal([data]);
  return <>
    <section className="hero"><div className="container">
      <p className="eyebrow">What We Believe — Core Beliefs and Values</p>
      <h1>Rooted in the timeless wisdom of the Bible.</h1>
      <p className="lead">Our guiding principles shape every well we drill, every Bible we give, every widow we equip. Faith-based philosophy for ministry & life.</p>
    </div></section>
    <section className="section"><div className="container grid grid-2" style={beliefs.length === 1 ? { gridTemplateColumns: '1fr', maxWidth: 860 } : undefined}>
      {beliefs.length ? beliefs.map((b, i) => <div key={i} className="card reveal">
        <p className="eyebrow">{String(i + 1).padStart(2, '0')}</p>
        <h3>{(b.title || '').trim()}</h3>
        {b.verse && b.verse.trim() && <p style={{ fontSize: '14px', color: '#5a4310', background: 'var(--gold-soft)', border: '1px solid var(--gold-border)', borderRadius: 4, padding: '8px 12px' }}>{b.verse}</p>}
        <p className="small-note" style={{ marginTop: 8, whiteSpace: 'pre-line' }}>{(b.desc || '').replace(/\u200b/g, '').replace(/\n{3,}/g, '\n\n').trim()}</p>
      </div>) : <p className="small-note">Beliefs loading… publish from Admin → Content → Beliefs.</p>}
    </div></section>
    <section className="section"><div className="container">
      <div className="card reveal" style={{ textAlign: 'center', padding: 24 }}>
        <p className="eyebrow">Join us</p>
        <h2>Come find out how you can be part of this vision.</h2>
        <p className="small-note">Plan your first visit by emailing <a href="mailto:dwellforchrist@gmail.com" style={{ color: 'var(--green)', fontWeight: 700 }}>dwellforchrist@gmail.com</a></p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 10, flexWrap: 'wrap' }}>
          <Link className="btn btn-primary" to="/vision">Read Our Vision</Link>
          <Link className="btn" to="/contact">Contact Us</Link>
        </div>
      </div>
    </div></section>
  </>;
}
