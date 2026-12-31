"use client";

import { useState } from "react";
import type { SavedLink } from "@/lib/saved";
import { LINK_DAYS } from "@/lib/shared-gift";
import { Button, buttonBase, fieldClass } from "./ui";

const madeOn = (link: SavedLink) =>
  new Date(link.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

interface LinkPanelProps {
  /** Newest first. */
  links: SavedLink[];
  onDelete: (link: SavedLink) => void;
}

export function LinkPanel({ links, onDelete }: LinkPanelProps) {
  const [copied, setCopied] = useState("");
  const [latest, ...earlier] = links;
  const message = `I made something for you. Tap to open it: ${latest.url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(latest.url);
      setCopied(latest.id);
    } catch {
      setCopied("");
    }
  };

  return (
    <div className="grid gap-2.5">
      <input
        readOnly
        aria-label="Gift link"
        className={fieldClass}
        value={latest.url}
        onFocus={(e) => e.target.select()}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Button primary onClick={copy}>
          {copied === latest.id ? "Copied" : "Copy link"}
        </Button>
        <a
          className={`${buttonBase} text-accent`}
          href={`https://wa.me/?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Send on WhatsApp
        </a>
        <a
          className={`${buttonBase} text-accent`}
          href={latest.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open it first
        </a>
        <Button onClick={() => onDelete(latest)}>Delete link</Button>
      </div>
      <p className="text-[15px] leading-[1.4]">
        Later edits need a new link. This device remembers your links for {LINK_DAYS} days, so you
        can come back and delete one.
      </p>

      {earlier.length > 0 && (
        <>
          <h3 className="mt-2 font-sans text-[17px] font-bold">Earlier links</h3>
          <ul className="grid gap-2">
            {earlier.map((link) => (
              <li key={link.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="flex-[1_1_150px] [overflow-wrap:anywhere]">
                  {link.recipient ? `For ${link.recipient}` : "Gift"}, {madeOn(link)}
                </span>
                <a
                  className="font-semibold text-accent underline"
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open
                </a>
                <button
                  type="button"
                  className="min-h-11 font-semibold text-accent underline"
                  onClick={() => onDelete(link)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
