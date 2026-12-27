const themeKey = "saumyaos-theme";

// Run before body content is painted. Only the fixed key is interpolated.
export const themeScript = `try {
  if (localStorage.getItem("${themeKey}") === "dark") document.documentElement.dataset.theme = "dark";
} catch {}`;

export function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem(themeKey, next);
  } catch {
    // Keep the chosen appearance for this page when storage is blocked.
  }
}
