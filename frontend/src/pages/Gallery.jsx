import { useEffect, useState } from 'react';
import { useContent } from '../context/ContentContext.jsx';
import { API_URL } from '../api.js';

function resolve(src){ return src?.startsWith('http')?src:`${API_URL}${src}`; }

export default function Gallery(){
  const { data } = useContent();
  const items=data.gallery||[];
  const [filter,setFilter]=useState('all');
  const [lightbox,setLightbox]=useState(null);
  const cats=['all','education','healthcare','children','community','relief'];
  const filtered = filter==='all' ? items : items.filter(g=>g.category===filter);
  useEffect(()=>{
    const obs=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&& e.target.classList.add('visible')),{threshold:0.12});
    document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));
    return ()=>obs.disconnect();
  },[filter,items]);
  return <>
    <section className="hero"><div className="container"><p className="eyebrow">Gallery</p><h1>Moments of service, dignity, and hope.</h1><p className="lead">Filter by program and preview in lightbox. Every image is editable from the admin panel.</p></div></section>
    <section className="section"><div className="container">
      <div className="filter-tabs" role="tablist">
        {cats.map(c=> <button key={c} className={filter===c?'active':''} onClick={()=>setFilter(c)}>{c[0].toUpperCase()+c.slice(1)}</button>)}
      </div>
      <div className="gallery-grid">
        {filtered.map((g,i)=> <figure key={i} className="gallery-item reveal" onClick={()=>setLightbox(g)}>
          <img src={resolve(g.src)} alt={g.alt||'gallery'} loading="lazy" />
        </figure>)}
      </div>
      {!filtered.length && <p className="small-note">No images in this category yet.</p>}
    </div></section>
    <div className={`lightbox ${lightbox?'open':''}`} onClick={e=> e.target.classList.contains('lightbox') && setLightbox(null)}>
      <button className="icon-btn close-lightbox" onClick={()=>setLightbox(null)}>✕</button>
      {lightbox && <img src={resolve(lightbox.src)} alt={lightbox.alt} />}
    </div>
  </>;
}
