import { useEffect, useState } from 'react';
import { apiGet, API_URL } from '../../api.js';
import { Link } from 'react-router-dom';

export default function Dashboard(){
  const [stats,setStats]=useState(null);
  const [err,setErr]=useState('');
  useEffect(()=>{
    apiGet('/api/admin/stats').then(setStats).catch(e=>setErr(e.message));
  },[]);
  if(err) return <p style={{color:'#c0392b'}}>{err} — ensure MONGODB_URI is set and you are logged in. API: {API_URL}</p>;
  if(!stats) return <p>Loading ministry insights…</p>;
  const s=stats;
  return <>
    <div className="admin-topbar">
      <div>
        <h1 style={{margin:0}}>Good morning — here’s your ministry today</h1>
        <p className="small-note">Transparent stewardship • PayPal verified • Prayerfully accountable</p>
      </div>
      <Link className="btn btn-primary" to="/admin/content">Edit Site Content →</Link>
    </div>

    <div className="admin-stats">
      <div className="stat-mini"><p className="small-note" style={{margin:0}}>Total Donations</p><strong>{s.donations.total}</strong><br/><span className="small-note">{s.donations.completed} completed • ${s.donations.totalAmount.toFixed(2)} raised</span></div>
      <div className="stat-mini"><p className="small-note" style={{margin:0}}>Messages</p><strong>{s.forms}</strong><br/><span className="small-note">Contact + Volunteer inquiries</span></div>
      <div className="stat-mini"><p className="small-note" style={{margin:0}}>Site Visits</p><strong>{s.visits}</strong><br/><span className="small-note">Tracked with IP & referrer</span></div>
      <div className="stat-mini" style={{background:'var(--green)',color:'#fff',borderColor:'var(--green)'}}>
        <p style={{margin:0,opacity:.9,fontSize:'.78rem',letterSpacing:'.06em',textTransform:'uppercase'}}>Stewardship</p>
        <strong style={{color:'#fff'}}>${s.donations.totalAmount.toFixed(2)}</strong><br/><span style={{opacity:.9,fontSize:'.78rem'}}>Total completed giving</span>
      </div>
    </div>

    <div className="admin-grid-2">
      <div className="admin-card">
        <h3>Last 7 Days</h3>
        {s.last7Days?.length ? <table className="admin-table">
          <thead><tr><th>Date</th><th>Donations</th><th>Amount</th></tr></thead>
          <tbody>{s.last7Days.map(r=> <tr key={r._id}><td>{r._id}</td><td>{r.count}</td><td>${r.amount.toFixed(2)}</td></tr>)}</tbody>
        </table> : <p className="small-note">No recent donations yet. Share your /donate link with churches.</p>}
      </div>
      <div className="admin-card">
        <h3>PayPal Health</h3>
        <p className="small-note">One-time Orders + Subscriptions + Webhooks are wired server-side. Monthly/yearly uses Subscriptions API.</p>
        <ul style={{fontSize:'.86rem',color:'var(--muted)'}}>
          <li>Create Order → <code>/api/paypal/create-order</code></li>
          <li>Capture Order → <code>/api/paypal/capture-order</code></li>
          <li>Subscriptions → <code>/api/paypal/create-subscription</code></li>
          <li>Webhook → <code>/api/paypal/webhook</code> (verify via PAYPAL_WEBHOOK_ID)</li>
          <li>Config → <code>/api/paypal/config</code></li>
        </ul>
        <a className="btn btn-soft" href={`${API_URL}/api/paypal/config`} target="_blank" rel="noopener">Check PayPal Config</a>
      </div>
    </div>

    <div className="admin-card" style={{marginTop:14}}>
      <h3>Next steps</h3>
      <div className="grid grid-3" style={{marginTop:10}}>
        <Link className="card" to="/admin/content"><strong>✏️ Edit everything</strong><p className="small-note">Change texts, hero images, projects, gallery, testimonials, scripture & contact map.</p></Link>
        <Link className="card" to="/admin/donations"><strong>💚 See donations</strong><p className="small-note">Filter completed / created / subscription gifts with PayPal IDs.</p></Link>
        <Link className="card" to="/admin/forms"><strong>✉️ Respond to people</strong><p className="small-note">Contact forms & volunteer applications — export or delete after follow-up.</p></Link>
      </div>
    </div>
  </>;
}
