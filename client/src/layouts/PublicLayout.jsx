import React, { useEffect, useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Mail, MapPin, Menu, MessageCircle, Shield, X } from "lucide-react";
import BrandLogo from "../components/BrandLogo.jsx";
import { useSiteData } from "../hooks/useSiteData.jsx";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/school-solutions", label: "School Solutions" },
  { to: "/products", label: "Products" },
  { to: "/portfolio", label: "Portfolio" },
  { to: "/contact", label: "Contact" }
];

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { settings, buildWhatsAppUrl, formatPhoneDisplay } = useSiteData();
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return (
    <>
      <div className="announcement">
        <span className="announcement-dot" />
        <span>{settings.brand_status_notice}</span>
      </div>

      <header className="header">
        <div className="container nav-wrap">
          <BrandLogo onClick={() => setMenuOpen(false)} />

          <nav className={menuOpen ? "nav nav-open" : "nav"} aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <Link to="/quote" className="nav-cta" onClick={() => setMenuOpen(false)}>
              Request Quote <ArrowUpRight size={15} />
            </Link>
          </nav>

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <BrandLogo light />
            <p className="footer-summary">
              {settings.brand_tagline} Software development, school management platforms, websites, and IT support for schools and growing businesses.
            </p>
            <p className="footer-status-note">
              Independent technology services brand founded by {settings.founder_name}. Not yet registered as a Private Limited Company.
            </p>
          </div>

          <div>
            <h4>Navigation</h4>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/about">About Us</Link>
              <Link to="/services">Services</Link>
              <Link to="/school-solutions">School Solutions</Link>
              <Link to="/products">Products</Link>
              <Link to="/portfolio">Portfolio</Link>
            </div>
          </div>

          <div>
            <h4>Client Actions</h4>
            <div className="footer-links">
              <Link to="/quote">Request a Quotation</Link>
              <Link to="/school-solutions#demo-request">Book School Demo</Link>
              <Link to="/contact">General Enquiry</Link>
              <Link to="/privacy">Privacy & Data Notice</Link>
              <Link to="/admin/login">Admin Portal</Link>
            </div>
          </div>

          <div>
            <h4>Contact</h4>
            <div className="footer-links">
              <span style={{ display: "flex", alignItems: "center", gap: 8, color: "#bdd0ec", fontSize: 13 }}>
                <MapPin size={15} /> {settings.business_location}
              </span>
              <a href={`mailto:${settings.contact_email}`} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Mail size={15} /> {settings.contact_email}
              </a>
              <a
                href={buildWhatsAppUrl("Hello EROLITECHNOLOGIES, I would like to discuss a project.")}
                target="_blank"
                rel="noreferrer"
                style={{ display: "flex", alignItems: "center", gap: 8 }}
              >
                <MessageCircle size={15} /> {formatPhoneDisplay()}
              </a>
              <span style={{ display: "flex", alignItems: "center", gap: 8, color: "#8ba3c9", fontSize: 12, marginTop: 4 }}>
                <Shield size={14} /> HTTPS & SQL-secured enquiries
              </span>
            </div>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>
            © {new Date().getFullYear()} EROLITECHNOLOGIES · Independent technology services brand · Harare, Zimbabwe
          </span>
          <div className="footer-bottom-links">
            <Link to="/privacy">Privacy Notice</Link>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              Back to top ↑
            </button>
          </div>
        </div>
      </footer>

      <a
        className="floating-whatsapp"
        href={buildWhatsAppUrl("Hello EROLITECHNOLOGIES, I have an enquiry from your website.")}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with EROLITECHNOLOGIES on WhatsApp"
      >
        <MessageCircle size={20} />
        <span>WhatsApp</span>
      </a>
    </>
  );
}
