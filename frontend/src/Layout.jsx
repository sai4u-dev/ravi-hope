import { Link, NavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useContent } from './context/ContentContext.jsx';
import { apiPost } from './api.js';

const navLinks = [
  ['/', 'Home'], ['/about', 'About'], ['/programs', 'Programs'], ['/donate', 'Donate'],
  ['/projects', 'Projects'], ['/gallery', 'Gallery'], ['/volunteer', 'Volunteer'], ['/contact', 'Contact']
];

export default function Layout({ children }) {
  const { data } = useContent();
  const [navOpen, setNavOpen] = useState(false);
  const [bibleOpen, setBibleOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    apiPost('/api/visits', {
      path: window.location.pathname,
      referrer: document.referrer || '',
      title: document.title,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }).catch(() => { });
  }, []);

  const org=data.org || {};
  const bibleUrl = org.biblePdfUrl || "https://dn760103.eu.archive.org/0/items/NewRevisedStandardVersionBible/New%20Revised%20Standard%20Version%20Bible.pdf";

  return <>
    <div className="loader hidden" aria-label="Loading"><span /></div>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="navbar" role="banner">
      <div className="container nav-inner">
        <Link className="logo" to="/" aria-label="HopeBridge home"><span className="logo-mark">✦</span><span>{org.name || 'HopeBridge'}</span></Link>
        <nav className={`nav-links ${navOpen ? 'open' : ''}`} id="primaryNav" aria-label="Primary navigation">
          {navLinks.map(([href, label]) => <NavLink key={href} to={href} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>)}
          <button type="button" onClick={() => setBibleOpen(true)}>Read Bible PDF</button>
          <Link to="/admin/login" style={{fontSize:'.78rem'}}>Admin</Link>
        </nav>
        <div className="nav-actions">
          <button className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle dark or light mode" title="Toggle theme">{theme==='dark'?'☀︎':'☾'}</button>
          <Link className="btn btn-primary" to="/donate">Donate</Link>
          <button className="menu-btn" onClick={() => setNavOpen(!navOpen)} aria-controls="primaryNav" aria-expanded={navOpen}>☰</button>
        </div>
      </div>
    </header>
    <main id="main">{children}</main>
    <footer className="footer">
      <div className="container grid grid-4">
        <div>
          <Link className="logo" to="/"><span className="logo-mark">✦</span><span>{org.name}</span></Link>
          <p style={{marginTop:8}}>{org.tagline}</p>
          <p>Serving communities with hope, compassion, dignity, and accountability.</p>
          <div className="trust-strip">
            <span>🔒 PayPal Secure</span>
            <span>✓ Verified Nonprofit</span>
          </div>
        </div>
        <div><h3>Quick Links</h3><p>{navLinks.slice(0, 4).map(([h, l]) => <span key={h}><Link to={h}>{l}</Link><br /></span>)}<Link to="/news">News</Link></p></div>
        <div><h3>Programs</h3><p>{(data.programs || []).slice(0,5).map(p => <span key={p.key}><Link to={`/programs#${p.key}`}>{p.title}</Link><br /></span>)}</p></div>
        <div><h3>Contact</h3><p>{org.email}<br />{org.phone}<br />{org.address}</p><p><a href="#">Privacy Policy</a> · <a href="#">Terms</a> · <Link to="/admin/login">Admin</Link></p></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} {org.name}. All rights reserved.</span><span>Registered charitable organization • Faith • Hope • Service</span></div>
    </footer>
    {showTop && <button className="back-top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">↑</button>}
    <a className="whatsapp" href={`https://wa.me/${org.whatsapp}`} aria-label="Contact on WhatsApp">💬 WhatsApp</a>
    <div className={`bible-modal ${bibleOpen ? 'open' : ''}`} onClick={(e) => e.target.classList.contains('bible-modal') && setBibleOpen(false)} role="dialog" aria-modal="true" aria-labelledby="bibleTitle">
      <div className="bible-box">
        <div className="modal-head"><div><h3 id="bibleTitle">Read the Holy Bible</h3><p className="small-note">Scroll, search, and download — hosted via admin PDF link.</p></div><button className="icon-btn" onClick={() => setBibleOpen(false)} aria-label="Close Bible PDF">✕</button></div>
        <iframe src={bibleUrl} title="Bible PDF preview" />
        <p className="small-note"><a href={bibleUrl} target="_blank" rel="noopener">Open PDF in new tab</a> • You can replace this link anytime from Admin → Content → Org.</p>
      </div>
    </div>
  </>;
}
