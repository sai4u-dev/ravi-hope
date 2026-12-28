import { useContent } from '../context/ContentContext.jsx';
import { Link } from 'react-router-dom';
import useReveal from '../hooks/useReveal.js';

export default function About() {
  const { data } = useContent();
  const about = data.about || {};
  const pa = data.pages?.about || {};
  const values = about.values || [];
  const leaders = about.leaders || [];
  const scriptures = pa.scriptures || [];
  useReveal([data]);

  return <>
    <section className="hero"><div className="container">
      {pa.eyebrow && <p className="eyebrow">{pa.eyebrow}</p>}
      {about.historyTitle && <h1>{about.historyTitle}</h1>}
      {pa.lead && <p className="lead">{pa.lead}</p>}
    </div></section>

    <section className="section"><div className="container grid grid-2">
      <div className="card reveal">
        {pa.storyTitle && <h2>{pa.storyTitle}</h2>}
        {about.historyText && <p>{about.historyText}</p>}
        {scriptures.map((s, i) => <div key={i} className="scripture-box" style={{ marginTop: i ? 8 : 12 }}>{s}</div>)}
        {pa.storyNote && <p className="small-note" style={{ marginTop: 10 }}>{pa.storyNote}</p>}
      </div>
      <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
        <div className="card reveal">
          {pa.visionTitle && <h2>{pa.visionTitle}</h2>}
          {about.vision && <p>{about.vision}</p>}
        </div>
        <div className="card reveal">
          {pa.missionTitle && <h2>{pa.missionTitle}</h2>}
          {about.mission && <p>{about.mission}</p>}
        </div>
        <div className="card reveal">
          {pa.leadershipTitle && <h3>{pa.leadershipTitle}</h3>}
          {leaders.length ? leaders.map((m, i) => <div key={i} style={{ marginTop: 10, paddingTop: 10, borderTop: i ? '1px solid var(--border)' : 'none' }}>
            <strong>{m.name}</strong><p className="small-note" style={{ color: 'var(--green)', fontWeight: 700 }}>{m.role}</p>
            <p className="small-note">{m.bio}</p>
          </div>) : (pa.leadershipEmpty ? <p className="small-note">{pa.leadershipEmpty}</p> : null)}
        </div>
      </div>
    </div></section>

    <section className="section"><div className="container">
      <div className="section-head"><div>
        {pa.valuesEyebrow && <p className="eyebrow">{pa.valuesEyebrow}</p>}
        {pa.valuesTitle && <h2>{pa.valuesTitle}</h2>}
      </div></div>
      <div className="grid grid-4">{values.length ? values.map((v, i) => <div key={i} className="card reveal"><h3>{v.title}</h3><p className="small-note">{v.desc}</p></div>) : (pa.valuesEmpty ? <p className="small-note">{pa.valuesEmpty}</p> : null)}</div>
    </div></section>

    {(pa.ctaTitle || pa.ctaText || pa.ctaButton) && (
      <section className="section"><div className="container"><div className="cta-band">
        <div>
          {pa.ctaTitle && <h3>{pa.ctaTitle}</h3>}
          {pa.ctaText && <p className="small-note">{pa.ctaText}</p>}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {pa.ctaButton && <Link className="btn" to="/vision">{pa.ctaButton}</Link>}
        </div>
      </div></div></section>
    )}
  </>;
}
