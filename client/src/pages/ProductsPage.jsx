import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, Eye, MessageCircle, Store } from "lucide-react";
import { useSiteData } from "../hooks/useSiteData.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";
import StatusBadge from "../components/StatusBadge.jsx";
import ProductMockupModal from "../components/ProductMockupModal.jsx";
import LazyImage from "../components/LazyImage.jsx";

export default function ProductsPage() {
  const { products, buildWhatsAppUrl } = useSiteData();
  const [previewProduct, setPreviewProduct] = useState(null);

  usePageMeta(
    "Software Products & Catalogue | EROLITECHNOLOGIES",
    "Explore EROLITECHNOLOGIES software products: EROLI School Manager (In development), EROLI Business (Planned), and Custom Software solutions."
  );

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-line" /> SOFTWARE CATALOGUE
          </div>
          <h1>
            Software products built with <span>honest milestones.</span>
          </h1>
          <p>
            Explore our product catalogue and planned platform suite. Unfinished software is never advertised as production-ready — every listing reflects its real development status.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-3" style={{ alignItems: "stretch" }}>
            {products.map((product) => (
              <article
                className="card product-card"
                key={product.slug || product.name}
                style={{ justifyContent: "space-between" }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "var(--blue-500)", textTransform: "uppercase" }}>
                      {product.category}
                    </span>
                    <StatusBadge status={product.status} />
                  </div>

                  <h2 style={{ fontSize: 22, marginTop: 12 }}>{product.name}</h2>
                  <p style={{ marginTop: 6, color: "var(--ink-700)", fontWeight: 600 }}>{product.tagline}</p>

                  <div className="product-preview-box" style={{ marginTop: 16 }}>
                    {product.screenshot_url ? (
                      <LazyImage src={product.screenshot_url} alt={`${product.name} preview`} />
                    ) : (
                      <>
                        <div className="mockup-chrome">
                          <div className="mockup-dots">
                            <span />
                            <span />
                            <span />
                          </div>
                          <span>Demonstration Mockup</span>
                        </div>
                        <div className="mockup-body">
                          <div style={{ fontSize: 13, fontWeight: 700, color: "#ffffff" }}>{product.name}</div>
                          <div style={{ fontSize: 11, color: "#a8c1e8", marginTop: 4 }}>
                            Click “View Mockup” to explore planned workflows
                          </div>
                          <div className="mockup-stats">
                            <div className="mockup-stat">
                              <small>Status</small>
                              <strong>{product.status.replace(/_/g, " ")}</strong>
                            </div>
                            <div className="mockup-stat">
                              <small>Target</small>
                              <strong>Zimbabwe SMEs / Schools</strong>
                            </div>
                            <div className="mockup-stat">
                              <small>Access</small>
                              <strong>Consultation</strong>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <p style={{ marginTop: 14 }}>{product.description}</p>

                  <ul className="detail-list">
                    {(product.features || []).map((feat) => (
                      <li key={feat}>
                        <CheckCircle2 size={15} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{ display: "grid", gap: 10, paddingTop: 14, borderTop: "1px solid var(--line-light)" }}>
                  <button
                    type="button"
                    className="button button-outline"
                    onClick={() => setPreviewProduct(product)}
                  >
                    <Eye size={16} /> View Demonstration Mockup
                  </button>
                  <div style={{ display: "flex", gap: 10 }}>
                    <Link
                      to={`/quote?service=${encodeURIComponent(product.name)}`}
                      className="button button-primary"
                      style={{ flex: 1 }}
                    >
                      Enquire <ArrowUpRight size={15} />
                    </Link>
                    <a
                      href={buildWhatsAppUrl(`Hello EROLITECHNOLOGIES, I would like to ask about ${product.name}.`)}
                      target="_blank"
                      rel="noreferrer"
                      className="button button-outline"
                      aria-label={`Ask about ${product.name} on WhatsApp`}
                    >
                      <MessageCircle size={16} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div
            className="card"
            style={{
              marginTop: 42,
              background: "var(--blue-50)",
              borderColor: "#cfe0fc",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20
            }}
          >
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start", maxWidth: 680 }}>
              <span className="card-icon">
                <Store size={22} />
              </span>
              <div>
                <h3>Expanding Software Catalogue Roadmap</h3>
                <p style={{ marginTop: 4 }}>
                  This catalogue architecture is structured to grow over time into a full EROLITECHNOLOGIES software marketplace with licensed tools, school modules, and SME utilities as products reach stable release.
                </p>
              </div>
            </div>
            <Link to="/contact" className="button button-primary">
              Discuss Early Access <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <ProductMockupModal product={previewProduct} onClose={() => setPreviewProduct(null)} />
    </>
  );
}
