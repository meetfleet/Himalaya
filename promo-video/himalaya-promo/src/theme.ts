import type React from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

// All fonts load from public/fonts (no network at render time):
//  - Alliance No.2 Light 300 + Regular 400 only: no bold anywhere (licensed, git-ignored)
//  - JetBrains Mono + Noto Sans Arabic variable fonts (OFL), for the terminal
//    and the Arabic hespress.com page title.
const ALLIANCE = "Alliance No2 Promo";
const MONO_FAMILY = "JetBrains Mono Promo";
const ARABIC_FAMILY = "Noto Sans Arabic Promo";

if (typeof document !== "undefined") {
  const handle = delayRender("Loading fonts");
  const faces = [
    new FontFace(ALLIANCE, `url('${staticFile("fonts/AllianceNo2-Light.otf")}') format('opentype')`, {
      weight: "300",
    }),
    new FontFace(ALLIANCE, `url('${staticFile("fonts/AllianceNo2-Regular.otf")}') format('opentype')`, {
      weight: "400",
    }),
    new FontFace(MONO_FAMILY, `url('${staticFile("fonts/JetBrainsMono.woff2")}') format('woff2')`, {
      weight: "100 800",
    }),
    new FontFace(ARABIC_FAMILY, `url('${staticFile("fonts/NotoSansArabic.woff2")}') format('woff2')`, {
      weight: "100 900",
    }),
  ];
  Promise.all(faces.map((f) => f.load()))
    .then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch((err) => cancelRender(err));
}

export const SANS = `"${ALLIANCE}", "${ARABIC_FAMILY}", sans-serif`;
export const MONO = `"${MONO_FAMILY}", "${ARABIC_FAMILY}", monospace`;

export const C = {
  bg: "#0a0a0c",
  white: "#f5f5f7",
  muted: "rgba(245,245,247,0.66)",
  faint: "rgba(245,245,247,0.4)",
  accent: "#ED652C", // brand orange, from the logo mark
  accent2: "#F4935A",
  peach: "#F7B48C",
};

export const ACCENT_TEXT: React.CSSProperties = {
  background: `linear-gradient(90deg, ${C.accent}, ${C.accent2})`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

// Frosted glass, as in the reference panel.
export const GLASS: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04))",
  backdropFilter: "blur(26px) saturate(130%)",
  WebkitBackdropFilter: "blur(26px) saturate(130%)",
  border: "1px solid rgba(255,255,255,0.2)",
  boxShadow: "0 40px 90px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.14)",
};

export const PAD = 88; // left/right margin; everything is left-aligned to it

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
