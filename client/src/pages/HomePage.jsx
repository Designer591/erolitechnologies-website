import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Database,
  Globe2,
  GraduationCap,
  Layers3,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Zap
} from "lucide-react";
import { useSiteData } from "../hooks/useSiteData.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";
import IconByName from "../components/IconByName.jsx";
import Reveal from "../components/Reveal.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import ProductMockupModal from "../components/ProductMockupModal.jsx";
import EnquiryForm from "../components/EnquiryForm.jsx";
import LazyImage from "../components/LazyImage.jsx";

const WHY_CHOOSE = [
  {
    icon: ShieldCheck,
    title: "Built for real operations",
    desc: "We scope systems around how your school or business actually operates rather than forcing bloated templates."
  },
  {
    icon: MessageCircle,
    title: "Direct founder communication",
    desc: "Speak directly with Erol Taonga Mbire and get transparent scope, timeline, and quotation clarity before any build starts."
  },
  {
    icon: Layers3,
    title: "Modular, maintainable systems",
    desc: "Clean React, Node.js, and relational MySQL architecture built so your platform can grow cleanly over time."
  },
  {
    icon: Sparkles,
    title: "Local Zimbabwe context",
    desc: "Designed in Harare for private schools and SMEs needing reliable offline-friendly workflows, USD/ZiG awareness, and WhatsApp integration."
  }
];

const PROCESS_STEPS = [
  ["01", "Discover", "We review your current paperwork, spreadsheets, or site challenges and define clear goals."],
  ["02", "Plan & Quote", "We prepare a practical technical plan, deliverables list, and formal quotation for approval."],
  ["03", "Build & Test", "We develop, validate, and demonstrate each workflow iteratively so there are no surprises."],
  ["04", "Deploy & Support", "We assist with hosting, database backups, staff handover, and agreed ongoing support."]
];

export default function HomePage() {
  const { settings, services, products, portfolio, buildWhatsAppUrl, formatPhoneDisplay } = useSiteData();
  const [selectedProduct, setSelectedProduct] = useState(null);

  usePageMeta(
    "EROLITECHNOLOGIES | Technology That Moves Your Business Forward",
    "EROLITECHNOLOGIES in Harare, Zimbabwe builds school management systems, custom software, responsive websites, business systems, and practical IT solutions."
  );

  const featuredServices = services.filter((s) => s.is_featured).slice(0, 6);
  const displayServices = featuredServices.length > 0 ? featuredServices : services.slice(0, 6);
  const featuredPortfolio = portfolio.slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="hero-glow glow-one" />
        <div className="hero-glow glow-two" />
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" /> HARARE, ZIMBABWE · SOFTWARE & IT SOLUTIONS
            </div>
            <h1>
              Ideas into <span>digital</span> solutions that work.
            </h1>
            <p className="hero-lead">{settings.hero_subtitle}</p>
            <p className="hero-tagline">{settings.brand_tagline}</p>

            <div className="hero-actions">
              <Link to="/quote" className="button button-primary">
                Request a Quotation <ArrowUpRight size={17} />
              </Link>
              <Link to="/school-solutions" className="button button-ghost-light">
                Explore School Solutions <ArrowRight size={17} />
              </Link>
            </div>

            <div className="hero-proof">
              <span>
                <CheckCircle2 size={16} /> Practical school & SME systems
              </span>
              <span>
                <CheckCircle2 size={16} /> Clear scope before build
              </span>
              <span>
                <CheckCircle2 size={16} /> Honest project timelines
              </span>
            </div>
          </div>

          <div className="hero-visual" aria-label="Connected technology architecture overview">
            <div className="visual-orbit orbit-a" />
            <div className="visual-orbit orbit-b" />
            <div className="visual-core">
              <div className="core-icon">
                <Code2 size={34} />
              </div>
              <strong>Build what's next.</strong>
              <span>SOFTWARE · SYSTEMS · IDEAS</span>
            </div>
            <div className="float-card card-top">
              <span className="float-icon blue">
                <GraduationCap size={18} />
              </span>
              <span>
                <b>Education</b>
                <small>School systems & portals</small>
              </span>
              <CheckCircle2 className="float-check" size={16} />
            </div>
            <div className="float-card card-right">
              <span className="float-icon violet">
                <Globe2 size={18} />
              </span>
              <span>
                <b>Digital</b>
                <small>Websites & custom apps</small>
              </span>
            </div>
            <div className="float-card card-bottom">
              <span className="float-icon cyan">
                <Database size={18} />
              </span>
              <span>
                <b>Business</b>
                <small>Structured workflows</small>
              </span>
              <Zap size={15} className="float-check" />
            </div>
          </div>
        </div>

        <div className="container hero-bottom">
          <span>CORE CAPABILITIES</span>
          <div className="hero-bottom-line" />
          <span>SCHOOL SYSTEMS</span>
          <span>CUSTOM SOFTWARE</span>
          <span>WEB & IT SUPPORT</span>
        </div>
      </section>

      <section className="trust-strip" aria-label="Who EROLITECHNOLOGIES serves">
        <div className="container trust-inner">
          <span>WHO WE SERVE</span>
          <b>Private Schools & Colleges</b>
          <i />
          <b>Small & Medium Businesses</b>
          <i />
          <b>Growing Organisations</b>
          <i />
          <b>Entrepreneurs</b>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" /> SERVICES
              </div>
              <h2>
                Technology services,
                <br />
                <span>built around you.</span>
              </h2>
            </div>
            <p>
              From school management software and responsive websites to networking and practical IT maintenance — inspect every capability in detail.
            </p>
          </div>

          <div className="grid-3">
            {displayServices.map((svc, idx) => (
              <Reveal key={svc.slug || svc.title} delay={idx * 0.04}>
                <article className="card" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                  <div className="service-top">
                    <span className="card-icon">
                      <IconByName name={svc.icon_name} size={22} />
                    </span>
                    <span className="service-number">0{idx + 1}</span>
                  </div>
                  <div className="service-tag">{svc.category}</div>
                  <h3>{svc.title}</h3>
                  <p style={{ flex: 1 }}>{svc.short_description}</p>
                  <div style={{ marginTop: 18 }}>
                    <Link to={`/quote?service=${encodeURIComponent(svc.title)}`} className="text-link">
                      Request quote <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div style={{ marginTop: 32, display: "flex", justifyContent: "center" }}>
            <Link to="/services" className="button button-outline">
              View All 9 Technology Services <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-pale">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" /> SOFTWARE CATALOGUE
              </div>
              <h2>
                Products with a <span>purpose.</span>
              </h2>
            </div>
            <p>
              We communicate product readiness honestly — explore what is currently in active development, planned, or available via custom build.
            </p>
          </div>

          <div className="products-list">
            {products.map((product, idx) => (
              <article className="product-row" key={product.slug || product.name}>
                <div className="product-number">0{idx + 1}</div>
                <div className="product-icon">
                  <IconByName
                    name={
                      product.slug === "eroli-school-manager"
                        ? "GraduationCap"
                        : product.slug === "eroli-business"
                        ? "Layers3"
                        : "Code2"
                    }
                    size={24}
                  />
                </div>
                <div className="product-info">
                  <span>{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                </div>
                <div>
                  <StatusBadge status={product.status} />
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    type="button"
                    className="button button-outline btn-sm"
                    onClick={() => setSelectedProduct(product)}
                  >
                    Preview Mockup
                  </button>
                  <Link
                    to={`/quote?service=${encodeURIComponent(product.name)}`}
                    className="button button-primary btn-sm"
                  >
                    Enquire
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-navy">
        <div className="container school-inner">
          <div className="school-art">
            <div className="school-art-card">
              <div className="mini-top">
                <span />
                <span />
                <span />
              </div>
              <div className="mini-content">
                <div className="mini-sidebar">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="mini-main">
                  <b>School Administration Overview (Preview)</b>
                  <div className="mini-stats">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="mini-chart">
                    <span style={{ height: "42%" }} />
                    <span style={{ height: "68%" }} />
                    <span style={{ height: "54%" }} />
                    <span style={{ height: "82%" }} />
                    <span style={{ height: "64%" }} />
                    <span style={{ height: "90%" }} />
                  </div>
                </div>
              </div>
            </div>
            <div className="school-orb">
              <GraduationCap size={34} />
            </div>
          </div>

          <div>
            <div className="eyebrow eyebrow-light">
              <span className="eyebrow-line" /> FOR PRIVATE SCHOOLS & COLLEGES
            </div>
            <h2 style={{ fontSize: "clamp(30px, 3.8vw, 44px)", lineHeight: 1.15, margin: "16px 0" }}>
              Helping schools spend less time on paperwork.
            </h2>
            <p style={{ color: "#c2d4ee", fontSize: 15, lineHeight: 1.75, marginBottom: 24 }}>
              Manage student admissions, termly fee ledgers, receipts, attendance registers, exams, report cards, timetables, parent communication, and your school website in cohesive systems designed for Zimbabwean private schools.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <Link to="/school-solutions" className="button button-white">
                Explore School Solutions <ArrowUpRight size={17} />
              </Link>
              <Link to="/school-solutions#demo-request" className="button button-ghost-light">
                Book a School Demonstration
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container about-grid">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" /> WHY EROLITECHNOLOGIES
            </div>
            <h2 style={{ fontSize: "clamp(30px, 3.8vw, 42px)", lineHeight: 1.15, marginTop: 14 }}>
              Good technology should make work <span style={{ color: "var(--blue-500)" }}>easier.</span>
            </h2>
            <p style={{ marginTop: 18, fontSize: 15, color: "var(--ink-700)", lineHeight: 1.8 }}>
              Founded by {settings.founder_name} in Harare, Zimbabwe, EROLITECHNOLOGIES is an independent technology services brand focused on practical, maintainable digital systems rather than hype or inflated promises.
            </p>
            <p style={{ marginTop: 14, fontSize: 14, color: "var(--ink-500)", lineHeight: 1.8 }}>
              Whether you need a private school administration platform, a business website, inventory tooling, or IT infrastructure support, every engagement starts by understanding your real workflow.
            </p>
            <div style={{ marginTop: 22, display: "flex", gap: 18, flexWrap: "wrap" }}>
              <Link to="/about" className="text-link">
                About EROLITECHNOLOGIES & Founder <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>

          <div className="values-panel">
            {WHY_CHOOSE.map(({ icon: Icon, title, desc }) => (
              <div className="value-item" key={title}>
                <span>
                  <Icon size={21} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-pale">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" /> HOW WE WORK
              </div>
              <h2>
                A clear path from <span>problem to solution.</span>
              </h2>
            </div>
            <p>Every project follows a structured, transparent process from initial discussion to handover.</p>
          </div>

          <div className="grid-4">
            {PROCESS_STEPS.map(([num, title, desc]) => (
              <div className="process-item" key={num}>
                <span>{num}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" /> PORTFOLIO & DEMONSTRATIONS
              </div>
              <h2>
                Solution concepts & <span>demonstrations.</span>
              </h2>
            </div>
            <p>
              Sample projects below are clearly labelled as demonstrations illustrating our engineering standards and system capabilities.
            </p>
          </div>

          <div className="grid-3">
            {featuredPortfolio.map((proj) => (
              <article className="card" key={proj.slug || proj.title} style={{ display: "flex", flexDirection: "column" }}>
                {proj.cover_image_url && (
                  <LazyImage
                    src={proj.cover_image_url}
                    alt={proj.title}
                    style={{ width: "100%", height: 165, objectFit: "cover", borderRadius: 8, marginBottom: 14 }}
                  />
                )}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "var(--blue-500)", textTransform: "uppercase" }}>
                    {proj.category}
                  </span>
                  <StatusBadge status={proj.completion_status} />
                </div>
                <h3 style={{ marginTop: 14 }}>{proj.title}</h3>
                <p style={{ flex: 1 }}>{proj.description}</p>
                <div className="tag-row" style={{ marginTop: 16 }}>
                  {(proj.tech_stack || []).slice(0, 4).map((t) => (
                    <span className="tech-chip" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div style={{ marginTop: 30, display: "flex", justifyContent: "center" }}>
            <Link to="/portfolio" className="button button-outline">
              Explore Full Portfolio <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-navy">
        <div className="container contact-grid">
          <div>
            <div className="eyebrow eyebrow-light">
              <span className="eyebrow-line" /> START A CONVERSATION
            </div>
            <h2 style={{ fontSize: "clamp(32px, 4vw, 46px)", lineHeight: 1.12, marginTop: 14 }}>
              Have a project in <span style={{ color: "var(--blue-400)" }}>mind?</span>
            </h2>
            <p style={{ color: "#b7c9e6", fontSize: 15, lineHeight: 1.75, marginTop: 16 }}>
              Share what your school or business needs. Submit an enquiry or request a quotation and we will respond with clear next steps.
            </p>

            <div className="contact-detail">
              <span>
                <MapPin size={18} />
              </span>
              <div>
                <b>Location</b>
                <small>{settings.business_location}</small>
              </div>
            </div>
            <div className="contact-detail">
              <span>
                <Mail size={18} />
              </span>
              <div>
                <b>Email</b>
                <small>
                  <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>
                </small>
              </div>
            </div>
            <div className="contact-detail">
              <span>
                <MessageCircle size={18} />
              </span>
              <div>
                <b>WhatsApp</b>
                <small>
                  <a
                    href={buildWhatsAppUrl("Hello EROLITECHNOLOGIES, I would like to discuss a project.")}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {formatPhoneDisplay()}
                  </a>
                </small>
              </div>
            </div>
          </div>

          <EnquiryForm mode="enquiry" heading="Send an enquiry or request a quote" />
        </div>
      </section>

      <ProductMockupModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </>
  );
}
