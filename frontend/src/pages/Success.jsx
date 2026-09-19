import { Link } from 'react-router-dom';
export default function Success(){
  return <section className="hero"><div className="container" style={{maxWidth:720}}>
    <div className="card" style={{textAlign:'center',padding:28}}>
      <div style={{width:56,height:56,borderRadius:'50%',background:'var(--green)',color:'#fff',display:'grid',placeItems:'center',margin:'0 auto 14px',fontSize:'1.5rem'}}>✓</div>
      <h1>Thank you for your generosity.</h1>
      <p className="lead" style={{margin:'10px auto'}}>Your donation was completed successfully. PayPal has emailed your receipt, and we’ll send a field update soon.</p>
      <div style={{display:'flex',gap:10,justifyContent:'center',marginTop:14,flexWrap:'wrap'}}>
        <Link className="btn btn-primary" to="/">Return Home</Link>
        <Link className="btn btn-soft" to="/projects">See Projects →</Link>
      </div>
      <p className="small-note" style={{marginTop:14}}>“Each of you should give what you have decided in your heart to give, not reluctantly…” — 2 Corinthians 9:7</p>
    </div>
  </div></section>;
}
