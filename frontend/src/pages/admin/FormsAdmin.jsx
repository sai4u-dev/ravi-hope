import { useEffect, useState } from 'react';
import { apiGet, apiDelete } from '../../api.js';

export default function FormsAdmin(){
  const [filter,setFilter]=useState(''); // '', contact, volunteer
  const [data,setData]=useState({items:[],total:0,page:1,pages:1});
  const [page,setPage]=useState(1);
  const [msg,setMsg]=useState('');
  const load=()=>{
    const q=filter? `&type=${filter}`:'';
    apiGet(`/api/admin/forms?page=${page}&limit=20${q}`).then(setData).catch(e=>setMsg(e.message));
  };
  useEffect(()=>{ load(); },[page,filter]);
  const remove=async(id)=>{
    if(!confirm('Delete this submission?')) return;
    await apiDelete(`/api/admin/forms/${id}`);
    setMsg('Deleted');
    load();
  };
  return <>
    <div className="admin-topbar">
      <h1 style={{margin:0}}>Messages & Volunteers</h1>
      <div style={{display:'flex',gap:8}}>
        <select className="input" style={{width:180}} value={filter} onChange={e=>{setFilter(e.target.value); setPage(1);}}>
          <option value="">All types</option>
          <option value="contact">Contact</option>
          <option value="volunteer">Volunteer</option>
          <option value="newsletter">Newsletter</option>
        </select>
        <button className="btn" onClick={load}>Refresh</button>
      </div>
    </div>
    {msg && <p className="small-note" style={{background:'#eef7ef',padding:8,borderRadius:8,border:'1px solid var(--border)'}}>{msg}</p>}
    <div className="admin-card" style={{overflow:'auto'}}>
      <table className="admin-table">
        <thead><tr><th>Date</th><th>Type</th><th>Person</th><th>Message</th><th>Actions</th></tr></thead>
        <tbody>
          {data.items.map(f=> <tr key={f._id}>
            <td>{new Date(f.createdAt).toLocaleString()}</td>
            <td><span className="pill">{f.type}</span></td>
            <td><strong>{f.name || f.fullName || '—'}</strong><br/><span className="small-note">{f.email}<br/>{f.phone || f.country || ''}</span></td>
            <td style={{maxWidth:380}}><div className="small-note" style={{whiteSpace:'pre-wrap'}}>{f.message || JSON.stringify(f.metadata||{},null,2)}</div>{f.skills?.length? <div className="small-note">Skills: {f.skills.join(', ')}</div>:null}{f.availabilityDate? <div className="small-note">Avail: {f.availabilityDate}</div>:null}</td>
            <td><button className="btn" style={{padding:'6px 10px'}} onClick={()=>remove(f._id)}>Delete</button></td>
          </tr>)}
          {!data.items.length && <tr><td colSpan={5} style={{textAlign:'center',padding:20}} className="small-note">No submissions yet.</td></tr>}
        </tbody>
      </table>
      <div style={{display:'flex',gap:8,marginTop:12}}><button className="btn" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button><span className="small-note">Page {data.page} of {data.pages} • {data.total}</span><button className="btn" disabled={page>=data.pages} onClick={()=>setPage(p=>p+1)}>Next</button></div>
    </div>
  </>;
}
