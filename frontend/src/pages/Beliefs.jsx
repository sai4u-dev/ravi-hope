import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import useReveal from '../hooks/useReveal.js';

export default function Beliefs() {
  const { data } = useContent();
  const beliefs = data.beliefs || [];
  const pb = data.pages?.beliefs || {};
  const org = data.org || {};
  const contactEmail = org.email2 || org.email || '';
  useReveal([data]);
  return <>
    <section className="hero"><div className="container">
      {pb.eyebrow && <p className="eyebrow">{pb.eyebrow}</p>}
      {pb.title && <h1>{pb.title}</h1>}
      {pb.lead && <p className="lead">{pb.lead}</p>}
    </div></section>
    <section className="section"><div className="container grid grid-2" style={beliefs.length === 1 ? { gridTemplateColumns: '1fr', maxWidth: 860 } : undefined}>
      {beliefs.length ? beliefs.map((b, i) => <div key={i} className="card reveal">
        <p className="eyebrow">{String(i + 1).padStart(2, '0')}</p>
        <h3>{(b.title || '').trim()}</h3>
        {b.verse && b.verse.trim() && <p style={{ fontSize: '14px', color: '#5a4310', background: 'var(--gold-soft)', border: '1px solid var(--gold-border)', borderRadius: 4, padding: '8px 12px' }}>{b.verse}</p>}
        <p className="small-note" style={{ marginTop: 8, whiteSpace: 'pre-line' }}>{(b.desc || '').replace(/\u200b/g, '').replace(/\n{3,}/g, '\n\n').trim()}</p>
      </div>) : (pb.empty ? <p className="small-note">{pb.empty}</p> : null)}
    </div></section>
    {(pb.joinTitle || pb.joinText || pb.joinButtonVision || pb.joinButtonContact) && (
      <section className="section"><div className="container">
        <div className="card reveal" style={{ textAlign: 'center', padding: 24 }}>
          {pb.joinEyebrow && <p className="eyebrow">{pb.joinEyebrow}</p>}
          {pb.joinTitle && <h2>{pb.joinTitle}</h2>}
          {(pb.joinText || contactEmail) && (
            <p className="small-note">
              {pb.joinText}{' '}
              {contactEmail && <a href={`mailto:${contactEmail}`} style={{ color: 'var(--green)', fontWeight: 700 }}>{contactEmail}</a>}
            </p>
          )}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 10, flexWrap: 'wrap' }}>
            {pb.joinButtonVision && <Link className="btn btn-primary" to="/vision">{pb.joinButtonVision}</Link>}
            {pb.joinButtonContact && <Link className="btn" to="/contact">{pb.joinButtonContact}</Link>}
          </div>
        </div>
      </div></section>
    )}
  </>;
}
