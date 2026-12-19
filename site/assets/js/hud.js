import { ICONS, auth, avatarUrl, chrome, config, creator, esc, fmtAgo, fmtNumber, fmtSize, loadHuds, markdown, profileHref, sheet, t } from "./core.js";
import { sendPR, stepsView } from "./form.js";

chrome("");
const app = document.getElementById("app");
const id = new URLSearchParams(location.search).get("id") || "";

function lightbox(src) {
  const back = document.createElement("div");
  back.className = "lightbox";
  back.innerHTML = `<button type="button" aria-label="${esc(t("close"))}">${ICONS.close}</button><img src="${esc(src)}" alt="">`;
  const close = () => { back.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = e => { if (e.key === "Escape") close(); };
  back.addEventListener("click", close);
  document.addEventListener("keydown", onKey);
  document.body.append(back);
  back.querySelector("button").focus();
}

function fileLink(label, f, name) {
  return `<a class="btn primary" href="${esc(f.url || `${f.path}?v=${f.sha256.slice(0, 10)}`)}" download="${esc(name)}">${ICONS.download}<span>${esc(label)} · ${esc(fmtSize(f.size))}</span></a>`;
}

function downloadSheet(h) {
  const links = [fileLink(t("hud_dlControls"), h.files.controls, `${h.id}.json`)];
  if (h.files.icons) links.push(fileLink(t("hud_dlIcons"), h.files.icons, `${h.id}-icons.zip`));
  const dl = sheet(`<h2>${esc(t("hud_dlTitle", { name: h.name }))}</h2><p>${esc(t("hud_dlHint"))}</p>${links.join("")}
    <button class="btn" data-a="close">${esc(t("close"))}</button>`);
  dl.el.querySelector('[data-a="close"]').onclick = dl.close;
}

function confirmDelete(h, cfg) {
  const ask = sheet(`<h2>${esc(t("hud_delete"))}</h2>
    <p>${esc(t("hud_confirmDelete", { name: h.name, id: h.id }))}</p>
    <input class="input" id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(h.id)}">
    <button class="btn bad" data-a="do" disabled>${esc(t("edit_confirmDo"))}</button>
    <button class="btn" data-a="cancel">${esc(t("edit_cancel"))}</button>`);
  const typed = ask.el.querySelector("#typed");
  const go = ask.el.querySelector('[data-a="do"]');
  typed.oninput = () => { go.disabled = typed.value.trim() !== h.id; };
  ask.el.querySelector('[data-a="cancel"]').onclick = ask.close;
  go.onclick = async () => {
    ask.close();
    const mark = stepsView(app, t("hud_delete"), "edit_step_delete");
    await sendPR(app, cfg, {
      root: "huds",
      id: h.id,
      title: `Delete HUD ${h.name}`,
      message: `Delete HUD ${h.id}`,
      files: [["meta.json", new TextEncoder().encode(JSON.stringify({ delete: true }) + "\n").buffer]],
      mark,
      wait: false,
      again: `<a class="btn" href="hud.html?id=${encodeURIComponent(h.id)}">${esc(t("close"))}</a>`,
      onDone: () => `<div class="notice box"><p>${esc(t("hud_deleted"))}</p><div class="mod-actions"><a class="btn primary" href="huds.html">${esc(t("kind_huds"))}</a></div></div>`
    });
  };
}

function launcherChips(h, cfg) {
  const list = (h.launchers || []).map(id => (cfg.launchers || []).find(l => l.id === id)).filter(Boolean);
  return list.length ? `<div class="l-chips" aria-label="${esc(t("hud_launchers"))}"><span class="muted">${esc(t("hud_launchers"))}</span>
    ${list.map(l => `<span class="l-chip"><img src="${esc(l.icon)}" alt="">${esc(l.name)}</span>`).join("")}</div>` : "";
}

function render(h, cfg) {
  const who = creator(h);
  const me = auth.user?.login?.toLowerCase();
  const owns = Boolean(me) && h.owners.some(o => o.toLowerCase() === me);
  document.title = `${h.name} · Pojarush HUDs`;
  app.innerHTML = `
    <div class="hud-cover"><img src="${esc(h.previews[0])}" alt="" data-src="${esc(h.previews[0])}"></div>
    <h1 class="hud-name">${esc(h.name)}</h1>
    <p class="hud-summary">${esc(h.summary)}</p>
    <div class="mod-bar">
      <button type="button" class="btn primary big" id="dl">${ICONS.download}<span>${esc(t("hud_download"))}</span></button>
    </div>
    <div class="mod-stats"><span class="stat">${ICONS.download}${esc(t("downloads", { n: fmtNumber(h.downloads || 0) }))}</span><span class="dotsep"></span><span class="stat">${ICONS.clock}${esc(t("updatedAgo", { t: fmtAgo(h.updated) }))}</span></div>
    ${who ? `<a class="creator" href="${esc(profileHref(who))}">
      <img class="avatar-m" src="${esc(avatarUrl(who, 96))}" alt="">
      <span><small>${esc(t("creator"))}</small><strong>${esc(who)}</strong></span></a>` : ""}
    ${launcherChips(h, cfg)}
    ${h.description ? `<section class="panel md">${markdown(h.description)}</section>` : ""}
    ${h.previews.length > 1 ? `<section class="panel"><h3>${esc(t("hud_images"))}</h3>
      <div class="g-view">${h.previews.map(p => `<button type="button" class="g-thumb" data-src="${esc(p)}"><img src="${esc(p)}" alt="" loading="lazy"></button>`).join("")}</div></section>` : ""}
    ${owns ? `<div class="mod-actions">
      <a class="btn" href="upload-hud.html?id=${encodeURIComponent(h.id)}">${esc(t("hud_update"))}</a>
      <button type="button" class="btn bad" id="del">${esc(t("hud_delete"))}</button></div>` : ""}`;
  app.querySelector("#dl").onclick = () => downloadSheet(h);
  app.querySelectorAll("[data-src]").forEach(el => el.addEventListener("click", () => lightbox(el.dataset.src)));
  app.querySelector("#del")?.addEventListener("click", () => confirmDelete(h, cfg));
}

(async () => {
  try {
    const [cfg, huds] = await Promise.all([config(), loadHuds()]);
    const h = huds.find(x => x.id === id);
    if (!h) {
      app.innerHTML = `<div class="notice box">${esc(t("hud_notFound"))}<p class="muted">${esc(t("hud_notFoundWait"))}</p><p><a class="btn" href="huds.html">${esc(t("kind_huds"))}</a></p></div>`;
      return;
    }
    render(h, cfg);
  } catch {
    app.innerHTML = `<div class="notice box error">${esc(t("loadError"))}</div>`;
  }
})();
