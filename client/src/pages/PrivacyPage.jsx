import React from "react";
import { Link } from "react-router-dom";
import { useSiteData } from "../hooks/useSiteData.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function PrivacyPage() {
  const { settings } = useSiteData();

  usePageMeta(
    "Privacy & Data Handling Notice | EROLITECHNOLOGIES",
    "Learn what personal and organisation data EROLITECHNOLOGIES collects on enquiry and quotation forms and how it is protected."
  );

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-line" /> PRIVACY & DATA PROTECTION
          </div>
          <h1>
            Privacy & <span>Enquiry Handling Notice</span>
          </h1>
          <p>How EROLITECHNOLOGIES handles contact details and project information submitted through this website.</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 820, display: "grid", gap: 22 }}>
          <div className="card">
            <h3>1. Who We Are</h3>
            <p style={{ marginTop: 8 }}>
              EROLITECHNOLOGIES is an independent technology services brand founded by {settings.founder_name} in {settings.business_location} (website: https://erolitechnologies.xo.je). It is not currently incorporated as a Private Limited Company.
            </p>
          </div>

          <div className="card">
            <h3>2. Information We Collect</h3>
            <p style={{ marginTop: 8 }}>
              When you submit an enquiry, school demonstration request, or quotation request, we collect only the details you enter: your name, email address, optional phone number, optional school or organisation name, selected service, optional budget range, and project description.
            </p>
          </div>

          <div className="card">
            <h3>3. How We Use & Protect Your Data</h3>
            <p style={{ marginTop: 8 }}>
              Your information is stored securely in our relational database to respond to your enquiry, prepare requested quotations, and track ongoing project communication. We apply input validation, parameterised SQL queries, rate limiting, and authenticated admin controls. We never sell, rent, or distribute your contact data to third parties.
            </p>
          </div>

          <div className="card">
            <h3>4. Data Access & Deletion Requests</h3>
            <p style={{ marginTop: 8 }}>
              You may request updates or deletion of your contact records at any time by emailing{" "}
              <a href={`mailto:${settings.contact_email}`} style={{ color: "var(--blue-500)", fontWeight: 700 }}>
                {settings.contact_email}
              </a>
              . Please avoid entering passwords, banking details, or sensitive personal numbers in public web forms.
            </p>
          </div>

          <div>
            <Link to="/contact" className="button button-primary">
              Return to Contact Page
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
