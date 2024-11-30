// components/DistanceLines.tsx
import React from "react";

type DistanceLine =
  | {
      type: "horizontal";
      distance: number;
      startX: number;
      endX: number;
      y: number;
    }
  | {
      type: "vertical";
      distance: number;
      startY: number;
      endY: number;
      x: number;
    };

interface DistanceLinesProps {
  distanceLines: DistanceLine[];
}

const DistanceLines: React.FC<DistanceLinesProps> = ({ distanceLines }) => {
  return (
    <>
      {distanceLines.map((line, index) => {
        if (line.type === "horizontal") {
          return (
            <div key={`distance-${index}`}>
              {/* Đường kẻ */}
              <div
                style={{
                  position: "absolute",
                  top: `${line.y}px`,
                  left: `${line.startX}px`,
                  width: `${line.endX! - line.startX!}px`,
                  height: "1px",
                  backgroundColor: "rgb(59 130 246)", // Màu xanh dương
                  pointerEvents: "none",
                  zIndex: 10,
                }}
              />
              {/* Nhãn khoảng cách */}
              <div
                style={{
                  position: "absolute",
                  top: `${line.y - 20}px`,
                  left: `${(line.startX! + line.endX!) / 2}px`,
                  transform: "translateX(-50%)",
                  backgroundColor: "white",
                  padding: "2px 4px",
                  fontSize: "10px",
                  pointerEvents: "none",
                  zIndex: 10,
                  border: "1px solid rgb(59 130 246)",
                  borderRadius: "4px",
                }}
              >
                {Math.round(line.distance)}px
              </div>
            </div>
          );
        } else if (line.type === "vertical") {
          return (
            <div key={`distance-${index}`}>
              {/* Đường kẻ */}
              <div
                style={{
                  position: "absolute",
                  left: `${line.x}px`,
                  top: `${line.startY}px`,
                  width: "1px",
                  height: `${line.endY! - line.startY!}px`,
                  backgroundColor: "rgb(59 130 246)", // Màu xanh dương
                  pointerEvents: "none",
                  zIndex: 10,
                }}
              />
              {/* Nhãn khoảng cách */}
              <div
                style={{
                  position: "absolute",
                  left: `${line.x + 5}px`,
                  top: `${(line.startY! + line.endY!) / 2}px`,
                  transform: "translateY(-50%)",
                  backgroundColor: "white",
                  padding: "2px 4px",
                  fontSize: "10px",
                  pointerEvents: "none",
                  zIndex: 10,
                  border: "1px solid rgb(59 130 246)",
                  borderRadius: "4px",
                }}
              >
                {Math.round(line.distance)}px
              </div>
            </div>
          );
        } else {
          return null;
        }
      })}
    </>
  );
};

export default React.memo(DistanceLines);
