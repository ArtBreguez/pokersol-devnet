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

// The release being served, never from a cache. Empty when it cannot be asked.
const release = () =>
  fetch("version.txt", { cache: "no-store" })
    .then((response) => (response.ok ? response.text() : ""))
    .then((text) => text.trim())
    .catch(() => "");

// A bar with the way back to a working page. An alert sits at the foot; the news of a release
// sits at the top, clear of the betting buttons, and can be put off.
const offerReload = (role, english, portuguese, later) => {
  if (document.querySelector(`.broken[role="${role}"]`)) return;
  const box = document.createElement("div");
  box.className = "broken";
  box.setAttribute("role", role);
  const button = document.createElement("button");
  button.className = "pill strong";
  const pt = document.documentElement.lang === "pt-BR";
  button.textContent = pt ? "Recarregar" : "Reload";
  button.onclick = async () => {
    // Fetched again past the cache: a new release half cached is one way to get here.
    const files = ["boot.js", "pokersol-web.js", "pokersol-web_bg.wasm"];
    await Promise.allSettled(files.map((file) => fetch(file, { cache: "reload" })));
    location.reload();
  };
  box.append(pt ? portuguese : english, button);
  if (later) {
    const wait = document.createElement("button");
    wait.className = "pill";
    wait.textContent = pt ? "Depois" : "Later";
    wait.onclick = () => {
      box.remove();
      later();
    };
    box.append(wait);
  }
  document.body.append(box);
};

// The program failed to start, or died: say so.
globalThis.broken = () =>
  offerReload("alert", "Something went wrong. Reload to carry on.", "Algo deu errado. Recarregue para continuar.");

// Named after the release, so a half-cached one never mixes old files with new ones.
const running = await release();
const query = running && `?v=${running}`;

// A page left open across a release may no longer understand the program: offer the new one.
let putOff = "";
const lookForRelease = async () => {
  if (document.visibilityState !== "visible") return;
  const served = await release();
  if (served && running && served !== running && served !== putOff) {
    offerReload("status", "A new version is out.", "Saiu uma versão nova.", () => (putOff = served));
  }
};
setInterval(lookForRelease, 120_000);
document.addEventListener("visibilitychange", lookForRelease);

try {
  const { default: init } = await import(`./pokersol-web.js${query}`);
  await init({ module_or_path: `./pokersol-web_bg.wasm${query}` });
} catch (error) {
  console.error(error);
  globalThis.broken();
}
