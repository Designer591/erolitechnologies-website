import React from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Mail, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { useSiteData } from "../hooks/useSiteData.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";
import EnquiryForm from "../components/EnquiryForm.jsx";

export default function ContactPage() {
  const { settings, buildWhatsAppUrl, formatPhoneDisplay } = useSiteData();
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();

  const isQuoteRoute = pathname === "/quote" || searchParams.get("mode") === "quote";
  const defaultService = searchParams.get("service") || "";

  usePageMeta(
    isQuoteRoute
      ? "Request a Quotation | EROLITECHNOLOGIES Harare"
      : "Contact Us | EROLITECHNOLOGIES Harare, Zimbabwe",
    "Contact EROLITECHNOLOGIES in Harare, Zimbabwe by enquiry form, quotation request, WhatsApp (+263 777 61 7303), or email (eroltafs@gmail.com)."
  );

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-line" /> {isQuoteRoute ? "PROJECT QUOTATION REQUEST" : "CONTACT EROLITECHNOLOGIES"}
          </div>
          <h1>
            {isQuoteRoute ? (
              <>
                Request a tailored <span>project quotation.</span>
              </>
            ) : (
              <>
                Let’s discuss your <span>technology project.</span>
              </>
            )}
          </h1>
          <p>
            Tell us about your school or business requirements. All enquiries and quotation requests are reviewed directly by {settings.founder_name} before any scope or pricing is proposed.
          </p>
        </div>
      </section>

      <section className="section section-navy">
        <div className="container contact-grid">
          <div>
            <h2 style={{ fontSize: 30, marginBottom: 14 }}>Direct Channels</h2>
            <p style={{ color: "#bfd1ec", fontSize: 14, lineHeight: 1.75 }}>
              Prefer a direct conversation? Reach out via WhatsApp or email, or submit the structured form to receive a tracked reference number.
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
                    href={buildWhatsAppUrl("Hello EROLITECHNOLOGIES, I would like to request a quotation.")}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {formatPhoneDisplay()}
                  </a>
                </small>
              </div>
            </div>

            <div
              style={{
                marginTop: 28,
                padding: 18,
                borderRadius: 12,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 13 }}>
                <ShieldCheck size={18} style={{ color: "#83b4ff" }} /> Quotation Approval Policy
              </div>
              <p style={{ marginTop: 8, fontSize: 13, color: "#bdd0ec", lineHeight: 1.65 }}>
                EROLITECHNOLOGIES never generates automated binding pricing. After reviewing your requirements, an administrator prepares and approves a formal quotation PDF with clear scope and timelines.
              </p>
            </div>
          </div>

          <EnquiryForm
            mode={isQuoteRoute ? "quotation" : "enquiry"}
            defaultService={defaultService}
            heading={isQuoteRoute ? "Request a Project Quotation" : "Send an Enquiry"}
          />
        </div>
      </section>
    </>
  );
}
