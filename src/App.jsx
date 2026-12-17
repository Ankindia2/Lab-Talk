import { useEffect, useMemo, useRef, useState } from "react";
import {
  limitToLast,
  onValue,
  push,
  query,
  ref,
  runTransaction,
  set,
} from "firebase/database";
import "./App.css";
import DashboardPage from "./components/DashboardPage";
import EditorPage from "./components/EditorPage";
import { HISTORY_LIMIT, THEME_STORAGE_KEY } from "./constants/appConstants";
import { db, isFirebaseConfigured } from "./firebase";
import { buildSlugStats, buildSlugStatsFromPages } from "./utils/analytics";
import { createPreview, formatTimestamp } from "./utils/date";
import {
  getLocalContentKey,
  readLocalHistory,
  readLocalSlugIndex,
  upsertLocalSlugIndex,
  writeLocalHistory,
} from "./utils/localStorage";
import { getEditorTheme, readStoredThemeId } from "./utils/theme";






function App() {
  const slug = useMemo(() => window.location.pathname.slice(1) || "default", []);
  const isDefaultPage = slug === "default";

  const [content, setContent] = useState("");
  const [historyItems, setHistoryItems] = useState([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [themeId, setThemeId] = useState(() => readStoredThemeId());
  const [statusMessage, setStatusMessage] = useState("");
  const [analytics, setAnalytics] = useState(() => buildSlugStats([]));

  const restoreTimerRef = useRef(null);
  const lastSnapshotRef = useRef("");
  const roomCreatedAtRef = useRef(null);
  const hasEnsuredCreatedAtRef = useRef(false);
  const saveCurrentToLogsRef = useRef(null);

  const pageRef = useMemo(() => (db ? ref(db, `pages/${slug}`) : null), [slug]);
  const historyRef = useMemo(
    () => (db ? query(ref(db, `pages/${slug}/history`), limitToLast(HISTORY_LIMIT)) : null),
    [slug],
  );
  const pagesRef = useMemo(() => (db ? ref(db, "pages") : null), []);
  const activeTheme = useMemo(() => getEditorTheme(themeId), [themeId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch (error) {
      console.error("Failed to save theme:", error);
    }
  }, [themeId]);

  useEffect(() => {
    if (!isDefaultPage) {
      return undefined;
    }

    if (!isFirebaseConfigured) {
      const syncLocalAnalytics = () => {
        const timestamps = readLocalSlugIndex()
          .map((entry) => entry?.createdAt || 0)
          .filter(Boolean);
        setAnalytics(buildSlugStats(timestamps));
      };

      syncLocalAnalytics();
      window.addEventListener("storage", syncLocalAnalytics);
      return () => window.removeEventListener("storage", syncLocalAnalytics);
    }

    const unsubscribe = onValue(pagesRef, (snapshot) => {
      setAnalytics(buildSlugStatsFromPages(snapshot.val() || {}));
    });

    return () => unsubscribe();
  }, [isDefaultPage, pagesRef]);

  useEffect(() => {
    if (isDefaultPage) {
      return undefined;
    }

    if (!isFirebaseConfigured) {
      const localContent = window.localStorage.getItem(getLocalContentKey(slug)) || "";
      const localHistory = readLocalHistory(slug).sort((a, b) => b.timestamp - a.timestamp);
      const localSlugEntry = readLocalSlugIndex().find((entry) => entry.slug === slug);

      setContent(localContent);
      setHistoryItems(localHistory);

      if (localHistory[0]?.content) {
        lastSnapshotRef.current = localHistory[0].content;
      }

      if (localSlugEntry?.createdAt) {
        roomCreatedAtRef.current = localSlugEntry.createdAt;
        hasEnsuredCreatedAtRef.current = true;
      }

      return undefined;
    }

    const unsubscribe = onValue(pageRef, (snapshot) => {
      const data = snapshot.val();

      if (typeof data?.content === "string") {
        setContent((current) => (current === data.content ? current : data.content));
      }

      if (data?.createdAt) {
        roomCreatedAtRef.current = data.createdAt;
        hasEnsuredCreatedAtRef.current = true;
      }
    });

    return () => unsubscribe();
  }, [isDefaultPage, pageRef, slug]);

  useEffect(() => {
    if (isDefaultPage || !isFirebaseConfigured) {
      return undefined;
    }

    const unsubscribe = onValue(historyRef, (snapshot) => {
      const data = snapshot.val() || {};
      const entries = Object.entries(data)
        .map(([id, item]) => ({
          id,
          content: item?.content || "",
          timestamp: item?.timestamp || 0,
          preview: item?.preview || createPreview(item?.content || ""),
        }))
        .sort((a, b) => b.timestamp - a.timestamp);

      setHistoryItems(entries);
      if (entries[0]?.content) {
        lastSnapshotRef.current = entries[0].content;
      }
    });

    return () => unsubscribe();
  }, [historyRef, isDefaultPage]);

  useEffect(() => {
    return () => {
      clearTimeout(restoreTimerRef.current);
    };
  }, []);

  const showStatus = (message) => {
    setStatusMessage(message);
    clearTimeout(restoreTimerRef.current);
    restoreTimerRef.current = setTimeout(() => {
      setStatusMessage("");
    }, 2800);
  };

  const ensureRoomCreatedAt = async (timestamp) => {
    if (isDefaultPage) {
      return null;
    }

    if (hasEnsuredCreatedAtRef.current) {
      return roomCreatedAtRef.current;
    }

    hasEnsuredCreatedAtRef.current = true;

    if (!isFirebaseConfigured) {
      const createdAt = upsertLocalSlugIndex(slug, timestamp);
      roomCreatedAtRef.current = createdAt;
      return createdAt;
    }

    const result = await runTransaction(ref(db, `pages/${slug}/createdAt`), (current) => (
      current || timestamp
    ));
    const createdAt = result.snapshot.val() || timestamp;
    roomCreatedAtRef.current = createdAt;
    return createdAt;
  };

  const persistLiveContent = async (text) => {
    const now = Date.now();
    await ensureRoomCreatedAt(now);

    if (!isFirebaseConfigured) {
      window.localStorage.setItem(getLocalContentKey(slug), text);
      setAnalytics(buildSlugStats(readLocalSlugIndex().map((entry) => entry.createdAt)));
      return;
    }

    await Promise.all([
      set(ref(db, `pages/${slug}/content`), text),
      set(ref(db, `pages/${slug}/timestamp`), now),
    ]);
  };

  const saveSnapshot = async (text) => {
    const timestamp = Date.now();
    const snapshot = {
      id: `${timestamp}`,
      content: text,
      preview: createPreview(text),
      timestamp,
    };

    if (!isFirebaseConfigured) {
      const nextHistory = [snapshot, ...readLocalHistory(slug)]
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, HISTORY_LIMIT);
      writeLocalHistory(slug, nextHistory);
      setHistoryItems(nextHistory);
      lastSnapshotRef.current = snapshot.content;
      return;
    }

    await push(ref(db, `pages/${slug}/history`), {
      content: snapshot.content,
      preview: snapshot.preview,
      timestamp: snapshot.timestamp,
    });
    lastSnapshotRef.current = snapshot.content;
  };

  const saveCurrentToLogs = () => {
    const text = content;
    setHistoryOpen(true);
    setThemeOpen(false);

    if (!text.trim()) {
      showStatus("Nothing to save yet.");
      return;
    }

    if (text === lastSnapshotRef.current) {
      showStatus("Current code already matches the latest log.");
      return;
    }

    saveSnapshot(text)
      .then(() => {
        showStatus("Saved current code to logs.");
      })
      .catch((error) => {
        console.error("Log write error:", error);
        showStatus("Could not save this log.");
      });
  };
  saveCurrentToLogsRef.current = saveCurrentToLogs;

  useEffect(() => {
    if (isDefaultPage) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
        event.preventDefault();
        saveCurrentToLogsRef.current?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDefaultPage]);

  const handleThemeSelect = (nextThemeId) => {
    const nextTheme = getEditorTheme(nextThemeId);
    setThemeId(nextTheme.id);
    setThemeOpen(false);
    showStatus(`Theme changed to ${nextTheme.name}.`);
  };

  const toggleHistory = () => {
    setHistoryOpen((current) => {
      const next = !current;
      if (next) {
        setThemeOpen(false);
      }
      return next;
    });
  };

  const toggleTheme = () => {
    setThemeOpen((current) => {
      const next = !current;
      if (next) {
        setHistoryOpen(false);
      }
      return next;
    });
  };

  const handleChange = (event) => {
    const text = event.target.value;
    setContent(text);

    persistLiveContent(text).catch((error) => {
      console.error("Editor write error:", error);
      showStatus("Could not save changes.");
    });
  };

  const handleRestore = (item) => {
    setContent(item.content);
    persistLiveContent(item.content).catch((error) => {
      console.error("Restore error:", error);
      showStatus("Could not restore that log.");
    });
    showStatus(`Restored log from ${formatTimestamp(item.timestamp)}`);
  };

  if (isDefaultPage) {
    return <DashboardPage analytics={analytics} isLive={isFirebaseConfigured} />;
  }

  return (
    <EditorPage
      content={content}
      historyItems={historyItems}
      historyOpen={historyOpen}
      onChange={handleChange}
      onRestore={handleRestore}
      onSaveLog={saveCurrentToLogs}
      onToggleHistory={toggleHistory}
      activeTheme={activeTheme}
      themeId={themeId}
      themeOpen={themeOpen}
      onSelectTheme={handleThemeSelect}
      onToggleTheme={toggleTheme}
      statusMessage={statusMessage}
    />
  );
}

export default App;
