import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { apiGet } from '../../api.js';

export default function AdminLayout(){
  const nav=useNavigate();
  const [me,setMe]=useState(null);
  const [err,setErr]=useState('');

  useEffect(()=>{
    const token=localStorage.getItem('admin_token');
    if(!token){ nav('/admin/login'); return; }
    apiGet('/api/auth/me').then(r=>setMe(r.admin)).catch(e=>{
      setErr(e.message);
      if(e.message.toLowerCase().includes('auth') || e.message.includes('401')) {
        localStorage.removeItem('admin_token');
        nav('/admin/login');
      }
    });
  },[nav]);

  const logout=()=>{ localStorage.removeItem('admin_token'); nav('/admin/login'); };

  if(!me && !err) return <div style={{padding:40,textAlign:'center'}}>Verifying session…</div>;

  return <div className="admin-shell">
    <aside className="admin-side">
      <div className="admin-logo"><span className="logo-mark">✦</span><span>HopeBridge</span> <span style={{fontWeight:500,color:'var(--muted)'}}>Admin</span></div>
      <p className="small-note" style={{marginBottom:12}}>{me?.email || '—'}</p>
      <nav className="admin-nav">
        <NavLink to="/admin" end className={({isActive})=>isActive?'active':''}>📊 Dashboard</NavLink>
        <NavLink to="/admin/content" className={({isActive})=>isActive?'active':''}>✏️ Content & Images</NavLink>
        <NavLink to="/admin/donations" className={({isActive})=>isActive?'active':''}>💚 Donations</NavLink>
        <NavLink to="/admin/forms" className={({isActive})=>isActive?'active':''}>✉️ Messages & Volunteers</NavLink>
        <NavLink to="/admin/visits" className={({isActive})=>isActive?'active':''}>👁️ Visits</NavLink>
      </nav>
      <h2>Quick</h2>
      <div className="admin-nav">
        <Link to="/">View Website →</Link>
        <button onClick={logout}>Log out</button>
      </div>
      <div style={{marginTop:18,padding:12,background:'var(--green-50)',border:'1px solid var(--border)',borderRadius:12}}>
        <strong style={{fontSize:'.86rem'}}>Need help?</strong>
        <p className="small-note" style={{margin:'6px 0 0'}}>Edit every text, image, program & gallery in <em>Content & Images</em>. Donations are verified via PayPal server.</p>
      </div>
    </aside>
    <main className="admin-main">
      <Outlet context={{ me }} />
    </main>
  </div>;
}
