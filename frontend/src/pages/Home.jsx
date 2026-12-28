import { Link } from "react-router-dom";
import { useContent } from "../context/ContentContext.jsx";
import useReveal from "../hooks/useReveal.js";
import ImageCarousel from "../components/ImageCarousel.jsx";
import { imgUrl, hideBroken } from "../utils/img.js";

export default function Home() {
  const { data } = useContent();
  const hero = data.hero || {};
  const org = data.org || {};
  const impact = data.impact || [];
  const programs = (data.programs || []).slice(0, 6);
  const testimonials = data.testimonials || [];
  const serviceTimes = data.serviceTimes || [];
  const pillars = data.pillars || [];
  const hm = data.pages?.home || {};

  useReveal([data]);

  return (
    <>
      <section className="hero hero-skin hero-only">
        <div className="container">
          {hero.title && <h1 className="hero-title">{hero.title}</h1>}
          <ImageCarousel
            images={(hero.images || []).map(imgUrl).filter(Boolean)}
            alt={org.name || "Ministry images"}
          />
        </div>
      </section>

      {impact.length > 0 && (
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
      )}

      <section className="section">
        <div className="container grid grid-2">
          <div className="card reveal service-card">
            {hm.serviceEyebrow && <p className="eyebrow">{hm.serviceEyebrow}</p>}
            {hm.serviceTitle && <h2>{hm.serviceTitle}</h2>}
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
            {(org.mapShort || org.address) && (
              <p className="small-note" style={{ marginTop: 10 }}>
                📍 {org.mapShort || org.address}
              </p>
            )}
            {hm.serviceButton && (
              <Link to="/contact" className="btn btn-soft" style={{ marginTop: 8 }}>
                {hm.serviceButton}
              </Link>
            )}
          </div>
          <div className="card reveal">
            {hm.missionEyebrow && <p className="eyebrow">{hm.missionEyebrow}</p>}
            {hm.missionTitle && <h2>{hm.missionTitle}</h2>}
            {hm.missionText && <p className="small-note">{hm.missionText}</p>}
            {pillars.length > 0 && (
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
            )}
            <div
              style={{
                marginTop: 12,
                display: "flex",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              {hm.visionButton && (
                <Link className="btn btn-primary" to="/vision">
                  {hm.visionButton}
                </Link>
              )}
              {hm.beliefsButton && (
                <Link className="btn" to="/beliefs">
                  {hm.beliefsButton}
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {programs.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <div>
                {hm.ministriesEyebrow && <p className="eyebrow">{hm.ministriesEyebrow}</p>}
                {hm.ministriesTitle && <h2>{hm.ministriesTitle}</h2>}
                {hm.ministriesText && <p>{hm.ministriesText}</p>}
              </div>
              {hm.ministriesButton && (
                <Link className="btn btn-soft" to="/programs">
                  {hm.ministriesButton}
                </Link>
              )}
            </div>
            <div className="grid grid-3">
              {programs.map((p) => (
                <div key={p.key} className="card reveal">
                  <div className="program-icon">{p.icon}</div>
                  <h3>{p.title}</h3>
                  <p className="small-note">{p.description}</p>
                  {p.image && (
                    <img
                      src={imgUrl(p.image)}
                      onError={hideBroken}
                      alt={p.title || ""}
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
                  {hm.programLinkText && (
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
                      {hm.programLinkText}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <div>
                {hm.testimonialsEyebrow && <p className="eyebrow">{hm.testimonialsEyebrow}</p>}
                {hm.testimonialsTitle && <h2>{hm.testimonialsTitle}</h2>}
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
      )}

      {(org.donationScripture || hm.scriptureNote || hm.scriptureButton) && (
        <section className="section">
          <div className="container">
            <div
              className="card reveal"
              style={{ textAlign: "center", padding: "28px 20px" }}
            >
              {hm.scriptureEyebrow && <p className="eyebrow">{hm.scriptureEyebrow}</p>}
              {org.donationScripture && (
                <h2 style={{ maxWidth: 760, margin: "0 auto 10px" }}>
                  {org.donationScripture}
                </h2>
              )}
              {hm.scriptureNote && <p className="small-note">{hm.scriptureNote}</p>}
              {hm.scriptureButton && (
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    justifyContent: "center",
                    marginTop: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <Link className="btn" to="/contact">
                    {hm.scriptureButton}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
