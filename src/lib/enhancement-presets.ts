export interface EnhancementPreset {
  id: string;
  name: string;
  description: string;
  useCase: string;
  settings: EnhancementSettings;
  color: string;
}

export interface EnhancementSettings {
  retouchStrength: number;
  skinSmoothing: number;
  contrast: number;
  saturation: number;
  warmth: number;
  brightness: number;
  sharpness: number;
  backgroundBlur: number;
  glamLevel: number;
  naturalness: number;
}

export const defaultSettings: EnhancementSettings = {
  retouchStrength: 50,
  skinSmoothing: 50,
  contrast: 50,
  saturation: 50,
  warmth: 50,
  brightness: 50,
  sharpness: 50,
  backgroundBlur: 0,
  glamLevel: 50,
  naturalness: 80,
};

export const presets: EnhancementPreset[] = [
  {
    id: "natural",
    name: "Natural Beauty",
    description: "Subtle refinement preserving authentic texture and identity",
    useCase: "Lifestyle, casual portraits, social profiles",
    color: "bg-emerald-100 text-emerald-800",
    settings: { retouchStrength: 30, skinSmoothing: 25, contrast: 50, saturation: 45, warmth: 52, brightness: 55, sharpness: 45, backgroundBlur: 0, glamLevel: 20, naturalness: 95 },
  },
  {
    id: "editorial",
    name: "Editorial Luxury",
    description: "High-fashion magazine look with dramatic lighting and depth",
    useCase: "Magazine editorials, high-end portfolios",
    color: "bg-violet-100 text-violet-800",
    settings: { retouchStrength: 65, skinSmoothing: 55, contrast: 65, saturation: 40, warmth: 45, brightness: 45, sharpness: 70, backgroundBlur: 15, glamLevel: 70, naturalness: 60 },
  },
  {
    id: "commercial",
    name: "Commercial Advert",
    description: "Bright, approachable, brand-ready advertising look",
    useCase: "Brand campaigns, product endorsements",
    color: "bg-sky-100 text-sky-800",
    settings: { retouchStrength: 55, skinSmoothing: 50, contrast: 55, saturation: 55, warmth: 55, brightness: 60, sharpness: 60, backgroundBlur: 10, glamLevel: 50, naturalness: 70 },
  },
  {
    id: "highfashion",
    name: "High Fashion",
    description: "Bold, dramatic, avant-garde editorial edge",
    useCase: "Runway campaigns, fashion editorials",
    color: "bg-rose-100 text-rose-800",
    settings: { retouchStrength: 75, skinSmoothing: 60, contrast: 70, saturation: 35, warmth: 40, brightness: 40, sharpness: 75, backgroundBlur: 20, glamLevel: 85, naturalness: 40 },
  },
  {
    id: "softglam",
    name: "Soft Glam",
    description: "Luminous skin, soft glow, beauty campaign polish",
    useCase: "Beauty campaigns, makeup portfolios",
    color: "bg-pink-100 text-pink-800",
    settings: { retouchStrength: 60, skinSmoothing: 65, contrast: 45, saturation: 50, warmth: 55, brightness: 60, sharpness: 40, backgroundBlur: 5, glamLevel: 80, naturalness: 55 },
  },
  {
    id: "ecommerce",
    name: "Ecommerce Clean",
    description: "Clean, consistent, product-focused enhancement",
    useCase: "Online stores, catalog shoots, lookbooks",
    color: "bg-amber-100 text-amber-800",
    settings: { retouchStrength: 45, skinSmoothing: 40, contrast: 55, saturation: 50, warmth: 50, brightness: 65, sharpness: 65, backgroundBlur: 25, glamLevel: 30, naturalness: 75 },
  },
  {
    id: "socialad",
    name: "Social Ad Ready",
    description: "Optimized for scroll-stopping social media impact",
    useCase: "Instagram, TikTok, Facebook ads",
    color: "bg-orange-100 text-orange-800",
    settings: { retouchStrength: 55, skinSmoothing: 50, contrast: 60, saturation: 60, warmth: 53, brightness: 58, sharpness: 55, backgroundBlur: 10, glamLevel: 60, naturalness: 65 },
  },
];

export const sliderConfigs = [
  { key: "retouchStrength" as const, label: "Retouch Strength", description: "Overall retouching intensity" },
  { key: "skinSmoothing" as const, label: "Skin Smoothing", description: "Skin texture refinement" },
  { key: "contrast" as const, label: "Contrast", description: "Light and dark balance" },
  { key: "saturation" as const, label: "Saturation", description: "Color vibrancy" },
  { key: "warmth" as const, label: "Warmth", description: "Cool to warm tone shift" },
  { key: "brightness" as const, label: "Brightness", description: "Overall exposure" },
  { key: "sharpness" as const, label: "Sharpness", description: "Detail clarity" },
  { key: "backgroundBlur" as const, label: "Background Blur", description: "Subject isolation" },
  { key: "glamLevel" as const, label: "Glam Level", description: "Beauty enhancement intensity" },
  { key: "naturalness" as const, label: "Naturalness", description: "Realism preservation" },
];
