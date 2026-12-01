import React from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import { Blocks } from "./Blocks";
import { Logo } from "./Logo";
import { Brand, Cta, Demo, Features, Hook, SceneFade } from "./scenes";
import { C, MONO, PAD, clamp } from "./theme";

// 30 s at 30 fps = 900 frames. Scenes overlap by 15 frames to crossfade.
const SCENES = [
  { from: 0, duration: 135, fadeIn: 0, fadeOut: 15, Scene: Hook },
  { from: 120, duration: 135, fadeIn: 15, fadeOut: 15, Scene: Brand },
  { from: 240, duration: 345, fadeIn: 15, fadeOut: 15, Scene: Demo },
  { from: 570, duration: 210, fadeIn: 15, fadeOut: 15, Scene: Features },
  { from: 765, duration: 135, fadeIn: 15, fadeOut: 0, Scene: Cta },
];

export const HimalayaPromo: React.FC = () => {
  const frame = useCurrentFrame();
  // Small logo in the corner, hidden while the big logo is on screen.
  const bug = interpolate(frame, [0, 15, 112, 128, 248, 266, 765, 780], [0, 1, 1, 0, 0, 1, 1, 0], clamp);
  const scene = frame < 128 ? 1 : frame < 248 ? 2 : frame < 578 ? 3 : frame < 772 ? 4 : 5;

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Blocks />
      {/* scrims: darker top and bottom, and a soft shade on the left where text sits */}
      <AbsoluteFill
        style={{
          background: [
            "linear-gradient(180deg, rgba(10,10,12,0.72) 0%, rgba(10,10,12,0.2) 24%, rgba(10,10,12,0.12) 60%, rgba(10,10,12,0.6) 100%)",
            "linear-gradient(90deg, rgba(10,10,12,0.5) 0%, rgba(10,10,12,0.12) 70%, rgba(10,10,12,0) 100%)",
          ].join(", "),
        }}
      />

      <div style={{ position: "absolute", top: 100, left: PAD, opacity: bug }}>
        <Logo width={200} />
      </div>
      <div
        style={{
          position: "absolute",
          top: 108,
          right: PAD,
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: MONO,
          fontWeight: 300,
          fontSize: 22,
          letterSpacing: 2,
          color: C.faint,
        }}
      >
        <span style={{ width: 36, height: 1, background: C.accent }} />
        {`0${scene} / 05`}
      </div>

      {SCENES.map(({ from, duration, fadeIn, fadeOut, Scene }) => (
        <Sequence key={from} from={from} durationInFrames={duration}>
          <SceneFade duration={duration} fadeIn={fadeIn} fadeOut={fadeOut}>
            <Scene />
          </SceneFade>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
