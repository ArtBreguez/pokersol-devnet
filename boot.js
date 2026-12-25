import init from "./pokersol-web.js";

try {
  if (localStorage.getItem("pokersol.lang") === "pt") document.documentElement.lang = "pt-BR";
} catch {
  // Storage blocked: the page stays in English.
}
// Keeps a phone's screen on at the table. The browser drops the lock when the tab is hidden.
const stayAwake = () => {
  if (document.visibilityState === "visible") navigator.wakeLock?.request("screen").catch(() => {});
};
document.addEventListener("visibilitychange", stayAwake);
document.addEventListener("pointerdown", stayAwake, { once: true });

init({ module_or_path: "./pokersol-web_bg.wasm" });
