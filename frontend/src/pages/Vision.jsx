import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import useReveal from '../hooks/useReveal.js';

export default function Vision() {
  const { data } = useContent();
  const v = data.vision || {};
  const pv = data.pages?.vision || {};
  const paras = v.paragraphs || [];
  useReveal([data]);
  return <>
    <section className="hero"><div className="container">
      {pv.eyebrow && <p className="eyebrow">{pv.eyebrow}</p>}
      {v.title && <h1>{v.title}</h1>}
      {v.intro && <p className="lead">{v.intro}</p>}
      {(v.verses || []).length > 0 && (
        <div style={{ marginTop: 10 }}>
          {(v.verses || []).map((vs, i) => <span key={i} className="verse-chip">{vs}</span>)}
        </div>
      )}
    </div></section>
    <section className="section"><div className="container grid grid-2">
      <div className="card reveal" style={{ alignSelf: 'start' }}>
        {pv.callTitle && <h2>{pv.callTitle}</h2>}
        {paras.length ? paras.slice(0, 3).map((p, i) => <p key={i}>{p}</p>) : (pv.empty ? <p className="small-note">{pv.empty}</p> : null)}
        {pv.callScripture && <div className="scripture-box">{pv.callScripture}</div>}
      </div>
      <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
        <div className="card reveal">
          {pv.leastTitle && <h2>{pv.leastTitle}</h2>}
          {paras.length > 3 ? paras.slice(3).map((p, i) => <p key={i}>{p}</p>) : (paras.length <= 3 && pv.empty ? <p className="small-note">{pv.empty}</p> : null)}
          {pv.leastScripture && <div className="scripture-box" style={{ marginTop: 8 }}>{pv.leastScripture}</div>}
        </div>
        {(v.invitationTitle || v.invitationText || pv.inviteButton) && (
          <div className="card reveal" style={{ background: 'var(--green)', color: '#fff', borderColor: 'var(--green)' }}>
            {v.invitationTitle && <h3 style={{ color: '#fff' }}>{v.invitationTitle}</h3>}
            {v.invitationText && <p style={{ opacity: .93 }}>{v.invitationText}</p>}
            {pv.inviteButton && (
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <Link className="btn" style={{ background: 'transparent', color: '#fff', borderColor: '#fff' }} to="/contact">{pv.inviteButton}</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div></section>
  </>;
}
