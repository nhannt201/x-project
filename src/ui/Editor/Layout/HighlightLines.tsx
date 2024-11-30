// components/HighlightLines.tsx
import React from "react";

interface HighlightLineProps {
  highlightLine: {
    x: number;
    y: number;
    midX: number;
    midY: number;
    right: number;
    bottom: number;
  };
  layoutWidthComputed: number;
  DEFAULT_COLS: number;
  DEFAULT_ROWS_HEIGHT: number;
}

const HighlightLines: React.FC<HighlightLineProps> = ({
  highlightLine,
  layoutWidthComputed,
  DEFAULT_COLS,
  DEFAULT_ROWS_HEIGHT,
}) => {
  const lines = [];

  if (highlightLine.x !== -1) {
    lines.push(
      <div
        key="highlight-x"
        style={{
          position: "absolute",
          left: `${(highlightLine.x * layoutWidthComputed) / DEFAULT_COLS}px`,
          top: 0,
          width: "2px",
          height: "100%",
          backgroundColor: "rgb(59 130 246)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />,
    );
  }
  if (highlightLine.right !== -1) {
    lines.push(
      <div
        key="highlight-right"
        style={{
          position: "absolute",
          left: `${(highlightLine.right * layoutWidthComputed) / DEFAULT_COLS}px`,
          top: 0,
          width: "2px",
          height: "100%",
          backgroundColor: "rgb(59 130 246)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />,
    );
  }
  if (highlightLine.y !== -1) {
    lines.push(
      <div
        key="highlight-y"
        style={{
          position: "absolute",
          top: `${highlightLine.y * DEFAULT_ROWS_HEIGHT}px`,
          left: 0,
          width: "100%",
          height: "2px",
          backgroundColor: "rgb(59 130 246)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />,
    );
  }
  if (highlightLine.bottom !== -1) {
    lines.push(
      <div
        key="highlight-bottom"
        style={{
          position: "absolute",
          top: `${highlightLine.bottom * DEFAULT_ROWS_HEIGHT}px`,
          left: 0,
          width: "100%",
          height: "2px",
          backgroundColor: "rgb(59 130 246)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />,
    );
  }
  if (highlightLine.midX !== -1) {
    lines.push(
      <div
        key="highlight-midX"
        style={{
          position: "absolute",
          left: `${(highlightLine.midX * layoutWidthComputed) / DEFAULT_COLS}px`,
          top: 0,
          width: "2px",
          height: "100%",
          backgroundColor: "rgb(37 99 235)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />,
    );
  }
  if (highlightLine.midY !== -1) {
    lines.push(
      <div
        key="highlight-midY"
        style={{
          position: "absolute",
          top: `${highlightLine.midY * DEFAULT_ROWS_HEIGHT}px`,
          left: 0,
          width: "100%",
          height: "2px",
          backgroundColor: "rgb(37 99 235)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />,
    );
  }

  return <>{lines}</>;
};

export default React.memo(HighlightLines);
