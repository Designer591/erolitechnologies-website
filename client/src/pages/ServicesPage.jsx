import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, MessageCircle, Search } from "lucide-react";
import { useSiteData } from "../hooks/useSiteData.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";
import IconByName from "../components/IconByName.jsx";

export default function ServicesPage() {
  const { services, buildWhatsAppUrl } = useSiteData();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  usePageMeta(
    "Services | Software, School Systems, Websites & IT Support | EROLITECHNOLOGIES",
    "Explore EROLITECHNOLOGIES services in Harare, Zimbabwe: School Management Systems, Custom Software, Websites, Business Systems, IT Support, Networking, and Design."
  );

  const categories = useMemo(() => {
    const cats = Array.from(new Set(services.map((s) => s.category)));
    return ["All", ...cats];
  }, [services]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return services.filter((s) => {
      if (selectedCategory !== "All" && s.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.short_description.toLowerCase().includes(q) ||
        s.target_customers.toLowerCase().includes(q)
      );
    });
  }, [services, selectedCategory, searchTerm]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="eyebrow eyebrow-light">
            <span className="eyebrow-line" /> OUR SERVICES
          </div>
          <h1>
            End-to-end <span>technology services</span> for schools and businesses.
          </h1>
          <p>
            Review each service below — including the operational problems it solves, standard deliverables, who it is built for, and how to request a tailored quotation.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "space-between", alignItems: "center", marginBottom: 26 }}>
            <div className="filter-pills" style={{ marginBottom: 0 }} role="tablist" aria-label="Filter services by category">
              {categories.map((cat) => (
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
                aria-label="Search services"
                placeholder="Search services..."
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

          <div style={{ display: "grid", gap: 24 }}>
            {filtered.map((svc, idx) => (
              <article className="card" key={svc.slug || svc.title} id={svc.slug}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 16, alignItems: "flex-start" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span className="card-icon">
                      <IconByName name={svc.icon_name} size={23} />
                    </span>
                    <div>
                      <div className="service-tag" style={{ marginTop: 0 }}>
                        0{idx + 1} · {svc.category}
                      </div>
                      <h2 style={{ fontSize: 24, marginTop: 4 }}>{svc.title}</h2>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    <Link
                      to={`/quote?service=${encodeURIComponent(svc.title)}`}
                      className="button button-primary btn-sm"
                    >
                      Request Quotation <ArrowUpRight size={15} />
                    </Link>
                    <a
                      href={buildWhatsAppUrl(`Hello EROLITECHNOLOGIES, I would like to enquire about ${svc.title}.`)}
                      target="_blank"
                      rel="noreferrer"
                      className="button button-outline btn-sm"
                    >
                      <MessageCircle size={15} /> WhatsApp
                    </a>
                  </div>
                </div>

                <p style={{ marginTop: 16, fontSize: 15, color: "var(--ink-700)", lineHeight: 1.75 }}>
                  {svc.full_description || svc.short_description}
                </p>

                <div className="grid-2" style={{ marginTop: 22 }}>
                  <div style={{ background: "var(--surface-pale)", padding: 18, borderRadius: 10 }}>
                    <h3 style={{ fontSize: 14, marginBottom: 8 }}>Problems It Solves</h3>
                    <ul className="detail-list" style={{ marginTop: 8 }}>
                      {(svc.problems_solved || []).map((problem) => (
                        <li key={problem}>
                          <CheckCircle2 size={15} />
                          <span>{problem}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ background: "var(--blue-50)", padding: 18, borderRadius: 10 }}>
                    <h3 style={{ fontSize: 14, marginBottom: 8 }}>Features & Deliverables</h3>
                    <ul className="detail-list" style={{ marginTop: 8 }}>
                      {(svc.deliverables || []).map((item) => (
                        <li key={item}>
                          <CheckCircle2 size={15} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid var(--line-light)", fontSize: 13, color: "var(--ink-500)" }}>
                  <strong style={{ color: "var(--ink-900)" }}>Target customers:</strong> {svc.target_customers}
                </div>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className="card" style={{ textAlign: "center", color: "var(--ink-500)" }}>
                No services match your search filter.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
