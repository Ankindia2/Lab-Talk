import { CHART_DAYS } from "../constants/appConstants";
import { formatChartLabel, formatDayKey } from "./date";

export function buildSlugStats(timestamps) {
  const countsByDay = new Map();

  timestamps.forEach((timestamp) => {
    if (!timestamp) {
      return;
    }

    const dayKey = formatDayKey(timestamp);
    countsByDay.set(dayKey, (countsByDay.get(dayKey) || 0) + 1);
  });

  const chartData = [];
  const today = new Date();

  for (let offset = CHART_DAYS - 1; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    const timestamp = date.getTime();
    const dayKey = formatDayKey(timestamp);

    chartData.push({
      key: dayKey,
      label: formatChartLabel(timestamp),
      count: countsByDay.get(dayKey) || 0,
    });
  }

  const totalSlugs = timestamps.length;
  const last7DaysCount = chartData.reduce((sum, item) => sum + item.count, 0);

  return {
    chartData,
    totalSlugs,
    last7DaysCount,
  };
}

export function buildSlugStatsFromPages(pages) {
  const timestamps = Object.values(pages || {})
    .map((page) => page?.createdAt || page?.timestamp || 0)
    .filter(Boolean);

  return buildSlugStats(timestamps);
}
