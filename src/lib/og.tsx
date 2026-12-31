import type { ReactNode } from "react";

export const OG_SIZE = { width: 1200, height: 630 };

/** The sealed envelope, drawn for share-preview pictures. */
export function OgEnvelope({ width }: { width: number }) {
  return (
    <svg width={width} height={(width * 2) / 3} viewBox="0 0 300 200">
      <rect width="300" height="200" rx="8" fill="#f3a9b8" />
      <path d="M0 10 118 108 0 196ZM300 10 182 108 300 196Z" fill="#f7bfca" />
      <path
        d="M4 197 134 96Q150 85 166 96L296 197Q294 200 290 200H10Q6 200 4 197Z"
        fill="#fbd3da"
      />
      <path d="M8 0H292Q300 0 298 7L164 122Q150 133 136 122L2 7Q0 0 8 0Z" fill="#ee92a5" />
      <circle cx="150" cy="114" r="24" fill="#a80f30" />
      <circle cx="150" cy="114" r="19" fill="#c51f42" />
      <path d="M150 125C133 113 141 101 150 109 159 101 167 113 150 125Z" fill="#8a0a25" />
    </svg>
  );
}

export function OgCard({ children, column }: { children: ReactNode; column?: boolean }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: column ? "column" : "row",
        alignItems: "center",
        justifyContent: "center",
        gap: column ? 36 : 70,
        padding: 70,
        color: "#fff3e6",
        backgroundColor: "#22040f",
        backgroundImage: "radial-gradient(circle at 50% 42%, #6b1230, #22040f 70%)",
      }}
    >
      {children}
    </div>
  );
}
