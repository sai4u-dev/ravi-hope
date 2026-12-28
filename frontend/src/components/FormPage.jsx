import { useState } from 'react';
import { apiPost } from '../api.js';
import { useContent } from '../context/ContentContext.jsx';

export default function FormPage({ type }) {
  const isVolunteer = type === 'volunteer';
  const { data } = useContent();
  const org = data.org || {};
  const contact = data.contact || {};
  const pc = data.pages?.contact || {};
  const pv = data.pages?.volunteer || {};
  const skills = pv.skills || [];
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
    try { const res = await apiPost('/api/forms', payload); setMsg(res.message || 'Thank you — we received your submission and will reply at our earliest convenience. God bless you!'); e.currentTarget.reset(); }
    catch (err) { setMsg(err.message || 'Could not submit form.'); }
    finally { setLoading(false); }
  };
  const okMsg = msg.toLowerCase().includes('thank');
  if (isVolunteer) return <>
    <section className="hero"><div className="container grid grid-2">
      <div>
        {pv.eyebrow && <p className="eyebrow">{pv.eyebrow}</p>}
        {pv.title && <h1>{pv.title}</h1>}
        {pv.lead && <p className="lead">{pv.lead}</p>}
      </div>
      <div className="card">
        {pv.waysTitle && <h3>{pv.waysTitle}</h3>}
        {pv.waysText && <p className="small-note">{pv.waysText}</p>}
        {(org.address || org.email || org.email2 || org.phone || org.phone2) && (
          <p className="small-note" style={{ marginTop: 8 }}>
            {org.address && <>📍 {org.address}<br /></>}
            {(org.email || org.email2) && <>📧 {org.email}{org.email2 ? ` · ${org.email2}` : ''}<br /></>}
            {(org.phone || org.phone2) && <>📞 {org.phone}{org.phone2 ? ` · ${org.phone2}` : ''}</>}
          </p>
        )}
      </div>
    </div></section>
    <section className="section"><div className="container" style={{ maxWidth: 720 }}><form className="card form" onSubmit={submit}>
      {pv.formTitle && <h2>{pv.formTitle}</h2>}
      <div className="grid grid-2">
        <div><label>Full Name *</label><input name="fullName" className="input" required placeholder="Your name" /></div>
        <div><label>Email *</label><input name="email" className="input" type="email" required placeholder="you@example.com" /></div>
      </div>
      <div className="grid grid-2">
        <div><label>Phone *</label><input name="phone" className="input" required placeholder="+91..." /></div>
        <div><label>Country / State *</label><input name="country" className="input" required placeholder="India / USA..." /></div>
      </div>
      {skills.length > 0 && <>
        <label>Skills / Interest *</label>
        <select name="skills" multiple required size={Math.min(5, skills.length)} className="input">
          {skills.map((s, i) => <option key={i}>{s}</option>)}
        </select>
        <p className="small-note">Hold Ctrl/Cmd to select multiple. Or choose one below on mobile:</p>
        <select name="skills_single" className="input">
          <option value="">-- pick one if multi-select is tricky --</option>
          {skills.map((s, i) => <option key={i}>{s}</option>)}
        </select>
      </>}
      <label>Availability Date *</label><input name="availabilityDate" className="input" type="date" required />
      <label>Message *</label><textarea name="message" rows={5} required placeholder="How would you like to serve? Share testimony & availability." />
      <button className="btn btn-primary" disabled={loading}>{loading ? 'Sending…' : 'Submit Application'}</button>
      {msg && <p role="status" style={{ padding: 10, background: okMsg ? '#e6f7ea' : '#ffe8e8', border: '1px solid ' + (okMsg ? '#c4e9cc' : '#f0b0b0'), borderRadius: 10 }}>{msg}</p>}
    </form></div></section>
  </>;
  const mapQuery = contact.mapQuery || org.address || '';
  return <>
    <section className="hero"><div className="container">
      {pc.eyebrow && <p className="eyebrow">{pc.eyebrow}</p>}
      {pc.title && <h1>{pc.title}</h1>}
      {pc.lead && <p className="lead">{pc.lead}</p>}
    </div></section>
    <section className="section"><div className="container grid grid-2">
      <form className="card form" onSubmit={submit}>
        {pc.formTitle && <h2>{pc.formTitle}</h2>}
        <div><label>Name *</label><input name="name" className="input" required placeholder="Your name" /></div>
        <div><label>Email *</label><input name="email" className="input" type="email" required placeholder="you@example.com" /></div>
        <div><label>Subject *</label><input name="subject" className="input" required placeholder="Donation / Partnership / Prayer..." /></div>
        <div><label>Message *</label><textarea name="message" rows={6} required placeholder="Share your heart, question, or partnership idea…" /></div>
        <button className="btn btn-primary" disabled={loading}>{loading ? 'Sending…' : 'Send Message'}</button>
        {msg && <p role="status" style={{ padding: 10, background: okMsg ? '#e6f7ea' : '#ffe8e8', border: '1px solid ' + (okMsg ? '#c4e9cc' : '#f0b0b0'), borderRadius: 10 }}>{msg}</p>}
      </form>
      <div className="card">
        {pc.findTitle && <h2>{pc.findTitle}</h2>}
        {(org.phone || org.phone2) && <p><strong>📞 Call us:</strong><br />{org.phone && <>Tel: {org.phone}<br /></>}{org.phone2}</p>}
        {(org.email || org.email2) && <p><strong>✉️ Email:</strong><br />{org.email}<br />{org.email2}</p>}
        {org.address && <p><strong>📍 Find us:</strong><br />{org.address}</p>}
        {Object.values(org.socials || {}).some(v => v && v !== '#') && (
          <p><strong>Social:</strong> {Object.entries(org.socials || {}).filter(([, v]) => v && v !== '#').map(([k, v]) => <a key={k} href={v} target="_blank" rel="noopener noreferrer" style={{ marginRight: 8, color: 'var(--green)' }}>{k}</a>)}</p>
        )}
        {mapQuery && <iframe className="map" title="Google Maps location" loading="lazy" allowFullScreen src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`} style={{ width: '100%', height: 220, border: '1px solid var(--border)', borderRadius: 12, marginTop: 10 }} />}
        {(pc.responseNote || pc.secureNote) && <div className="trust-strip" style={{ marginTop: 10 }}>{pc.responseNote && <span>{pc.responseNote}</span>}{pc.secureNote && <span>{pc.secureNote}</span>}</div>}
      </div>
    </div></section>
  </>;
}
