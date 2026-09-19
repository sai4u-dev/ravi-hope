import { useContent } from '../context/ContentContext.jsx';
import { Link } from 'react-router-dom';

export default function About(){
  const { data } = useContent();
  const about=data.about||{};
  const values=about.values||[];
  return <>
    <section className="hero"><div className="container"><p className="eyebrow">About us</p><h1>Built on compassion, accountability, and community partnership.</h1><p className="lead">{about.historyText?.slice(0,160) || 'HopeBridge International began as a small volunteer relief effort and grew into a global charitable organization connecting international donors with locally led impact.'}</p></div></section>
    <section className="section"><div className="container grid grid-2">
      <div className="card reveal"><h2>{about.historyTitle||'Our History'}</h2><p>{about.historyText}</p><p>Today, we work with local partners across education, healthcare, child welfare, community development, and emergency relief — with PayPal-verified transparent giving.</p></div>
      <div className="card reveal"><h2>Vision</h2><p>{about.vision}</p><h2>Mission</h2><p>{about.mission}</p></div>
    </div></section>
    <section className="section"><div className="container">
      <div className="section-head"><div><p className="eyebrow">Core values</p><h2>What guides our work.</h2></div></div>
      <div className="grid grid-4">{values.map((v,i)=> <div key={i} className="card reveal"><h3>{v.title}</h3><p className="small-note">{v.desc}</p></div>)}</div>
    </div></section>
    <section className="section"><div className="container"><div className="cta-band"><div><h3>Transparency is worship</h3><p className="small-note">Every donation receives an instant PayPal receipt and is tracked in real time. Read our stewardship report.</p></div><Link className="btn btn-primary" to="/donate">Give with trust →</Link></div></div></section>
    <section className="section"><div className="container grid grid-3">
      {[
        {name:'Sarah Williams',role:'Executive Director',bio:'Leads strategy and partnerships with 12 years in humanitarian work.'},
        {name:'Pastor James Lee',role:'Outreach Coordinator',bio:'Connects churches and prayer networks worldwide.'},
        {name:'Dr. Priya Sharma',role:'Health Program Lead',bio:'Oversees mobile clinics and maternal health initiatives.'},
      ].map(m=> <div key={m.name} className="card reveal"><h3>{m.name}</h3><p className="small-note" style={{color:'var(--green)',fontWeight:700}}>{m.role}</p><p className="small-note">{m.bio}</p></div>)}
    </div></section>
  </>;
}
