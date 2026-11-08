import { useState } from 'react';
import { apiPost } from '../api.js';
import { useContent } from '../context/ContentContext.jsx';
import { API_URL } from '../api.js';

export default function FormPage({ type }) {
  const isVolunteer = type === 'volunteer';
  const { data } = useContent();
  const org = data.org || {};
  const contact = data.contact || {};
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    payload.type = type;
    if (isVolunteer) {
      payload.skills = fd.getAll('skills');
      if (!payload.skills.length && fd.get('skills_single')) payload.skills = [fd.get('skills_single')];
    }
    try { await apiPost('/api/forms', payload); setMsg('Thank you — we received your submission and will reply at our earliest convenience. God bless you! ❤️'); e.currentTarget.reset(); }
    catch (err) { setMsg(err.message || 'Could not submit form.'); }
    finally { setLoading(false); }
  };
  if (isVolunteer) return <>
    <section className="hero"><div className="container grid grid-2">
      <div><p className="eyebrow">Serve — Prayer • Giving • Going</p><h1>Share not only the gospel, but your very self. (1 Thess 2:8)</h1><p className="lead">Volunteers support bore-well dedications, blanket outreaches, Bible distribution, sewing training, children care, conferences, media, prayer and fundraising — side by side with village pastors.</p></div>
      <div className="card"><h3>Ways to serve</h3><p className="small-note">Prayer Partner · Bore-Well Sponsor · Bible Giver · Blanket Drive · Sewing Trainer · Teacher · Medical Help · Media & Translation · Conference Volunteer</p><p className="small-note" style={{ marginTop: 8 }}>📍 {org.address}<br />📧 {org.email} · {org.email2}<br />📞 {org.phone} · {org.phone2}</p></div>
    </div></section>
    <section className="section"><div className="container" style={{ maxWidth: 720 }}><form className="card form" onSubmit={submit}>
      <h2>Volunteer Registration</h2>
      <div className="grid grid-2">
        <div><label>Full Name *</label><input name="fullName" className="input" required placeholder="Your name" /></div>
        <div><label>Email *</label><input name="email" className="input" type="email" required placeholder="you@example.com" /></div>
      </div>
      <div className="grid grid-2">
        <div><label>Phone *</label><input name="phone" className="input" required placeholder="+91..." /></div>
        <div><label>Country / State *</label><input name="country" className="input" required placeholder="India / USA..." /></div>
      </div>
      <label>Skills / Interest *</label>
      <select name="skills" multiple required size={5} className="input">
        <option>Prayer Support</option><option>Bore Wells</option><option>Blanket Outreach</option><option>Children Care</option><option>Bible Distribution</option><option>Sewing Training</option><option>Teaching</option><option>Healthcare</option><option>Media / Translation</option><option>Fundraising</option>
      </select>
      <p className="small-note">Hold Ctrl/Cmd to select multiple. Or choose one below on mobile:</p>
      <select name="skills_single" className="input">
        <option value="">-- pick one if multi-select is tricky --</option>
        <option>Prayer Support</option><option>Bore Wells</option><option>Blanket Outreach</option><option>Children Care</option><option>Bible Distribution</option><option>Sewing Training</option>
      </select>
      <label>Availability Date *</label><input name="availabilityDate" className="input" type="date" required />
      <label>Message *</label><textarea name="message" rows={5} required placeholder="How would you like to serve? Share testimony & availability." />
      <button className="btn btn-primary" disabled={loading}>{loading ? 'Sending…' : 'Submit Application'}</button>
      {msg && <p role="status" style={{ padding: 10, background: msg.includes('Thank you') ? '#e6f7ea' : '#ffe8e8', border: '1px solid ' + (msg.includes('Thank you') ? '#c4e9cc' : '#f0b0b0'), borderRadius: 10 }}>{msg}</p>}
    </form></div></section>
  </>;
  return <>
    <section className="hero"><div className="container"><p className="eyebrow">Contact Us</p><h1>Send us an email — we reply at our earliest convenience.</h1><p className="lead">For donations, partnerships, prayer requests, church collaborations and media — call, email or visit Pathamaguluru.</p></div></section>
    <section className="section"><div className="container grid grid-2">
      <form className="card form" onSubmit={submit}>
        <h2>Send a Message</h2>
        <div><label>Name *</label><input name="name" className="input" required placeholder="Your name" /></div>
        <div><label>Email *</label><input name="email" className="input" type="email" required placeholder="you@example.com" /></div>
        <div><label>Subject *</label><input name="subject" className="input" required placeholder="Donation / Partnership / Prayer..." /></div>
        <div><label>Message *</label><textarea name="message" rows={6} required placeholder="Share your heart, question, or partnership idea…" /></div>
        <button className="btn btn-primary" disabled={loading}>{loading ? 'Sending…' : 'Send Message'}</button>
        {msg && <p role="status" style={{ padding: 10, background: msg.includes('Thank you') ? '#e6f7ea' : '#ffe8e8', border: '1px solid ' + (msg.includes('Thank you') ? '#c4e9cc' : '#f0b0b0'), borderRadius: 10 }}>{msg}</p>}
      </form>
      <div className="card">
        <h2>Find Us</h2>
        <p><strong>📞 Call us:</strong><br />Tel: {org.phone}<br />{org.phone2}</p>
        <p><strong>✉️ Email:</strong><br />{org.email}<br />{org.email2}</p>
        <p><strong>📍 Find us:</strong><br />{org.address}</p>
        <p><strong>Social:</strong> {Object.entries(org.socials || {}).map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener" style={{ marginRight: 8, color: 'var(--green)' }}>{k}</a>)}</p>
        <iframe className="map" title="Google Maps location" loading="lazy" allowFullScreen src={`https://www.google.com/maps?q=${encodeURIComponent(contact.mapQuery || org.address || 'Pathamaguluru Andhra Pradesh')}&output=embed`} style={{ width: '100%', height: 220, border: '1px solid var(--border)', borderRadius: 12, marginTop: 10 }} />
        <div className="trust-strip" style={{ marginTop: 10 }}><span>Response &lt; 48h</span><span>PayPal Secure</span></div>
      </div>
    </div></section>
  </>;
}
