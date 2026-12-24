"use client";

import { useState } from "react";
import type { GiftLink } from "@/lib/gift-link";
import { Button, buttonBase, fieldClass } from "./ui";

export function LinkPanel({ link, onDelete }: { link: GiftLink; onDelete: () => void }) {
  const [copied, setCopied] = useState(false);
  const message = `I made something for you. Tap to open it: ${link.url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid gap-2.5">
      <input
        readOnly
        aria-label="Gift link"
        className={fieldClass}
        value={link.url}
        onFocus={(e) => e.target.select()}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Button primary onClick={copy}>
          {copied ? "Copied" : "Copy link"}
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
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open it first
        </a>
        <Button onClick={onDelete}>Delete link</Button>
      </div>
      <p className="text-[15px] leading-[1.4]">
        Later edits need a new link. You can delete this one until you close the page.
      </p>
    </div>
  );
}
