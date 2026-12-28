import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';

export default function Success(){
  const { data } = useContent();
  const ps = data.pages?.success || {};
  return <section className="hero"><div className="container" style={{maxWidth:720}}>
    <div className="card" style={{textAlign:'center',padding:28}}>
      <div style={{width:56,height:56,borderRadius:'50%',background:'var(--green)',color:'#fff',display:'grid',placeItems:'center',margin:'0 auto 14px',fontSize:'1.5rem'}}>✓</div>
      {ps.title && <h1>{ps.title}</h1>}
      {ps.text && <p className="lead" style={{margin:'10px auto'}}>{ps.text}</p>}
      <div style={{display:'flex',gap:10,justifyContent:'center',marginTop:14,flexWrap:'wrap'}}>
        {ps.homeButton && <Link className="btn btn-primary" to="/">{ps.homeButton}</Link>}
        {ps.projectsButton && <Link className="btn btn-soft" to="/projects">{ps.projectsButton}</Link>}
      </div>
      {ps.scripture && <p className="small-note" style={{marginTop:14}}>{ps.scripture}</p>}
    </div>
  </div></section>;
}
