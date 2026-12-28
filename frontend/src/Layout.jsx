import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useContent } from './context/ContentContext.jsx';
import { apiPost } from './api.js';
import useReveal from './hooks/useReveal.js';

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
    const seo = data.seo || {};
    if (seo.siteTitle) document.title = seo.siteTitle;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && seo.description) meta.setAttribute('content', seo.description);
  }, [data.seo]);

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
  const pf = data.pages?.footer || {};
  const pillars = data.pillars || [];
  const serviceTimes = data.serviceTimes || [];
  const bibleUrl = org.biblePdfUrl || '';
  const projectMenu = [['/projects', 'All Projects'], ...(data.programs || []).filter(p => p.key).map(p => [`/programs#${p.key}`, p.title || p.key])];
  const trust = (pf.trust || []).filter(Boolean);

  return <>
    <div className="loader hidden" aria-label="Loading"><span /></div>
    <a className="skip-link" href="#main">Skip to content</a>
    {(org.tagline || org.phone || org.email) && (
      <div className="top-mission-bar">
        <div className="container top-mission-inner">
          {org.tagline && <span className="top-mission-tag">✦ {org.tagline}</span>}
          {(org.phone || org.email) && (
            <span className="top-mission-contact">
              {org.phone && <>📞 {org.phone}</>} {org.phone && org.email && <>&nbsp;•&nbsp;</>} {org.email && <>✉️ {org.email}</>}
            </span>
          )}
        </div>
      </div>
    )}
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`} role="banner" ref={navRef}>
      <div className="container nav-inner">
        <Link className="logo" to="/" aria-label={`${org.name || 'Home'} home`} onClick={() => setNavOpen(false)}>
          <span className="logo-mark">✦</span>
          <span className="logo-text"><strong>{org.logoText || org.name}</strong>{org.shortTagline && <small>{org.shortTagline}</small>}</span>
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
            {bibleUrl && <button type="button" onClick={() => { setNavOpen(false); setBibleOpen(true); }}>📖 Read Bible PDF</button>}
          </div>
        </nav>
        <div className="nav-actions">
          {bibleUrl && <button type="button" className="icon-btn bible-btn" onClick={() => setBibleOpen(true)} title="Read Bible PDF" aria-label="Read Bible PDF">📖</button>}
          <button className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle dark or light mode" title="Toggle theme">{theme === 'dark' ? '☀︎' : '☾'}</button>
          <Link className="btn btn-primary btn-donate" to="/donate">Donate</Link>
          <button className="menu-btn" onClick={() => setNavOpen(!navOpen)} aria-controls="primaryNav" aria-expanded={navOpen} aria-label={navOpen ? 'Close menu' : 'Open menu'}>{navOpen ? '✕' : '☰'}</button>
        </div>
      </div>
      {/* Mobile backdrop */}
      {navOpen && <div className="nav-backdrop" onClick={() => setNavOpen(false)} aria-hidden="true" />}
    </header>
    <main id="main"><Outlet /></main>
    {pillars.length > 0 && (
      <div className="pillars-strip">
        <div className="container pillars-inner">
          {pillars.map((p, i) => <span key={i}>❤ {p}</span>)}
        </div>
      </div>
    )}
    <footer className="footer">
      <div className="container grid grid-4">
        <div>
          <Link className="logo" to="/"><span className="logo-mark">✦</span><span>{org.name}</span></Link>
          {org.tagline && <p style={{ marginTop: 8, fontStyle: 'italic' }}>"{org.tagline}"</p>}
          {pf.description && <p>{pf.description}</p>}
          {trust.length > 0 && (
            <div className="trust-strip">
              {trust.map((t, i) => <span key={i}>{t}</span>)}
            </div>
          )}
        </div>
        <div>
          {pf.ministryTitle && <h3>{pf.ministryTitle}</h3>}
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
          {pf.serviceTimesTitle && <h3>{pf.serviceTimesTitle}</h3>}
          {serviceTimes.map((s, i) => <p key={i} style={{ marginBottom: 8 }}><strong>{s.day}</strong><br />{(s.items || []).map((t, j) => <span key={j}>{t}<br /></span>)}</p>)}
          <p><Link to="/volunteer">Volunteer →</Link></p>
        </div>
        <div>
          {pf.findUsTitle && <h3>{pf.findUsTitle}</h3>}
          {(org.phone || org.phone2) && <p>📞 Call us:<br />{org.phone}{org.phone && org.phone2 && <br />}{org.phone2}</p>}
          {(org.email || org.email2) && <p>✉️ Email:<br />{org.email}{org.email && org.email2 && <br />}{org.email2}</p>}
          {org.address && <p>📍 Find us:<br />{org.address}</p>}
          <p><Link to="/contact">Contact →</Link> · <Link to="/admin/login">Admin</Link></p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {org.name}{pf.rights ? ` — ${pf.rights}` : ''}</span>
        {pf.pillarsLine && <span>{pf.pillarsLine}</span>}
      </div>
    </footer>
    {showTop && <button className="back-top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">↑</button>}
    {org.whatsapp && <a className="whatsapp" href={`https://wa.me/${org.whatsapp}`} target="_blank" rel="noopener" aria-label="Contact on WhatsApp">💬 WhatsApp</a>}
    {bibleUrl && (
      <div className={`bible-modal ${bibleOpen ? 'open' : ''}`} onClick={(e) => e.target.classList.contains('bible-modal') && setBibleOpen(false)} role="dialog" aria-modal="true" aria-labelledby="bibleTitle">
        <div className="bible-box">
          <div className="modal-head"><div><h3 id="bibleTitle">Read the Holy Bible</h3><p className="small-note">Scroll, search, and download — hosted via admin PDF link.</p></div><button className="icon-btn" onClick={() => setBibleOpen(false)} aria-label="Close Bible PDF">✕</button></div>
          <iframe src={bibleUrl} title="Bible PDF preview" />
          <p className="small-note"><a href={bibleUrl} target="_blank" rel="noopener">Open PDF in new tab</a> • Replace anytime from Admin → Content → Org.</p>
        </div>
      </div>
    )}
  </>;
}
