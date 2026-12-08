import React from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function NotFoundPage() {
  usePageMeta("Page Not Found | EROLITECHNOLOGIES", "The requested page could not be found.");

  return (
    <section className="section">
      <div className="container" style={{ textAlign: "center", padding: "40px 0" }}>
        <div className="eyebrow" style={{ justifyContent: "center" }}>
          <span className="eyebrow-line" /> 404 NOT FOUND
        </div>
        <h1 style={{ fontSize: 42, marginTop: 14 }}>That page does not exist.</h1>
        <p style={{ color: "var(--ink-500)", marginTop: 12, marginBottom: 26 }}>
          Return to the EROLITECHNOLOGIES homepage or explore our services and school solutions.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
          <Link to="/" className="button button-primary">
            Back to Homepage
          </Link>
          <Link to="/contact" className="button button-outline">
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
