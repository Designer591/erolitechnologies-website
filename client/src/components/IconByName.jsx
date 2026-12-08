import React from "react";
import {
  Code2,
  Compass,
  Database,
  Globe2,
  GraduationCap,
  HardDriveDownload,
  Layers3,
  MonitorCog,
  Network,
  Palette,
  ShieldCheck,
  ShoppingBag
} from "lucide-react";

const ICON_MAP = {
  GraduationCap,
  Code2,
  Globe2,
  ShoppingBag,
  MonitorCog,
  Network,
  HardDriveDownload,
  Palette,
  Compass,
  Layers3,
  Database,
  ShieldCheck
};

export default function IconByName({ name, size = 22 }) {
  const Icon = ICON_MAP[name] || Code2;
  return <Icon size={size} />;
}
