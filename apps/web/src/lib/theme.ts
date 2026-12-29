const KEY = "theme";
const barColor = { dark: "#121316", light: "#faf8f4" };

/** Runs in <head> before anything is drawn, so a saved light theme never flashes dark first. */
export const themeScript = `try{if(localStorage.getItem("${KEY}")==="light")document.documentElement.dataset.theme="light"}catch{}`;

export function toggleTheme() {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  // The phone browser's own bar.
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", barColor[next]);
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
}
