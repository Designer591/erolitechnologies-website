import React, { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { adminApi } from "../../services/api.js";
import StatusBadge from "../StatusBadge.jsx";

function splitLines(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ServicesManager({ services, setServices, onCatalogSync, notify }) {
  const emptyForm = {
    id: null,
    title: "",
    category: "Software & Web",
    short_description: "",
    full_description: "",
    problems_text: "",
    deliverables_text: "",
    target_customers: "",
    icon_name: "Code2",
    display_order: 0,
    is_featured: true,
    is_active: true
  };

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const editItem = (s) => {
    setForm({
      id: s.id,
      title: s.title,
      category: s.category,
      short_description: s.short_description,
      full_description: s.full_description,
      problems_text: (s.problems_solved || []).join("\n"),
      deliverables_text: (s.deliverables || []).join("\n"),
      target_customers: s.target_customers,
      icon_name: s.icon_name || "Code2",
      display_order: s.display_order || 0,
      is_featured: Boolean(s.is_featured),
      is_active: Boolean(s.is_active)
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const prevServices = services;
    const prevForm = { ...form };
    const payload = {
      title: form.title,
      category: form.category,
      short_description: form.short_description,
      full_description: form.full_description,
      problems_solved: splitLines(form.problems_text),
      deliverables: splitLines(form.deliverables_text),
      target_customers: form.target_customers,
      icon_name: form.icon_name,
      display_order: Number(form.display_order || 0),
      is_featured: form.is_featured,
      is_active: form.is_active
    };

    const tempId = form.id || `temp-${Date.now()}`;
    const optimisticRow = { id: tempId, ...payload };

    setSaving(true);
    setForm(emptyForm);
    setServices((curr) =>
      prevForm.id ? curr.map((item) => (item.id === prevForm.id ? { ...item, ...payload } : item)) : [...curr, optimisticRow]
    );

    try {
      if (prevForm.id) {
        const res = await adminApi.updateService(prevForm.id, payload);
        setServices((curr) => curr.map((item) => (item.id === prevForm.id ? res.service : item)));
        notify("Service updated.");
      } else {
        const res = await adminApi.createService(payload);
        setServices((curr) => curr.map((item) => (item.id === tempId ? res.service : item)));
        notify("Service created.");
      }
      await onCatalogSync();
    } catch (err) {
      setServices(prevServices);
      setForm(prevForm);
      notify(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async (s) => {
    const prevServices = services;
    const nextActive = !s.is_active;
    setServices((curr) => curr.map((item) => (item.id === s.id ? { ...item, is_active: nextActive } : item)));

    try {
      const res = await adminApi.updateService(s.id, {
        title: s.title,
        category: s.category,
        short_description: s.short_description,
        full_description: s.full_description,
        problems_solved: s.problems_solved || [],
        deliverables: s.deliverables || [],
        target_customers: s.target_customers,
        icon_name: s.icon_name || "Code2",
        display_order: Number(s.display_order || 0),
        is_featured: Boolean(s.is_featured),
        is_active: nextActive
      });
      setServices((curr) => curr.map((item) => (item.id === s.id ? res.service : item)));
      notify(`Service "${s.title}" is now ${nextActive ? "visible" : "hidden"}.`);
      await onCatalogSync();
    } catch (err) {
      setServices(prevServices);
      notify(err.message, "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    const prevServices = services;
    setServices((curr) => curr.filter((s) => s.id !== id));

    try {
      await adminApi.deleteService(id);
      notify("Service deleted.");
      await onCatalogSync();
    } catch (err) {
      setServices(prevServices);
      notify(err.message, "error");
    }
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <form className="admin-panel" onSubmit={handleSave}>
        <div className="admin-panel-head">
          <h3>{form.id ? `Edit Service: ${form.title}` : "Add New Service"}</h3>
          {form.id && (
            <button type="button" className="button button-outline btn-sm" onClick={() => setForm(emptyForm)}>
              Cancel Edit
            </button>
          )}
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Title *</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="field-group">
            <label>Category *</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>Education</option>
              <option>Software & Web</option>
              <option>IT & Infrastructure</option>
              <option>Design & Advisory</option>
            </select>
          </div>
        </div>
        <div className="field-group">
          <label>Short Description *</label>
          <input required value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} />
        </div>
        <div className="field-group">
          <label>Full Description *</label>
          <textarea rows={3} required value={form.full_description} onChange={(e) => setForm({ ...form, full_description: e.target.value })} />
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Problems Solved (one per line) *</label>
            <textarea rows={3} required value={form.problems_text} onChange={(e) => setForm({ ...form, problems_text: e.target.value })} />
          </div>
          <div className="field-group">
            <label>Deliverables / Features (one per line) *</label>
            <textarea rows={3} required value={form.deliverables_text} onChange={(e) => setForm({ ...form, deliverables_text: e.target.value })} />
          </div>
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Target Customers *</label>
            <input required value={form.target_customers} onChange={(e) => setForm({ ...form, target_customers: e.target.value })} />
          </div>
          <div className="field-group">
            <label>Display Order</label>
            <input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: e.target.value })} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
            Featured on Homepage
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Visible to Public
          </label>
          <button type="submit" className="button button-primary btn-sm" disabled={saving}>
            <Plus size={15} /> {saving ? "Saving..." : form.id ? "Update Service" : "Add Service"}
          </button>
        </div>
      </form>

      <div className="admin-panel">
        <h3 style={{ marginBottom: 14 }}>Existing Services ({services.length})</h3>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.title}</strong>
                    <div style={{ fontSize: 12, color: "var(--ink-500)" }}>{s.short_description}</div>
                  </td>
                  <td>{s.category}</td>
                  <td>
                    <button
                      type="button"
                      className="button button-outline btn-sm"
                      onClick={() => handleToggleVisibility(s)}
                      title="Toggle public visibility optimistically"
                    >
                      {s.is_active ? "Active" : "Hidden"}
                    </button>
                  </td>
                  <td className="admin-actions">
                    <button type="button" className="button button-outline btn-sm" onClick={() => editItem(s)}>
                      Edit
                    </button>
                    <button type="button" className="button button-outline btn-sm" onClick={() => handleDelete(s.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ProductsManager({ products, setProducts, onCatalogSync, notify }) {
  const emptyForm = {
    id: null,
    name: "",
    category: "Education Management Platform",
    tagline: "",
    description: "",
    features_text: "",
    status: "planned",
    display_order: 0,
    is_featured: true,
    is_active: true
  };
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const editItem = (p) => {
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      tagline: p.tagline,
      description: p.description,
      features_text: (p.features || []).join("\n"),
      status: p.status,
      display_order: p.display_order || 0,
      is_featured: Boolean(p.is_featured),
      is_active: Boolean(p.is_active)
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const prevProducts = products;
    const prevForm = { ...form };
    const payload = {
      name: form.name,
      category: form.category,
      tagline: form.tagline,
      description: form.description,
      features: splitLines(form.features_text),
      status: form.status,
      display_order: Number(form.display_order || 0),
      is_featured: form.is_featured,
      is_active: form.is_active
    };

    const tempId = form.id || `temp-${Date.now()}`;
    setSaving(true);
    setForm(emptyForm);
    setProducts((curr) =>
      prevForm.id
        ? curr.map((item) => (item.id === prevForm.id ? { ...item, ...payload } : item))
        : [...curr, { id: tempId, ...payload }]
    );

    try {
      if (prevForm.id) {
        const res = await adminApi.updateProduct(prevForm.id, payload);
        setProducts((curr) => curr.map((item) => (item.id === prevForm.id ? res.product : item)));
        notify("Product updated.");
      } else {
        const res = await adminApi.createProduct(payload);
        setProducts((curr) => curr.map((item) => (item.id === tempId ? res.product : item)));
        notify("Product created.");
      }
      await onCatalogSync();
    } catch (err) {
      setProducts(prevProducts);
      setForm(prevForm);
      notify(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (id, file) => {
    if (!file) return;
    try {
      const res = await adminApi.uploadProductScreenshot(id, file);
      setProducts((curr) =>
        curr.map((item) => (item.id === id ? { ...item, screenshot_url: res.screenshot_url } : item))
      );
      notify("Product screenshot uploaded.");
      await onCatalogSync();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <form className="admin-panel" onSubmit={handleSave}>
        <div className="admin-panel-head">
          <h3>{form.id ? `Edit Product: ${form.name}` : "Add New Product"}</h3>
          {form.id && (
            <button type="button" className="button button-outline btn-sm" onClick={() => setForm(emptyForm)}>
              Cancel Edit
            </button>
          )}
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Product Name *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field-group">
            <label>Category *</label>
            <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </div>
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Tagline *</label>
            <input required value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          </div>
          <div className="field-group">
            <label>Honest Development Status *</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="in_development">In Development</option>
              <option value="planned">Planned</option>
              <option value="available_by_consultation">Available by Consultation</option>
              <option value="released">Released</option>
            </select>
          </div>
        </div>
        <div className="field-group">
          <label>Description *</label>
          <textarea rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="field-group">
          <label>Features (one per line) *</label>
          <textarea rows={3} required value={form.features_text} onChange={(e) => setForm({ ...form, features_text: e.target.value })} />
        </div>
        <button type="submit" className="button button-primary btn-sm" disabled={saving}>
          {saving ? "Saving..." : form.id ? "Update Product" : "Add Product"}
        </button>
      </form>

      <div className="admin-panel">
        <h3 style={{ marginBottom: 14 }}>Software Catalogue ({products.length})</h3>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Status</th>
                <th>Screenshot</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.name}</strong>
                    <div style={{ fontSize: 12, color: "var(--ink-500)" }}>{p.category}</div>
                  </td>
                  <td>
                    <StatusBadge status={p.status} />
                  </td>
                  <td>
                    {p.screenshot_url ? (
                      <a href={p.screenshot_url} target="_blank" rel="noreferrer" style={{ color: "var(--blue-500)" }}>
                        View Screenshot
                      </a>
                    ) : (
                      <span style={{ color: "var(--ink-400)" }}>Mockup UI</span>
                    )}
                  </td>
                  <td className="admin-actions">
                    <button type="button" className="button button-outline btn-sm" onClick={() => editItem(p)}>
                      Edit
                    </button>
                    <label className="button button-outline btn-sm" style={{ cursor: "pointer" }}>
                      <Upload size={14} /> Upload Image
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        hidden
                        onChange={(e) => handleUpload(p.id, e.target.files?.[0])}
                      />
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function PortfolioManager({ projects, setProjects, onCatalogSync, notify }) {
  const emptyForm = {
    id: null,
    title: "",
    category: "School Systems",
    description: "",
    tech_text: "React, Node.js, MySQL",
    completion_status: "demonstration",
    is_demo: true,
    is_featured: true,
    is_active: true
  };
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const editItem = (p) => {
    setForm({
      id: p.id,
      title: p.title,
      category: p.category,
      description: p.description,
      tech_text: (p.tech_stack || []).join(", "),
      completion_status: p.completion_status,
      is_demo: Boolean(p.is_demo),
      is_featured: Boolean(p.is_featured),
      is_active: Boolean(p.is_active)
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const prevProjects = projects;
    const prevForm = { ...form };
    const payload = {
      title: form.title,
      category: form.category,
      description: form.description,
      tech_stack: form.tech_text
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      completion_status: form.completion_status,
      is_demo: form.is_demo,
      is_featured: form.is_featured,
      is_active: form.is_active
    };

    const tempId = form.id || `temp-${Date.now()}`;
    setSaving(true);
    setForm(emptyForm);
    setProjects((curr) =>
      prevForm.id
        ? curr.map((item) => (item.id === prevForm.id ? { ...item, ...payload } : item))
        : [...curr, { id: tempId, images: [], ...payload }]
    );

    try {
      if (prevForm.id) {
        const res = await adminApi.updatePortfolio(prevForm.id, payload);
        setProjects((curr) => curr.map((item) => (item.id === prevForm.id ? res.project : item)));
        notify("Portfolio project updated.");
      } else {
        const res = await adminApi.createPortfolio(payload);
        setProjects((curr) => curr.map((item) => (item.id === tempId ? res.project : item)));
        notify("Portfolio project added.");
      }
      await onCatalogSync();
    } catch (err) {
      setProjects(prevProjects);
      setForm(prevForm);
      notify(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (id, file) => {
    if (!file) return;
    try {
      const res = await adminApi.uploadPortfolioImage(id, file);
      setProjects((curr) =>
        curr.map((item) =>
          item.id === id
            ? {
                ...item,
                cover_image_url: item.cover_image_url || res.image?.image_url,
                images: [...(item.images || []), res.image]
              }
            : item
        )
      );
      notify("Project screenshot uploaded.");
      await onCatalogSync();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this portfolio item?")) return;
    const prevProjects = projects;
    setProjects((curr) => curr.filter((p) => p.id !== id));

    try {
      await adminApi.deletePortfolio(id);
      notify("Portfolio project deleted.");
      await onCatalogSync();
    } catch (err) {
      setProjects(prevProjects);
      notify(err.message, "error");
    }
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <form className="admin-panel" onSubmit={handleSave}>
        <div className="admin-panel-head">
          <h3>{form.id ? `Edit Project: ${form.title}` : "Add Portfolio Project"}</h3>
          {form.id && (
            <button type="button" className="button button-outline btn-sm" onClick={() => setForm(emptyForm)}>
              Cancel Edit
            </button>
          )}
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Project Title *</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="field-group">
            <label>Category *</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>School Systems</option>
              <option>Web Development</option>
              <option>Business Applications</option>
              <option>Desktop Applications</option>
              <option>Graphic Design</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Technology Stack (comma separated) *</label>
            <input required value={form.tech_text} onChange={(e) => setForm({ ...form, tech_text: e.target.value })} />
          </div>
          <div className="field-group">
            <label>Completion Status *</label>
            <select
              value={form.completion_status}
              onChange={(e) => setForm({ ...form, completion_status: e.target.value })}
            >
              <option value="demonstration">Demonstration</option>
              <option value="in_development">In Development</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
        <div className="field-group">
          <label>Description *</label>
          <textarea rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
            <input type="checkbox" checked={form.is_demo} onChange={(e) => setForm({ ...form, is_demo: e.target.checked })} />
            Label as Demonstration Project
          </label>
          <button type="submit" className="button button-primary btn-sm" disabled={saving}>
            {saving ? "Saving..." : form.id ? "Update Project" : "Add Project"}
          </button>
        </div>
      </form>

      <div className="admin-panel">
        <h3 style={{ marginBottom: 14 }}>Portfolio Projects ({projects.length})</h3>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Category</th>
                <th>Status</th>
                <th>Images</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.title}</strong>
                  </td>
                  <td>{p.category}</td>
                  <td>
                    <StatusBadge status={p.completion_status} />
                  </td>
                  <td>{p.images?.length || (p.cover_image_url ? 1 : 0)}</td>
                  <td className="admin-actions">
                    <button type="button" className="button button-outline btn-sm" onClick={() => editItem(p)}>
                      Edit
                    </button>
                    <label className="button button-outline btn-sm" style={{ cursor: "pointer" }}>
                      <Upload size={14} /> Upload Image
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        hidden
                        onChange={(e) => handleUpload(p.id, e.target.files?.[0])}
                      />
                    </label>
                    <button type="button" className="button button-outline btn-sm" onClick={() => handleDelete(p.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
