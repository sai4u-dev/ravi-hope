import { useContent } from '../context/ContentContext.jsx';
import { API_URL } from '../api.js';
function resolve(src){ return src?.startsWith('http')?src:`${API_URL}${src}`; }
export default function Programs(){
  const { data } = useContent();
  const programs=data.programs||[];
  return <>
    <section className="hero"><div className="container"><p className="eyebrow">Our programs</p><h1>Five focused ways to create measurable change.</h1><p className="lead">Each program includes clear objectives, field reporting, donor updates, and gallery-ready impact stories.</p></div></section>
    <section className="section"><div className="container grid grid-2">
      {programs.map(p=> <article key={p.key} id={p.key} className="card reveal">
        <div className="program-icon">{p.icon}</div>
        <h2>{p.title}</h2>
        <p className="small-note">{p.description}</p>
        {p.image && <img src={resolve(p.image)} alt={p.title} style={{width:'100%',height:180,objectFit:'cover',borderRadius:12,marginTop:10,border:'1px solid var(--border)'}}/>}
      </article>)}
    </div></section>
    <section className="section"><div className="container">
      <div className="card reveal" style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
        <div><h3 style={{margin:0}}>Ready to fund hope?</h3><p className="small-note">Choose a program on the donation page and see your impact.</p></div>
        <a className="btn btn-primary" href="/donate">Donate to a Program →</a>
      </div>
    </div></section>
  </>;
}
