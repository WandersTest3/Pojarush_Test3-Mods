import { auth, chrome, esc, session, t } from "./core.js";

// Where the launcher sends a player to sign in with GitHub. The launcher makes a key for each sign-in and puts its
// public half after the # of this page's address; what goes back is closed with it, so only that launcher can read it.
const PACKAGE = "com.wanderstest3.pojarush";
const app = document.getElementById("app");
const asked = new URLSearchParams(location.hash.slice(1));
if (asked.get("k") && asked.get("s")) session.setItem("pm_launcher", JSON.stringify({ key: asked.get("k"), state: asked.get("s") }));
history.replaceState(null, "", location.pathname);

chrome("");

const bytes = text => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const text = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function closed(key, words) {
  const imported = await crypto.subtle.importKey("spki", bytes(key), { name: "RSA-OAEP", hash: "SHA-256" }, false, ["encrypt"]);
  return text(await crypto.subtle.encrypt({ name: "RSA-OAEP" }, imported, new TextEncoder().encode(words)));
}

function show(html, error = false) {
  app.innerHTML = `<div class="notice box${error ? " error" : ""}"><h1 class="page-title">${esc(t("ll_title"))}</h1>${html}</div>`;
}

(async () => {
  let launcher = null;
  try { launcher = JSON.parse(session.getItem("pm_launcher") || "null"); } catch {}
  if (!launcher || !/^[A-Za-z0-9_-]{300,800}$/.test(launcher.key) || !/^[A-Za-z0-9_-]{16,64}$/.test(launcher.state)) return show(`<p>${esc(t("ll_wrong"))}</p>`, true);
  if (!auth.user || !auth.token) {
    show(`<p>${esc(t("ll_why"))}</p><p class="muted">${esc(t("loginWhy"))}</p><p><button class="btn primary" id="login">${esc(t("login"))}</button></p>`);
    app.querySelector("#login").onclick = () => auth.login();
    return;
  }
  try {
    const sent = await closed(launcher.key, JSON.stringify({ t: auth.token, u: auth.user.login }));
    // Named with its package: no other app on the phone is asked.
    const back = `intent://github-login?s=${launcher.state}&d=${sent}#Intent;scheme=pojarush;package=${PACKAGE};end`;
    show(`<p>${esc(t("ll_done", { login: auth.user.login }))}</p><p class="muted">${esc(t("ll_why"))}</p><p><a class="btn primary" href="${esc(back)}">${esc(t("ll_open"))}</a></p>`);
  } catch {
    show(`<p>${esc(t("ll_wrong"))}</p>`, true);
  }
})();
