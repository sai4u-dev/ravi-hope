import { useEffect, useState } from 'react';
import { apiGet } from '../../api.js';

export default function DonationsAdmin(){
  const [data,setData]=useState({items:[],total:0,page:1,pages:1});
  const [page,setPage]=useState(1);
  const [err,setErr]=useState('');
  const [loading,setLoading]=useState(true);

  const load=()=>{
    setLoading(true); setErr('');
    apiGet(`/api/admin/donations?page=${page}&limit=20`)
      .then(setData)
      .catch(e=>setErr(e.message))
      .finally(()=>setLoading(false));
  };
  useEffect(()=>{ load(); },[page]);

  const pages=Math.max(1,data.pages||1);

  return <>
    <div className="admin-topbar">
      <h1>Donations</h1>
      <button className="btn" onClick={load} disabled={loading}>{loading?'Loading…':'Refresh'}</button>
    </div>
    {err && <p className="admin-msg error">{err}</p>}
    <div className="admin-card" style={{overflow:'auto'}}>
      <table className="admin-table">
        <thead><tr><th>Date</th><th>Donor</th><th>Amount</th><th>Purpose</th><th>Status</th><th>PayPal</th></tr></thead>
        <tbody>
          {data.items.map(d=> <tr key={d._id}>
            <td>{new Date(d.createdAt).toLocaleString()}</td>
            <td><strong>{d.donorName}</strong><br/><span className="small-note">{d.donorEmail}<br/>{d.donorPhone}</span></td>
            <td><strong>${d.amount}</strong> {d.currency} <br/><span className="small-note">{d.frequency}</span></td>
            <td>{d.purpose}</td>
            <td><span className={`pill ${d.status==='completed'||d.status==='active'?'pill-success':''}`}>{d.status}</span></td>
            <td><span className="small-note">{d.paypalOrderId||d.paypalSubscriptionId||'—'}<br/>{d.paypalCaptureId||''}</span></td>
          </tr>)}
          {!data.items.length && <tr><td colSpan={6} className="small-note" style={{textAlign:'center',padding:16}}>{loading?'Loading donations…':'No donations yet. Test with PayPal sandbox.'}</td></tr>}
        </tbody>
      </table>
      <div className="admin-pager">
        <button className="btn" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button>
        <span className="small-note">Page {data.page||1} of {pages} • {data.total} total</span>
        <button className="btn" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next</button>
      </div>
    </div>
  </>;
}
