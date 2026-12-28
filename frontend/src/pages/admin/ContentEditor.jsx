import { useEffect, useState } from 'react';
import { apiGet, apiPut, apiUpload, API_URL } from '../../api.js';

const TABS=['Org','Hero','Impact','Programs','Projects','Beliefs','Vision','Gallery','Testimonials','News','About','FAQs','Pages','More'];

const hideBrokenImg=(e)=>{ e.currentTarget.onerror=null; e.currentTarget.style.display='none'; };

export default function ContentEditor(){
  const [data,setData]=useState(null);
  const [tab,setTab]=useState('Org');
  const [msg,setMsg]=useState('');
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [jsonText,setJsonText]=useState('');
  const [jsonErr,setJsonErr]=useState('');

  const load=()=>{
    setLoading(true); setMsg('');
    apiGet('/api/content')
      .then(r=>setData(r.data))
      .catch(e=>setMsg('❌ '+e.message))
      .finally(()=>setLoading(false));
  };

  useEffect(()=>{ load(); },[]);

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
      return r.url; // relative URL — portability across API hosts
    }catch(e){ alert('Upload failed: '+e.message); return null; }
  };

  if(!data) return <div className="admin-card">
    <p className="small-note">{loading?'Loading site content…':msg || 'Content could not be loaded.'}</p>
    {!loading && <button className="btn" onClick={load}>Retry</button>}
  </div>;

  return <>
    <div className="admin-topbar">
      <div>
        <h1>Content & Images</h1>
        <p className="small-note">Edit every word and picture. Click <strong>Publish</strong> to make changes live.</p>
      </div>
      <div className="admin-topbar-actions">
        <button className="btn" onClick={load} disabled={loading}>Reload</button>
        <button className="btn btn-primary" disabled={saving} onClick={save}>{saving?'Publishing…':'Publish Changes'}</button>
      </div>
    </div>
    {msg && <div className={`admin-msg ${msg.startsWith('✅')?'ok':'error'}`}>{msg}</div>}

    <div className="tabs-admin">
      {TABS.map(t=> <button key={t} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t}</button>)}
    </div>

    <div className="admin-card">
      {tab==='Org' && <OrgTab data={data} setData={setData} uploadImage={uploadImage} />}
      {tab==='Hero' && <HeroTab data={data} setData={setData} uploadImage={uploadImage} />}
      {tab==='Impact' && <ImpactTab data={data} setData={setData} />}
      {tab==='Programs' && <ProgramsTab data={data} setData={setData} uploadImage={uploadImage} />}
      {tab==='Projects' && <ProjectsTab data={data} setData={setData} uploadImage={uploadImage} />}
      {tab==='Beliefs' && <BeliefsTab data={data} setData={setData} />}
      {tab==='Vision' && <VisionTab data={data} setData={setData} />}
      {tab==='Gallery' && <GalleryTab data={data} setData={setData} uploadImage={uploadImage} />}
      {tab==='Testimonials' && <TestimonialsTab data={data} setData={setData} />}
      {tab==='News' && <NewsTab data={data} setData={setData} />}
      {tab==='About' && <AboutTab data={data} setData={setData} />}
      {tab==='FAQs' && <FaqsTab data={data} setData={setData} />}
      {tab==='Pages' && <PagesTab data={data} setData={setData} />}
      {tab==='More' && <MoreTab data={data} setData={setData} />}
    </div>

    <details className="admin-card admin-json" onToggle={e=>{ if(e.currentTarget.open){ setJsonText(JSON.stringify(data,null,2)); setJsonErr(''); } }}>
      <summary>Advanced • Raw JSON</summary>
      <textarea value={jsonText} onChange={e=>setJsonText(e.target.value)} rows={16} spellCheck={false} />
      {jsonErr && <p className="admin-msg error">Invalid JSON: {jsonErr}</p>}
      <div className="admin-json-actions">
        <button className="btn btn-soft" onClick={()=>{ setJsonText(JSON.stringify(data,null,2)); setJsonErr(''); }}>Reset</button>
        <button className="btn" onClick={()=>{
          try{
            const parsed=JSON.parse(jsonText);
            if(!parsed || typeof parsed!=='object' || Array.isArray(parsed)) throw new Error('Content must be a JSON object');
            setData(parsed); setJsonErr('');
          }
          catch(err){ setJsonErr(err.message); }
        }}>Apply JSON</button>
      </div>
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
    {value && <img src={value.startsWith('http')?value: `${API_URL}${value}`} onError={hideBrokenImg} alt="preview" style={{width:120,height:80,objectFit:'cover',borderRadius:10,border:'1px solid var(--border)',marginTop:8}}/>}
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
      <Field label="Full Name"><input className="input" value={org.fullName||''} onChange={e=>upd('fullName',e.target.value)} /></Field>
    </div>
    <Field label="Tagline (Romans 15:20)"><input className="input" value={org.tagline||''} onChange={e=>upd('tagline',e.target.value)} /></Field>
    <div className="field-row">
      <Field label="Email 1"><input className="input" value={org.email||''} onChange={e=>upd('email',e.target.value)} /></Field>
      <Field label="Email 2"><input className="input" value={org.email2||''} onChange={e=>upd('email2',e.target.value)} /></Field>
    </div>
    <div className="field-row">
      <Field label="Phone 1"><input className="input" value={org.phone||''} onChange={e=>upd('phone',e.target.value)} /></Field>
      <Field label="Phone 2"><input className="input" value={org.phone2||''} onChange={e=>upd('phone2',e.target.value)} /></Field>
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
          <img src={img.startsWith('http')?img:`${API_URL}${img}`} onError={hideBrokenImg} alt="" style={{width:60,height:40,objectFit:'cover',borderRadius:8,border:'1px solid var(--border)'}}/>
          <input className="input" value={img} onChange={e=>{const arr=[...(h.images||[])]; arr[i]=e.target.value; upd('images',arr);}} style={{flex:1}}/>
          <label className="btn">Replace<input type="file" hidden accept="image/*" onChange={async e=>{const f=e.target.files?.[0]; if(!f) return; const url=await uploadImage(f); if(url){const arr=[...(h.images||[])]; arr[i]=url; upd('images',arr);}}} /></label>
          <button className="btn" onClick={()=>{const arr=[...(h.images||[])]; arr.splice(i,1); upd('images',arr);}}>Remove</button>
        </div>)}
      </div>
      <button className="btn btn-soft" style={{marginTop:10}} onClick={()=>upd('images',[...(h.images||[]),''])}>+ Add Image</button>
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
  const exportExcel=async()=>{
    const XLSX=await import('xlsx');
    const rows=progs.map((p,i)=>({
      'S.No': i+1,
      'Program': p.title||'',
      'Key': p.key||'',
      'Date': p.date||'',
      'Time': p.time||'',
      'Description': p.description||'',
      'Image': p.image||'',
    }));
    const ws=XLSX.utils.json_to_sheet(rows);
    ws['!cols']=[{wch:6},{wch:28},{wch:18},{wch:14},{wch:14},{wch:60},{wch:40}];
    const wb=XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb,ws,'Programs & Dates');
    const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
    const blob=new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download='hopebridge-programs-and-dates.xlsx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return <div className="admin-form">
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap'}}>
      <p className="small-note" style={{margin:0}}>Add the date and time each program was completed. Export an Excel sheet for funders.</p>
      <button className="btn btn-primary" onClick={exportExcel} disabled={!progs.length}>⬇ Export Excel (Programs + Dates)</button>
    </div>
    {progs.map((p,i)=> <div key={p.key||i} className="admin-card">
      <div className="field-row">
        <Field label="Key (slug)"><input className="input" value={p.key} onChange={e=>upd(i,'key',e.target.value)} /></Field>
        <Field label="Icon"><input className="input" value={p.icon} onChange={e=>upd(i,'icon',e.target.value)} /></Field>
      </div>
      <Field label="Title"><input className="input" value={p.title} onChange={e=>upd(i,'title',e.target.value)} /></Field>
      <div className="field-row">
        <Field label="Date"><input className="input" type="date" value={p.date||''} onChange={e=>upd(i,'date',e.target.value)} /></Field>
        <Field label="Time"><input className="input" type="time" value={p.time||''} onChange={e=>upd(i,'time',e.target.value)} /></Field>
      </div>
      <Field label="Description"><textarea rows={2} value={p.description} onChange={e=>upd(i,'description',e.target.value)} /></Field>
      <ImageField value={p.image} onChange={v=>upd(i,'image',v)} uploadImage={uploadImage} label="Program Image" />
      <button className="btn" style={{marginTop:10}} onClick={()=>{const arr=[...progs]; arr.splice(i,1); setData({...data,programs:arr});}}>Remove Program</button>
    </div>)}
    <button className="btn btn-soft" onClick={()=> setData({...data,programs:[...progs,{key:'new-'+Date.now(),title:'New Program',icon:'✦',date:'',time:'',description:'Describe impact.',image:''}]})}>+ Add Program</button>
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
        <Field label="Progress %"><input type="range" min={0} max={100} value={Number(p.progress)||0} onChange={e=>upd(i,'progress',Number(e.target.value))} /><span className="small-note">{Number(p.progress)||0}%</span></Field>
        <ImageField value={p.image} onChange={v=>upd(i,'image',v)} uploadImage={uploadImage} label="Project Image" />
      </div>
      <Field label="Description"><textarea rows={2} value={p.description} onChange={e=>upd(i,'description',e.target.value)} /></Field>
      <button className="btn" onClick={()=>{const arr=[...projs]; arr.splice(i,1); setData({...data,projects:arr});}}>Remove Project</button>
    </div>)}
    <button className="btn btn-soft" onClick={()=> setData({...data,projects:[...projs,{title:'New Project',status:'Current',category:'General',progress:0,image:'',description:'Project description'}]})}>+ Add Project</button>
  </div>;
}

function GalleryTab({data,setData,uploadImage}){
  const items=data.gallery||[];
  const upd=(i,k,v)=>{ const arr=[...items]; arr[i]={...arr[i],[k]:v}; setData({...data,gallery:arr}); };
  return <div className="admin-form">
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:12}}>
      {items.map((g,i)=> <div key={i} className="admin-card" style={{padding:10}}>
        <img src={g.src?.startsWith('http')?g.src:`${API_URL}${g.src}`} onError={hideBrokenImg} alt={g.alt} style={{width:'100%',height:110,objectFit:'cover',borderRadius:10,border:'1px solid var(--border)'}}/>
        <select className="input" value={g.category} onChange={e=>upd(i,'category',e.target.value)} style={{marginTop:8}}>{['bore-wells','blankets','children','bibles','sewing','church-work','conference','general'].map(c=> <option key={c} value={c}>{c}</option>)}</select>
        <input className="input" value={g.alt||''} onChange={e=>upd(i,'alt',e.target.value)} placeholder="Alt text" style={{marginTop:8}}/>
        <input className="input" value={g.src||''} onChange={e=>upd(i,'src',e.target.value)} placeholder="Image URL" style={{marginTop:8}}/>
        <label className="btn" style={{width:'100%',marginTop:8,textAlign:'center'}}>Upload Replace<input type="file" hidden accept="image/*" onChange={async e=>{const f=e.target.files?.[0]; if(!f) return; const url=await uploadImage(f); if(url) upd(i,'src',url);}}/></label>
        <button className="btn" style={{width:'100%',marginTop:6}} onClick={()=>{const arr=[...items]; arr.splice(i,1); setData({...data,gallery:arr});}}>Remove</button>
      </div>)}
    </div>
    <button className="btn btn-soft" style={{marginTop:12}} onClick={()=> setData({...data,gallery:[...items,{category:'general',src:'',alt:''}]})}>+ Add Image</button>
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
        <Field label="Date"><input className="input" type="date" value={(n.date||'').slice(0,10)} onChange={e=>upd(i,'date',e.target.value)} /></Field>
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

function BeliefsTab({data,setData}){
  const items=data.beliefs||[];
  const upd=(i,k,v)=>{ const arr=[...items]; arr[i]={...arr[i],[k]:v}; setData({...data,beliefs:arr}); };
  return <div className="admin-form">
    {items.map((b,i)=> <div key={i} className="admin-card">
      <div className="field-row">
        <Field label="Title"><input className="input" value={b.title||''} onChange={e=>upd(i,'title',e.target.value)} /></Field>
        <Field label="Verse"><input className="input" value={b.verse||''} onChange={e=>upd(i,'verse',e.target.value)} /></Field>
      </div>
      <Field label="Description"><textarea rows={2} value={b.desc||''} onChange={e=>upd(i,'desc',e.target.value)} /></Field>
      <button className="btn" onClick={()=>{const arr=[...items]; arr.splice(i,1); setData({...data,beliefs:arr});}}>Remove</button>
    </div>)}
    <button className="btn btn-soft" onClick={()=> setData({...data,beliefs:[...items,{title:'New Belief',verse:'Verse',desc:'Description'}]})}>+ Add Belief</button>
  </div>;
}

function VisionTab({data,setData}){
  const v=data.vision||{};
  const upd=(k,val)=> setData({...data,vision:{...v,[k]:val}});
  return <div className="admin-form">
    <Field label="Title"><input className="input" value={v.title||''} onChange={e=>upd('title',e.target.value)} /></Field>
    <Field label="Intro"><textarea rows={3} value={v.intro||''} onChange={e=>upd('intro',e.target.value)} /></Field>
    <Field label="Paragraphs (one per line)"><textarea rows={8} value={(v.paragraphs||[]).join('\n\n')} onChange={e=>upd('paragraphs',e.target.value.split('\n\n'))} /></Field>
    <div className="field-row">
      <Field label="Invitation Title"><input className="input" value={v.invitationTitle||''} onChange={e=>upd('invitationTitle',e.target.value)} /></Field>
      <Field label="Verses (comma separated)"><input className="input" value={(v.verses||[]).join(', ')} onChange={e=>upd('verses',e.target.value.split(',').map(s=>s.trim()))} /></Field>
    </div>
    <Field label="Invitation Text"><textarea rows={3} value={v.invitationText||''} onChange={e=>upd('invitationText',e.target.value)} /></Field>
  </div>;
}

function MoreTab({data,setData}){
  const pillars=data.pillars||[];
  const sts=data.serviceTimes||[];
  const di=data.donateInfo||{};
  return <div className="admin-form">
    <Field label="Pillars (comma separated — Love God, Connect Poor...)"><input className="input" value={pillars.join(', ')} onChange={e=>setData({...data,pillars:e.target.value.split(',').map(s=>s.trim())})} /></Field>
    <div>
      <p style={{fontWeight:700}}>Service Times</p>
      {sts.map((s,i)=> <div key={i} className="admin-card">
        <Field label="Day"><input className="input" value={s.day||''} onChange={e=>{const arr=[...sts]; arr[i]={...arr[i],day:e.target.value}; setData({...data,serviceTimes:arr});}} /></Field>
        <Field label="Times (one per line)"><textarea rows={2} value={(s.items||[]).join('\n')} onChange={e=>{const arr=[...sts]; arr[i]={...arr[i],items:e.target.value.split('\n')}; setData({...data,serviceTimes:arr});}} /></Field>
        <button className="btn" onClick={()=>{const arr=[...sts]; arr.splice(i,1); setData({...data,serviceTimes:arr});}}>Remove</button>
      </div>)}
      <button className="btn btn-soft" onClick={()=>setData({...data,serviceTimes:[...sts,{day:'Sunday',items:['9:30 AM Service']}]})}>+ Add Service</button>
    </div>
    <div>
      <p style={{fontWeight:700,margin:'8px 0 6px'}}>Donation Page</p>
      {[
        ['eyebrow','Eyebrow'],['title','Title'],['formTitle','Form Title'],['paypalHeading','PayPal Heading'],
        ['secureLabel','Secure Label'],['invalidNote','Invalid Form Note'],['recurringNote','Recurring Note'],
        ['stepsTitle','Steps Title'],['monthlyTitle','Monthly Title'],['monthlyButton','Monthly Button Label'],
        ['helpTitle','Help Title'],['demoSummary','Demo Summary'],['demoButton','Demo Button Label'],['savingButton','Saving Button Label'],
        ['phoneNote','Donate Phone Note'],
      ].map(([k,label])=> <Field key={k} label={label}><input className="input" value={di[k]||''} onChange={e=>setData({...data,donateInfo:{...di,[k]:e.target.value}})} /></Field>)}
      <Field label="Donate Text"><textarea rows={4} value={di.text||''} onChange={e=>setData({...data,donateInfo:{...di,text:e.target.value}})} /></Field>
      <Field label="Monthly Text"><textarea rows={2} value={di.monthlyText||''} onChange={e=>setData({...data,donateInfo:{...di,monthlyText:e.target.value}})} /></Field>
      <Field label="Steps (one per line)"><textarea rows={3} value={(di.steps||[]).join('\n')} onChange={e=>setData({...data,donateInfo:{...di,steps:e.target.value.split('\n').map(s=>s.trim()).filter(Boolean)}})} /></Field>
      <Field label="Amount Buttons (comma separated numbers)"><input className="input" value={(di.amounts||[]).join(', ')} onChange={e=>setData({...data,donateInfo:{...di,amounts:e.target.value.split(',').map(s=>s.trim()).filter(Boolean)}})} /></Field>
      <Field label="Gift Tiers (one per line: Amount | Label)"><textarea rows={4} value={(di.tiers||[]).map(t=>`${t.amount||''} | ${t.label||''}`).join('\n')} onChange={e=>setData({...data,donateInfo:{...di,tiers:e.target.value.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const [amount,...rest]=l.split('|').map(s=>s.trim()); return {amount,label:rest.join(' | ')};})}})} /></Field>
      <Field label="Donation Purposes (one per line)"><textarea rows={5} value={(di.purposes||[]).join('\n')} onChange={e=>setData({...data,donateInfo:{...di,purposes:e.target.value.split('\n').map(s=>s.trim()).filter(Boolean)}})} /></Field>
    </div>
    <Field label="Map Query"><input className="input" value={data.contact?.mapQuery||''} onChange={e=>setData({...data,contact:{...(data.contact||{}),mapQuery:e.target.value}})} /></Field>
  </div>;
}

const PAGE_SCHEMA = [
  ['home','Home Page',[
    ['serviceEyebrow','Service Eyebrow'],['serviceTitle','Service Title'],['serviceButton','Service Button'],
    ['missionEyebrow','Mission Eyebrow'],['missionTitle','Mission Title'],['missionText','Mission Text','textarea'],
    ['visionButton','Vision Button'],['beliefsButton','Beliefs Button'],
    ['ministriesEyebrow','Ministries Eyebrow'],['ministriesTitle','Ministries Title'],['ministriesText','Ministries Text','textarea'],
    ['ministriesButton','Ministries Button'],['programLinkText','Program Link Text'],
    ['testimonialsEyebrow','Testimonials Eyebrow'],['testimonialsTitle','Testimonials Title'],
    ['scriptureEyebrow','Scripture Eyebrow'],['scriptureNote','Scripture Note','textarea'],['scriptureButton','Scripture Button'],
  ]],
  ['about','About Page',[
    ['eyebrow','Eyebrow'],['lead','Lead','textarea'],['storyTitle','Story Title'],['scriptures','Story Scriptures (one per line)','lines'],
    ['storyNote','Story Note','textarea'],['visionTitle','Vision Title'],['missionTitle','Mission Title'],
    ['leadershipTitle','Leadership Title'],['leadershipEmpty','Leadership Empty Note'],
    ['valuesEyebrow','Values Eyebrow'],['valuesTitle','Values Title'],['valuesEmpty','Values Empty Note'],
    ['ctaTitle','CTA Title'],['ctaText','CTA Text','textarea'],['ctaButton','CTA Button'],
  ]],
  ['programs','Programs Page',[
    ['eyebrow','Eyebrow'],['title','Title'],['lead','Lead','textarea'],['ctaTitle','CTA Title'],['ctaText','CTA Text','textarea'],['empty','Empty Note'],
    ['detailLearnMore','Program Card Link Text'],['detailBack','Detail Back Link'],['detailDonateButton','Detail Donate Button'],
    ['detailContactButton','Detail Contact Button'],['detailNotFoundTitle','Detail Not Found Title'],
    ['detailNotFoundText','Detail Not Found Text','textarea'],['detailNotFoundButton','Detail Not Found Button'],
  ]],
  ['projects','Projects Page',[
    ['eyebrow','Eyebrow'],['title','Title'],['lead','Lead','textarea'],
    ['currentTitle','Current Title'],['currentNote','Current Note'],['currentEmpty','Current Empty Note'],
    ['completedTitle','Completed Title'],['completedEmpty','Completed Empty Note'],
  ]],
  ['gallery','Gallery Page',[
    ['eyebrow','Eyebrow'],['title','Title'],['lead','Lead','textarea'],['empty','Empty Note'],
  ]],
  ['news','News Page',[
    ['eyebrow','Eyebrow'],['title','Title'],['lead','Lead','textarea'],['empty','Empty Note'],['readMore','Read More Link'],
    ['faqsTitle','FAQs Title'],['faqsNote','FAQs Note'],['faqsEmpty','FAQs Empty Note'],
  ]],
  ['beliefs','Beliefs Page',[
    ['eyebrow','Eyebrow'],['title','Title'],['lead','Lead','textarea'],['empty','Empty Note'],
    ['joinEyebrow','Join Eyebrow'],['joinTitle','Join Title'],['joinText','Join Text'],
    ['joinButtonVision','Vision Button'],['joinButtonContact','Contact Button'],
  ]],
  ['vision','Vision Page',[
    ['eyebrow','Eyebrow'],['callTitle','Call Card Title'],['callScripture','Call Card Scripture'],
    ['leastTitle','Least Card Title'],['leastScripture','Least Card Scripture'],['inviteButton','Invite Button'],['empty','Empty Note'],
  ]],
  ['contact','Contact Page',[
    ['eyebrow','Eyebrow'],['title','Title'],['lead','Lead','textarea'],['formTitle','Form Title'],['findTitle','Find Us Title'],
    ['responseNote','Response Note'],['secureNote','Secure Note'],
  ]],
  ['volunteer','Volunteer Page',[
    ['eyebrow','Eyebrow'],['title','Title'],['lead','Lead','textarea'],['waysTitle','Ways Title'],['waysText','Ways Text','textarea'],
    ['formTitle','Form Title'],['skills','Skills (one per line)','lines'],
  ]],
  ['success','Success Page',[
    ['title','Title'],['text','Text','textarea'],['scripture','Scripture','textarea'],['homeButton','Home Button'],['projectsButton','Projects Button'],
  ]],
  ['cancel','Cancel Page',[
    ['title','Title'],['text','Text','textarea'],['contactButton','Contact Button'],
  ]],
  ['footer','Footer & Layout',[
    ['description','Footer Description','textarea'],['trust','Trust Badges (one per line)','lines'],
    ['ministryTitle','Ministry Column Title'],['serviceTimesTitle','Service Times Title'],['findUsTitle','Find Us Title'],
    ['rights','Copyright Suffix'],['pillarsLine','Bottom Tagline'],
  ]],
];

function PagesTab({data,setData}){
  const pages=data.pages||{};
  const upd=(sec,k,v)=> setData({...data, pages:{...pages, [sec]:{...(pages[sec]||{}), [k]:v}}});
  return <div className="admin-form">
    <p className="small-note" style={{margin:0}}>All page text, headings, buttons and footer content shown on the public site. Leave a field empty to hide that element.</p>
    {PAGE_SCHEMA.map(([sec,label,fields])=> <details key={sec} className="admin-card">
      <summary style={{fontWeight:700,cursor:'pointer'}}>{label}</summary>
      <div style={{display:'grid',gap:10,marginTop:10}}>
        {fields.map(([k,fl,type])=> {
          const val=pages[sec]?.[k];
          if(type==='lines') return <Field key={k} label={fl}><textarea rows={3} value={(Array.isArray(val)?val:[]).join('\n')} onChange={e=>upd(sec,k,e.target.value.split('\n').map(s=>s.trim()).filter(Boolean))} /></Field>;
          if(type==='textarea') return <Field key={k} label={fl}><textarea rows={3} value={val||''} onChange={e=>upd(sec,k,e.target.value)} /></Field>;
          return <Field key={k} label={fl}><input className="input" value={val||''} onChange={e=>upd(sec,k,e.target.value)} /></Field>;
        })}
      </div>
    </details>)}
  </div>;
}
