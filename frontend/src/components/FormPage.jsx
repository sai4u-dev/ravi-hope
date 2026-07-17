import { useState } from 'react';
import { apiPost } from '../api.js';

export default function FormPage({ type }) {
  const isVolunteer = type === 'volunteer';
  const [msg, setMsg] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    payload.type = type;
    if (isVolunteer) payload.skills = fd.getAll('skills');
    try { await apiPost('/api/forms', payload); setMsg('Thank you. Your submission was received successfully.'); e.currentTarget.reset(); }
    catch (err) { setMsg(err.message || 'Could not submit form.'); }
  };
  if (isVolunteer) return <><section className="hero"><div className="container grid grid-2"><div><p className="eyebrow">Volunteer</p><h1>Give your time, skills, and compassion.</h1><p className="lead">Volunteers support events, media, education mentoring, fundraising, medical camps, logistics, prayer support, and community outreach.</p></div><div className="card"><h3>Volunteer opportunities</h3><p>Teaching · Design · Fundraising · Healthcare · Logistics · Social media · Translation · Event support</p></div></div></section><section className="section"><div className="container"><form className="card form" onSubmit={submit}><h2>Volunteer Registration</h2><div className="form-row"><div><label>Full Name</label><input name="fullName" className="input" required /></div><div><label>Email</label><input name="email" className="input" type="email" required /></div></div><div className="form-row"><div><label>Phone</label><input name="phone" className="input" required /></div><div><label>Country</label><input name="country" className="input" required /></div></div><label>Skills</label><select name="skills" multiple required><option>Teaching</option><option>Healthcare</option><option>Fundraising</option><option>Design</option><option>Media</option><option>Logistics</option><option>Translation</option></select><label>Availability Date</label><input name="availabilityDate" className="input" type="date" required /><label>Message</label><textarea name="message" rows="5" required placeholder="Tell us how you would like to serve."></textarea><button className="btn btn-primary">Submit Application</button><p role="status">{msg}</p></form></div></section></>;
  return <><section className="hero"><div className="container"><p className="eyebrow">Contact</p><h1>Connect with our donor care and partnership team.</h1><p className="lead">For donations, partnerships, volunteer support, church collaborations, and media inquiries.</p></div></section><section className="section"><div className="container grid grid-2"><form className="card form" onSubmit={submit}><h2>Send a Message</h2><div><label>Name</label><input name="name" className="input" required /></div><div><label>Email</label><input name="email" className="input" type="email" required /></div><div><label>Subject</label><input name="subject" className="input" required /></div><div><label>Message</label><textarea name="message" rows="6" required /></div><button className="btn btn-primary">Send Message</button><p role="status">{msg}</p></form><div className="card"><h2>Organization Details</h2><p><strong>Email:</strong> hello@hopebridge.org</p><p><strong>Phone:</strong> +1 (555) 018-2040</p><p><strong>Social:</strong> Facebook · Instagram · X · LinkedIn · YouTube</p><iframe className="map" title="Google Maps location" loading="lazy" allowFullScreen src="https://www.google.com/maps?q=New%20York%20City&output=embed"></iframe></div></div></section></>;
}
