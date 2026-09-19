import { useContent } from '../context/ContentContext.jsx';
import { Link } from 'react-router-dom';
import { API_URL } from '../api.js';
function resolve(src){ return src?.startsWith('http')?src:`${API_URL}${src}`; }
export default function Projects(){
  const { data } = useContent();
  const current=(data.projects||[]).filter(p=>p.status==='Current');
  const completed=(data.projects||[]).filter(p=>p.status==='Completed');
  return <>
    <section className="hero"><div className="container"><p className="eyebrow">Projects</p><h1>Current campaigns and completed impact.</h1><p className="lead">Every campaign is donor-funded, field-verified, and prayerfully reported.</p></div></section>
    <section className="section"><div className="container">
      <div className="section-head"><div><h2>Current Projects</h2></div><Link className="btn btn-primary" to="/donate">Fund a Project</Link></div>
      <div className="grid grid-3">{current.map((pr,i)=> <article key={i} className="card project-card reveal"><img src={resolve(pr.image)} alt={pr.title}/><div className="project-body"><span className="badge">{pr.status} • {pr.category}</span><h3>{pr.title}</h3><p className="small-note">{pr.description}</p><div className="progress"><span style={{width:`${pr.progress}%`}}/></div><p className="small-note" style={{marginTop:6}}>{pr.progress}% funded</p></div></article>)}
        {!current.length && <p className="small-note">No current projects yet. Add one from Admin → Content → Projects.</p>}
      </div>
    </div></section>
    <section className="section"><div className="container"><h2>Completed</h2><div className="grid grid-3">{completed.map((pr,i)=> <article key={i} className="card project-card reveal"><img src={resolve(pr.image)} alt={pr.title}/><div className="project-body"><span className="badge badge-green">{pr.status} • {pr.category}</span><h3>{pr.title}</h3><p className="small-note">{pr.description}</p><div className="progress"><span style={{width:`${pr.progress}%`}}/></div><p className="small-note" style={{marginTop:6}}>Completed • Thank you!</p></div></article>)}</div>
      {!completed.length && <p className="small-note">Completed stories will appear here.</p>}
    </div></section>
  </>;
}
