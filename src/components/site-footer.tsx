const LINKS = [
  {
    name: "GitHub",
    invite: "See the code",
    href: "https://github.com/Sandesh-Upadhyay",
    viewBox: "0 0 16 16",
    path: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z",
  },
  {
    name: "LinkedIn",
    invite: "Say hello",
    href: "https://www.linkedin.com/in/sandesh-upadhyay-671bb8253/",
    viewBox: "0 0 24 24",
    path: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.55V9h3.57v11.45Z",
  },
];

const HEART = "M12 21C3 14 2 8 6 5c3-2 5 0 6 2 1-2 3-4 6-2 4 3 3 9-6 16Z";

/** The letter's sign-off: who wrote it, with a wax seal for each place to find them. */
export function SiteFooter() {
  return (
    <footer className="bg-night px-[clamp(16px,4vw,60px)] py-[clamp(48px,8vw,96px)] text-center text-blush">
      <div className="mx-auto flex max-w-[420px] items-center gap-4 text-[#c51f42]" aria-hidden>
        <span className="h-px flex-1 bg-current opacity-60" />
        <svg viewBox="0 0 24 24" className="size-5 fill-current">
          <path d={HEART} />
        </svg>
        <span className="h-px flex-1 bg-current opacity-60" />
      </div>

      <p className="mt-8 text-[19px] text-[#ffb3bf] italic">P.S.</p>
      <h2 className="mt-1 text-[clamp(36px,6vw,64px)]">Built by Sandesh</h2>
      <p className="mx-auto mt-4 max-w-[36ch] opacity-85">
        <span lang="hi">संदेश</span> means “message” in Hindi. This one is mine: break the seal to see
        the code, or to say hello.
      </p>

      <ul className="mx-auto mt-10 grid w-fit gap-8 split:flex split:gap-12">
        {LINKS.map((link) => (
          <li key={link.name}>
            <a
              href={link.href}
              target="_blank"
              rel="me noopener noreferrer"
              className="group flex items-center gap-4 rounded-full text-left focus-visible:outline-blush"
            >
              <span className="grid size-[68px] shrink-0 -rotate-6 place-items-center rounded-full bg-[#c51f42] shadow-[0_6px_18px_#0008,inset_0_0_0_5px_#a80f30,inset_0_0_0_7px_#d9415f] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 group-focus-visible:scale-110 group-focus-visible:rotate-6 motion-reduce:transition-none">
                <svg viewBox={link.viewBox} className="size-7 fill-[#ffe3e4]" aria-hidden>
                  <path d={link.path} />
                </svg>
              </span>
              <span>
                <span className="block text-[15px] text-[#ffb3bf]">{link.invite}</span>
                <span className="block text-[22px] leading-tight font-bold underline decoration-[#c51f42] decoration-2 underline-offset-[6px] group-hover:decoration-[#ffb3bf]">
                  {link.name}
                  <span aria-hidden> ↗</span>
                </span>
                <span className="sr-only">(opens in a new tab)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
