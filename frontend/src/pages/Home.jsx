import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import { API_URL } from '../api.js';

function resolveImg(src){
  if(!src) return '';
  return src.startsWith('http') ? src : `${API_URL}${src}`;
}

export default function Home(){
  const { data } = useContent();
  const hero=data.hero||{};
  const impact=data.impact||[];
  const programs=data.programs||[];
  const projects=(data.projects||[]).slice(0,3);
  const testimonials=data.testimonials||[];
  const [lightbox,setLightbox]=useState(null);

  useEffect(()=>{
    const obs=new IntersectionObserver(es=>es.forEach(e=> e.isIntersecting && e.target.classList.add('visible')),{threshold:0.12});
    document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));
    return ()=>obs.disconnect();
  },[data]);

  return <>
    <section className="hero"><div className="container hero-grid">
      <div className="reveal">
        <p className="eyebrow">{hero.eyebrow || 'Faith • Hope • Service'}</p>
        <h1>{hero.title}</h1>
        <p className="lead">{hero.subtitle}</p>
        {data.org?.heroScripture && <div className="scripture-box" style={{marginTop:14}}>{data.org.heroScripture}</div>}
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/donate">{hero.ctaPrimary || 'Donate Now'}</Link>
          <Link className="btn btn-soft" to="/volunteer">{hero.ctaSecondary || 'Serve as Volunteer'}</Link>
        </div>
        <div className="trust-strip">
          <span>🔒 PayPal Verified</span>
          <span>✓ Tax Receipts</span>
          <span>♥ 12k+ Lives Touched</span>
        </div>
      </div>
      <div className="reveal">
        <div className="hero-tinker" aria-label="Ministry images">
          {(hero.images||[]).slice(0,6).map((src,i)=> <figure key={i} className="tinker-card"><img src={resolveImg(src)} alt={`HopeBridge ministry ${i+1}`} loading="lazy"/></figure>)}
        </div>
        <p className="hero-note">Every gift is stewarded with integrity — education, healthcare, food, and emergency relief for families worldwide.</p>
      </div>
    </div></section>

    <section className="section"><div className="container">
      <div className="grid grid-4">
        {impact.map((s,i)=> <div key={i} className="card stat reveal">
          <strong className="counter" data-target={s.value}>{s.value.toLocaleString()}{s.suffix}</strong>
          <span>{s.label}</span>
        </div>)}
      </div>
    </div></section>

    <section className="section"><div className="container">
      <div className="section-head">
        <div><p className="eyebrow">What we do</p><h2>Five pathways to lasting hope</h2><p>Practical, locally-led programs rooted in Christian compassion — open to all.</p></div>
        <Link className="btn btn-soft" to="/programs">Explore Programs →</Link>
      </div>
      <div className="grid grid-3">
        {programs.map(p=> <div key={p.key} className="card reveal">
          <div className="program-icon">{p.icon}</div>
          <h3>{p.title}</h3>
          <p className="small-note">{p.description}</p>
          {p.image && <img src={resolveImg(p.image)} alt={p.title} style={{width:'100%',height:140,objectFit:'cover',borderRadius:10,marginTop:10,border:'1px solid var(--border)'}}/>}
          <Link to={`/programs#${p.key}`} className="small-note" style={{color:'var(--green)',fontWeight:700,marginTop:8,display:'inline-block'}}>Learn more →</Link>
        </div>)}
      </div>
    </div></section>

    <section className="section section-muted"><div className="container">
      <div className="section-head">
        <div><p className="eyebrow">Current impact</p><h2>Fund a project, follow its story</h2><p>Transparent progress, photos, and updates for every campaign.</p></div>
        <Link className="btn btn-primary" to="/donate">Fund a Project</Link>
      </div>
      <div className="grid grid-3">
        {projects.map((pr,i)=> <article key={i} className="card project-card reveal">
          <img src={resolveImg(pr.image)} alt={pr.title}/>
          <div className="project-body">
            <span className="badge">{pr.status} • {pr.category}</span>
            <h3 style={{marginTop:8}}>{pr.title}</h3>
            <p className="small-note">{pr.description}</p>
            <div className="progress"><span style={{width:`${pr.progress}%`}}/></div>
            <p className="small-note" style={{marginTop:6}}><strong>{pr.progress}% funded</strong></p>
          </div>
        </article>)}
      </div>
    </div></section>

    <section className="section"><div className="container">
      <div className="grid grid-2">
        <div className="cta-band reveal">
          <div>
            <h3 style={{margin:0}}>Give monthly — sustain a family’s breakthrough</h3>
            <p className="small-note" style={{margin:'6px 0 0'}}>Join faithful monthly givers. Cancel anytime. PayPal secure.</p>
          </div>
          <Link className="btn btn-primary" to="/donate">Start Monthly Giving</Link>
        </div>
        <div className="card reveal">
          <h3>Why givers trust HopeBridge</h3>
          <ul className="small-note" style={{lineHeight:1.8}}>
            <li>✓ Field reporting with photos & receipts</li>
            <li>✓ PayPal buyer protection + instant email receipt</li>
            <li>✓ 100% of designated gifts to program (ops covered separately)</li>
            <li>✓ Prayerful & audited stewardship</li>
          </ul>
          <Link to="/about" className="btn btn-soft" style={{marginTop:10}}>About our accountability →</Link>
        </div>
      </div>
    </div></section>

    <section className="section"><div className="container">
      <div className="section-head"><div><p className="eyebrow">Voices</p><h2>Stories of hope</h2></div></div>
      <div className="grid grid-3">
        {testimonials.map((t,i)=> <div key={i} className="card testimonial reveal">
          <p style={{fontStyle:'italic',color:'var(--muted)'}}>“{t.quote}”</p>
          <strong style={{fontSize:'.9rem'}}>{t.name}</strong>
          <span className="small-note">{t.role}</span>
        </div>)}
      </div>
    </div></section>

    <section className="section"><div className="container">
      <div className="card reveal" style={{textAlign:'center',padding:'28px 20px'}}>
        <p className="eyebrow">Scripture</p>
        <h2 style={{maxWidth:700,margin:'0 auto 10px'}}>{data.org?.donationScripture || 'It is more blessed to give than to receive — Acts 20:35'}</h2>
        <p className="small-note">Your gift today is a prayer in action.</p>
        <Link className="btn btn-gold" to="/donate" style={{marginTop:12}}>Donate in 60 seconds</Link>
      </div>
    </div></section>
  </>;
}
