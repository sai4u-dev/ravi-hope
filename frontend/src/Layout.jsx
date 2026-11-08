import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useContent } from './context/ContentContext.jsx';
import { apiPost } from './api.js';
import useReveal from './hooks/useReveal.js';

const projectMenu = [
  ['/projects', 'All Projects'],
  ['/programs#bore-wells', 'Bore Wells'],
  ['/programs#blankets', 'Blankets'],
  ['/programs#children', 'Children'],
  ['/programs#bibles', 'Bibles'],
  ['/programs#sewing', 'Sewing Machines'],
  ['/programs#church-work', 'Church Work'],
  ['/programs#conference', 'Bible Conference'],
];

const navLinks = [
  ['/', 'Home', false],
  ['/about', 'About Us', false],
  ['/projects', 'Projects', true],
  ['/gallery', 'Gallery', false],
  ['/beliefs', 'What We Believe', false],
  ['/vision', 'Our Vision', false],
  ['/contact', 'Contact', false],
];

export default function Layout() {
  const { data } = useContent();
  const [navOpen, setNavOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [bibleOpen, setBibleOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [showTop, setShowTop] = useState(false);
  const navRef = useRef(null);
  const location = useLocation();

  // Global reveal: re-scan after every route + content change so no page stays invisible
  useReveal([location.pathname, data]);

  // Scroll to top on route change (unless hash link — let hash handler deal with it)
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 500);
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    apiPost('/api/visits', {
      path: window.location.pathname,
      referrer: document.referrer || '',
      title: document.title,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }).catch(() => { });
  }, [location.pathname]);

  // Close mobile menu on route change + Escape + outside click
  useEffect(() => {
    setNavOpen(false);
    setProjectsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setNavOpen(false); setBibleOpen(false); } };
    const onClick = (e) => {
      if (navOpen && navRef.current && !navRef.current.contains(e.target)) setNavOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [navOpen]);

  useEffect(() => {
    document.body.style.overflow = navOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [navOpen]);

  const org = data.org || {};
  const pillars = data.pillars || ['Love God', 'Connect Poor', 'Feed Hungry', 'Spread the Word'];
  const serviceTimes = data.serviceTimes || [];
  const bibleUrl = org.biblePdfUrl || "https://dn760103.eu.archive.org/0/items/NewRevisedStandardVersionBible/New%20Revised%20Standard%20Version%20Bible.pdf";

  return <>
    <div className="loader hidden" aria-label="Loading"><span /></div>
    <a className="skip-link" href="#main">Skip to content</a>
    <div className="top-mission-bar">
      <div className="container top-mission-inner">
        <span className="top-mission-tag">✦ {org.tagline || 'Preaching the gospel where Christ is not known...'}</span>
        <span className="top-mission-contact">📞 {org.phone} &nbsp;•&nbsp; ✉️ {org.email}</span>
      </div>
    </div>
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`} role="banner" ref={navRef}>
      <div className="container nav-inner">
        <Link className="logo" to="/" aria-label="Dwell For Christ home" onClick={() => setNavOpen(false)}>
          <span className="logo-mark">✦</span>
          <span className="logo-text"><strong>{org.logoText || org.name || 'Dwell For Christ'}</strong><small>Hope to Millions • South India</small></span>
        </Link>
        <nav className={`nav-links ${navOpen ? 'open' : ''}`} id="primaryNav" aria-label="Primary navigation">
          {navLinks.map(([href, label, hasDrop]) => hasDrop ? (
            <div key={href} className={`nav-drop ${projectsOpen ? 'open' : ''}`}>
              <NavLink
                to={href}
                className={({ isActive }) => isActive ? 'active' : ''}
                onClick={() => setNavOpen(false)}
              >{label}</NavLink>
              <button
                type="button"
                className="drop-toggle"
                aria-expanded={projectsOpen}
                aria-label="Toggle Projects submenu"
                onClick={() => setProjectsOpen(!projectsOpen)}
              >▾</button>
              <div className="dropdown" role="menu">
                {projectMenu.map(([ph, pl]) => <Link key={pl} to={ph} role="menuitem" onClick={() => { setNavOpen(false); setProjectsOpen(false); }}>{pl}</Link>)}
              </div>
            </div>
          ) : (
            <NavLink key={href} to={href} className={({ isActive }) => isActive ? 'active' : ''} onClick={() => setNavOpen(false)}>{label}</NavLink>
          ))}
          {/* Mobile-only extras */}
          <div className="nav-mobile-extras">
            <Link to="/volunteer" onClick={() => setNavOpen(false)}>🤝 Serve as Volunteer</Link>
            <button type="button" onClick={() => { setNavOpen(false); setBibleOpen(true); }}>📖 Read Bible PDF</button>
            <Link to="/donate" className="mobile-donate" onClick={() => setNavOpen(false)}>❤ Donate Now</Link>
          </div>
        </nav>
        <div className="nav-actions">
          <button type="button" className="icon-btn bible-btn" onClick={() => setBibleOpen(true)} title="Read Bible PDF" aria-label="Read Bible PDF">📖</button>
          <button className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle dark or light mode" title="Toggle theme">{theme === 'dark' ? '☀︎' : '☾'}</button>
          <Link className="btn btn-primary btn-donate" to="/donate">Donate</Link>
          <button className="menu-btn" onClick={() => setNavOpen(!navOpen)} aria-controls="primaryNav" aria-expanded={navOpen} aria-label={navOpen ? 'Close menu' : 'Open menu'}>{navOpen ? '✕' : '☰'}</button>
        </div>
      </div>
      {/* Mobile backdrop */}
      {navOpen && <div className="nav-backdrop" onClick={() => setNavOpen(false)} aria-hidden="true" />}
    </header>
    <main id="main"><Outlet /></main>
    <div className="pillars-strip">
      <div className="container pillars-inner">
        {pillars.map((p, i) => <span key={i}>❤ {p}</span>)}
      </div>
    </div>
    <footer className="footer">
      <div className="container grid grid-4">
        <div>
          <Link className="logo" to="/"><span className="logo-mark">✦</span><span>{org.name}</span></Link>
          <p style={{ marginTop: 8, fontStyle: 'italic' }}>"{org.tagline}"</p>
          <p>Hope to Millions Ministry serving churches & communities in need with clean water, Bibles, food, clothing and the Gospel.</p>
          <div className="trust-strip">
            <span>🔒 PayPal Secure</span>
            <span>✓ Since 1980s</span>
          </div>
        </div>
        <div>
          <h3>Ministry</h3>
          <p>
            <Link to="/about">About Us</Link><br />
            <Link to="/vision">Our Vision</Link><br />
            <Link to="/beliefs">What We Believe</Link><br />
            <Link to="/projects">Projects</Link><br />
            <Link to="/gallery">Gallery</Link><br />
            <Link to="/news">News</Link>
          </p>
        </div>
        <div>
          <h3>Service Times</h3>
          {serviceTimes.map((s, i) => <p key={i} style={{ marginBottom: 8 }}><strong>{s.day}</strong><br />{(s.items || []).map((t, j) => <span key={j}>{t}<br /></span>)}</p>)}
          <p><Link to="/volunteer">Volunteer →</Link> · <Link to="/donate">Donate →</Link></p>
        </div>
        <div>
          <h3>Find Us</h3>
          <p>📞 Call us:<br />{org.phone}<br />{org.phone2}</p>
          <p>✉️ Email:<br />{org.email}<br />{org.email2}</p>
          <p>📍 Find us:<br />{org.address}</p>
          <p><Link to="/contact">Contact →</Link> · <Link to="/admin/login">Admin</Link></p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {org.name} — Dwell For Christ. All Rights Reserved.</span>
        <span>Love God • Connect Poor • Feed Hungry • Spread the Word</span>
      </div>
    </footer>
    {showTop && <button className="back-top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">↑</button>}
    <a className="whatsapp" href={`https://wa.me/${org.whatsapp}`} target="_blank" rel="noopener" aria-label="Contact on WhatsApp">💬 WhatsApp</a>
    <div className={`bible-modal ${bibleOpen ? 'open' : ''}`} onClick={(e) => e.target.classList.contains('bible-modal') && setBibleOpen(false)} role="dialog" aria-modal="true" aria-labelledby="bibleTitle">
      <div className="bible-box">
        <div className="modal-head"><div><h3 id="bibleTitle">Read the Holy Bible</h3><p className="small-note">Scroll, search, and download — hosted via admin PDF link.</p></div><button className="icon-btn" onClick={() => setBibleOpen(false)} aria-label="Close Bible PDF">✕</button></div>
        <iframe src={bibleUrl} title="Bible PDF preview" />
        <p className="small-note"><a href={bibleUrl} target="_blank" rel="noopener">Open PDF in new tab</a> • Replace anytime from Admin → Content → Org.</p>
      </div>
    </div>
  </>;
}
