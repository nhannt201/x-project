// components/Margins.tsx
import React from "react";

interface MarginsProps {
  currentMargins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

const Margins: React.FC<MarginsProps> = ({ currentMargins }) => {
  return (
    <>
      {/* Top Margin */}
      <div
        className="absolute"
        style={{
          top: 0,
          left: 0,
          width: "100%",
          height: `${currentMargins.top}px`,
          borderTop: "2px dashed #3B82F6",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          pointerEvents: "none",
          zIndex: 5, // Đảm bảo margins có z-index thấp hơn highlight
        }}
      />
      {/* Right Margin */}
      <div
        className="absolute"
        style={{
          top: 0,
          right: 0,
          width: `${currentMargins.right}px`,
          height: "100%",
          borderRight: "2px dashed #3B82F6",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          pointerEvents: "none",
          zIndex: 5,
        }}
      />
      {/* Bottom Margin */}
      <div
        className="absolute"
        style={{
          bottom: 0,
          left: 0,
          width: "100%",
          height: `${currentMargins.bottom}px`,
          borderBottom: "2px dashed #3B82F6",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          pointerEvents: "none",
          zIndex: 5,
        }}
      />
      {/* Left Margin */}
      <div
        className="absolute"
        style={{
          top: 0,
          left: 0,
          width: `${currentMargins.left}px`,
          height: "100%",
          borderLeft: "2px dashed #3B82F6",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          pointerEvents: "none",
          zIndex: 5,
        }}
      />
    </>
  );
};

export default React.memo(Margins);
