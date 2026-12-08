import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Info, Layers3, Search, X } from "lucide-react";
import { useSiteData } from "../hooks/useSiteData.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";
import StatusBadge from "../components/StatusBadge.jsx";
import LazyImage from "../components/LazyImage.jsx";

const CATEGORIES = [
  "All",
  "School Systems",
  "Web Development",
  "Business Applications",
  "Desktop Applications",
  "Graphic Design"
];

export default function PortfolioPage() {
  const { portfolio } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeProject, setActiveProject] = useState(null);

  usePageMeta(
    "Portfolio & Demonstrations | EROLITECHNOLOGIES",
    "Explore EROLITECHNOLOGIES solution demonstrations across School Systems, Web Development, Desktop Applications, Business Applications, and Graphic Design."
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return portfolio.filter((p) => {
      if (selectedCategory !== "All" && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.tech_stack || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [portfolio, selectedCategory, searchTerm]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-line" /> PORTFOLIO & CASE DEMONSTRATIONS
          </div>
          <h1>
            Demonstrations of what we <span>design and build.</span>
          </h1>
          <p>
            Until published client work is approved for public display, demonstration entries below are transparently marked as demonstrations to showcase our architecture and UI quality.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="alert alert-info" style={{ marginBottom: 24 }}>
            <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              <strong>Transparency Notice:</strong> Projects labelled <em>Demonstration</em> are internal prototypes and reference architectures rather than fabricated client engagements.
            </span>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
            <div className="filter-pills" style={{ marginBottom: 0 }} role="tablist" aria-label="Filter portfolio by category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill ${selectedCategory === cat ? "active" : ""}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={{ position: "relative", minWidth: 240 }}>
              <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--ink-400)" }} />
              <input
                type="search"
                aria-label="Search portfolio projects"
                placeholder="Search projects or stack..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%",
                  padding: "9px 12px 9px 34px",
                  borderRadius: 999,
                  border: "1px solid var(--line-mid)",
                  fontSize: 13
                }}
              />
            </div>
          </div>

          <div className="grid-3">
            {filtered.map((proj) => (
              <article
                className="card"
                key={proj.slug || proj.title}
                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}
              >
                <div>
                  <div
                    style={{
                      borderRadius: 10,
                      overflow: "hidden",
                      border: "1px solid var(--line-light)",
                      background: "linear-gradient(135deg, #07152f, #133164)",
                      marginBottom: 16,
                      minHeight: 155,
                      display: "grid",
                      placeItems: "center",
                      color: "#ffffff"
                    }}
                  >
                    {proj.cover_image_url ? (
                      <LazyImage
                        src={proj.cover_image_url}
                        alt={proj.title}
                        style={{ width: "100%", height: 170, objectFit: "cover" }}
                      />
                    ) : (
                      <div style={{ padding: 20, textAlign: "center" }}>
                        <Layers3 size={28} style={{ color: "#7eb2ff", margin: "0 auto 8px" }} />
                        <div style={{ fontSize: 12, fontWeight: 700 }}>{proj.category}</div>
                        <div style={{ fontSize: 11, color: "#a5bde4", marginTop: 4 }}>
                          {proj.is_demo ? "Demonstration Architecture" : "Project Showcase"}
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "var(--blue-500)", textTransform: "uppercase" }}>
                      {proj.category}
                    </span>
                    <StatusBadge status={proj.completion_status} />
                  </div>

                  <h2 style={{ fontSize: 19, marginTop: 10 }}>{proj.title}</h2>
                  <p style={{ marginTop: 8 }}>{proj.description}</p>

                  <div className="tag-row" style={{ marginTop: 14 }}>
                    {(proj.tech_stack || []).map((t) => (
                      <span className="tech-chip" key={t}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 10, marginTop: 20, paddingTop: 14, borderTop: "1px solid var(--line-light)" }}>
                  <button
                    type="button"
                    className="button button-outline btn-sm"
                    onClick={() => setActiveProject(proj)}
                  >
                    Inspect Details
                  </button>
                  <Link
                    to={`/quote?service=${encodeURIComponent(proj.category)}`}
                    className="button button-primary btn-sm"
                  >
                    Build Similar <ArrowUpRight size={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activeProject && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={activeProject.title}>
          <div className="modal-card">
            <div className="modal-head">
              <div>
                <StatusBadge status={activeProject.completion_status} />
                <h3 style={{ fontSize: 22, marginTop: 8 }}>{activeProject.title}</h3>
                <p style={{ fontSize: 13, color: "var(--ink-500)", marginTop: 4 }}>{activeProject.category}</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setActiveProject(null)} aria-label="Close modal">
                <X size={18} />
              </button>
            </div>

            {activeProject.cover_image_url && (
              <LazyImage
                src={activeProject.cover_image_url}
                alt={activeProject.title}
                style={{ width: "100%", borderRadius: 10, marginBottom: 16, maxHeight: 320, objectFit: "cover" }}
              />
            )}

            {activeProject.images?.length > 0 && (
              <div className="grid-2" style={{ marginBottom: 16 }}>
                {activeProject.images.map((img) => (
                  <figure key={img.id} style={{ margin: 0 }}>
                    <LazyImage
                      src={img.image_url}
                      alt={img.caption || activeProject.title}
                      style={{ width: "100%", borderRadius: 8, height: 180, objectFit: "cover" }}
                    />
                    {img.caption && (
                      <figcaption style={{ fontSize: 12, color: "var(--ink-500)", marginTop: 4 }}>
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}

            <p style={{ fontSize: 14, lineHeight: 1.75, color: "var(--ink-700)" }}>{activeProject.description}</p>

            <h4 style={{ fontSize: 13, marginTop: 18, marginBottom: 10 }}>Technology Stack</h4>
            <div className="tag-row" style={{ marginBottom: 22 }}>
              {(activeProject.tech_stack || []).map((t) => (
                <span className="tech-chip" key={t}>
                  {t}
                </span>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link
                to={`/quote?service=${encodeURIComponent(activeProject.category)}`}
                className="button button-primary"
                onClick={() => setActiveProject(null)}
              >
                Request Similar Project Quote <ArrowUpRight size={16} />
              </Link>
              <button type="button" className="button button-outline" onClick={() => setActiveProject(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
