import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-24 sm:px-8 sm:py-32">
      <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.02em]">
        This page doesn&rsquo;t exist.
      </h1>
      <p className="mt-3 text-[1.1875rem] text-muted">The link may be old or mistyped.</p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-md bg-accent px-5 py-2.5 font-medium text-accent-fg transition-colors hover:bg-accent-hover"
      >
        Back to home
      </Link>
    </main>
  );
}
