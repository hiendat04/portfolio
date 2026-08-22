import { getGitHubContributions, type ContributionDay } from "@/lib/github";
import { site } from "@/content/site";

// GitHub's own contribution-graph colors, so the graph reads as
// immediately recognizable rather than reskinned in the site's accent hue.
const LEVEL_CLASS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-[#ebedf0] dark:bg-[#161b22]",
  1: "bg-[#9be9a8] dark:bg-[#0e4429]",
  2: "bg-[#40c463] dark:bg-[#006d32]",
  3: "bg-[#30a14e] dark:bg-[#26a641]",
  4: "bg-[#216e39] dark:bg-[#39d353]",
};

const CELL_PX = 10;
const GAP_PX = 3;
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAY_LABELS = [null, "Mon", null, "Wed", null, "Fri", null];

function chunkWeeks(days: ContributionDay[]): ContributionDay[][] {
  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
}

function monthMarkers(weeks: ContributionDay[][]): { label: string; span: number }[] {
  const markers: { label: string; span: number }[] = [];
  let lastMonth = -1;

  for (const week of weeks) {
    const firstDay = week[0];
    if (!firstDay) continue;
    const month = new Date(firstDay.date).getUTCMonth();

    if (month !== lastMonth) {
      markers.push({ label: MONTH_LABELS[month], span: 1 });
      lastMonth = month;
    } else {
      markers[markers.length - 1].span += 1;
    }
  }

  return markers;
}

export async function GitHubActivity() {
  const contributions = await getGitHubContributions();

  if (!contributions) {
    return (
      <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-6">
        <h3 className="text-sm font-semibold text-fg">GitHub Activity</h3>
        <p className="mt-2 flex-1 text-sm text-muted">
          Live contribution data isn&apos;t available right now.
        </p>
        <a
          href={site.github}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 text-sm font-medium text-accent"
        >
          View GitHub profile →
        </a>
      </div>
    );
  }

  const weeks = chunkWeeks(contributions.days);
  const markers = monthMarkers(weeks);
  const columnWidth = CELL_PX + GAP_PX;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-sm font-semibold text-fg">GitHub Activity</h3>
        <span className="text-xs text-muted">
          {contributions.totalContributions} contributions in the last 6 months
        </span>
      </div>
      <div className="mt-4 flex gap-4 text-xs text-muted">
        <span>
          <span className="font-medium text-fg">{contributions.activeDays}</span> active days
        </span>
        <span>
          <span className="font-medium text-fg">{contributions.currentStreak}</span> current streak
        </span>
        <span>
          <span className="font-medium text-fg">{contributions.longestStreak}</span> longest streak
        </span>
      </div>
      <div className="mt-4 flex gap-2 overflow-x-auto">
        <div className="grid grid-rows-7 gap-[3px] pt-[18px] text-[10px] text-muted">
          {WEEKDAY_LABELS.map((label, i) => (
            <span key={i} className="h-[10px] leading-[10px]">
              {label}
            </span>
          ))}
        </div>
        <div>
          <div className="flex gap-1 text-[10px] text-muted" style={{ paddingLeft: 1 }}>
            {markers.map((marker, i) => (
              <span key={`${marker.label}-${i}`} style={{ width: marker.span * columnWidth }}>
                {marker.label}
              </span>
            ))}
          </div>
          <div className="mt-1 grid grid-flow-col grid-rows-7 gap-[3px]">
            {contributions.days.map((day) => (
              <span
                key={day.date}
                title={`${day.date}: ${day.count} contribution${day.count === 1 ? "" : "s"}`}
                className={`h-[10px] w-[10px] rounded-sm ${LEVEL_CLASS[day.level]}`}
              />
            ))}
          </div>
        </div>
      </div>
      <a
        href={site.github}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 text-sm font-medium text-accent"
      >
        View GitHub profile →
      </a>
    </div>
  );
}
