const layer = "absolute inset-0 size-full overflow-visible";

export function Envelope({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      aria-label="Open the envelope"
      onClick={onOpen}
      className="relative aspect-3/2 w-[min(80vw,400px)] drop-shadow-[0_22px_34px_#0008] [perspective:900px] focus-visible:outline-blush"
    >
      <svg viewBox="0 0 300 200" className={layer} aria-hidden>
        <rect width="300" height="200" rx="8" fill="#f3a9b8" />
        <path d="M0 10 118 108 0 196ZM300 10 182 108 300 196Z" fill="#f7bfca" />
        <path
          d="M4 197 134 96Q150 85 166 96L296 197Q294 200 290 200H10Q6 200 4 197Z"
          fill="#fbd3da"
        />
      </svg>
      <svg
        viewBox="0 0 300 200"
        aria-hidden
        className={`${layer} origin-top transition-transform duration-700 ease-in ${open ? "[transform:rotateX(180deg)]" : ""}`}
      >
        <path d="M8 0H292Q300 0 298 7L164 122Q150 133 136 122L2 7Q0 0 8 0Z" fill="#ee92a5" />
      </svg>
      <svg
        viewBox="0 0 300 200"
        aria-hidden
        className={`${layer} transition-opacity duration-250 ${open ? "opacity-0" : ""}`}
      >
        <path
          d="M150 88c10-4 14 3 20 7s11 9 9 16 3 12-3 18-10 9-17 9-13 5-19 0-13-5-16-12-5-12-2-19 4-14 11-16 10-2 17-3Z"
          fill="#a80f30"
        />
        <circle cx="150" cy="114" r="19" fill="#c51f42" />
        <path d="M150 125C133 113 141 101 150 109 159 101 167 113 150 125Z" fill="#8a0a25" />
      </svg>
    </button>
  );
}
