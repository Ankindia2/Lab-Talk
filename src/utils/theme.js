import { EDITOR_FONT_FAMILY, THEME_STORAGE_KEY } from "../constants/appConstants";
import { EDITOR_THEMES } from "../constants/editorThemes";

export function getEditorTheme(themeId) {
  return EDITOR_THEMES.find((theme) => theme.id === themeId) ?? EDITOR_THEMES[0];
}

export function readStoredThemeId() {
  try {
    const storedThemeId = window.localStorage.getItem(THEME_STORAGE_KEY);
    return getEditorTheme(storedThemeId).id;
  } catch (error) {
    console.error("Failed to read saved theme:", error);
    return EDITOR_THEMES[0].id;
  }
}

export function buildEditorThemeVars(theme) {
  return {
    "--page-background": theme.pageBackground,
    "--editor-background": theme.editorBackground,
    "--theme-text": theme.text,
    "--theme-muted-text": theme.mutedText,
    "--button-background": theme.buttonBackground,
    "--button-border": theme.buttonBorder,
    "--button-text": theme.buttonText,
    "--panel-background": theme.panelBackground,
    "--panel-border": theme.panelBorder,
    "--card-background": theme.cardBackground,
    "--code-background": theme.codeBackground,
    "--theme-accent": theme.accent,
    "--theme-accent-soft": theme.accentSoft,
    "--theme-accent-text": theme.accentText,
    "--button-shadow": theme.buttonShadow,
    "--panel-shadow": theme.panelShadow,
    "--editor-glow": theme.editorGlow,
    "--editor-font-family": EDITOR_FONT_FAMILY,
  };
}
