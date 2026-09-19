import { useContent } from '../context/ContentContext.jsx';

export default function News(){
  const { data } = useContent();
  const news=data.news||[];
  const faqs=data.faqs||[];
  return <>
    <section className="hero"><div className="container"><p className="eyebrow">Updates</p><h1>News, reports, and prayer letters</h1><p className="lead">Stewardship means timely, honest communication with every giver.</p></div></section>
    <section className="section"><div className="container grid grid-3">
      {news.map((n,i)=> <article key={i} className="card reveal"><span className="badge">{n.type} • {n.date}</span><h3 style={{marginTop:8}}>{n.title}</h3><p className="small-note">{n.excerpt}</p></article>)}
      {!news.length && <p className="small-note">No news yet. Publish from Admin → Content → News.</p>}
    </div></section>
    <section className="section"><div className="container">
      <h2>Frequently asked</h2>
      <div style={{maxWidth:760}}>
        {faqs.map((f,i)=> <details key={i} className="card" style={{marginBottom:10}}><summary style={{fontWeight:700,cursor:'pointer'}}>{f.q}</summary><p className="small-note" style={{marginTop:8}}>{f.a}</p></details>)}
      </div>
    </div></section>
  </>;
}
