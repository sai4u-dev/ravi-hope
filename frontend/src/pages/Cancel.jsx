import { Link } from 'react-router-dom';
export default function Cancel(){
  return <section className="hero"><div className="container" style={{maxWidth:680}}>
    <div className="card" style={{textAlign:'center',padding:28}}>
      <div style={{width:56,height:56,borderRadius:'50%',background:'#fff4d6',color:'#7a5c12',display:'grid',placeItems:'center',margin:'0 auto 14px',fontSize:'1.4rem',border:'1px solid #ecd9a6'}}>✕</div>
      <h1>Donation was cancelled.</h1>
      <p className="lead" style={{margin:'10px auto'}}>No payment was processed. You can return whenever you’re ready — your heart to give is already a blessing.</p>
      <div style={{display:'flex',gap:10,justifyContent:'center',marginTop:14,flexWrap:'wrap'}}>
        <Link className="btn btn-primary" to="/donate">Try Again</Link>
        <Link className="btn" to="/contact">Talk to Us</Link>
      </div>
    </div>
  </div></section>;
}
