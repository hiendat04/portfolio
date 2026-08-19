import { getGitHubContributions, type ContributionDay } from "@/lib/github";
import { site } from "@/content/site";

const LEVEL_CLASS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-border",
  1: "bg-accent/25",
  2: "bg-accent/50",
  3: "bg-accent/75",
  4: "bg-accent",
};

const CELL_PX = 10;
const GAP_PX = 3;
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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
          {contributions.totalContributions} contributions in the last year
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
      <div className="mt-4 overflow-x-auto">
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
