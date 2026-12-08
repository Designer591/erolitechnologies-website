import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { publicApi } from "../services/api.js";
import {
  FALLBACK_PORTFOLIO,
  FALLBACK_PRODUCTS,
  FALLBACK_SERVICES,
  FALLBACK_SETTINGS
} from "../services/fallbackCatalog.js";

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [services, setServices] = useState(FALLBACK_SERVICES);
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [portfolio, setPortfolio] = useState(FALLBACK_PORTFOLIO);
  const [apiConnected, setApiConnected] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshSiteData = useCallback(async () => {
    try {
      const data = await publicApi.getBootstrap();
      if (data?.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
      if (Array.isArray(data?.services) && data.services.length > 0) setServices(data.services);
      if (Array.isArray(data?.products) && data.products.length > 0) setProducts(data.products);
      if (Array.isArray(data?.portfolio) && data.portfolio.length > 0) setPortfolio(data.portfolio);
      setApiConnected(true);
    } catch {
      setApiConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  const buildWhatsAppUrl = useCallback(
    (message = "Hello EROLITECHNOLOGIES, I would like to discuss a technology project.") => {
      const num = String(settings.whatsapp_number || FALLBACK_SETTINGS.whatsapp_number).replace(/\D/g, "");
      return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
    },
    [settings.whatsapp_number]
  );

  const formatPhoneDisplay = useCallback(() => {
    const raw = String(settings.whatsapp_number || FALLBACK_SETTINGS.whatsapp_number).replace(/\D/g, "");
    if (raw === "263777617303") return "+263 777 61 7303";
    return raw ? `+${raw}` : "+263 777 61 7303";
  }, [settings.whatsapp_number]);

  return (
    <SiteContext.Provider
      value={{
        settings,
        services,
        products,
        portfolio,
        apiConnected,
        loading,
        refreshSiteData,
        buildWhatsAppUrl,
        formatPhoneDisplay
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSiteData must be used inside SiteProvider");
  return ctx;
}
