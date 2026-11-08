import { useState } from 'react';
import { apiPost, API_URL } from '../../api.js';
import { useNavigate, Link } from 'react-router-dom';
import { useContent } from '../../context/ContentContext.jsx';

export default function AdminLogin(){
  const { data } = useContent();
  const org = data.org || {};
  const [form,setForm]=useState({email:'',password:''});
  const [msg,setMsg]=useState('');
  const [loading,setLoading]=useState(false);
  const nav=useNavigate();

  const submit=async(e)=>{
    e.preventDefault();
    setMsg(''); setLoading(true);
    try{
      const r=await apiPost('/api/auth/login', form);
      localStorage.setItem('admin_token', r.token);
      setMsg('Welcome — redirecting…');
      setTimeout(()=>nav('/admin'),400);
    }catch(err){ setMsg(err.message); }
    finally{ setLoading(false); }
  };

  const seed = async()=>{
    setMsg('Seeding default admin…');
    try{
      const r=await apiPost('/api/auth/seed', {});
      setMsg(`Admin ready: ${r.admin?.email} — use password from .env or Admin123!`);
    }catch(e){ setMsg(e.message); }
  };

  return <div className="login-wrap">
    <div className="login-card">
      <div style={{textAlign:'center',marginBottom:16}}>
        <div className="logo" style={{justifyContent:'center',marginBottom:8}}><span className="logo-mark">✦</span><span>{org.logoText || org.name || 'Dwell For Christ'} Admin</span></div>
        <p className="small-note">Secure access — only authorized stewards may continue.</p>
      </div>
      <form className="form" onSubmit={submit}>
        <div>
          <label style={{fontWeight:700,fontSize:'.86rem'}}>Email</label>
          <input className="input" type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="admin@hopebridge.org"/>
        </div>
        <div>
          <label style={{fontWeight:700,fontSize:'.86rem'}}>Password</label>
          <input className="input" type="password" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="••••••••"/>
        </div>
        <button className="btn btn-primary" disabled={loading} style={{width:'100%',marginTop:6}}>
          {loading?'Signing in…':'Sign in'}
        </button>
        {msg && <p role="status" style={{fontSize:'.86rem',padding:10,background:'#f4f7f5',border:'1px solid var(--border)',borderRadius:10}}>{msg}</p>}
      </form>
      <div style={{marginTop:14,display:'grid',gap:8}}>
        <button className="btn" onClick={seed} type="button">Initialize / Seed Admin</button>
        <Link to="/" className="small-note" style={{textAlign:'center',display:'block'}}>← Back to website</Link>
        <p className="small-note" style={{textAlign:'center'}}>API: {API_URL}</p>
      </div>
    </div>
  </div>;
}
