import React from "react";
import { Composition } from "remotion";
import { Capsule, capsuleLength, FPS } from "./Capsule";
import timeline from "./timeline.json";

const IDS = Object.keys(timeline).filter((k) => k.startsWith("capsula-"));
export const RemotionRoot: React.FC = () => (
  <>
    {IDS.map((id) => (
      <Composition key={id} id={id} component={Capsule} durationInFrames={capsuleLength(id)} fps={FPS} width={1920} height={1080} defaultProps={{ id }} />
    ))}
  </>
);
