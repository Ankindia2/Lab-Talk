import { EDITOR_CREDITS } from "../constants/appConstants";
import { EDITOR_THEMES } from "../constants/editorThemes";
import { formatTimestamp } from "../utils/date";
import { buildEditorThemeVars } from "../utils/theme";

function LogIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 6h9" />
      <path d="M8 12h9" />
      <path d="M8 18h9" />
      <path d="M4 6h.01" />
      <path d="M4 12h.01" />
      <path d="M4 18h.01" />
    </svg>
  );
}

function ThemeIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3a9 9 0 1 0 9 9c0-.44-.04-.87-.12-1.29A6.5 6.5 0 0 1 12.3 3H12Z" />
      <path d="M7.5 10.5h.01" />
      <path d="M12 7h.01" />
      <path d="M15.5 11.5h.01" />
    </svg>
  );
}

function EditorPage({
  content,
  historyItems,
  historyOpen,
  onChange,
  onRestore,
  onSaveLog,
  onToggleHistory,
  activeTheme,
  themeId,
  themeOpen,
  onSelectTheme,
  onToggleTheme,
  statusMessage,
}) {
  const themeVars = buildEditorThemeVars(activeTheme);

  return (
    <div className="editor-page" style={themeVars}>
      <textarea
        value={content}
        onChange={onChange}
        placeholder="Start typing or paste code..."
        className="editor-textarea"
      />

      <div className="editor-toolbar">
        <div className="editor-toolbar-row">
          <button type="button" onClick={onToggleHistory} className="panel-button">
            <LogIcon />
            <span>Logs</span>
            <span className="panel-badge">{historyItems.length}</span>
          </button>

          <button type="button" onClick={onToggleTheme} className="panel-button">
            <ThemeIcon />
            <span>Theme</span>
            <span className="panel-badge panel-badge--theme">{activeTheme.name}</span>
          </button>
        </div>

        {themeOpen && (
          <div className="editor-panel">
            <div className="editor-panel-header">
              <div>
                <div className="editor-panel-title">Editor Theme</div>
                <div className="editor-panel-subtitle">Pick a color.</div>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="panel-button panel-button--compact"
              >
                Close
              </button>
            </div>

            <div className="theme-grid">
              {EDITOR_THEMES.map((themeOption) => {
                const selected = themeOption.id === themeId;
                const themeOptionVars = {
                  "--theme-card-background": selected
                    ? themeOption.buttonBackground
                    : "rgba(255, 255, 255, 0.03)",
                  "--theme-card-border": selected
                    ? themeOption.accent
                    : activeTheme.panelBorder,
                  "--theme-card-name-color": selected
                    ? themeOption.accentText
                    : activeTheme.buttonText,
                  "--theme-card-shadow": selected ? themeOption.buttonShadow : "none",
                  "--theme-card-swatch": themeOption.swatch,
                  "--theme-card-swatch-border": themeOption.buttonBorder,
                };

                return (
                  <button
                    key={themeOption.id}
                    type="button"
                    onClick={() => onSelectTheme(themeOption.id)}
                    className="theme-card"
                    style={themeOptionVars}
                  >
                    <div aria-hidden="true" className="theme-card-swatch" />
                    <div className="theme-card-name">{themeOption.name}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {statusMessage && <div className="status-toast">{statusMessage}</div>}
      </div>

      {historyOpen && (
        <div className="history-panel">
          <div className="editor-panel-header">
            <div>
              <div className="editor-panel-title">Saved Logs</div>
              <div className="editor-panel-subtitle">
                Press Ctrl+L to save the current code to this list.
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleHistory}
              className="panel-button panel-button--compact"
            >
              Close
            </button>
          </div>

          <button type="button" onClick={onSaveLog} className="panel-button">
            Save Current Code
          </button>

          {historyItems.length ? (
            historyItems.map((item, index) => (
              <div key={item.id || item.timestamp} className="history-entry">
                <div className="history-entry-header">
                  <strong className="history-entry-title">
                    Log {historyItems.length - index}
                  </strong>
                  <span className="history-entry-time">{formatTimestamp(item.timestamp)}</span>
                </div>

                <div className="history-entry-preview">{item.preview}</div>

                <pre className="history-entry-code">{item.content}</pre>

                <div className="history-entry-actions">
                  <button
                    type="button"
                    onClick={() => onRestore(item)}
                    className="panel-button"
                  >
                    Restore
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="history-entry history-entry--empty">
              No logs yet. Write or paste code, then press Ctrl+L when you want to save that
              version.
            </div>
          )}
        </div>
      )}

      <div className="editor-footer">
        {EDITOR_CREDITS.map((credit) => (
          <a
            key={credit.href}
            href={credit.href}
            target="_blank"
            rel="noopener noreferrer"
            className="editor-footer-link"
          >
            {credit.label}
          </a>
        ))}
      </div>
    </div>
  );
}

export default EditorPage;
