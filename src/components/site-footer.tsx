const LINKS = [
  {
    name: "GitHub",
    detail: "Sandesh-Upadhyay",
    href: "https://github.com/Sandesh-Upadhyay",
    ink: "bg-[#24292f]",
    tilt: "-rotate-3",
    viewBox: "0 0 16 16",
    path: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z",
  },
  {
    name: "LinkedIn",
    detail: "Sandesh Upadhyay",
    href: "https://www.linkedin.com/in/sandesh-upadhyay-671bb8253/",
    ink: "bg-[#0a66c2]",
    tilt: "rotate-2",
    viewBox: "0 0 24 24",
    path: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.55V9h3.57v11.45Z",
  },
];

/** The back of the letter: who sent it, with a postage stamp for each profile. */
export function SiteFooter() {
  return (
    <footer className="bg-night px-[clamp(16px,4vw,60px)] py-[clamp(36px,6vw,72px)]">
      <div className="airmail mx-auto max-w-[960px] rounded-2xl p-2.5 shadow-[0_24px_60px_#0009]">
        <div className="grid items-center gap-8 rounded-lg bg-[#fff6ec] p-[clamp(20px,4vw,44px)] text-[#3b0718] split:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h2 className="text-[clamp(32px,5vw,52px)]">Built by Sandesh</h2>
            <p className="mt-3 max-w-[34ch]">
              See the code, or say hello. Pick a stamp and it will take you there.
            </p>
          </div>
          <ul className="flex flex-wrap gap-4 split:gap-5">
            {LINKS.map((link) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="me noopener noreferrer"
                  className={`block drop-shadow-[0_4px_6px_#3b071855] transition-transform duration-200 hover:-translate-y-1.5 hover:rotate-0 focus-visible:rotate-0 focus-visible:outline-[#3b0718] ${link.tilt}`}
                >
                  <span className="stamp block w-[124px] split:w-[136px] bg-white">
                    <span
                      className={`grid min-h-[142px] content-between p-3 text-white ${link.ink}`}
                    >
                      <svg viewBox={link.viewBox} className="size-12 fill-current" aria-hidden>
                        <path d={link.path} />
                      </svg>
                      <span>
                        <span className="block text-xl leading-tight font-bold">{link.name}</span>
                        <span className="block text-[13px] leading-tight">{link.detail}</span>
                        <span className="sr-only">(opens in a new tab)</span>
                      </span>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
