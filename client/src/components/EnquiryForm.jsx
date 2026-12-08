import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { publicApi } from "../services/api.js";
import { useSiteData } from "../hooks/useSiteData.jsx";

const BUDGET_OPTIONS = [
  "To be discussed after scoping",
  "Under USD $300",
  "USD $300 – $800",
  "USD $800 – $2,000",
  "USD $2,000+"
];

export default function EnquiryForm({
  mode = "enquiry",
  enquiryType = "general",
  defaultService = "",
  heading = "Send an enquiry",
  submitLabel = "Submit enquiry"
}) {
  const { services, settings, buildWhatsAppUrl } = useSiteData();
  const [activeMode, setActiveMode] = useState(mode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organisation: "",
    service_name: defaultService || services[0]?.title || "School Management Systems",
    budget_range: BUDGET_OPTIONS[0],
    message: ""
  });

  useEffect(() => {
    setActiveMode(mode);
  }, [mode]);

  useEffect(() => {
    if (defaultService) {
      setForm((prev) => ({ ...prev, service_name: defaultService }));
    }
  }, [defaultService]);

  const serviceChoices = Array.from(
    new Set([
      ...services.map((s) => s.title),
      "EROLI School Manager",
      "EROLI Business",
      "Custom Software",
      "Other"
    ])
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const snapshot = { ...form };
    if (snapshot.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(snapshot.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    const minLen = activeMode === "quotation" ? 15 : 10;
    if (snapshot.message.trim().length < minLen) {
      setError(`Please provide at least ${minLen} characters describing your project or requirements.`);
      return;
    }

    // Optimistic UI: clear message and present immediate confirmation state while request is in flight
    setSubmitting(true);
    setForm((prev) => ({ ...prev, message: "" }));
    setResult({
      type: activeMode,
      pending: true,
      ref: null,
      message:
        activeMode === "quotation"
          ? "Sending your quotation request to EROLITECHNOLOGIES..."
          : "Sending your enquiry to EROLITECHNOLOGIES..."
    });

    try {
      if (activeMode === "quotation") {
        const res = await publicApi.submitQuotation({
          name: snapshot.name.trim(),
          email: snapshot.email.trim(),
          phone: snapshot.phone.trim() || null,
          organisation: snapshot.organisation.trim() || null,
          service_name: snapshot.service_name,
          budget_range: snapshot.budget_range,
          requirements: snapshot.message.trim()
        });
        setResult({
          type: "quotation",
          pending: false,
          ref: res.quotation?.quote_number,
          message: res.message
        });
      } else {
        const res = await publicApi.submitEnquiry({
          name: snapshot.name.trim(),
          email: snapshot.email.trim(),
          phone: snapshot.phone.trim() || null,
          organisation: snapshot.organisation.trim() || null,
          service_name: snapshot.service_name,
          enquiry_type: enquiryType,
          budget_range: snapshot.budget_range,
          message: snapshot.message.trim()
        });
        setResult({
          type: "enquiry",
          pending: false,
          ref: res.enquiry?.reference_code,
          message: res.message
        });
      }
    } catch (err) {
      // Roll back optimistic confirmation and restore unsaved form message
      setResult(null);
      setForm(snapshot);
      if (!err.status || err.status >= 500) {
        setError(
          `Could not reach the backend API (${err.message}). You can send this enquiry directly via WhatsApp or Email using the buttons below.`
        );
      } else {
        setError(err.message || "Unable to submit your request.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoFallback = `mailto:${settings.contact_email}?subject=${encodeURIComponent(
    `${activeMode === "quotation" ? "Quotation Request" : "Website Enquiry"}: ${form.service_name}`
  )}&body=${encodeURIComponent(
    `Name: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nOrganisation: ${form.organisation}\nService: ${form.service_name}\nBudget: ${form.budget_range}\n\nDetails:\n${form.message}`
  )}`;

  const whatsappDirectUrl = buildWhatsAppUrl(
    `Hello EROLITECHNOLOGIES, I would like to ${
      activeMode === "quotation" ? "request a quotation" : "make an enquiry"
    }.\nName: ${form.name || "(Not entered)"}\nOrganisation: ${
      form.organisation || "-"
    }\nService: ${form.service_name}\nDetails: ${form.message || "(Please advise on next steps)"}`
  );

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <div className="form-heading">
        <h3>{activeMode === "quotation" ? "Request a Project Quotation" : heading}</h3>
        <span>Fields marked * are required</span>
      </div>

      {enquiryType === "general" && (
        <div className="filter-pills" style={{ marginBottom: 20 }}>
          <button
            type="button"
            className={`filter-pill ${activeMode === "enquiry" ? "active" : ""}`}
            onClick={() => setActiveMode("enquiry")}
          >
            General Enquiry
          </button>
          <button
            type="button"
            className={`filter-pill ${activeMode === "quotation" ? "active" : ""}`}
            onClick={() => setActiveMode("quotation")}
          >
            Request Quotation
          </button>
        </div>
      )}

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <div>{error}</div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
              <a href={mailtoFallback} className="button button-outline btn-sm">
                Open in Email App
              </a>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noreferrer"
                className="button button-primary btn-sm"
              >
                Send on WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div
          className={`alert ${result.pending ? "alert-info" : "alert-success"}`}
          style={{ marginBottom: 16 }}
          aria-live="polite"
        >
          {result.pending ? (
            <Loader2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          ) : (
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          )}
          <div>
            <strong>
              {result.pending
                ? "Submitting... "
                : result.ref
                ? `Reference: ${result.ref} — Submitted! `
                : "Submitted! "}
            </strong>
            {result.message}
          </div>
        </div>
      )}

      <div className="form-row">
        <div className="field-group">
          <label htmlFor={`name-${enquiryType}`}>Your full name *</label>
          <input
            id={`name-${enquiryType}`}
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Tendai Moyo"
          />
        </div>
        <div className="field-group">
          <label htmlFor={`org-${enquiryType}`}>School or organisation</label>
          <input
            id={`org-${enquiryType}`}
            value={form.organisation}
            onChange={(e) => setForm({ ...form, organisation: e.target.value })}
            placeholder="e.g. Harare Private College"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="field-group">
          <label htmlFor={`email-${enquiryType}`}>Email address *</label>
          <input
            id={`email-${enquiryType}`}
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@organisation.co.zw"
          />
        </div>
        <div className="field-group">
          <label htmlFor={`phone-${enquiryType}`}>Phone / WhatsApp (optional)</label>
          <input
            id={`phone-${enquiryType}`}
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="e.g. +263 77..."
          />
        </div>
      </div>

      <div className="form-row">
        <div className="field-group">
          <label htmlFor={`service-${enquiryType}`}>Service required *</label>
          <select
            id={`service-${enquiryType}`}
            value={form.service_name}
            onChange={(e) => setForm({ ...form, service_name: e.target.value })}
          >
            {serviceChoices.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="field-group">
          <label htmlFor={`budget-${enquiryType}`}>Estimated budget range (optional)</label>
          <select
            id={`budget-${enquiryType}`}
            value={form.budget_range}
            onChange={(e) => setForm({ ...form, budget_range: e.target.value })}
          >
            {BUDGET_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field-group">
        <label htmlFor={`msg-${enquiryType}`}>
          {activeMode === "quotation"
            ? "Describe your requirements and goals *"
            : "Project description *"}
        </label>
        <textarea
          id={`msg-${enquiryType}`}
          required
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder={
            enquiryType === "school_demo"
              ? "Tell us your school's approximate enrolment size, current systems used, and which modules you would like demonstrated."
              : "Tell us what problem you want solved, expected users, and any target timeline."
          }
        />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <button type="submit" className="button button-primary" style={{ flex: 1 }} disabled={submitting}>
          {submitting
            ? "Syncing..."
            : activeMode === "quotation"
            ? "Submit Quotation Request"
            : submitLabel}
          <Send size={16} />
        </button>
        <a
          href={whatsappDirectUrl}
          target="_blank"
          rel="noreferrer"
          className="button button-outline"
        >
          <MessageCircle size={16} /> Chat on WhatsApp
        </a>
      </div>

      {activeMode === "quotation" && (
        <small className="privacy-note">
          Quotations are reviewed manually by EROLITECHNOLOGIES before formal pricing is issued. No binding price is generated automatically.
        </small>
      )}
      <small className="privacy-note">
        {settings.privacy_summary}{" "}
        <Link to="/privacy" style={{ color: "var(--blue-500)", fontWeight: 700 }}>
          Read Privacy Notice
        </Link>
        . Do not submit passwords or payment credentials.
      </small>
    </form>
  );
}
