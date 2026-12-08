import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  ClipboardList,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Package,
  Search,
  Settings,
  Users
} from "lucide-react";
import { adminApi, authApi } from "../services/api.js";
import { useAuth } from "../hooks/useAuth.jsx";
import { useSiteData } from "../hooks/useSiteData.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";
import BrandLogo from "../components/BrandLogo.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import {
  PortfolioManager,
  ProductsManager,
  ServicesManager
} from "../components/admin/CatalogManagers.jsx";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "enquiries", label: "Enquiries", icon: ClipboardList },
  { id: "quotations", label: "Quotations", icon: FileText },
  { id: "services", label: "Services", icon: Briefcase },
  { id: "products", label: "Products", icon: Package },
  { id: "portfolio", label: "Portfolio", icon: FolderKanban },
  { id: "customers", label: "Customers", icon: Users },
  { id: "settings", label: "Content & Security", icon: Settings }
];

function computeEnquiryKpis(rows) {
  return {
    total_enquiries: rows.length,
    pending_enquiries: rows.filter((r) => r.status === "pending").length,
    in_progress_enquiries: rows.filter((r) => r.status === "in_progress").length,
    completed_enquiries: rows.filter((r) => r.status === "completed").length
  };
}

function computeQuoteKpis(rows) {
  return {
    total_quotations: rows.length,
    open_quotations: rows.filter((r) => r.status === "requested" || r.status === "under_review").length,
    quoted_count: rows.filter((r) => r.status === "quoted").length
  };
}

export default function AdminDashboardPage() {
  const { admin, logout } = useAuth();
  const { refreshSiteData, patchSiteCache, invalidateSiteCache } = useSiteData();
  const [tab, setTab] = useState("overview");
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState({ stats: {}, recent_activity: [] });
  const [enquiries, setEnquiries] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [settingsForm, setSettingsForm] = useState({});

  const [enqQuery, setEnqQuery] = useState("");
  const [quoteQuery, setQuoteQuery] = useState("");
  const [custQuery, setCustQuery] = useState("");

  const [editingEnquiry, setEditingEnquiry] = useState(null);
  const [editingQuote, setEditingQuote] = useState(null);
  const [customerForm, setCustomerForm] = useState({
    id: null,
    name: "",
    email: "",
    phone: "",
    organisation: "",
    notes: ""
  });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });

  usePageMeta("Admin Dashboard | EROLITECHNOLOGIES", "Manage enquiries, quotations, services, products, and content.");

  const notify = useCallback((message, tone = "success") => {
    setNotice({ message, tone });
    setTimeout(() => setNotice(null), 5000);
  }, []);

  const syncPublicCatalog = useCallback(async () => {
    invalidateSiteCache();
    await refreshSiteData(true);
  }, [invalidateSiteCache, refreshSiteData]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dash, enq, quo, svc, prod, port, cust, cfg] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.listEnquiries(),
        adminApi.listQuotations(),
        adminApi.listServices(),
        adminApi.listProducts(),
        adminApi.listPortfolio(),
        adminApi.listCustomers(),
        adminApi.listSettings()
      ]);
      setDashboard(dash);
      setEnquiries(enq.enquiries || []);
      setQuotations(quo.quotations || []);
      setServices(svc.services || []);
      setProducts(prod.products || []);
      setPortfolio(port.projects || []);
      setCustomers(cust.customers || []);

      const mappedSettings = {};
      for (const item of cfg.settings || []) {
        mappedSettings[item.setting_key] = item.setting_value;
      }
      setSettingsForm(mappedSettings);
    } catch (err) {
      notify(err.message || "Failed to load admin data.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSearchEnquiries = async (e) => {
    e.preventDefault();
    try {
      const res = await adminApi.listEnquiries({ q: enqQuery.trim() });
      setEnquiries(res.enquiries || []);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleSearchQuotations = async (e) => {
    e.preventDefault();
    try {
      const res = await adminApi.listQuotations({ q: quoteQuery.trim() });
      setQuotations(res.quotations || []);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleSearchCustomers = async (e) => {
    e.preventDefault();
    try {
      const res = await adminApi.listCustomers({ q: custQuery.trim() });
      setCustomers(res.customers || []);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  // Optimistic Enquiry Update with instant KPI recalculation + rollback on error
  const handleEnquirySave = async (e) => {
    e.preventDefault();
    const target = editingEnquiry;
    const prevEnquiries = enquiries;
    const prevDash = dashboard;

    const nextEnquiries = enquiries.map((item) =>
      item.id === target.id
        ? { ...item, status: target.status, admin_notes: target.admin_notes || "" }
        : item
    );

    setEnquiries(nextEnquiries);
    setDashboard((curr) => ({
      ...curr,
      stats: { ...curr.stats, ...computeEnquiryKpis(nextEnquiries) }
    }));
    setEditingEnquiry(null);

    try {
      const res = await adminApi.updateEnquiry(target.id, {
        status: target.status,
        admin_notes: target.admin_notes || ""
      });
      setEnquiries((curr) => curr.map((item) => (item.id === target.id ? res.enquiry : item)));
      notify("Enquiry status updated.");
    } catch (err) {
      setEnquiries(prevEnquiries);
      setDashboard(prevDash);
      setEditingEnquiry(target);
      notify(err.message, "error");
    }
  };

  // Optimistic Quotation Update with instant KPI recalculation + rollback on error
  const handleQuoteSave = async (e) => {
    e.preventDefault();
    const target = editingQuote;
    const prevQuotes = quotations;
    const prevDash = dashboard;

    const payload = {
      status: target.status,
      quoted_amount: target.quoted_amount === "" ? null : target.quoted_amount,
      currency: target.currency || "USD",
      scope_summary: target.scope_summary || "",
      admin_notes: target.admin_notes || "",
      valid_until: target.valid_until ? String(target.valid_until).slice(0, 10) : ""
    };

    const nextQuotes = quotations.map((q) => (q.id === target.id ? { ...q, ...payload } : q));
    setQuotations(nextQuotes);
    setDashboard((curr) => ({
      ...curr,
      stats: { ...curr.stats, ...computeQuoteKpis(nextQuotes) }
    }));
    setEditingQuote(null);

    try {
      const res = await adminApi.updateQuotation(target.id, payload);
      setQuotations((curr) => curr.map((q) => (q.id === target.id ? res.quotation : q)));
      notify("Quotation updated.");
    } catch (err) {
      setQuotations(prevQuotes);
      setDashboard(prevDash);
      setEditingQuote(target);
      notify(err.message, "error");
    }
  };

  // Optimistic Customer Create/Update with rollback
  const handleCustomerSave = async (e) => {
    e.preventDefault();
    const prevCustomers = customers;
    const prevForm = { ...customerForm };
    const payload = {
      name: customerForm.name,
      email: customerForm.email,
      phone: customerForm.phone || null,
      organisation: customerForm.organisation || null,
      notes: customerForm.notes || null
    };

    const tempId = customerForm.id || `temp-${Date.now()}`;
    setCustomerForm({ id: null, name: "", email: "", phone: "", organisation: "", notes: "" });
    setCustomers((curr) =>
      prevForm.id
        ? curr.map((c) => (c.id === prevForm.id ? { ...c, ...payload } : c))
        : [{ id: tempId, enquiry_count: 0, quotation_count: 0, ...payload }, ...curr]
    );

    try {
      if (prevForm.id) {
        const res = await adminApi.updateCustomer(prevForm.id, payload);
        setCustomers((curr) => curr.map((c) => (c.id === prevForm.id ? res.customer : c)));
        notify("Customer record updated.");
      } else {
        const res = await adminApi.createCustomer(payload);
        setCustomers((curr) => curr.map((c) => (c.id === tempId ? res.customer : c)));
        notify("Customer record created.");
      }
    } catch (err) {
      setCustomers(prevCustomers);
      setCustomerForm(prevForm);
      notify(err.message, "error");
    }
  };

  // Optimistic Site Settings Update + immediate SiteContext cache sync
  const handleSettingsSave = async (e) => {
    e.preventDefault();
    const snapshot = { ...settingsForm };
    patchSiteCache((curr) => ({
      settings: { ...curr.settings, ...snapshot }
    }));

    try {
      const res = await adminApi.updateSettings(snapshot);
      if (res?.settings) {
        patchSiteCache((curr) => ({
          settings: { ...curr.settings, ...res.settings }
        }));
      }
      invalidateSiteCache();
      notify("Website content & contact settings saved.");
    } catch (err) {
      notify(err.message, "error");
      await syncPublicCatalog();
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await authApi.changePassword(pwForm);
      setPwForm({ currentPassword: "", newPassword: "" });
      notify("Password updated cleanly.");
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const stats = dashboard.stats || {};

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <BrandLogo to="/" light />
        <nav className="admin-nav" aria-label="Admin dashboard navigation">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`admin-nav-btn ${tab === id ? "active" : ""}`}
              onClick={() => setTab(id)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div style={{ marginTop: "auto", paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ fontSize: 12, color: "#9eb4d6", marginBottom: 10 }}>
            Signed in as <strong style={{ color: "#ffffff", display: "block" }}>{admin?.full_name}</strong>
            <span>Role: {admin?.role}</span>
          </div>
          <button type="button" className="admin-nav-btn" style={{ width: "100%" }} onClick={logout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1 style={{ fontSize: 20 }}>EROLITECHNOLOGIES Admin</h1>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Link to="/" className="button button-outline btn-sm">
              View Public Site <ExternalLink size={14} />
            </Link>
          </div>
        </header>

        <div className="admin-content">
          {notice && (
            <div className={`alert ${notice.tone === "error" ? "alert-error" : "alert-success"}`} style={{ marginBottom: 18 }}>
              <span>{notice.message}</span>
            </div>
          )}

          {loading && tab === "overview" && <p style={{ color: "var(--ink-500)" }}>Loading dashboard...</p>}

          {tab === "overview" && (
            <>
              <div className="kpi-grid">
                <div className="kpi-card">
                  <small>Total Enquiries</small>
                  <strong>{stats.total_enquiries ?? 0}</strong>
                </div>
                <div className="kpi-card">
                  <small>Pending Enquiries</small>
                  <strong>{stats.pending_enquiries ?? 0}</strong>
                </div>
                <div className="kpi-card">
                  <small>In-Progress Enquiries</small>
                  <strong>{stats.in_progress_enquiries ?? 0}</strong>
                </div>
                <div className="kpi-card">
                  <small>Completed Enquiries</small>
                  <strong>{stats.completed_enquiries ?? 0}</strong>
                </div>
              </div>

              <div className="kpi-grid">
                <div className="kpi-card">
                  <small>Open Quotations</small>
                  <strong>{stats.open_quotations ?? 0}</strong>
                </div>
                <div className="kpi-card">
                  <small>Active Services</small>
                  <strong>{services.filter((s) => s.is_active).length || stats.active_services || 0}</strong>
                </div>
                <div className="kpi-card">
                  <small>Products Listed</small>
                  <strong>{products.filter((p) => p.is_active).length || stats.active_products || 0}</strong>
                </div>
                <div className="kpi-card">
                  <small>Customers</small>
                  <strong>{customers.length || stats.total_customers || 0}</strong>
                </div>
              </div>

              <div className="admin-panel">
                <div className="admin-panel-head">
                  <h3>Recent Activity Log</h3>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Action</th>
                        <th>Entity</th>
                        <th>Details</th>
                        <th>Actor</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(dashboard.recent_activity || []).map((log) => (
                        <tr key={log.id}>
                          <td>
                            <strong>{log.action}</strong>
                          </td>
                          <td>
                            {log.entity_type} {log.entity_id ? `#${log.entity_id}` : ""}
                          </td>
                          <td>{log.details}</td>
                          <td>{log.admin_name || "Public Visitor"}</td>
                          <td>{new Date(log.created_at).toLocaleString()}</td>
                        </tr>
                      ))}
                      {(!dashboard.recent_activity || dashboard.recent_activity.length === 0) && (
                        <tr>
                          <td colSpan={5} style={{ color: "var(--ink-400)" }}>
                            No activity recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === "enquiries" && (
            <>
              {editingEnquiry && (
                <form className="admin-panel" onSubmit={handleEnquirySave}>
                  <div className="admin-panel-head">
                    <h3>Update Enquiry {editingEnquiry.reference_code}</h3>
                    <button type="button" className="button button-outline btn-sm" onClick={() => setEditingEnquiry(null)}>
                      Close
                    </button>
                  </div>
                  <p style={{ fontSize: 13, color: "var(--ink-700)", marginBottom: 14 }}>
                    <strong>From:</strong> {editingEnquiry.name} ({editingEnquiry.email}) ·{" "}
                    <strong>Service:</strong> {editingEnquiry.service_name}
                    <br />
                    <strong>Message:</strong> {editingEnquiry.message}
                  </p>
                  <div className="form-row">
                    <div className="field-group">
                      <label>Status</label>
                      <select
                        value={editingEnquiry.status}
                        onChange={(e) => setEditingEnquiry({ ...editingEnquiry, status: e.target.value })}
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <div className="field-group">
                      <label>Admin Notes</label>
                      <input
                        value={editingEnquiry.admin_notes || ""}
                        onChange={(e) => setEditingEnquiry({ ...editingEnquiry, admin_notes: e.target.value })}
                        placeholder="Internal follow-up note"
                      />
                    </div>
                  </div>
                  <button type="submit" className="button button-primary btn-sm">
                    Save Enquiry Update
                  </button>
                </form>
              )}

              <div className="admin-panel">
                <div className="admin-panel-head">
                  <h3>Customer & School Enquiries ({enquiries.length})</h3>
                  <form onSubmit={handleSearchEnquiries} style={{ display: "flex", gap: 8 }}>
                    <input
                      type="search"
                      placeholder="Search ref, name, org..."
                      value={enqQuery}
                      onChange={(e) => setEnqQuery(e.target.value)}
                      style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid var(--line-mid)", fontSize: 13 }}
                    />
                    <button type="submit" className="button button-outline btn-sm">
                      <Search size={14} /> Search
                    </button>
                  </form>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Ref</th>
                        <th>Contact</th>
                        <th>Type / Service</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enquiries.map((enq) => (
                        <tr key={enq.id}>
                          <td>
                            <strong>{enq.reference_code}</strong>
                            <div style={{ fontSize: 11, color: "var(--ink-400)" }}>
                              {new Date(enq.created_at).toLocaleDateString()}
                            </div>
                          </td>
                          <td>
                            <strong>{enq.name}</strong>
                            <div style={{ fontSize: 12, color: "var(--ink-500)" }}>
                              {enq.email} {enq.phone ? `· ${enq.phone}` : ""}
                            </div>
                            {enq.organisation && <div style={{ fontSize: 12 }}>{enq.organisation}</div>}
                          </td>
                          <td>
                            <strong>{enq.service_name}</strong>
                            <div style={{ fontSize: 12, color: "var(--ink-500)" }}>{enq.enquiry_type}</div>
                          </td>
                          <td>
                            <StatusBadge status={enq.status} />
                          </td>
                          <td>
                            <button
                              type="button"
                              className="button button-outline btn-sm"
                              onClick={() => setEditingEnquiry({ ...enq })}
                            >
                              Review / Update
                            </button>
                          </td>
                        </tr>
                      ))}
                      {enquiries.length === 0 && (
                        <tr>
                          <td colSpan={5} style={{ color: "var(--ink-400)" }}>
                            No enquiries found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === "quotations" && (
            <>
              {editingQuote && (
                <form className="admin-panel" onSubmit={handleQuoteSave}>
                  <div className="admin-panel-head">
                    <h3>Prepare Quotation {editingQuote.quote_number}</h3>
                    <button type="button" className="button button-outline btn-sm" onClick={() => setEditingQuote(null)}>
                      Close
                    </button>
                  </div>
                  <p style={{ fontSize: 13, color: "var(--ink-700)", marginBottom: 14 }}>
                    <strong>Client:</strong> {editingQuote.client_name} ({editingQuote.client_email}) ·{" "}
                    <strong>Service:</strong> {editingQuote.service_name}
                    <br />
                    <strong>Requirements:</strong> {editingQuote.requirements}
                  </p>
                  <div className="form-row">
                    <div className="field-group">
                      <label>Quotation Status</label>
                      <select
                        value={editingQuote.status}
                        onChange={(e) => setEditingQuote({ ...editingQuote, status: e.target.value })}
                      >
                        <option value="requested">Requested</option>
                        <option value="under_review">Under Review</option>
                        <option value="quoted">Quoted (Approved)</option>
                        <option value="accepted">Accepted</option>
                        <option value="declined">Declined</option>
                      </select>
                    </div>
                    <div className="field-group">
                      <label>Currency</label>
                      <select
                        value={editingQuote.currency || "USD"}
                        onChange={(e) => setEditingQuote({ ...editingQuote, currency: e.target.value })}
                      >
                        <option value="USD">USD</option>
                        <option value="ZiG">ZiG</option>
                        <option value="ZAR">ZAR</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="field-group">
                      <label>Quoted Amount (required to mark Quoted)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={editingQuote.quoted_amount ?? ""}
                        onChange={(e) => setEditingQuote({ ...editingQuote, quoted_amount: e.target.value })}
                      />
                    </div>
                    <div className="field-group">
                      <label>Valid Until (YYYY-MM-DD)</label>
                      <input
                        type="date"
                        value={editingQuote.valid_until ? String(editingQuote.valid_until).slice(0, 10) : ""}
                        onChange={(e) => setEditingQuote({ ...editingQuote, valid_until: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="field-group">
                    <label>Formal Scope Summary (shown on exported PDF)</label>
                    <textarea
                      rows={3}
                      value={editingQuote.scope_summary || ""}
                      onChange={(e) => setEditingQuote({ ...editingQuote, scope_summary: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>Internal Admin Notes</label>
                    <input
                      value={editingQuote.admin_notes || ""}
                      onChange={(e) => setEditingQuote({ ...editingQuote, admin_notes: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="button button-primary btn-sm">
                    Save Quotation
                  </button>
                </form>
              )}

              <div className="admin-panel">
                <div className="admin-panel-head">
                  <h3>Quotation Requests ({quotations.length})</h3>
                  <form onSubmit={handleSearchQuotations} style={{ display: "flex", gap: 8 }}>
                    <input
                      type="search"
                      placeholder="Search quote #, client..."
                      value={quoteQuery}
                      onChange={(e) => setQuoteQuery(e.target.value)}
                      style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid var(--line-mid)", fontSize: 13 }}
                    />
                    <button type="submit" className="button button-outline btn-sm">
                      <Search size={14} /> Search
                    </button>
                  </form>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Quote #</th>
                        <th>Client</th>
                        <th>Service</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quotations.map((q) => (
                        <tr key={q.id}>
                          <td>
                            <strong>{q.quote_number}</strong>
                          </td>
                          <td>
                            <strong>{q.client_name}</strong>
                            <div style={{ fontSize: 12, color: "var(--ink-500)" }}>{q.client_email}</div>
                          </td>
                          <td>{q.service_name}</td>
                          <td>
                            {q.quoted_amount !== null && q.quoted_amount !== undefined
                              ? `${q.currency} ${Number(q.quoted_amount).toFixed(2)}`
                              : "Pending Review"}
                          </td>
                          <td>
                            <StatusBadge status={q.status} />
                          </td>
                          <td className="admin-actions">
                            <button
                              type="button"
                              className="button button-outline btn-sm"
                              onClick={() => setEditingQuote({ ...q })}
                            >
                              Prepare
                            </button>
                            <a
                              href={adminApi.getQuotationPdfUrl(q.id)}
                              target="_blank"
                              rel="noreferrer"
                              className="button button-primary btn-sm"
                            >
                              <Download size={14} /> PDF
                            </a>
                          </td>
                        </tr>
                      ))}
                      {quotations.length === 0 && (
                        <tr>
                          <td colSpan={6} style={{ color: "var(--ink-400)" }}>
                            No quotation requests found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === "services" && (
            <ServicesManager services={services} setServices={setServices} onCatalogSync={syncPublicCatalog} notify={notify} />
          )}
          {tab === "products" && (
            <ProductsManager products={products} setProducts={setProducts} onCatalogSync={syncPublicCatalog} notify={notify} />
          )}
          {tab === "portfolio" && (
            <PortfolioManager projects={portfolio} setProjects={setPortfolio} onCatalogSync={syncPublicCatalog} notify={notify} />
          )}

          {tab === "customers" && (
            <div style={{ display: "grid", gap: 20 }}>
              <form className="admin-panel" onSubmit={handleCustomerSave}>
                <div className="admin-panel-head">
                  <h3>{customerForm.id ? "Edit Customer" : "Add Customer Contact"}</h3>
                  {customerForm.id && (
                    <button
                      type="button"
                      className="button button-outline btn-sm"
                      onClick={() =>
                        setCustomerForm({ id: null, name: "", email: "", phone: "", organisation: "", notes: "" })
                      }
                    >
                      Cancel
                    </button>
                  )}
                </div>
                <div className="form-row">
                  <div className="field-group">
                    <label>Name *</label>
                    <input
                      required
                      value={customerForm.name}
                      onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      required
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="field-group">
                    <label>Phone</label>
                    <input
                      value={customerForm.phone}
                      onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>Organisation</label>
                    <input
                      value={customerForm.organisation}
                      onChange={(e) => setCustomerForm({ ...customerForm, organisation: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field-group">
                  <label>Notes</label>
                  <input
                    value={customerForm.notes}
                    onChange={(e) => setCustomerForm({ ...customerForm, notes: e.target.value })}
                  />
                </div>
                <button type="submit" className="button button-primary btn-sm">
                  {customerForm.id ? "Update Customer" : "Add Customer"}
                </button>
              </form>

              <div className="admin-panel">
                <div className="admin-panel-head">
                  <h3>Customer Directory ({customers.length})</h3>
                  <form onSubmit={handleSearchCustomers} style={{ display: "flex", gap: 8 }}>
                    <input
                      type="search"
                      placeholder="Search name, email, org..."
                      value={custQuery}
                      onChange={(e) => setCustQuery(e.target.value)}
                      style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid var(--line-mid)", fontSize: 13 }}
                    />
                    <button type="submit" className="button button-outline btn-sm">
                      <Search size={14} /> Search
                    </button>
                  </form>
                </div>
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email / Phone</th>
                        <th>Organisation</th>
                        <th>Enquiries / Quotes</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((c) => (
                        <tr key={c.id}>
                          <td>
                            <strong>{c.name}</strong>
                          </td>
                          <td>
                            {c.email}
                            {c.phone && <div style={{ fontSize: 12, color: "var(--ink-500)" }}>{c.phone}</div>}
                          </td>
                          <td>{c.organisation || "-"}</td>
                          <td>
                            {c.enquiry_count || 0} / {c.quotation_count || 0}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="button button-outline btn-sm"
                              onClick={() =>
                                setCustomerForm({
                                  id: c.id,
                                  name: c.name,
                                  email: c.email,
                                  phone: c.phone || "",
                                  organisation: c.organisation || "",
                                  notes: c.notes || ""
                                })
                              }
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div style={{ display: "grid", gap: 20 }}>
              <form className="admin-panel" onSubmit={handleSettingsSave}>
                <h3 style={{ marginBottom: 16 }}>Website Contact & Content Settings</h3>
                <div className="form-row">
                  <div className="field-group">
                    <label>Public Contact Email</label>
                    <input
                      type="email"
                      value={settingsForm.contact_email || ""}
                      onChange={(e) => setSettingsForm({ ...settingsForm, contact_email: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>WhatsApp Number (digits only, e.g. 263777617303)</label>
                    <input
                      value={settingsForm.whatsapp_number || ""}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field-group">
                  <label>Brand Tagline</label>
                  <input
                    value={settingsForm.brand_tagline || ""}
                    onChange={(e) => setSettingsForm({ ...settingsForm, brand_tagline: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Announcement / Status Notice</label>
                  <input
                    value={settingsForm.brand_status_notice || ""}
                    onChange={(e) => setSettingsForm({ ...settingsForm, brand_status_notice: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Homepage Hero Subtitle</label>
                  <textarea
                    rows={2}
                    value={settingsForm.hero_subtitle || ""}
                    onChange={(e) => setSettingsForm({ ...settingsForm, hero_subtitle: e.target.value })}
                  />
                </div>
                <button type="submit" className="button button-primary btn-sm">
                  Save Website Content
                </button>
              </form>

              <form className="admin-panel" onSubmit={handlePasswordChange}>
                <h3 style={{ marginBottom: 16 }}>Change Administrator Password</h3>
                <div className="form-row">
                  <div className="field-group">
                    <label>Current Password</label>
                    <input
                      type="password"
                      required
                      value={pwForm.currentPassword}
                      onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>New Password (min 10 characters)</label>
                    <input
                      type="password"
                      required
                      minLength={10}
                      value={pwForm.newPassword}
                      onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="button button-outline btn-sm">
                  Update Password
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
