import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="mx-auto max-w-5xl px-5 pb-10 sm:px-8">
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-border pt-5 text-[0.875rem] text-muted">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <p>
          Set in IBM Plex.{" "}
          <a
            href={site.portfolioRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="link"
          >
            View source
          </a>
        </p>
      </div>
    </footer>
  );
}
