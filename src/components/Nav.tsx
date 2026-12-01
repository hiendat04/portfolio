"use client";

import Link from "next/link";
import { site } from "@/content/site";
import { navLinks } from "@/content/nav";

export function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="font-serif text-[1.25rem] font-semibold tracking-[-0.01em]">
          {site.name}
        </Link>

        <div className="flex items-center gap-2">
          <nav aria-label="Sections" className="mr-4 hidden gap-6 text-[0.9375rem] text-muted md:flex">
            {navLinks.map((link) => (
              <Link key={link.id} href={`/#${link.id}`} className="transition-colors hover:text-fg">
                {link.label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("toggle-command-palette"))}
            aria-label="Search the site"
            title="Search (⌘K)"
            className="flex h-9 w-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-card hover:text-fg"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="4.75" stroke="currentColor" strokeWidth="1.5" />
              <path d="m10.5 10.5 3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          <a
            href={site.resumeUrl}
            download
            className="rounded-md bg-accent px-3.5 py-1.5 text-[0.9375rem] font-medium text-accent-fg transition-colors hover:bg-accent-hover"
          >
            Resume
          </a>
        </div>
      </div>
    </header>
  );
}
