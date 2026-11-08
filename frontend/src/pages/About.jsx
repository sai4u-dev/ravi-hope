import { useContent } from '../context/ContentContext.jsx';
import { Link } from 'react-router-dom';
import useReveal from '../hooks/useReveal.js';

export default function About() {
  const { data } = useContent();
  const about = data.about || {};
  const values = about.values || [];
  const leaders = about.leaders || [];
  useReveal([data]);

  return <>
    <section className="hero"><div className="container">
      <p className="eyebrow">About Us — South India Church Mission</p>
      <h1>{about.historyTitle || 'Welcome to the South India Church Mission'}</h1>
      <p className="lead">Hope to Millions Ministry — a beacon of hope & compassion initiated by Talluri Joseph in the 1980s, carried by Talluri Suresh Paul, expanded by Talluri Roni Joseph since 2012.</p>
    </div></section>

    <section className="section"><div className="container grid grid-2">
      <div className="card reveal">
        <h2>Our Story</h2>
        <p>{about.historyText || 'Our story of faith, loss, perseverance and growth across South India villages.'}</p>
        <div className="scripture-box" style={{ marginTop: 12 }}>“So do not fear, for I am with you... I will strengthen you and help you.” — Isaiah 41:10</div>
        <div className="scripture-box" style={{ marginTop: 8 }}>“Therefore go and make disciples of all nations...” — Matthew 28:19-20</div>
        <p className="small-note" style={{ marginTop: 10 }}>Being a Christian where Christianity is only 2.3% is challenging — yet we shine light in darkness with hope, healing and the gospel. Thank you for standing with us.</p>
      </div>
      <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
        <div className="card reveal"><h2>Vision</h2><p>{about.vision || 'Every unreached village hears the Gospel.'}</p></div>
        <div className="card reveal"><h2>Mission</h2><p>{about.mission || 'Share the Gospel and strengthen the church.'}</p></div>
        <div className="card reveal">
          <h3>Leadership</h3>
          {leaders.length ? leaders.map((m, i) => <div key={i} style={{ marginTop: 10, paddingTop: 10, borderTop: i ? '1px solid var(--border)' : 'none' }}>
            <strong>{m.name}</strong><p className="small-note" style={{ color: 'var(--green)', fontWeight: 700 }}>{m.role}</p>
            <p className="small-note">{m.bio}</p>
          </div>) : <p className="small-note">Leadership profiles coming soon.</p>}
        </div>
      </div>
    </div></section>

    <section className="section"><div className="container">
      <div className="section-head"><div><p className="eyebrow">Love God • Connect Poor • Feed Hungry • Spread the Word</p><h2>What guides our work.</h2></div></div>
      <div className="grid grid-4">{values.length ? values.map((v, i) => <div key={i} className="card reveal"><h3>{v.title}</h3><p className="small-note">{v.desc}</p></div>) : <p className="small-note">Values coming soon.</p>}</div>
    </div></section>

    <section className="section"><div className="container"><div className="cta-band">
      <div><h3>Partner with a village church today</h3><p className="small-note">Bore wells, Bibles, blankets, sewing machines — every gift preaches where Christ is not known.</p></div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Link className="btn btn-primary" to="/donate">Give with trust →</Link>
        <Link className="btn" to="/vision">Read Our Vision</Link>
      </div>
    </div></div></section>
  </>;
}
