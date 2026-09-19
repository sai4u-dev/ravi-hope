import { useState } from 'react';
import { apiPost } from '../api.js';
import { useContent } from '../context/ContentContext.jsx';
import { API_URL } from '../api.js';

export default function FormPage({ type }) {
  const isVolunteer = type === 'volunteer';
  const { data } = useContent();
  const org=data.org||{};
  const contact=data.contact||{};
  const [msg, setMsg] = useState('');
  const [loading,setLoading]=useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    payload.type = type;
    if (isVolunteer) {
      payload.skills = fd.getAll('skills');
      // handle multi-select better for mobile
      if(!payload.skills.length && fd.get('skills_single')) payload.skills=[fd.get('skills_single')];
    }
    try { await apiPost('/api/forms', payload); setMsg('Thank you — we received your submission and will reply within 24 hours. ❤️'); e.currentTarget.reset(); }
    catch (err) { setMsg(err.message || 'Could not submit form.'); }
    finally{ setLoading(false); }
  };
  if (isVolunteer) return <>
    <section className="hero"><div className="container grid grid-2">
      <div><p className="eyebrow">Volunteer</p><h1>Give your time, skills, and compassion.</h1><p className="lead">Volunteers support events, media, education mentoring, fundraising, medical camps, logistics, prayer support, and community outreach — side by side with local partners.</p></div>
      <div className="card"><h3>Volunteer opportunities</h3><p className="small-note">Teaching · Design · Fundraising · Healthcare · Logistics · Social media · Translation · Event support</p><p className="small-note" style={{marginTop:8}}>📍 Headquarters: {org.address}<br/>📧 {org.email} · {org.phone}</p></div>
    </div></section>
    <section className="section"><div className="container" style={{maxWidth:720}}><form className="card form" onSubmit={submit}>
      <h2>Volunteer Registration</h2>
      <div className="grid grid-2">
        <div><label>Full Name *</label><input name="fullName" className="input" required placeholder="Jane Doe" /></div>
        <div><label>Email *</label><input name="email" className="input" type="email" required placeholder="you@example.com" /></div>
      </div>
      <div className="grid grid-2">
        <div><label>Phone *</label><input name="phone" className="input" required placeholder="+1 555..." /></div>
        <div><label>Country *</label><input name="country" className="input" required placeholder="United States" /></div>
      </div>
      <label>Skills *</label>
      <select name="skills" multiple required size={4} className="input">
        <option>Teaching</option><option>Healthcare</option><option>Fundraising</option><option>Design</option><option>Media</option><option>Logistics</option><option>Translation</option><option>Prayer Support</option>
      </select>
      <p className="small-note">Hold Ctrl/Cmd to select multiple. Or choose one below on mobile:</p>
      <select name="skills_single" className="input">
        <option value="">-- pick one if multi-select is tricky --</option>
        <option>Teaching</option><option>Healthcare</option><option>Fundraising</option><option>Design</option><option>Media</option><option>Logistics</option><option>Translation</option>
      </select>
      <label>Availability Date *</label><input name="availabilityDate" className="input" type="date" required />
      <label>Message *</label><textarea name="message" rows={5} required placeholder="Tell us how you would like to serve, your testimony, and availability." />
      <button className="btn btn-primary" disabled={loading}>{loading?'Sending…':'Submit Application'}</button>
      {msg && <p role="status" style={{padding:10,background:msg.includes('Thank you')?'#e6f7ea':'#ffe8e8',border:'1px solid '+(msg.includes('Thank you')?'#c4e9cc':'#f0b0b0'),borderRadius:10}}>{msg}</p>}
    </form></div></section>
  </>;
  return <>
    <section className="hero"><div className="container"><p className="eyebrow">Contact</p><h1>Connect with our donor care and partnership team.</h1><p className="lead">For donations, partnerships, volunteer support, church collaborations, and media inquiries — we reply within one business day.</p></div></section>
    <section className="section"><div className="container grid grid-2">
      <form className="card form" onSubmit={submit}>
        <h2>Send a Message</h2>
        <div><label>Name *</label><input name="name" className="input" required placeholder="Your name" /></div>
        <div><label>Email *</label><input name="email" className="input" type="email" required placeholder="you@example.com" /></div>
        <div><label>Subject *</label><input name="subject" className="input" required placeholder="How can we help?" /></div>
        <div><label>Message *</label><textarea name="message" rows={6} required placeholder="Share your heart, question, or partnership idea…" /></div>
        <button className="btn btn-primary" disabled={loading}>{loading?'Sending…':'Send Message'}</button>
        {msg && <p role="status" style={{padding:10,background:msg.includes('Thank you')?'#e6f7ea':'#ffe8e8',border:'1px solid '+(msg.includes('Thank you')?'#c4e9cc':'#f0b0b0'),borderRadius:10}}>{msg}</p>}
      </form>
      <div className="card">
        <h2>Organization Details</h2>
        <p><strong>Email:</strong> {org.email}<br/><strong>Phone:</strong> {org.phone}<br/><strong>Address:</strong> {org.address}<br/><strong>Bible PDF:</strong> <a href={org.biblePdfUrl} target="_blank" rel="noopener" style={{color:'var(--green)',fontWeight:700}}>Open</a></p>
        <p><strong>Social:</strong> {Object.entries(org.socials||{}).map(([k,v])=> <a key={k} href={v} target="_blank" rel="noopener" style={{marginRight:8,color:'var(--green)'}}>{k}</a>)}</p>
        <iframe className="map" title="Google Maps location" loading="lazy" allowFullScreen src={`https://www.google.com/maps?q=${encodeURIComponent(contact.mapQuery||org.address||'New York City')}&output=embed`} style={{width:'100%',height:220,border:'1px solid var(--border)',borderRadius:12,marginTop:10}} />
        <div className="trust-strip" style={{marginTop:10}}><span>Response &lt; 24h</span><span>PayPal Secure</span></div>
      </div>
    </div></section>
  </>;
}
