import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { publicApi } from "../services/api.js";
import {
  FALLBACK_PORTFOLIO,
  FALLBACK_PRODUCTS,
  FALLBACK_SERVICES,
  FALLBACK_SETTINGS
} from "../services/fallbackCatalog.js";

const SiteContext = createContext(null);
const CACHE_KEY = "eroli_site_bootstrap_v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

function readCachedBootstrap() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data) return null;
    return {
      data: parsed.data,
      fresh: Date.now() - Number(parsed.cachedAt || 0) < CACHE_TTL_MS
    };
  } catch {
    return null;
  }
}

function writeCachedBootstrap(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ cachedAt: Date.now(), data }));
  } catch {
    // Ignore storage quota errors
  }
}

export function SiteProvider({ children }) {
  const initialCache = readCachedBootstrap();

  const [settings, setSettings] = useState(
    initialCache?.data?.settings ? { ...FALLBACK_SETTINGS, ...initialCache.data.settings } : FALLBACK_SETTINGS
  );
  const [services, setServices] = useState(
    initialCache?.data?.services?.length ? initialCache.data.services : FALLBACK_SERVICES
  );
  const [products, setProducts] = useState(
    initialCache?.data?.products?.length ? initialCache.data.products : FALLBACK_PRODUCTS
  );
  const [portfolio, setPortfolio] = useState(
    initialCache?.data?.portfolio?.length ? initialCache.data.portfolio : FALLBACK_PORTFOLIO
  );
  const [apiConnected, setApiConnected] = useState(Boolean(initialCache?.data));
  const [loading, setLoading] = useState(!initialCache?.data);

  const applyBootstrapData = useCallback((data) => {
    if (data?.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
    if (Array.isArray(data?.services) && data.services.length > 0) setServices(data.services);
    if (Array.isArray(data?.products) && data.products.length > 0) setProducts(data.products);
    if (Array.isArray(data?.portfolio) && data.portfolio.length > 0) setPortfolio(data.portfolio);
  }, []);

  const refreshSiteData = useCallback(
    async (force = false) => {
      const cached = !force ? readCachedBootstrap() : null;
      if (cached?.fresh) {
        applyBootstrapData(cached.data);
        setApiConnected(true);
        setLoading(false);
        return;
      }

      try {
        const data = await publicApi.getBootstrap();
        applyBootstrapData(data);
        writeCachedBootstrap(data);
        setApiConnected(true);
      } catch {
        setApiConnected(false);
      } finally {
        setLoading(false);
      }
    },
    [applyBootstrapData]
  );

  const patchSiteCache = useCallback((updater) => {
    setSettings((prevSettings) => {
      const next = updater({ settings: prevSettings });
      if (next?.settings) {
        const current = readCachedBootstrap()?.data || {};
        writeCachedBootstrap({ ...current, settings: next.settings });
        return next.settings;
      }
      return prevSettings;
    });
  }, []);

  const invalidateSiteCache = useCallback(() => {
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshSiteData(false);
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
        patchSiteCache,
        invalidateSiteCache,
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
