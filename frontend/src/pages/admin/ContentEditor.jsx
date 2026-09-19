import { useEffect, useState } from 'react';
import { apiGet, apiPut, apiUpload, API_URL } from '../../api.js';

const TABS=['Org','Hero','Impact','Programs','Projects','Gallery','Testimonials','News','About','FAQs'];

export default function ContentEditor(){
  const [data,setData]=useState(null);
  const [tab,setTab]=useState('Org');
  const [msg,setMsg]=useState('');
  const [saving,setSaving]=useState(false);

  useEffect(()=>{
    apiGet('/api/content').then(r=>setData(r.data)).catch(e=>setMsg(e.message));
  },[]);

  const save=async()=>{
    setSaving(true); setMsg('');
    try{
      const r=await apiPut('/api/content', { data });
      setData(r.data);
      setMsg('✅ Saved successfully — changes are live on the website.');
      setTimeout(()=>setMsg(''),3000);
    }catch(e){ setMsg('❌ '+e.message); }
    finally{ setSaving(false); }
  };

  const uploadImage = async (file)=>{
    if(!file) return null;
    try{
      const r=await apiUpload(file);
      // r.url is like /uploads/xxx — prefix with API_URL if needed
      const full = r.url.startsWith('http') ? r.url : `${API_URL}${r.url}`;
      return r.url; // keep relative for portability
    }catch(e){ alert('Upload failed: '+e.message); return null; }
  };

  if(!data) return <p>{msg || 'Loading site content…'}</p>;

  return <>
    <div className="admin-topbar">
      <div>
        <h1 style={{margin:0}}>Content & Images</h1>
        <p className="small-note">Edit every word and picture. Click <strong>Publish</strong> to make changes live.</p>
      </div>
      <div style={{display:'flex',gap:8}}>
        <button className="btn" onClick={()=>apiGet('/api/content').then(r=>setData(r.data))}>Reload</button>
        <button className="btn btn-primary" disabled={saving} onClick={save}>{saving?'Publishing…':'Publish Changes'}</button>
      </div>
    </div>
    {msg && <div style={{padding:10,background:msg.includes('✅')?'#e6f7ea':'#fff4d6',border:`1px solid ${msg.includes('✅')?'#c4e9cc':'#ecd9a6'}`,borderRadius:10,marginBottom:12}}>{msg}</div>}

    <div className="tabs-admin">
      {TABS.map(t=> <button key={t} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t}</button>)}
    </div>

    <div className="admin-card">
      {tab==='Org' && <OrgTab data={data} setData={setData} uploadImage={uploadImage} />}
      {tab==='Hero' && <HeroTab data={data} setData={setData} uploadImage={uploadImage} />}
      {tab==='Impact' && <ImpactTab data={data} setData={setData} />}
      {tab==='Programs' && <ProgramsTab data={data} setData={setData} uploadImage={uploadImage} />}
      {tab==='Projects' && <ProjectsTab data={data} setData={setData} uploadImage={uploadImage} />}
      {tab==='Gallery' && <GalleryTab data={data} setData={setData} uploadImage={uploadImage} />}
      {tab==='Testimonials' && <TestimonialsTab data={data} setData={setData} />}
      {tab==='News' && <NewsTab data={data} setData={setData} />}
      {tab==='About' && <AboutTab data={data} setData={setData} />}
      {tab==='FAQs' && <FaqsTab data={data} setData={setData} />}
    </div>

    <details style={{marginTop:14}} className="admin-card">
      <summary style={{cursor:'pointer',fontWeight:700}}>Advanced • Raw JSON</summary>
      <textarea value={JSON.stringify(data,null,2)} onChange={e=>{try{setData(JSON.parse(e.target.value))}catch{}}} rows={18} style={{width:'100%',marginTop:10,fontFamily:'monospace',fontSize:'.82rem'}} />
      <p className="small-note">Edits here are risky — validate JSON before saving.</p>
    </details>
  </>;
}

// Helper field component
function Field({label,children}){ return <div><label style={{fontWeight:700,fontSize:'.84rem',display:'block',marginBottom:6}}>{label}</label>{children}</div>;}

function ImageField({value,onChange,uploadImage,label}){
  const [busy,setBusy]=useState(false);
  return <div>
    <label style={{fontWeight:700,fontSize:'.84rem',display:'block',marginBottom:6}}>{label||'Image'}</label>
    <div style={{display:'flex',gap:8}}>
      <input className="input" value={value||''} onChange={e=>onChange(e.target.value)} placeholder="https://... or /uploads/..." style={{flex:1}}/>
      <label className="btn" style={{whiteSpace:'nowrap'}}>
        {busy?'Uploading…':'Upload'}
        <input type="file" accept="image/*" hidden onChange={async e=>{
          const f=e.target.files?.[0]; if(!f) return; setBusy(true);
          const url=await uploadImage(f);
          if(url) onChange(url);
          setBusy(false);
        }}/>
      </label>
    </div>
    {value && <img src={value.startsWith('http')?value: `${API_URL}${value}`} alt="preview" style={{width:120,height:80,objectFit:'cover',borderRadius:10,border:'1px solid var(--border)',marginTop:8}}/>}
  </div>;
}

function OrgTab({data,setData}){
  const org=data.org||{};
  const upd=(k,v)=> setData({...data, org:{...org,[k]:v}});
  const socials=org.socials||{};
  const updSocial=(k,v)=> setData({...data, org:{...org, socials:{...socials,[k]:v}}});
  return <div className="admin-form">
    <div className="field-row">
      <Field label="Organization Name"><input className="input" value={org.name||''} onChange={e=>upd('name',e.target.value)} /></Field>
      <Field label="Tagline"><input className="input" value={org.tagline||''} onChange={e=>upd('tagline',e.target.value)} /></Field>
    </div>
    <div className="field-row">
      <Field label="Email"><input className="input" value={org.email||''} onChange={e=>upd('email',e.target.value)} /></Field>
      <Field label="Phone"><input className="input" value={org.phone||''} onChange={e=>upd('phone',e.target.value)} /></Field>
    </div>
    <div className="field-row">
      <Field label="WhatsApp (numbers only)"><input className="input" value={org.whatsapp||''} onChange={e=>upd('whatsapp',e.target.value)} /></Field>
      <Field label="Address"><input className="input" value={org.address||''} onChange={e=>upd('address',e.target.value)} /></Field>
    </div>
    <Field label="Bible PDF URL"><input className="input" value={org.biblePdfUrl||''} onChange={e=>upd('biblePdfUrl',e.target.value)} /></Field>
    <Field label="Hero Scripture"><input className="input" value={org.heroScripture||''} onChange={e=>upd('heroScripture',e.target.value)} /></Field>
    <Field label="Donation Scripture"><input className="input" value={org.donationScripture||''} onChange={e=>upd('donationScripture',e.target.value)} /></Field>
    <div>
      <p style={{fontWeight:700,margin:'8px 0 6px'}}>Social Links</p>
      <div className="field-row">
        {['facebook','instagram','x','linkedin','youtube'].map(k=> <Field key={k} label={k}><input className="input" value={socials[k]||''} onChange={e=>updSocial(k,e.target.value)} placeholder="https://..." /></Field>)}
      </div>
    </div>
  </div>;
}

function HeroTab({data,setData,uploadImage}){
  const h=data.hero||{};
  const upd=(k,v)=> setData({...data, hero:{...h,[k]:v}});
  return <div className="admin-form">
    <Field label="Eyebrow"><input className="input" value={h.eyebrow||''} onChange={e=>upd('eyebrow',e.target.value)} /></Field>
    <Field label="Title"><input className="input" value={h.title||''} onChange={e=>upd('title',e.target.value)} /></Field>
    <Field label="Subtitle"><textarea rows={3} value={h.subtitle||''} onChange={e=>upd('subtitle',e.target.value)} /></Field>
    <div className="field-row">
      <Field label="Primary CTA"><input className="input" value={h.ctaPrimary||''} onChange={e=>upd('ctaPrimary',e.target.value)} /></Field>
      <Field label="Secondary CTA"><input className="input" value={h.ctaSecondary||''} onChange={e=>upd('ctaSecondary',e.target.value)} /></Field>
    </div>
    <div>
      <p style={{fontWeight:700}}>Hero Images (6 recommended)</p>
      <div style={{display:'grid',gap:10}}>
        {(h.images||[]).map((img,i)=> <div key={i} style={{display:'flex',gap:8,alignItems:'center'}}>
          <img src={img.startsWith('http')?img:`${API_URL}${img}`} alt="" style={{width:60,height:40,objectFit:'cover',borderRadius:8,border:'1px solid var(--border)'}}/>
          <input className="input" value={img} onChange={e=>{const arr=[...h.images]; arr[i]=e.target.value; upd('images',arr);}} style={{flex:1}}/>
          <label className="btn">Replace<input type="file" hidden accept="image/*" onChange={async e=>{const f=e.target.files?.[0]; if(!f) return; const url=await uploadImage(f); if(url){const arr=[...h.images]; arr[i]=url; upd('images',arr);}}} /></label>
          <button className="btn" onClick={()=>{const arr=[...h.images]; arr.splice(i,1); upd('images',arr);}}>Remove</button>
        </div>)}
      </div>
      <button className="btn btn-soft" style={{marginTop:10}} onClick={()=>upd('images',[...(h.images||[]),'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=500&q=70'])}>+ Add Image</button>
    </div>
  </div>;
}

function ImpactTab({data,setData}){
  const items=data.impact||[];
  const upd=(i,k,v)=>{ const arr=[...items]; arr[i]={...arr[i],[k]:v}; setData({...data,impact:arr}); };
  return <div className="admin-form">
    <div style={{display:'grid',gap:10}}>
      {items.map((it,i)=> <div key={i} className="admin-card" style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr auto',gap:8,alignItems:'center'}}>
        <input className="input" value={it.label} onChange={e=>upd(i,'label',e.target.value)} placeholder="Label"/>
        <input className="input" type="number" value={it.value} onChange={e=>upd(i,'value',Number(e.target.value))} placeholder="Value"/>
        <input className="input" value={it.suffix} onChange={e=>upd(i,'suffix',e.target.value)} placeholder="Suffix (+,%)"/>
        <button className="btn" onClick={()=>{const arr=[...items]; arr.splice(i,1); setData({...data,impact:arr});}}>Delete</button>
      </div>)}
    </div>
    <button className="btn btn-soft" onClick={()=> setData({...data,impact:[...items,{label:'New Stat',value:100,suffix:'+'}]})}>+ Add Stat</button>
  </div>;
}

function ProgramsTab({data,setData,uploadImage}){
  const progs=data.programs||[];
  const upd=(i,k,v)=>{ const arr=[...progs]; arr[i]={...arr[i],[k]:v}; setData({...data,programs:arr}); };
  return <div className="admin-form">
    {progs.map((p,i)=> <div key={p.key||i} className="admin-card">
      <div className="field-row">
        <Field label="Key (slug)"><input className="input" value={p.key} onChange={e=>upd(i,'key',e.target.value)} /></Field>
        <Field label="Icon"><input className="input" value={p.icon} onChange={e=>upd(i,'icon',e.target.value)} /></Field>
      </div>
      <Field label="Title"><input className="input" value={p.title} onChange={e=>upd(i,'title',e.target.value)} /></Field>
      <Field label="Description"><textarea rows={2} value={p.description} onChange={e=>upd(i,'description',e.target.value)} /></Field>
      <ImageField value={p.image} onChange={v=>upd(i,'image',v)} uploadImage={uploadImage} label="Program Image" />
      <button className="btn" style={{marginTop:10}} onClick={()=>{const arr=[...progs]; arr.splice(i,1); setData({...data,programs:arr});}}>Remove Program</button>
    </div>)}
    <button className="btn btn-soft" onClick={()=> setData({...data,programs:[...progs,{key:'new-'+Date.now(),title:'New Program',icon:'✦',description:'Describe impact.',image:'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=500&q=70'}]})}>+ Add Program</button>
  </div>;
}

function ProjectsTab({data,setData,uploadImage}){
  const projs=data.projects||[];
  const upd=(i,k,v)=>{ const arr=[...projs]; arr[i]={...arr[i],[k]:v}; setData({...data,projects:arr}); };
  return <div className="admin-form">
    {projs.map((p,i)=> <div key={i} className="admin-card">
      <Field label="Title"><input className="input" value={p.title} onChange={e=>upd(i,'title',e.target.value)} /></Field>
      <div className="field-row">
        <Field label="Category"><input className="input" value={p.category} onChange={e=>upd(i,'category',e.target.value)} /></Field>
        <Field label="Status"><select value={p.status} onChange={e=>upd(i,'status',e.target.value)} className="input"><option>Current</option><option>Completed</option><option>Upcoming</option></select></Field>
      </div>
      <div className="field-row">
        <Field label="Progress %"><input type="range" min={0} max={100} value={p.progress} onChange={e=>upd(i,'progress',Number(e.target.value))} /><span className="small-note">{p.progress}%</span></Field>
        <ImageField value={p.image} onChange={v=>upd(i,'image',v)} uploadImage={uploadImage} label="Project Image" />
      </div>
      <Field label="Description"><textarea rows={2} value={p.description} onChange={e=>upd(i,'description',e.target.value)} /></Field>
      <button className="btn" onClick={()=>{const arr=[...projs]; arr.splice(i,1); setData({...data,projects:arr});}}>Remove Project</button>
    </div>)}
    <button className="btn btn-soft" onClick={()=> setData({...data,projects:[...projs,{title:'New Project',status:'Current',category:'General',progress:0,image:'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80',description:'Project description'}]})}>+ Add Project</button>
  </div>;
}

function GalleryTab({data,setData,uploadImage}){
  const items=data.gallery||[];
  const upd=(i,k,v)=>{ const arr=[...items]; arr[i]={...arr[i],[k]:v}; setData({...data,gallery:arr}); };
  return <div className="admin-form">
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:12}}>
      {items.map((g,i)=> <div key={i} className="admin-card" style={{padding:10}}>
        <img src={g.src?.startsWith('http')?g.src:`${API_URL}${g.src}`} alt={g.alt} style={{width:'100%',height:110,objectFit:'cover',borderRadius:10,border:'1px solid var(--border)'}}/>
        <select className="input" value={g.category} onChange={e=>upd(i,'category',e.target.value)} style={{marginTop:8}}>{['education','healthcare','children','community','relief'].map(c=> <option key={c} value={c}>{c}</option>)}<option value="general">general</option></select>
        <input className="input" value={g.alt||''} onChange={e=>upd(i,'alt',e.target.value)} placeholder="Alt text" style={{marginTop:8}}/>
        <input className="input" value={g.src||''} onChange={e=>upd(i,'src',e.target.value)} placeholder="Image URL" style={{marginTop:8}}/>
        <label className="btn" style={{width:'100%',marginTop:8,textAlign:'center'}}>Upload Replace<input type="file" hidden accept="image/*" onChange={async e=>{const f=e.target.files?.[0]; if(!f) return; const url=await uploadImage(f); if(url) upd(i,'src',url);}}/></label>
        <button className="btn" style={{width:'100%',marginTop:6}} onClick={()=>{const arr=[...items]; arr.splice(i,1); setData({...data,gallery:arr});}}>Remove</button>
      </div>)}
    </div>
    <button className="btn btn-soft" style={{marginTop:12}} onClick={()=> setData({...data,gallery:[...items,{category:'education',src:'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',alt:'New gallery image'}]})}>+ Add Image</button>
  </div>;
}

function TestimonialsTab({data,setData}){
  const items=data.testimonials||[];
  const upd=(i,k,v)=>{ const arr=[...items]; arr[i]={...arr[i],[k]:v}; setData({...data,testimonials:arr}); };
  return <div className="admin-form">
    {items.map((t,i)=> <div key={i} className="admin-card">
      <div className="field-row">
        <Field label="Name"><input className="input" value={t.name} onChange={e=>upd(i,'name',e.target.value)} /></Field>
        <Field label="Role"><input className="input" value={t.role} onChange={e=>upd(i,'role',e.target.value)} /></Field>
      </div>
      <Field label="Quote"><textarea rows={3} value={t.quote} onChange={e=>upd(i,'quote',e.target.value)} /></Field>
      <button className="btn" onClick={()=>{const arr=[...items]; arr.splice(i,1); setData({...data,testimonials:arr});}}>Remove</button>
    </div>)}
    <button className="btn btn-soft" onClick={()=> setData({...data,testimonials:[...items,{name:'New Person',role:'Donor',quote:'Amazing work!'}]})}>+ Add Testimonial</button>
  </div>;
}

function NewsTab({data,setData}){
  const items=data.news||[];
  const upd=(i,k,v)=>{ const arr=[...items]; arr[i]={...arr[i],[k]:v}; setData({...data,news:arr}); };
  return <div className="admin-form">
    {items.map((n,i)=> <div key={i} className="admin-card">
      <Field label="Title"><input className="input" value={n.title} onChange={e=>upd(i,'title',e.target.value)} /></Field>
      <div className="field-row">
        <Field label="Date"><input className="input" type="date" value={n.date} onChange={e=>upd(i,'date',e.target.value)} /></Field>
        <Field label="Type"><input className="input" value={n.type} onChange={e=>upd(i,'type',e.target.value)} /></Field>
      </div>
      <Field label="Excerpt"><textarea rows={2} value={n.excerpt} onChange={e=>upd(i,'excerpt',e.target.value)} /></Field>
      <button className="btn" onClick={()=>{const arr=[...items]; arr.splice(i,1); setData({...data,news:arr});}}>Remove</button>
    </div>)}
    <button className="btn btn-soft" onClick={()=> setData({...data,news:[...items,{title:'New Update',date:new Date().toISOString().slice(0,10),type:'Update',excerpt:'Describe news…'}]})}>+ Add News</button>
  </div>;
}

function AboutTab({data,setData}){
  const about=data.about||{};
  const upd=(k,v)=> setData({...data,about:{...about,[k]:v}});
  const values=about.values||[];
  return <div className="admin-form">
    <Field label="History Title"><input className="input" value={about.historyTitle||''} onChange={e=>upd('historyTitle',e.target.value)} /></Field>
    <Field label="History Text"><textarea rows={4} value={about.historyText||''} onChange={e=>upd('historyText',e.target.value)} /></Field>
    <div className="field-row">
      <Field label="Vision"><textarea rows={3} value={about.vision||''} onChange={e=>upd('vision',e.target.value)} /></Field>
      <Field label="Mission"><textarea rows={3} value={about.mission||''} onChange={e=>upd('mission',e.target.value)} /></Field>
    </div>
    <div>
      <p style={{fontWeight:700}}>Core Values</p>
      {values.map((v,i)=> <div key={i} className="admin-card" style={{display:'grid',gridTemplateColumns:'1fr 2fr auto',gap:8,alignItems:'center'}}>
        <input className="input" value={v.title} onChange={e=>{const arr=[...values]; arr[i]={...arr[i],title:e.target.value}; upd('values',arr);}} placeholder="Title"/>
        <input className="input" value={v.desc} onChange={e=>{const arr=[...values]; arr[i]={...arr[i],desc:e.target.value}; upd('values',arr);}} placeholder="Description"/>
        <button className="btn" onClick={()=>{const arr=[...values]; arr.splice(i,1); upd('values',arr);}}>Delete</button>
      </div>)}
      <button className="btn btn-soft" onClick={()=> upd('values',[...values,{title:'New Value',desc:'Description'}])}>+ Add Value</button>
    </div>
  </div>;
}

function FaqsTab({data,setData}){
  const faqs=data.faqs||[];
  const upd=(i,k,v)=>{ const arr=[...faqs]; arr[i]={...arr[i],[k]:v}; setData({...data,faqs:arr}); };
  return <div className="admin-form">
    {faqs.map((f,i)=> <div key={i} className="admin-card">
      <Field label="Question"><input className="input" value={f.q} onChange={e=>upd(i,'q',e.target.value)} /></Field>
      <Field label="Answer"><textarea rows={3} value={f.a} onChange={e=>upd(i,'a',e.target.value)} /></Field>
      <button className="btn" onClick={()=>{const arr=[...faqs]; arr.splice(i,1); setData({...data,faqs:arr});}}>Remove</button>
    </div>)}
    <button className="btn btn-soft" onClick={()=> setData({...data,faqs:[...faqs,{q:'New question?',a:'Answer here.'}]})}>+ Add FAQ</button>
  </div>;
}
