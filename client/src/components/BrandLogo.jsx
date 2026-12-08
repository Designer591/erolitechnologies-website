import React from "react";
import { Link } from "react-router-dom";

export default function BrandLogo({ to = "/", light = false, onClick }) {
  return (
    <Link
      className={`brand ${light ? "footer-brand" : ""}`}
      to={to}
      onClick={onClick}
      aria-label="EROLITECHNOLOGIES home"
    >
      <span className="brand-mark">
        E<span>.</span>
      </span>
      <span className="brand-name">
        EROLI<span>TECHNOLOGIES</span>
        <small>SOFTWARE · SYSTEMS · DIGITAL</small>
      </span>
    </Link>
  );
}
