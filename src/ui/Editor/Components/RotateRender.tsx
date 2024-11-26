// AnimatedFlowRender.tsx
"use client";

import React from "react";

import { ComponentData, EffectType } from "@/types/layout";

interface AnimatedComponentProps {
  data: ComponentData;
  children?: React.ReactNode;
  modeEdit?: boolean;
}

const RotateRender: React.FC<AnimatedComponentProps> = ({ data, children }) => {
  const { rotation } = data as EffectType;
  return (
    <div
      className="w-full h-full"
      style={{
        transform: `rotate(${rotation}deg)`,
      }}
    >
      {children}
    </div>
  );
};

export default RotateRender;
