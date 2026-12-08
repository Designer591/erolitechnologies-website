import React, { useState } from "react";
import { ArrowUpRight, CheckCircle2, Info, X } from "lucide-react";
import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge.jsx";
import LazyImage from "./LazyImage.jsx";

export default function ProductMockupModal({ product, onClose }) {
  const [activeTab, setActiveTab] = useState(0);
  if (!product) return null;

  const isSchool = product.slug === "eroli-school-manager";
  const isBusiness = product.slug === "eroli-business";

  const mockupViews = isSchool
    ? [
        {
          title: "Student Registry & Termly Enrolment",
          metrics: [
            ["Module Scope", "Admissions & Class Lists"],
            ["Record Types", "Profiles, Guardians, Transfers"],
            ["Preview Status", "Concept UI Mockup"]
          ],
          rows: [
            ["Student ID & Birth Reg.", "Linked to guardian contacts and medical notes"],
            ["Class & Stream Allocation", "Term-based promotion and attendance roll"],
            ["Document Checklist", "Birth certificates & transfer letters tracked"]
          ]
        },
        {
          title: "Fee Ledger & Payment Receipts",
          metrics: [
            ["Module Scope", "Termly Tuition & Levies"],
            ["Currencies", "USD / ZiG Ledger Concepts"],
            ["Outputs", "Printable Receipt & Balance Summary"]
          ],
          rows: [
            ["Term Fee Structure", "Configurable by grade/form and boarding status"],
            ["Payment History", "Date-stamped receipts and partial balance carry-over"],
            ["Arrears Follow-up", "Clear parent fee statements without spreadsheet errors"]
          ]
        },
        {
          title: "Examinations & Report Cards",
          metrics: [
            ["Module Scope", "Mark Entry & Assessment"],
            ["Workflow", "Subject Teachers → Head Review"],
            ["Outputs", "Formatted Term Report Cards"]
          ],
          rows: [
            ["Subject Mark Capture", "Validates grade scales before report compilation"],
            ["Teacher Comments", "Structured effort & conduct remarks"],
            ["Report Card Preview", "Clean institutional layout ready for print or portal"]
          ]
        }
      ]
    : isBusiness
    ? [
        {
          title: "Sales Counter & Stock Control Concept",
          metrics: [
            ["Product Stage", "Planned Concept"],
            ["Target Users", "SMEs & Retail Shops"],
            ["Focus", "Speed & Daily Clarity"]
          ],
          rows: [
            ["Quick Item Search", "Look up SKUs, unit prices, and current stock count"],
            ["Low-Stock Alerts", "Highlight items nearing reorder threshold"],
            ["Daily Cash-up", "Simple end-of-day sales and payment breakdown"]
          ]
        }
      ]
    : [
        {
          title: "Tailored Architecture Blueprint",
          metrics: [
            ["Engagement", "By Consultation"],
            ["Stack", "React, Node.js, MySQL"],
            ["Security", "Role-Based Access & Backups"]
          ],
          rows: [
            ["Discovery & Specification", "Map your exact workflow before writing code"],
            ["Modular Build", "Clean UI, validated REST API, and relational SQL schema"],
            ["Handover & Support", "Training, documentation, and agreed ongoing care"]
          ]
        }
      ];

  const currentView = mockupViews[activeTab] || mockupViews[0];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={`${product.name} preview`}>
      <div className="modal-card">
        <div className="modal-head">
          <div>
            <StatusBadge status={product.status} />
            <h3 style={{ marginTop: 10, fontSize: 24 }}>{product.name}</h3>
            <p style={{ color: "var(--ink-500)", fontSize: 13, marginTop: 4 }}>{product.tagline}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close preview">
            <X size={18} />
          </button>
        </div>

        <div className="alert alert-info" style={{ marginBottom: 16 }}>
          <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            <strong>Demonstration Mockup Notice:</strong>{" "}
            {product.status === "in_development"
              ? "EROLI School Manager is currently in active development. Interfaces shown below illustrate planned workflows rather than finished production software."
              : product.status === "planned"
              ? "EROLI Business is currently a planned product concept. Feature scope will be confirmed prior to development."
              : "Custom software is designed and scoped individually after consultation."}
          </span>
        </div>

        {mockupViews.length > 1 && (
          <div className="filter-pills" style={{ marginBottom: 16 }}>
            {mockupViews.map((view, idx) => (
              <button
                key={view.title}
                type="button"
                className={`filter-pill ${activeTab === idx ? "active" : ""}`}
                onClick={() => setActiveTab(idx)}
              >
                {view.title.split("&")[0].trim()}
              </button>
            ))}
          </div>
        )}

        {product.screenshot_url ? (
          <div className="product-preview-box" style={{ marginBottom: 18 }}>
            <LazyImage src={product.screenshot_url} alt={`${product.name} demonstration screenshot`} />
          </div>
        ) : (
          <div className="product-preview-box" style={{ marginBottom: 18 }}>
            <div className="mockup-chrome">
              <div className="mockup-dots">
                <span />
                <span />
                <span />
              </div>
              <span>{currentView.title} — Demonstration Preview</span>
            </div>
            <div className="mockup-body">
              <div className="mockup-stats">
                {currentView.metrics.map(([label, val]) => (
                  <div className="mockup-stat" key={label}>
                    <small>{label}</small>
                    <strong>{val}</strong>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 14, display: "grid", gap: 8 }}>
                {currentView.rows.map(([title, desc]) => (
                  <div
                    key={title}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 8,
                      padding: "9px 12px",
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 8,
                      fontSize: 12
                    }}
                  >
                    <strong style={{ color: "#ffffff" }}>{title}</strong>
                    <span style={{ color: "#bdd2f2" }}>{desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <h4 style={{ fontSize: 14, marginBottom: 10 }}>Key Capabilities</h4>
        <ul className="detail-list" style={{ marginBottom: 22 }}>
          {(product.features || []).map((f) => (
            <li key={f}>
              <CheckCircle2 size={16} />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link
            to={`/quote?service=${encodeURIComponent(product.name)}`}
            className="button button-primary"
            onClick={onClose}
          >
            Request Consultation / Quote <ArrowUpRight size={16} />
          </Link>
          <button type="button" className="button button-outline" onClick={onClose}>
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
}
