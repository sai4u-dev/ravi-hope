import { Link } from "react-router-dom";
import { useContent } from "../context/ContentContext.jsx";
import { API_URL } from "../api.js";
import useReveal from "../hooks/useReveal.js";

const FALLBACK_IMG = "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=70";

function resolveImg(src) {
  if (!src || typeof src !== "string") return FALLBACK_IMG;
  return src.startsWith("http") ? src : `${API_URL}${src}`;
}

function onImgError(e) {
  e.currentTarget.onerror = null;
  e.currentTarget.src = FALLBACK_IMG;
}

export default function Home() {
  const { data } = useContent();
  const hero = data.hero || {};
  const org = data.org || {};
  const impact = data.impact || [];
  const programs = (data.programs || []).slice(0, 6);
  const projects = (data.projects || []).slice(0, 3);
  const testimonials = data.testimonials || [];
  const serviceTimes = data.serviceTimes || [];
  const pillars = data.pillars || [];

  useReveal([data]);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="reveal">
            <p className="eyebrow">{hero.eyebrow}</p>
            <h1>{hero.title}</h1>
            <p className="lead">{hero.subtitle}</p>
            {org.heroScripture && (
              <div className="scripture-box" style={{ marginTop: 14 }}>
                {org.heroScripture}
              </div>
            )}
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/donate">
                {hero.ctaPrimary || "Donate Now"}
              </Link>
              <Link className="btn btn-soft" to="/vision">
                {hero.ctaSecondary || "Explore Our Mission"}
              </Link>
            </div>
            <div className="trust-strip">
              <span>🔒 PayPal Secure</span>
              <span>✓ Since 1980s</span>
              <span>♥ Water • Bibles • Food</span>
            </div>
          </div>
          <div className="reveal">
            <div className="hero-tinker" aria-label="Ministry images">
              {(hero.images || []).slice(0, 6).map((src, i) => (
                <figure key={i} className="tinker-card">
                  <img
                    src={resolveImg(src)}
                    onError={onImgError}
                    alt={`Dwell For Christ ministry ${i + 1}`}
                    loading="lazy"
                  />
                </figure>
              ))}
            </div>
            <p className="hero-note">
              Every gift is stewarded in love — bore wells, blankets, Bibles,
              sewing machines, children care & pastor training across Andhra
              Pradesh.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid grid-4">
            {impact.map((s, i) => (
              <div key={i} className="card stat reveal">
                <strong className="counter">
                  {Number(s.value).toLocaleString()}
                  {s.suffix}
                </strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
{/* 
      <section className="section section-muted">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Current Projects</p>
              <h2>Water is life — and so is the Living Water</h2>
              <p>
                “Water is life, and access to clean and safe water should be a
                basic human right. We provide churches and communities in need
                with sustainable water.” Contact us to sponsor a well.
              </p>
            </div>
            <Link className="btn btn-primary" to="/projects">
              Project Details →
            </Link>
          </div>

          <div className="grid grid-3">
            {projects.map((pr, i) => (
              <article key={i} className="card project-card reveal">
                <img src={resolveImg(pr.image)} onError={onImgError} alt={pr.title} />
                <div className="project-body">
                  <span className="badge">
                    {pr.status} • {pr.category}
                  </span>
                  <h3 style={{ marginTop: 8 }}>{pr.title}</h3>
                  <p className="small-note">{pr.description}</p>
                  <div className="progress">
                    <span style={{ width: `${pr.progress}%` }} />
                  </div>
                  <p className="small-note" style={{ marginTop: 6 }}>
                    <strong>{pr.progress}% funded</strong>
                  </p>
                </div>
              </article>
            ))}
          </div>
          
        </div>
      </section> */}

      <section className="section">
        <div className="container grid grid-2">
          <div className="card reveal service-card">
            <p className="eyebrow">Join us in person</p>
            <h2>Service Times</h2>
            {serviceTimes.map((s, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                <strong>{s.day}</strong>
                <ul>
                  {(s.items || []).map((t, j) => (
                    <li key={j}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="small-note" style={{ marginTop: 10 }}>
              📍 {org.mapShort || org.address}
            </p>
            <Link
              to="/contact"
              className="btn btn-soft"
              style={{ marginTop: 8 }}
            >
              Lets Hope to Jesus
            </Link>
          </div>
          <div className="card reveal">
            <p className="eyebrow">Our Mission</p>
            <h2>Share the Gospel. Strengthen the Church. Serve the poor.</h2>
            <p className="small-note">
              Our mission is to share the gospel of Jesus Christ with all
              mankind — to strengthen morally and also strengthen the Lord's
              work in spiritual way.
            </p>
            <div
              style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
                marginTop: 10,
              }}
            >
              {pillars.map((p, i) => (
                <span key={i} className="badge">
                  {p}
                </span>
              ))}
            </div>
            <div
              style={{
                marginTop: 12,
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <Link className="btn btn-primary" to="/vision">
                Our Vision
              </Link>
              <Link className="btn" to="/beliefs">
                What We Believe
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Ministries</p>
              <h2>Seven ways your love reaches villages</h2>
              <p>
                Bore wells, blankets, children, Bibles, sewing machines, church
                work & Bible conferences.
              </p>
            </div>
            <Link className="btn btn-soft" to="/programs">
              All Ministries →
            </Link>
          </div>
          <div className="grid grid-3">
            {programs.map((p) => (
              <div key={p.key} className="card reveal">
                <div className="program-icon">{p.icon}</div>
                <h3>{p.title}</h3>
                <p className="small-note">{p.description}</p>
                {p.image && (
                  <img
                    src={resolveImg(p.image)}
                    onError={onImgError}
                    alt={p.title}
                    style={{
                      width: "100%",
                      height: 140,
                      objectFit: "cover",
                      borderRadius: 10,
                      marginTop: 10,
                      border: "1px solid var(--border)",
                    }}
                  />
                )}
                <Link
                  to={`/programs#${p.key}`}
                  className="small-note"
                  style={{
                    color: "var(--green)",
                    fontWeight: 700,
                    marginTop: 8,
                    display: "inline-block",
                  }}
                >
                  Learn more →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Voices</p>
              <h2>Fruit from the field</h2>
            </div>
          </div>
          <div className="grid grid-3">
            {testimonials.map((t, i) => (
              <div key={i} className="card testimonial reveal">
                <p style={{ fontStyle: "italic", color: "var(--muted)" }}>
                  "{t.quote}"
                </p>
                <strong style={{ fontSize: ".9rem" }}>{t.name}</strong>
                <span className="small-note">{t.role}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div
            className="card reveal"
            style={{ textAlign: "center", padding: "28px 20px" }}
          >
            <p className="eyebrow">Scripture</p>
            <h2 style={{ maxWidth: 760, margin: "0 auto 10px" }}>
              {org.donationScripture ||
                "The gospel shall be preached in all the world — Matthew 24:14"}
            </h2>
            <p className="small-note">
              No donation is too small. Every dollar preaches, feeds, clothes
              and waters in Jesus' name.
            </p>
            <div
              style={{
                display: "flex",
                gap: 10,
                justifyContent: "center",
                marginTop: 12,
                flexWrap: "wrap",
              }}
            >
              <Link className="btn btn-gold" to="/donate">
                Donate
              </Link>
              <Link className="btn" to="/contact">
                Call {org.phone}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
