import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';

export default function Cancel(){
  const { data } = useContent();
  const pc = data.pages?.cancel || {};
  return <section className="hero"><div className="container" style={{maxWidth:680}}>
    <div className="card" style={{textAlign:'center',padding:28}}>
      <div style={{width:56,height:56,borderRadius:'50%',background:'#fff4d6',color:'#7a5c12',display:'grid',placeItems:'center',margin:'0 auto 14px',fontSize:'1.4rem',border:'1px solid #ecd9a6'}}>✕</div>
      {pc.title && <h1>{pc.title}</h1>}
      {pc.text && <p className="lead" style={{margin:'10px auto'}}>{pc.text}</p>}
      {pc.contactButton && <div style={{display:'flex',gap:10,justifyContent:'center',marginTop:14,flexWrap:'wrap'}}>
        <Link className="btn" to="/contact">{pc.contactButton}</Link>
      </div>}
    </div>
  </div></section>;
}
