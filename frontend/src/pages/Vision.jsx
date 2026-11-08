import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import useReveal from '../hooks/useReveal.js';

export default function Vision() {
  const { data } = useContent();
  const v = data.vision || {};
  const paras = v.paragraphs || [];
  useReveal([data]);
  return <>
    <section className="hero"><div className="container">
      <p className="eyebrow">Our Vision — What We Do</p>
      <h1>{v.title || 'What We Do'}</h1>
      <p className="lead">{v.intro || 'Sharing the Gospel and serving the poor across South India.'}</p>
      <div style={{ marginTop: 10 }}>
        {(v.verses || []).map((vs, i) => <span key={i} className="verse-chip">📖 {vs}</span>)}
      </div>
    </div></section>
    <section className="section"><div className="container grid grid-2">
      <div className="card reveal" style={{ alignSelf: 'start' }}>
        <h2>The Call</h2>
        {paras.length ? paras.slice(0, 3).map((p, i) => <p key={i}>{p}</p>) : <p className="small-note">Vision text loading…</p>}
        <div className="scripture-box">“Our love stems from the fact that God loved us first.” — 1 John 4:19</div>
      </div>
      <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
        <div className="card reveal">
          <h2>Serving the Least</h2>
          {paras.length > 3 ? paras.slice(3).map((p, i) => <p key={i}>{p}</p>) : <p className="small-note">More vision details loading…</p>}
          <div className="scripture-box" style={{ marginTop: 8 }}>“Whatever you did for the least... you did for me.” — Matthew 25:40</div>
        </div>
        <div className="card reveal" style={{ background: 'var(--green)', color: '#fff', borderColor: 'var(--green)' }}>
          <h3 style={{ color: '#fff' }}>{v.invitationTitle || 'An Invitation'}</h3>
          <p style={{ opacity: .93 }}>{v.invitationText || 'Join us in prayer and giving.'}</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            <Link className="btn" style={{ background: '#fff', color: 'var(--green)' }} to="/donate">Support the Vision</Link>
            <Link className="btn" style={{ background: 'transparent', color: '#fff', borderColor: '#fff' }} to="/contact">Email Us</Link>
          </div>
        </div>
      </div>
    </div></section>
  </>;
}
