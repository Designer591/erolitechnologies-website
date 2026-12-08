import React from "react";

const LABELS = {
  in_development: { text: "In Development", tone: "info" },
  planned: { text: "Planned", tone: "neutral" },
  available_by_consultation: { text: "Available by Consultation", tone: "success" },
  released: { text: "Released", tone: "success" },
  demonstration: { text: "Demonstration", tone: "warning" },
  completed: { text: "Completed", tone: "success" },
  pending: { text: "Pending", tone: "warning" },
  in_progress: { text: "In Progress", tone: "info" },
  archived: { text: "Archived", tone: "neutral" },
  requested: { text: "Requested", tone: "warning" },
  under_review: { text: "Under Review", tone: "info" },
  quoted: { text: "Quoted", tone: "success" },
  accepted: { text: "Accepted", tone: "success" },
  declined: { text: "Declined", tone: "danger" }
};

export default function StatusBadge({ status }) {
  const cfg = LABELS[status] || {
    text: String(status || "").replace(/_/g, " "),
    tone: "neutral"
  };

  return (
    <span className={`status-badge status-${cfg.tone}`}>
      <span className="dot" />
      {cfg.text}
    </span>
  );
}
