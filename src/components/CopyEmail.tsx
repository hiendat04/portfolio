"use client";

import { useState } from "react";
import { site } from "@/content/site";

export function CopyEmail() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard is blocked (insecure context or denied permission): hand off to the mail app instead.
      window.location.href = `mailto:${site.email}`;
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={`mailto:${site.email}`}
        className="rounded-md bg-accent px-5 py-2.5 font-medium text-accent-fg transition-colors hover:bg-accent-hover"
      >
        Email me
      </a>
      <button
        type="button"
        onClick={copy}
        className="min-w-[9.5rem] rounded-md border border-border bg-card px-5 py-2.5 font-medium transition-colors hover:border-fg"
      >
        <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
      </button>
    </div>
  );
}
