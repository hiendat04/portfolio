import { site } from "@/content/site";

export function LeetCodeActivity() {
  const lightUrl = `https://leetcard.jacoblin.cool/${site.leetcodeUsername}?theme=light&font=Inter&ext=heatmap`;
  const darkUrl = `https://leetcard.jacoblin.cool/${site.leetcodeUsername}?theme=dark&font=Inter&ext=heatmap`;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-6">
      <h3 className="text-sm font-semibold text-fg">LeetCode Activity</h3>
      {/* eslint-disable-next-line @next/next/no-img-element -- externally generated SVG, refreshed per request by the source service; next/image optimization provides no benefit here */}
      <img
        src={lightUrl}
        alt={`${site.leetcodeUsername}'s LeetCode submission activity`}
        className="mt-4 block w-full rounded-lg dark:hidden"
        loading="lazy"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
      <img
        src={darkUrl}
        alt={`${site.leetcodeUsername}'s LeetCode submission activity`}
        className="mt-4 hidden w-full rounded-lg dark:block"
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
