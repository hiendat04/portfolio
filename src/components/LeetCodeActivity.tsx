"use client";

import { useTheme } from "next-themes";
import { site } from "@/content/site";

export function LeetCodeActivity() {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  const cardUrl = `https://leetcard.jacoblin.cool/${site.leetcodeUsername}?theme=${theme}&font=Inter&ext=heatmap`;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-6">
      <h3 className="text-sm font-semibold text-fg">LeetCode Activity</h3>
      {/* eslint-disable-next-line @next/next/no-img-element -- externally generated SVG, refreshed per request by the source service; next/image optimization provides no benefit here */}
      <img
        src={cardUrl}
        alt={`${site.leetcodeUsername}'s LeetCode submission activity`}
        className="mt-4 w-full rounded-lg"
        loading="lazy"
      />
      <a
        href={`https://leetcode.com/u/${site.leetcodeUsername}/`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 text-sm font-medium text-accent"
      >
        View LeetCode profile →
      </a>
    </div>
  );
}
