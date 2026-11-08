import { useEffect, useState } from 'react';
import { apiGet, apiDelete } from '../../api.js';

export default function FormsAdmin(){
  const [filter,setFilter]=useState(''); // '', contact, volunteer
  const [data,setData]=useState({items:[],total:0,page:1,pages:1});
  const [page,setPage]=useState(1);
  const [msg,setMsg]=useState('');
  const [loading,setLoading]=useState(true);

  const load=()=>{
    const q=filter? `&type=${filter}`:'';
    setLoading(true);
    apiGet(`/api/admin/forms?page=${page}&limit=20${q}`)
      .then(r=>{ setData(r); setMsg(''); })
      .catch(e=>setMsg('❌ '+e.message))
      .finally(()=>setLoading(false));
  };
  useEffect(()=>{ load(); },[page,filter]);

  const remove=async(id)=>{
    if(!confirm('Delete this submission?')) return;
    try{
      await apiDelete(`/api/admin/forms/${id}`);
      setMsg('Deleted');
      load();
    }catch(e){ setMsg('❌ '+e.message); }
  };

  const pages=Math.max(1,data.pages||1);

  return <>
    <div className="admin-topbar">
      <h1>Messages & Volunteers</h1>
      <div className="admin-topbar-actions">
        <select className="input" style={{width:170}} value={filter} onChange={e=>{setFilter(e.target.value); setPage(1);}}>
          <option value="">All types</option>
          <option value="contact">Contact</option>
          <option value="volunteer">Volunteer</option>
          <option value="newsletter">Newsletter</option>
        </select>
        <button className="btn" onClick={load} disabled={loading}>{loading?'Loading…':'Refresh'}</button>
      </div>
    </div>
    {msg && <p className={`admin-msg ${msg.startsWith('❌')?'error':'ok'}`}>{msg}</p>}
    <div className="admin-card" style={{overflow:'auto'}}>
      <table className="admin-table">
        <thead><tr><th>Date</th><th>Type</th><th>Person</th><th>Message</th><th>Actions</th></tr></thead>
        <tbody>
          {data.items.map(f=> <tr key={f._id}>
            <td>{new Date(f.createdAt).toLocaleString()}</td>
            <td><span className="pill">{f.type}</span></td>
            <td><strong>{f.name || f.fullName || '—'}</strong><br/><span className="small-note">{f.email}<br/>{f.phone || f.country || ''}</span></td>
            <td style={{maxWidth:380}}><div className="small-note" style={{whiteSpace:'pre-wrap'}}>{f.message || JSON.stringify(f.metadata||{},null,2)}</div>{f.skills?.length? <div className="small-note">Skills: {f.skills.join(', ')}</div>:null}{f.availabilityDate? <div className="small-note">Avail: {f.availabilityDate}</div>:null}</td>
            <td><button className="btn" style={{padding:'5px 10px'}} onClick={()=>remove(f._id)}>Delete</button></td>
          </tr>)}
          {!data.items.length && <tr><td colSpan={5} style={{textAlign:'center',padding:16}} className="small-note">{loading?'Loading submissions…':'No submissions yet.'}</td></tr>}
        </tbody>
      </table>
      <div className="admin-pager">
        <button className="btn" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button>
        <span className="small-note">Page {data.page||1} of {pages} • {data.total}</span>
        <button className="btn" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next</button>
      </div>
    </div>
  </>;
}
