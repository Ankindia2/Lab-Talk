export function getLocalContentKey(slug) {
  return `lableak:${slug}:content`;
}

export function getLocalHistoryKey(slug) {
  return `lableak:${slug}:history`;
}

export function getLocalSlugIndexKey() {
  return "lableak:slug-index";
}

function readJsonArray(key) {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Failed to read localStorage key "${key}":`, error);
    return [];
  }
}

export function readLocalHistory(slug) {
  return readJsonArray(getLocalHistoryKey(slug));
}

export function writeLocalHistory(slug, entries) {
  window.localStorage.setItem(getLocalHistoryKey(slug), JSON.stringify(entries));
}

export function readLocalSlugIndex() {
  return readJsonArray(getLocalSlugIndexKey());
}

export function writeLocalSlugIndex(entries) {
  window.localStorage.setItem(getLocalSlugIndexKey(), JSON.stringify(entries));
}

export function upsertLocalSlugIndex(slug, timestamp) {
  const entries = readLocalSlugIndex();
  const existing = entries.find((entry) => entry.slug === slug);

  if (existing?.createdAt) {
    return existing.createdAt;
  }

  const nextEntries = [{ slug, createdAt: timestamp }, ...entries].sort(
    (a, b) => b.createdAt - a.createdAt,
  );
  writeLocalSlugIndex(nextEntries);
  return timestamp;
}
