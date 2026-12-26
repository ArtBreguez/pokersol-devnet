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
stayAwake();

// The program failed to start, or died: say so and offer the way back.
globalThis.broken = () => {
  if (document.querySelector(".broken")) return;
  const pt = document.documentElement.lang === "pt-BR";
  const box = document.createElement("div");
  box.className = "broken";
  box.setAttribute("role", "alert");
  const button = document.createElement("button");
  button.className = "pill strong";
  button.textContent = pt ? "Recarregar" : "Reload";
  button.onclick = async () => {
    // Fetched again past the cache: a new release half cached is one way to get here.
    const files = ["boot.js", "pokersol-web.js", "pokersol-web_bg.wasm"];
    await Promise.allSettled(files.map((file) => fetch(file, { cache: "reload" })));
    location.reload();
  };
  box.append(pt ? "Algo deu errado. Recarregue para continuar." : "Something went wrong. Reload to carry on.", button);
  document.body.append(box);
};

init({ module_or_path: "./pokersol-web_bg.wasm" }).catch((error) => {
  console.error(error);
  globalThis.broken();
});
