// AnimatedFlowRender.tsx
"use client";

import React from "react";

import { ComponentData, EffectType } from "@/types/layout";

interface AnimatedComponentProps {
  data: ComponentData;
  children?: React.ReactNode;
  modeEdit?: boolean;
  type?: string;
}

const RotateRender: React.FC<AnimatedComponentProps> = ({
  data,
  children,
  type,
}) => {
  const { rotation } = data as EffectType;
  const listUnFullSize = ["button"];
  return (
    <div
      className={listUnFullSize.includes(type ?? "") ? "" : "w-full h-full"}
      style={{
        transform: `rotate(${rotation}deg)`,
      }}
    >
      {children}
    </div>
  );
};

export default RotateRender;
