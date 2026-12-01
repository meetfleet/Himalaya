import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FileText, Globe, ListOrdered, Lock, Network, Plug, ShieldCheck } from "lucide-react";
import { C, GLASS, MONO, PAD, ACCENT_TEXT, SANS, clamp } from "./theme";
import { SCAN } from "./data";
import { Logo } from "./Logo";

/* ------------------------------ transitions ------------------------------ */

// The scene's fade is passed down and applied per element, never on a
// wrapper: an ancestor with opacity < 1 would stop backdrop-filter from
// blurring the 3D blocks behind the glass panels.
const FadeCtx = createContext(1);

export const SceneFade: React.FC<{
  duration: number;
  fadeIn?: number;
  fadeOut?: number;
  children: React.ReactNode;
}> = ({ duration, fadeIn = 15, fadeOut = 15, children }) => {
  const frame = useCurrentFrame();
  // Staggered: the outgoing scene is almost gone before the next one
  // appears, so headlines never sit on top of each other.
  const inO = fadeIn > 0 ? interpolate(frame, [Math.ceil(fadeIn / 2), fadeIn], [0, 1], clamp) : 1;
  const outO =
    fadeOut > 0
      ? interpolate(frame, [duration - fadeOut, duration - Math.ceil(fadeOut / 2)], [1, 0], clamp)
      : 1;
  const inY = fadeIn > 0 ? interpolate(frame, [0, fadeIn], [24, 0], clamp) : 0;
  const outY = fadeOut > 0 ? interpolate(frame, [duration - fadeOut, duration], [0, -24], clamp) : 0;
  return (
    <FadeCtx.Provider value={Math.min(inO, outO)}>
      <AbsoluteFill style={{ transform: `translateY(${inY + outY}px)` }}>{children}</AbsoluteFill>
    </FadeCtx.Provider>
  );
};

const useAppear = (delay: number, damping = 20, stiffness = 100) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useContext(FadeCtx);
  const s = spring({ frame: frame - delay, fps, config: { damping, stiffness } });
  return { s, o: s * fade };
};

// A line of text that rises out of a mask.
const RevealLine: React.FC<{ delay: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  delay,
  style,
  children,
}) => {
  const { s, o } = useAppear(delay, 22, 90);
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.14em", marginBottom: "-0.14em" }}>
      <div style={{ transform: `translateY(${(1 - s) * 110}%)`, opacity: o, ...style }}>{children}</div>
    </div>
  );
};

const Accent: React.FC<{ delay: number }> = ({ delay }) => {
  const { s, o } = useAppear(delay, 26, 80);
  return <div style={{ width: 96 * s, height: 2, background: C.accent, opacity: o, boxShadow: `0 0 18px ${C.accent}` }} />;
};

const Cursor: React.FC<{ size: number }> = ({ size }) => {
  const frame = useCurrentFrame();
  return (
    <span
      style={{
        display: "inline-block",
        width: size * 0.5,
        height: size * 1.0,
        marginLeft: 4,
        verticalAlign: "text-bottom",
        background: C.white,
        opacity: Math.floor(frame / 15) % 2 === 0 ? 0.85 : 0,
      }}
    />
  );
};

const H1: React.CSSProperties = { fontSize: 96, fontWeight: 300, lineHeight: 1.12, letterSpacing: -1, color: C.white };
const H2: React.CSSProperties = { fontSize: 76, fontWeight: 300, lineHeight: 1.12, letterSpacing: -0.5, color: C.white };
const SUB: React.CSSProperties = { fontSize: 40, fontWeight: 300, lineHeight: 1.35, color: C.muted };

/* ---------------------------------- Hook --------------------------------- */

export const Hook: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: SANS, padding: `620px ${PAD}px 0` }}>
    <Accent delay={4} />
    <div style={{ height: 44 }} />
    <RevealLine delay={8} style={H1}>
      Which servers
    </RevealLine>
    <RevealLine delay={16} style={{ ...H1, ...ACCENT_TEXT }}>
      are actually live?
    </RevealLine>
    <div style={{ height: 40 }} />
    <RevealLine delay={30} style={{ ...SUB, fontSize: 42 }}>
      Find out in seconds.
    </RevealLine>
  </AbsoluteFill>
);

/* ---------------------------------- Brand -------------------------------- */

export const Brand: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = useContext(FadeCtx);
  const wipe = interpolate(frame, [6, 42], [100, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ fontFamily: SANS, padding: `650px ${PAD}px 0` }}>
      <div style={{ clipPath: `inset(-10% ${wipe}% -10% 0)`, opacity: fade }}>
        <Logo width={800} />
      </div>
      <div style={{ height: 64 }} />
      <Accent delay={30} />
      <div style={{ height: 36 }} />
      <RevealLine delay={34} style={{ fontSize: 60, fontWeight: 300, color: C.white, letterSpacing: -0.5 }}>
        Live web server discovery
      </RevealLine>
      <div style={{ height: 26 }} />
      <RevealLine delay={52} style={{ fontFamily: MONO, fontWeight: 300, fontSize: 28, color: C.peach }}>
        IPs · domains · CIDR · ranges
      </RevealLine>
    </AbsoluteFill>
  );
};

/* ---------------------------------- Demo --------------------------------- */

const ResultLine: React.FC<{ r: (typeof SCAN.results)[number]; highlight: number }> = ({ r, highlight }) => (
  <div
    style={{
      fontSize: 26,
      fontWeight: 300,
      lineHeight: 1.5,
      whiteSpace: "pre-wrap",
      overflowWrap: "anywhere",
      margin: "0 -10px",
      padding: "2px 10px",
      borderRadius: 8,
      background: `rgba(237,101,44,${0.16 * highlight})`,
    }}
  >
    <span style={{ color: C.peach }}>{r.url}</span>
    <span style={{ color: C.faint }}> Status: </span>
    <span style={{ color: C.white }}>{r.status}</span>
    <span style={{ color: C.faint }}> Title: </span>
    <span style={{ color: C.white }}>{r.title}</span>
  </div>
);

const ResultCard: React.FC<{ r: (typeof SCAN.results)[number]; delay: number }> = ({ r, delay }) => {
  const { s, o } = useAppear(delay, 20, 110);
  const Icon = r.url.startsWith("https") ? Lock : Globe;
  return (
    <div
      style={{
        ...GLASS,
        borderRadius: 30,
        padding: "30px 34px",
        opacity: o,
        transform: `translateY(${(1 - s) * 60}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Icon size={40} color={C.white} strokeWidth={1.4} style={{ opacity: 0.85 }} />
        <div style={{ fontFamily: MONO, fontWeight: 400, fontSize: 38, color: C.white, flex: 1 }}>{r.url}</div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: MONO,
            fontWeight: 400,
            fontSize: 26,
            letterSpacing: 2,
            color: C.white,
            background: "rgba(237,101,44,0.16)",
            border: "1px solid rgba(244,147,90,0.45)",
            borderRadius: 999,
            padding: "8px 20px",
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: 5, background: C.accent, boxShadow: `0 0 12px ${C.accent}` }} />
          {r.status} LIVE
        </div>
      </div>
      <div style={{ marginTop: 14, fontSize: 32, fontWeight: 300, color: C.muted, paddingLeft: 60 }}>{r.title}</div>
    </div>
  );
};

const FlagChip: React.FC<{ flag: string; text: string; delay: number }> = ({ flag, text, delay }) => {
  const { s, o } = useAppear(delay);
  return (
    <div
      style={{
        ...GLASS,
        borderRadius: 999,
        padding: "16px 28px",
        display: "flex",
        alignItems: "baseline",
        gap: 14,
        opacity: o,
        transform: `translateY(${(1 - s) * 24}px)`,
      }}
    >
      <span style={{ fontFamily: MONO, fontWeight: 400, fontSize: 30, color: C.peach }}>{flag}</span>
      <span style={{ fontSize: 30, fontWeight: 300, color: C.white }}>{text}</span>
    </div>
  );
};

export const Demo: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = useContext(FadeCtx);
  const term = useAppear(10, 22, 80);

  const swap = interpolate(frame, [150, 172], [0, 1], clamp);
  const typedLen = Math.floor(interpolate(frame, [30, 90], [0, SCAN.command.length], clamp));
  const typed = SCAN.command.slice(0, typedLen);
  const bar = frame < 104 ? null : frame < 120 ? SCAN.bars[0] : frame < 138 ? SCAN.bars[1] : SCAN.bars[2];
  const shown = SCAN.results.filter((_, i) => frame >= (i === 0 ? 120 : 138));
  const highlight = (i: number) =>
    interpolate(frame, [170 + i * 16, 178 + i * 16, 205 + i * 16, 222 + i * 16], [0, 1, 1, 0.2], clamp);

  const headA = useAppear(4);
  const heads = [
    { title: "Point it at a domain.", sub: "One command. Real output.", o: headA.o * (1 - swap), y: (1 - headA.s) * 30 - swap * 16 },
    { title: "See what's live.", sub: "Every URL that answers, with its status code and page title.", o: swap * fade, y: (1 - swap) * 16 },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      {heads.map((h) => (
        <div key={h.title} style={{ position: "absolute", top: 230, left: PAD, right: PAD, opacity: h.o, transform: `translateY(${h.y}px)` }}>
          <div style={H2}>{h.title}</div>
          <div style={{ ...SUB, marginTop: 18, maxWidth: 820 }}>{h.sub}</div>
        </div>
      ))}

      {/* frosted terminal */}
      <div
        style={{
          ...GLASS,
          position: "absolute",
          top: 500,
          left: 56,
          right: 56,
          height: 470,
          borderRadius: 34,
          overflow: "hidden",
          opacity: term.o,
          transform: `translateY(${(1 - term.s) * 90}px) scale(${0.96 + 0.04 * term.s})`,
        }}
      >
        <div
          style={{
            height: 70,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "0 30px",
            borderBottom: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          {[0, 1, 2].map((k) => (
            <div key={k} style={{ width: 14, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.28)" }} />
          ))}
          <div style={{ marginLeft: 14, fontSize: 24, fontWeight: 300, color: C.muted }}>himalaya</div>
          <div style={{ marginLeft: "auto", fontFamily: MONO, fontWeight: 400, fontSize: 18, letterSpacing: 2, color: C.peach }}>
            REAL SCAN · {SCAN.date.toUpperCase()}
          </div>
        </div>
        <div style={{ padding: "28px 36px", fontFamily: MONO, color: C.white }}>
          <div style={{ fontSize: 30, fontWeight: 400, lineHeight: 1.4, whiteSpace: "pre" }}>
            <span style={{ color: C.accent }}>$ </span>
            {typed}
            {frame < 100 ? <Cursor size={30} /> : null}
          </div>
          <div style={{ height: 18 }} />
          {shown.map((r, i) => (
            <ResultLine key={r.url} r={r} highlight={highlight(i)} />
          ))}
          {bar ? (
            <div style={{ fontSize: 26, fontWeight: 300, lineHeight: 1.5, color: C.faint, whiteSpace: "pre" }}>{bar}</div>
          ) : null}
          {frame >= 150 ? (
            <div style={{ fontSize: 30, lineHeight: 1.4, marginTop: 6 }}>
              <span style={{ color: C.accent }}>$ </span>
              <Cursor size={30} />
            </div>
          ) : null}
        </div>
      </div>

      <div style={{ position: "absolute", top: 1010, left: 56, right: 56, display: "flex", flexDirection: "column", gap: 22 }}>
        {SCAN.results.map((r, i) => (
          <ResultCard key={r.url} r={r} delay={168 + i * 16} />
        ))}
      </div>

      <div style={{ position: "absolute", top: 1500, left: 56, right: 56, display: "flex", gap: 18 }}>
        <FlagChip flag="-status" text="status codes" delay={205} />
        <FlagChip flag="-title" text="page titles" delay={215} />
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------- Features ------------------------------- */

const FEATURES = [
  { Icon: Network, title: "Whole networks", cmd: "python himalaya.py 192.168.1.0/24" },
  { Icon: ListOrdered, title: "IP ranges", cmd: "python himalaya.py 10.0.1-2.1-50" },
  { Icon: Plug, title: "Any ports", cmd: "-p 80,443,8080,8443" },
  { Icon: ShieldCheck, title: "HTTP, HTTPS or both", cmd: "-s https" },
  { Icon: FileText, title: "Target lists", cmd: "-file targets.txt" },
];

const FeatureRow: React.FC<{ f: (typeof FEATURES)[number]; delay: number }> = ({ f, delay }) => {
  const { s, o } = useAppear(delay, 22, 100);
  const { Icon } = f;
  return (
    <div
      style={{
        ...GLASS,
        borderRadius: 28,
        padding: "24px 30px",
        display: "flex",
        alignItems: "center",
        gap: 28,
        opacity: o,
        transform: `translateX(${(1 - s) * 80}px)`,
      }}
    >
      <div
        style={{
          width: 88,
          height: 88,
          borderRadius: 44,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(237,101,44,0.12)",
          border: "1px solid rgba(244,147,90,0.35)",
        }}
      >
        <Icon size={42} color={C.white} strokeWidth={1.3} />
      </div>
      <div>
        <div style={{ fontSize: 44, fontWeight: 300, color: C.white }}>{f.title}</div>
        <div style={{ marginTop: 6, fontFamily: MONO, fontWeight: 300, fontSize: 29, color: C.peach }}>{f.cmd}</div>
      </div>
    </div>
  );
};

export const Features: React.FC = () => {
  const h = useAppear(2);
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <div style={{ position: "absolute", top: 230, left: PAD, right: PAD, opacity: h.o, transform: `translateY(${(1 - h.s) * 30}px)` }}>
        <div style={H2}>
          Then <span style={ACCENT_TEXT}>go wide.</span>
        </div>
        <div style={{ ...SUB, marginTop: 18 }}>Same tool. Any number of targets.</div>
      </div>
      <div style={{ position: "absolute", top: 500, left: 56, right: 56, display: "flex", flexDirection: "column", gap: 22 }}>
        {FEATURES.map((f, i) => (
          <FeatureRow key={f.title} f={f} delay={16 + i * 13} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------------- CTA --------------------------------- */

export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = useContext(FadeCtx);
  const wipe = interpolate(frame, [8, 44], [100, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pill = useAppear(40);
  return (
    <AbsoluteFill style={{ fontFamily: SANS, padding: `600px ${PAD}px 0` }}>
      <div style={{ clipPath: `inset(-10% ${wipe}% -10% 0)`, opacity: fade }}>
        <Logo width={780} />
      </div>
      <div style={{ height: 60 }} />
      <Accent delay={26} />
      <div style={{ height: 36 }} />
      <RevealLine delay={30} style={{ fontSize: 52, fontWeight: 300, lineHeight: 1.2, color: C.white }}>
        Find live web servers
      </RevealLine>
      <RevealLine delay={36} style={{ fontSize: 52, fontWeight: 300, lineHeight: 1.2, color: C.white }}>
        across any network.
      </RevealLine>
      <div style={{ height: 56 }} />
      <div
        style={{
          ...GLASS,
          alignSelf: "flex-start",
          borderRadius: 24,
          padding: "24px 34px",
          fontFamily: MONO,
          fontWeight: 400,
          fontSize: 36,
          color: C.white,
          whiteSpace: "pre",
          opacity: pill.o,
          transform: `translateY(${(1 - pill.s) * 30}px)`,
        }}
      >
        <span style={{ color: C.accent }}>$ </span>python himalaya.py <span style={{ color: C.peach }}>&lt;targets&gt;</span>
        <Cursor size={36} />
      </div>
      <div style={{ height: 36 }} />
      <RevealLine delay={56} style={{ fontSize: 28, fontWeight: 300, color: C.faint }}>
        Only scan what you're authorized to test.
      </RevealLine>
    </AbsoluteFill>
  );
};
