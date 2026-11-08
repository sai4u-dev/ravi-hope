import { useContent } from '../context/ContentContext.jsx';
import { Link } from 'react-router-dom';
import { API_URL } from '../api.js';
import useReveal from '../hooks/useReveal.js';

const FALLBACK = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80';
function resolve(src) {
  if (!src || typeof src !== 'string') return FALLBACK;
  return src.startsWith('http') ? src : `${API_URL}${src}`;
}
function onErr(e) { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK; }

export default function Projects() {
  const { data } = useContent();
  const all = data.projects || [];
  const current = all.filter(p => p.status === 'Current');
  const completed = all.filter(p => p.status !== 'Current');
  useReveal([data]);

  const card = (pr, i, done) => (
    <article key={i} className="card project-card reveal">
      <img src={resolve(pr.image)} onError={onErr} alt={pr.title || 'Project'} loading="lazy" />
      <div className="project-body">
        <span className={`badge ${done ? 'badge-green' : ''}`}>{pr.status} • {pr.category}</span>
        <h3>{pr.title}</h3>
        <p className="small-note">{pr.description}</p>
        {/* <div className="progress"><span style={{ width: `${Number(pr.progress) || 0}%` }} /></div> */}
        {/* <p className="small-note" style={{ marginTop: 6 }}>{done ? 'Completed • Thank you!' : `${Number(pr.progress) || 0}% funded • `}{!done && <Link to="/donate" style={{ color: 'var(--green)', fontWeight: 700 }}>Continue Reading / Give →</Link>}</p> */}
      </div>
    </article>
  );

  return <>
    <section className="hero"><div className="container"><p className="eyebrow">Projects — Past, present & next wells</p><h1>Current campaigns and completed impact.</h1><p className="lead">Blankets • Children • Bore Wells • Bibles • Sewing Machines • Church Work • Bible Conference. Every campaign is donor-funded, field-verified and prayerfully reported.</p></div></section>
    <section className="section"><div className="container">
      <div className="section-head"><div><h2>Current Projects</h2><p className="small-note">Your donation can make a difference in hundreds of lives.</p></div><Link className="btn btn-primary" to="/donate">Fund a Project</Link></div>
      <div className="grid grid-3">{current.map((pr, i) => card(pr, i, false))}
        {!current.length && <p className="small-note">No current projects yet. Add one from Admin → Content → Projects.</p>}
      </div>
    </div></section>
    <section className="section"><div className="container"><h2>Completed & Ongoing Celebrations</h2><div className="grid grid-3">{completed.map((pr, i) => card(pr, `c-${i}`, true))}</div>
      {!completed.length && <p className="small-note">Completed stories will appear here.</p>}
    </div></section>
  </>;
}
