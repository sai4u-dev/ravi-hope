import { useContent } from '../context/ContentContext.jsx';
import useReveal from '../hooks/useReveal.js';
import { imgUrl, hideBroken } from '../utils/img.js';

export default function Projects() {
  const { data } = useContent();
  const all = data.projects || [];
  const pp = data.pages?.projects || {};
  const current = all.filter(p => p.status === 'Current');
  const completed = all.filter(p => p.status !== 'Current');
  useReveal([data]);

  const card = (pr, i, done) => (
    <article key={i} className="card project-card reveal">
      {pr.image && <img src={imgUrl(pr.image)} onError={hideBroken} alt={pr.title || 'Project'} loading="lazy" />}
      <div className="project-body">
        <span className={`badge ${done ? 'badge-green' : ''}`}>{pr.status} • {pr.category}</span>
        <h3>{pr.title}</h3>
        <p className="small-note">{pr.description}</p>
      </div>
    </article>
  );

  return <>
    <section className="hero"><div className="container">
      {pp.eyebrow && <p className="eyebrow">{pp.eyebrow}</p>}
      {pp.title && <h1>{pp.title}</h1>}
      {pp.lead && <p className="lead">{pp.lead}</p>}
    </div></section>
    <section className="section"><div className="container">
      <div className="section-head"><div>
        {pp.currentTitle && <h2>{pp.currentTitle}</h2>}
        {pp.currentNote && <p className="small-note">{pp.currentNote}</p>}
      </div></div>
      <div className="grid grid-3">{current.map((pr, i) => card(pr, i, false))}
        {!current.length && pp.currentEmpty && <p className="small-note">{pp.currentEmpty}</p>}
      </div>
    </div></section>
    {(completed.length > 0 || pp.completedTitle) && (
      <section className="section"><div className="container">
        {pp.completedTitle && <h2>{pp.completedTitle}</h2>}
        <div className="grid grid-3">{completed.map((pr, i) => card(pr, `c-${i}`, true))}</div>
        {!completed.length && pp.completedEmpty && <p className="small-note">{pp.completedEmpty}</p>}
      </div></section>
    )}
  </>;
}
