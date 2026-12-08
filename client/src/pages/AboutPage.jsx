import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, Compass, Layers3, ShieldCheck, Sparkles, User } from "lucide-react";
import { useSiteData } from "../hooks/useSiteData.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function AboutPage() {
  const { settings } = useSiteData();

  usePageMeta(
    "About Us | EROLITECHNOLOGIES Harare, Zimbabwe",
    "Learn about EROLITECHNOLOGIES, founded by Erol Taonga Mbire in Harare, Zimbabwe — our vision, mission, values, and approach to practical software and IT solutions."
  );

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-line" /> ABOUT EROLITECHNOLOGIES
          </div>
          <h1>
            Practical technology built with <span>clarity and honesty.</span>
          </h1>
          <p>
            EROLITECHNOLOGIES is an independent technology services brand based in {settings.business_location}, focused on creating software, websites, and IT systems that schools and businesses can genuinely rely on.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container about-grid">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" /> BACKGROUND & STATUS
            </div>
            <h2 style={{ fontSize: "clamp(28px, 3.5vw, 38px)", marginTop: 14, lineHeight: 1.18 }}>
              Independent technology services rooted in real operational needs.
            </h2>
            <p style={{ marginTop: 18, fontSize: 15, color: "var(--ink-700)", lineHeight: 1.8 }}>
              EROLITECHNOLOGIES operates as an independent technology services brand rather than an incorporated Private Limited Company. We state our structure openly so schools, businesses, and partners always have complete transparency.
            </p>
            <p style={{ marginTop: 14, fontSize: 14, color: "var(--ink-500)", lineHeight: 1.8 }}>
              Our work centres on solving everyday bottlenecks — replacing fragile spreadsheets, manual school administration paper trails, and unreliable digital setups with structured, well-engineered tools.
            </p>
          </div>

          <div className="card" style={{ background: "var(--surface-pale)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
              <span className="card-icon">
                <User size={22} />
              </span>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: "var(--blue-500)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  Founder
                </div>
                <h3 style={{ margin: "2px 0 0" }}>{settings.founder_name}</h3>
              </div>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: "var(--ink-700)" }}>
              Erol Taonga Mbire founded EROLITECHNOLOGIES in Harare, Zimbabwe with a clear purpose: to make well-structured software, school administration systems, and dependable IT support accessible to private schools and small-to-medium organisations.
            </p>
            <p style={{ fontSize: 13, lineHeight: 1.7, color: "var(--ink-500)", marginTop: 12 }}>
              Every client works directly with the builder from initial discovery and scoping through implementation, testing, and ongoing support.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-pale">
        <div className="container grid-2">
          <div className="card">
            <span className="card-icon">
              <Compass size={22} />
            </span>
            <h3 style={{ marginTop: 16 }}>Our Vision</h3>
            <p style={{ marginTop: 8 }}>
              To become a trusted technology solutions provider across Zimbabwe, equipping private schools, SMEs, and growing organisations with dependable software products and digital infrastructure that simplify daily work.
            </p>
          </div>

          <div className="card">
            <span className="card-icon">
              <Sparkles size={22} />
            </span>
            <h3 style={{ marginTop: 16 }}>Our Mission</h3>
            <p style={{ marginTop: 8 }}>
              To listen closely to client challenges, design clean and secure software solutions, communicate scope and pricing transparently, and support every system responsibly after deployment.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" /> CORE VALUES & APPROACH
              </div>
              <h2>
                Principles that guide <span>every build.</span>
              </h2>
            </div>
            <p>How we approach technology decisions, security, and client relationships.</p>
          </div>

          <div className="grid-3">
            <div className="card">
              <span className="card-icon">
                <ShieldCheck size={22} />
              </span>
              <h3 style={{ marginTop: 16 }}>Honest Engineering</h3>
              <p>
                We never present prototypes or unfinished products as production-ready. Clients receive truthful timelines, realistic scope, and tested deliverables.
              </p>
            </div>
            <div className="card">
              <span className="card-icon">
                <Layers3 size={22} />
              </span>
              <h3 style={{ marginTop: 16 }}>Maintainable Architecture</h3>
              <p>
                Clean, modular code, parameterised database queries, input validation, and structured backups ensure your software remains safe and adaptable.
              </p>
            </div>
            <div className="card">
              <span className="card-icon">
                <CheckCircle2 size={22} />
              </span>
              <h3 style={{ marginTop: 16 }}>Future Product Direction</h3>
              <p>
                Alongside custom builds, we are building EROLI School Manager and planning EROLI Business toward a structured software catalogue and marketplace for local organisations.
              </p>
            </div>
          </div>

          <div style={{ marginTop: 38, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <Link to="/services" className="button button-primary">
              Explore Our Services <ArrowUpRight size={16} />
            </Link>
            <Link to="/quote" className="button button-outline">
              Request a Project Quotation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
