import type { VehicleType } from "@/types/fare";

export const VEHICLE_LABELS: Record<VehicleType, string> = {
  cng: "সিএনজি",
  bus: "বাস",
  minibus: "মিনিবাস",
  rickshaw: "রিকশা",
  van: "ভ্যান",
  other: "অন্য",
};

export const VEHICLE_ICONS: Record<VehicleType, string> = {
  cng: "🛺",
  bus: "🚌",
  minibus: "🚐",
  rickshaw: "🚲",
  van: "🛻",
  other: "🚗",
};

export const REPORT_VEHICLES: VehicleType[] = [
  "rickshaw",
  "cng",
  "bus",
  "minibus",
  "van",
  "other",
];
