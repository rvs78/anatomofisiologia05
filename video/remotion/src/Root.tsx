import React from "react";
import { Composition } from "remotion";
import { Capsule, capsuleLength, FPS } from "./Capsule";

const IDS = ["capsula-ra1", "capsula-ra2", "capsula-ra3"];
export const RemotionRoot: React.FC = () => (
  <>
    {IDS.map((id) => (
      <Composition key={id} id={id} component={Capsule} durationInFrames={capsuleLength(id)} fps={FPS} width={1920} height={1080} defaultProps={{ id }} />
    ))}
  </>
);
