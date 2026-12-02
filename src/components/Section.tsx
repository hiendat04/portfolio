import type { ReactNode } from "react";

export function Section({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
      <h2 className="reveal border-t border-border pt-8 text-[1.75rem] font-medium leading-tight tracking-[-0.01em]">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}
