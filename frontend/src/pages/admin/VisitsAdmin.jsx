import { useEffect, useState } from 'react';
import { apiGet } from '../../api.js';

export default function VisitsAdmin(){
  const [data,setData]=useState({items:[],total:0,page:1,pages:1});
  const [page,setPage]=useState(1);
  const load=()=> apiGet(`/api/admin/visits?page=${page}&limit=20`).then(setData).catch(console.error);
  useEffect(()=>{ load(); },[page]);
  return <>
    <div className="admin-topbar"><h1 style={{margin:0}}>Site Visits</h1><button className="btn" onClick={load}>Refresh</button></div>
    <div className="admin-card" style={{overflow:'auto'}}>
      <table className="admin-table">
        <thead><tr><th>Time</th><th>Path</th><th>Referrer</th><th>IP</th><th>Device</th></tr></thead>
        <tbody>
          {data.items.map(v=> <tr key={v._id}>
            <td>{new Date(v.createdAt).toLocaleString()}</td>
            <td><code>{v.path}</code></td>
            <td className="small-note" style={{maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{v.referrer || 'Direct'}</td>
            <td className="small-note">{v.ip}</td>
            <td className="small-note" style={{maxWidth:220,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}} title={v.userAgent}>{v.userAgent?.slice(0,80)}</td>
          </tr>)}
          {!data.items.length && <tr><td colSpan={5} style={{textAlign:'center',padding:20}} className="small-note">No visits yet. Visit homepage to generate one.</td></tr>}
        </tbody>
      </table>
      <div style={{display:'flex',gap:8,marginTop:12}}><button className="btn" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button><span className="small-note">Page {data.page} of {data.pages} • {data.total}</span><button className="btn" disabled={page>=data.pages} onClick={()=>setPage(p=>p+1)}>Next</button></div>
    </div>
  </>;
}
