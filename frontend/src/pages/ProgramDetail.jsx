import { Link, useParams } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import useReveal from '../hooks/useReveal.js';
import { imgUrl, hideBroken } from '../utils/img.js';

export default function ProgramDetail() {
  const { key } = useParams();
  const { data } = useContent();
  const programs = data.programs || [];
  const program = programs.find(p => p.key === key);
  const pp = data.pages?.programs || {};
  useReveal([data, key]);

  if (!program) {
    return <>
      <section className="hero"><div className="container">
        {pp.detailNotFoundTitle && <h1>{pp.detailNotFoundTitle}</h1>}
        {pp.detailNotFoundText && <p className="lead">{pp.detailNotFoundText}</p>}
        {pp.detailNotFoundButton && (
          <div style={{ marginTop: 12 }}>
            <Link className="btn btn-primary" to="/programs">{pp.detailNotFoundButton}</Link>
          </div>
        )}
      </div></section>
    </>;
  }

  const others = programs.filter(p => p.key !== program.key && p.key);

  return <>
    <section className="hero"><div className="container">
      {pp.detailBack && (
        <p style={{ marginBottom: 10 }}>
          <Link to="/programs" className="small-note" style={{ color: 'var(--green)', fontWeight: 700 }}>{pp.detailBack}</Link>
        </p>
      )}
      <div className="program-icon">{program.icon}</div>
      <h1>{program.title}</h1>
      {(program.date || program.time) && (
        <p className="small-note" style={{ margin: '4px 0', color: 'var(--green)', fontWeight: 700 }}>
          {program.date || 'Date TBA'}{program.time ? ` · ${program.time}` : ''}
        </p>
      )}
      {program.description && <p className="lead">{program.description}</p>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {pp.detailDonateButton && (
          <Link className="btn btn-primary" to={`/donate?purpose=${encodeURIComponent(program.title || '')}`}>{pp.detailDonateButton}</Link>
        )}
        {pp.detailContactButton && <Link className="btn" to="/contact">{pp.detailContactButton}</Link>}
      </div>
    </div></section>

    {program.image && (
      <section className="section" style={{ paddingTop: 0 }}><div className="container">
        <img
          src={imgUrl(program.image)}
          onError={hideBroken}
          alt={program.title || ''}
          style={{ width: '100%', maxHeight: 460, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--border)' }}
        />
      </div></section>
    )}

    {others.length > 0 && (
      <section className="section"><div className="container">
        <div className="grid grid-3">
          {others.map(p => (
            <Link key={p.key} to={`/programs/${p.key}`} className="card reveal" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="program-icon">{p.icon}</div>
              <h3>{p.title}</h3>
              {p.description && <p className="small-note">{p.description}</p>}
            </Link>
          ))}
        </div>
      </div></section>
    )}
  </>;
}
