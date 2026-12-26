// Wallet Standard (https://github.com/wallet-standard/wallet-standard): wallets announce
// themselves. They are only ever asked to sign; the page sends the transaction itself.
const wallets = new Set();
const accounts = new Map();
const api = Object.freeze({
  register: (...added) => {
    added.forEach((wallet) => wallets.add(wallet));
    return () => added.forEach((wallet) => wallets.delete(wallet));
  },
});
window.addEventListener("wallet-standard:register-wallet", (event) => event.detail(api));
window.dispatchEvent(new CustomEvent("wallet-standard:app-ready", { detail: api }));

const usable = (w) => w.features["standard:connect"] && w.features["solana:signTransaction"];
const find = (name) => [...wallets].find((w) => w.name === name && usable(w));

export function walletNames() {
  return [...wallets].filter(usable).map((w) => w.name);
}

// `silent` asks only for what was already allowed: nothing pops up.
export async function walletConnect(name, silent) {
  const wallet = find(name);
  const result = await wallet.features["standard:connect"].connect(silent ? { silent } : undefined);
  const account = (result.accounts.length ? result.accounts : wallet.accounts)[0];
  if (!account) throw new Error("no account");
  accounts.set(name, account);
  return new Uint8Array(account.publicKey);
}

export async function walletSign(name, transaction, chain) {
  const feature = find(name).features["solana:signTransaction"];
  const account = accounts.get(name);
  const [{ signedTransaction }] = await feature.signTransaction({ account, transaction, chain });
  return signedTransaction;
}
