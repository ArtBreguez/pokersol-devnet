// The address bar: which table is open, and the link that brings someone to it.
export function invitedTo() {
  return new URLSearchParams(location.hash.slice(1)).get("table") ?? "";
}

export function showTable(table) {
  history.replaceState(null, "", location.pathname + location.search + (table && `#table=${table}`));
}

// A message that still goes out while the page is being closed.
export function lastWord(url, body) {
  fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
}

// A phone shows its own share sheet. Answers true when the link was copied instead.
export async function invite() {
  const url = location.origin + location.pathname + location.hash;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    await navigator.share({ title: "pokersol", url });
    return false;
  }
  await navigator.clipboard.writeText(url);
  return true;
}
