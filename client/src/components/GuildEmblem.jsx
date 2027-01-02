import React from "react";

// Стандартная 16-цветная палитра эмблем MU Online
const MU_GUILD_PALETTE = {
  0: "transparent",
  1: "#000000",
  2: "#8c8a8d",
  3: "#ffffff",
  4: "#fe0000",
  5: "#ff8a00",
  6: "#ffff00",
  7: "#8cff01",
  8: "#00ff00",
  9: "#01ff8d",
  a: "#00ffff",
  b: "#008aff",
  c: "#0000fe",
  d: "#8c00ff",
  e: "#ff00fe",
  f: "#ff008c",
};

const GuildEmblem = ({ logo, size = 28, className = "" }) => {
  const hex =
    typeof logo === "string" && logo.length >= 64
      ? logo.toLowerCase()
      : "0".repeat(64);

  const cells = [];
  for (let i = 0; i < 64; i++) {
    const code = hex[i];
    const color = MU_GUILD_PALETTE[code] || "transparent";
    if (color !== "transparent") {
      const x = i % 8;
      const y = Math.floor(i / 8);
      cells.push(<rect key={i} x={x} y={y} width={1} height={1} fill={color} />);
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      className={`guild_emblem_svg ${className}`.trim()}
      style={{
        background: "rgba(10, 14, 24, 0.85)",
        border: "1px solid rgba(255, 255, 255, 0.15)",
        borderRadius: "4px",
        flexShrink: 0,
      }}
    >
      {cells}
    </svg>
  );
};

export default GuildEmblem;
