import { useEffect, useState } from 'react';
import { apiGet, API_URL } from '../../api.js';
import { Link } from 'react-router-dom';

function greeting(){
  const h=new Date().getHours();
  return h<12?'Good morning':h<17?'Good afternoon':'Good evening';
}

const EMPTY_STATS={donations:{total:0,completed:0,totalAmount:0},forms:0,visits:0,last7Days:[]};

export default function Dashboard(){
  const [stats,setStats]=useState(null);
  const [err,setErr]=useState('');
  const [loading,setLoading]=useState(true);

  const load=()=>{
    setLoading(true); setErr('');
    apiGet('/api/admin/stats')
      .then(r=>setStats(r || EMPTY_STATS))
      .catch(e=>setErr(e.message))
      .finally(()=>setLoading(false));
  };

  useEffect(load,[]);

  const today=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});

  const topbar=<div className="admin-topbar">
    <div>
      <h1>{greeting()} — here’s your ministry today</h1>
      <p className="small-note">{today} • Transparent stewardship • PayPal verified</p>
    </div>
    <div className="admin-topbar-actions">
      <button className="btn" onClick={load} disabled={loading}>{loading?'Refreshing…':'Refresh'}</button>
      <Link className="btn btn-primary" to="/admin/content">Edit Site Content →</Link>
    </div>
  </div>;

  if(err) return <>
    {topbar}
    <div className="admin-card admin-error">
      <strong>Could not load dashboard</strong>
      <p className="small-note">{err}</p>
      <p className="small-note">Ensure the API is running at <code>{API_URL}</code> and that you are logged in.</p>
      <button className="btn" onClick={load}>Try again</button>
    </div>
  </>;

  if(loading || !stats) return <>
    {topbar}
    <div className="admin-card small-note">Loading ministry insights…</div>
  </>;

  const s={...EMPTY_STATS,...stats,donations:{...EMPTY_STATS.donations,...(stats.donations||{})}};
  const totalAmount=Number(s.donations.totalAmount)||0;
  const last7=Array.isArray(s.last7Days)?s.last7Days:[];

  return <>
    {topbar}

    <div className="admin-stats">
      <div className="stat-mini">
        <p className="small-note">Total Donations</p>
        <strong>{s.donations.total}</strong>
        <span className="small-note">{s.donations.completed} completed • ${totalAmount.toFixed(2)} raised</span>
      </div>
      <div className="stat-mini">
        <p className="small-note">Messages</p>
        <strong>{s.forms}</strong>
        <span className="small-note">Contact + Volunteer inquiries</span>
      </div>
      <div className="stat-mini">
        <p className="small-note">Site Visits</p>
        <strong>{s.visits}</strong>
        <span className="small-note">Tracked with IP & referrer</span>
      </div>
      <div className="stat-mini stat-mini-accent">
        <p>Stewardship</p>
        <strong>${totalAmount.toFixed(2)}</strong>
        <span>Total completed giving</span>
      </div>
    </div>

    <div className="admin-grid-2">
      <div className="admin-card">
        <h3>Last 7 Days</h3>
        {last7.length ? <table className="admin-table">
          <thead><tr><th>Date</th><th>Donations</th><th>Amount</th></tr></thead>
          <tbody>{last7.map(r=> <tr key={r._id}><td>{r._id}</td><td>{r.count}</td><td>${(Number(r.amount)||0).toFixed(2)}</td></tr>)}</tbody>
        </table> : <p className="small-note">No recent donations yet. Share your /donate link with churches.</p>}
      </div>
      <div className="admin-card">
        <h3>PayPal Health</h3>
        <p className="small-note">One-time Orders + Subscriptions + Webhooks are wired server-side. Monthly/yearly uses Subscriptions API.</p>
        <ul className="admin-list">
          <li>Create Order → <code>/api/paypal/create-order</code></li>
          <li>Capture Order → <code>/api/paypal/capture-order</code></li>
          <li>Subscriptions → <code>/api/paypal/create-subscription</code></li>
          <li>Webhook → <code>/api/paypal/webhook</code> (verify via PAYPAL_WEBHOOK_ID)</li>
          <li>Config → <code>/api/paypal/config</code></li>
        </ul>
        <a className="btn btn-soft" href={`${API_URL}/api/paypal/config`} target="_blank" rel="noopener">Check PayPal Config</a>
      </div>
    </div>

    <div className="admin-card admin-next">
      <h3>Next steps</h3>
      <div className="grid grid-3">
        <Link className="card" to="/admin/content"><strong>✏️ Edit everything</strong><p className="small-note">Change texts, hero images, projects, gallery, testimonials, scripture & contact map.</p></Link>
        <Link className="card" to="/admin/donations"><strong>💚 See donations</strong><p className="small-note">Filter completed / created / subscription gifts with PayPal IDs.</p></Link>
        <Link className="card" to="/admin/forms"><strong>✉️ Respond to people</strong><p className="small-note">Contact forms & volunteer applications — export or delete after follow-up.</p></Link>
      </div>
    </div>
  </>;
}
