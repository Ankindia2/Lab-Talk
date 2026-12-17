export function formatTimestamp(timestamp) {
  return new Date(timestamp).toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDayKey(timestamp) {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatChartLabel(timestamp) {
  return new Date(timestamp).toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
}

export function createPreview(content) {
  return (
    content
      .split("\n")
      .map((line) => line.trim())
      .find(Boolean)
      ?.slice(0, 72) || "(empty log)"
  );
}
