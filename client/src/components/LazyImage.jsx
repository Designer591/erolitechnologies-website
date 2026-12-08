import React, { useState } from "react";

/**
 * Enforces native lazy loading and async decoding for all below-the-fold images,
 * with smooth opacity fade-in once decoded.
 */
export default function LazyImage({
  src,
  alt,
  className = "",
  style = {},
  eager = false
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={className}
      style={{
        transition: "opacity 0.22s ease",
        opacity: loaded ? 1 : 0.72,
        ...style
      }}
    />
  );
}
