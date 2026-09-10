"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks } from "@/content/nav";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

type Command = {
  id: string;
  label: string;
  hint?: string;
  run: () => void;
};

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { setTheme, resolvedTheme } = useTheme();

  const commands = useMemo<Command[]>(() => {
    const goToSection = (id: string) => () => {
      if (pathname === "/") {
        document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
        history.pushState(null, "", `#${id}`);
      } else {
        router.push(`/#${id}`);
      }
    };

    const sectionCommands: Command[] = navLinks.map((link) => ({
      id: `section-${link.id}`,
      label: `Go to ${link.label}`,
      run: goToSection(link.id),
    }));

    const caseStudyCommands: Command[] = projects
      .filter((p) => p.caseStudy)
      .map((p) => ({
        id: `project-${p.slug}`,
        label: `Open ${p.name} case study`,
        run: () => router.push(`/projects/${p.slug}`),
      }));

    const linkCommands: Command[] = [
      {
        id: "github",
        label: "Open GitHub profile",
        run: () => window.open(site.github, "_blank", "noopener,noreferrer"),
      },
      {
        id: "linkedin",
        label: "Open LinkedIn profile",
        run: () => window.open(site.linkedin, "_blank", "noopener,noreferrer"),
      },
      {
        id: "resume",
        label: "Download resume",
        run: () => window.open(site.resumeUrl, "_blank", "noopener,noreferrer"),
      },
      {
        id: "email",
        label: `Email ${site.email}`,
        run: () => window.open(`mailto:${site.email}`, "_blank"),
      },
      {
        id: "sql",
        label: "Query the FraudStream lakehouse",
        run: () => router.push("/projects/fraudstream#query"),
      },
      {
        id: "stream",
        label: "Pause or resume the stream rail",
        run: () => window.dispatchEvent(new Event("toggle-stream-rail")),
      },
      {
        id: "theme",
        label: resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode",
        run: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
    ];

    return [...sectionCommands, ...caseStudyCommands, ...linkCommands];
  }, [pathname, router, resolvedTheme, setTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    function toggle() {
      setIsOpen((open) => !open);
      setQuery("");
      setActiveIndex(0);
    }
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("toggle-command-palette", toggle);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("toggle-command-palette", toggle);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 0);
    return () => {
      document.body.style.overflow = "";
      clearTimeout(focusTimer);
    };
  }, [isOpen]);

  function runCommand(command: Command) {
    command.run();
    setIsOpen(false);
  }

  function onInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setIsOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const command = filtered[activeIndex];
      if (command) runCommand(command);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 px-4 pt-[15vh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={onInputKeyDown}
              placeholder="Type a command or search..."
              className="w-full border-b border-border bg-transparent px-4 py-3.5 text-sm text-fg outline-none placeholder:text-muted"
            />
            <ul className="max-h-80 overflow-y-auto py-2">
              {filtered.length === 0 && (
                <li className="px-4 py-3 text-sm text-muted">No matching commands</li>
              )}
              {filtered.map((command, i) => (
                <li key={command.id}>
                  <button
                    type="button"
                    onClick={() => runCommand(command)}
                    onMouseEnter={() => setActiveIndex(i)}
                    className={`block w-full px-4 py-2.5 text-left text-sm transition-colors ${
                      i === activeIndex ? "bg-accent/10 text-fg" : "text-muted"
                    }`}
                  >
                    {command.label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
