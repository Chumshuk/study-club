(() => {
  "use strict";
  const API = "https://shrill-cell-623cstudy-proxy.orynbasarramazan01.workers.dev";
  const LS = localStorage;
  const DATA_KEYS = ["wk_chats", "wk_notes"];
  const ALL_KEYS = ["wk_chats", "wk_notes", "wk_token", "wk_user", "wk_rev", "wk_dirty", "wk_owner"];

  const _fetch = window.fetch.bind(window);
  const _set = Storage.prototype.setItem;
  const _rem = Storage.prototype.removeItem;
  const _clr = Storage.prototype.clear;
  const rawSet = (k, v) => _set.call(LS, k, v);

  let token = LS.getItem("wk_token") || "";
  let applying = false, timer = 0;

  const hdr = json => Object.assign(json ? { "Content-Type": "application/json" } : {}, token ? { Authorization: "Bearer " + token } : {});

  /* ---------- перехват fetch: добавляем токен ко всем запросам к воркеру ---------- */
  window.fetch = (input, init) => {
    const url = typeof input === "string" ? input : (input && input.url) || "";
    if (!url.startsWith(API)) return _fetch(input, init);
    init = Object.assign({}, init);
    const h = init.headers instanceof Headers ? Object.fromEntries(init.headers.entries()) : Object.assign({}, init.headers);
    if (token) h.Authorization = "Bearer " + token;
    init.headers = h;
    return _fetch(input, init).then(r => {
      if (r.status === 401) expired();
      return r;
    });
  };

  /* ---------- перехват localStorage: автосохранение на сервер ---------- */
  Storage.prototype.setItem = function (k, v) {
    _set.call(this, k, v);
    if (this === LS && DATA_KEYS.includes(k)) changed();
  };
  Storage.prototype.removeItem = function (k) {
    _rem.call(this, k);
    if (this === LS && DATA_KEYS.includes(k)) changed();
  };
  Storage.prototype.clear = function () {
    if (this !== LS) return _clr.call(this);
    const keep = ["wk_token", "wk_user", "wk_owner"].map(k => [k, LS.getItem(k)]);
    _clr.call(this);
    keep.forEach(([k, v]) => v !== null && rawSet(k, v));
    changed();
  };

  function changed() {
    if (!token || applying) return;
    rawSet("wk_dirty", "1");
    clearTimeout(timer);
    timer = setTimeout(() => push(), 1500);
  }

  async function push(keep) {
    if (!token) return true;
    try {
      const r = await _fetch(API + "/data", {
        method: "PUT", keepalive: !!keep, headers: hdr(true),
        body: JSON.stringify({ chats: LS.getItem("wk_chats") || "[]", notes: LS.getItem("wk_notes") || "[]" })
      });
      if (r.status === 401) { expired(); return false; }
      const d = await r.json().catch(() => ({}));
      if (r.ok) { rawSet("wk_rev", String(d.rev)); _rem.call(LS, "wk_dirty"); return true; }
      note(d.error || "Не удалось сохранить историю");
    } catch (e) {}
    return false;
  }

  async function getServer() {
    try {
      const r = await _fetch(API + "/data", { headers: hdr() });
      if (r.status === 401) { expired(); return null; }
      return r.ok ? await r.json() : null;
    } catch (e) { return null; }
  }

  function merge(srv, loc) {
    if (!loc) return srv;
    if (!srv) return loc;
    try {
      const s = JSON.parse(srv), l = JSON.parse(loc);
      if (!Array.isArray(s) || !Array.isArray(l)) return loc;
      if (!l.length) return srv;
      if (!s.length) return loc;
      const ok = a => a.every(x => x && x.id !== undefined);
      if (!ok(s) || !ok(l)) return loc;
      const map = new Map(s.map(x => [x.id, x]));
      l.forEach(x => map.set(x.id, x));
      return JSON.stringify([...map.values()]);
    } catch (e) { return loc; }
  }

  function expired() {
    if (!token) return;
    token = "";
    _rem.call(LS, "wk_token");
    note("Сессия истекла — войди снова");
    openModal("login");
  }

  async function logout() {
    await push();
    try { await _fetch(API + "/auth/logout", { method: "POST", headers: hdr() }); } catch (e) {}
    ALL_KEYS.forEach(k => _rem.call(LS, k));
    location.reload();
  }

  async function afterAuth(res) {
    token = res.token;
    rawSet("wk_token", token);
    const owner = LS.getItem("wk_owner");
    const keepLocal = !owner || owner.toLowerCase() === res.username.toLowerCase();
    if (!keepLocal) { _rem.call(LS, "wk_chats"); _rem.call(LS, "wk_notes"); }
    rawSet("wk_user", res.username);
    rawSet("wk_owner", res.username);
    const srv = await getServer();
    if (srv) {
      applying = true;
      rawSet("wk_chats", merge(srv.chats, LS.getItem("wk_chats")));
      rawSet("wk_notes", merge(srv.notes, LS.getItem("wk_notes")));
      applying = false;
      await push();
    }
    location.reload();
  }

  async function init() {
    buildUI();
    if (!token) { openModal("login"); return; }
    refreshChip();
    const srv = await getServer();
    if (!srv) return;
    const lc = LS.getItem("wk_chats"), ln = LS.getItem("wk_notes");
    if (LS.getItem("wk_dirty") === "1") {
      const mc = merge(srv.chats, lc), mn = merge(srv.notes, ln);
      const diff = mc !== lc || mn !== ln;
      applying = true; rawSet("wk_chats", mc); rawSet("wk_notes", mn); applying = false;
      await push();
      if (diff) location.reload();
    } else if (String(srv.rev) !== LS.getItem("wk_rev")) {
      const diff = srv.chats !== (lc || "[]") || srv.notes !== (ln || "[]");
      applying = true; rawSet("wk_chats", srv.chats); rawSet("wk_notes", srv.notes); applying = false;
      rawSet("wk_rev", String(srv.rev));
      if (diff) location.reload();
    }
  }

  addEventListener("pagehide", () => { if (token && LS.getItem("wk_dirty") === "1") push(true); });

  /* ---------- интерфейс ---------- */
  let overlay, chip, mode = "login";

  function note(msg) {
    const d = document.createElement("div");
    d.className = "wkA-toast"; d.textContent = msg;
    document.body.appendChild(d);
    requestAnimationFrame(() => d.classList.add("show"));
    setTimeout(() => { d.classList.remove("show"); setTimeout(() => d.remove(), 400); }, 3200);
  }

  function buildUI() {
    const st = document.createElement("style");
    st.textContent = `
.wkA-ov{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(20,15,25,.45);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);opacity:0;transition:opacity .35s ease}
.wkA-ov.open{display:flex}.wkA-ov.show{opacity:1}
.wkA-card{width:100%;max-width:380px;background:#fff;color:#2a2230;border-radius:24px;padding:30px 28px 26px;box-shadow:0 30px 80px rgba(0,0,0,.25);transform:translateY(18px) scale(.97);transition:transform .45s cubic-bezier(.2,.9,.3,1.2);font-family:Inter,system-ui,sans-serif}
.wkA-ov.show .wkA-card{transform:none}
[data-theme="dark"] .wkA-card{background:#211e26;color:#f1ecf5}
.wkA-ava{width:72px;height:72px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 14px;box-shadow:0 6px 20px rgba(232,112,154,.35);background:#fde6ee}
.wkA-card h2{margin:0 0 4px;text-align:center;font-size:22px;font-weight:700}
.wkA-sub{margin:0 0 18px;text-align:center;font-size:14px;opacity:.65}
.wkA-tabs{display:flex;background:rgba(128,128,128,.14);border-radius:999px;padding:4px;margin-bottom:16px}
.wkA-tabs button{flex:1;border:0;background:none;color:inherit;font:inherit;font-size:14px;font-weight:600;padding:9px;border-radius:999px;cursor:pointer;transition:all .25s}
.wkA-tabs button.on{background:var(--accent,#e8709a);color:#fff;box-shadow:0 4px 12px rgba(232,112,154,.4)}
.wkA-card input{width:100%;box-sizing:border-box;margin-bottom:10px;padding:13px 16px;border-radius:999px;border:1.5px solid rgba(128,128,128,.28);background:transparent;color:inherit;font:inherit;font-size:15px;outline:none;transition:border-color .2s,box-shadow .2s}
.wkA-card input:focus{border-color:var(--accent,#e8709a);box-shadow:0 0 0 4px rgba(232,112,154,.18)}
.wkA-err{min-height:18px;margin:2px 4px 8px;color:#e5484d;font-size:13px;text-align:center}
.wkA-go{width:100%;border:0;padding:13px;border-radius:999px;background:var(--accent,#e8709a);color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer;transition:transform .15s,opacity .2s,box-shadow .2s;box-shadow:0 8px 20px rgba(232,112,154,.35)}
.wkA-go:hover{transform:translateY(-1px)}.wkA-go:active{transform:scale(.98)}.wkA-go:disabled{opacity:.6;cursor:wait}
.wkA-chip{position:fixed;top:14px;right:16px;z-index:900;display:none;align-items:center;gap:8px;padding:5px 6px 5px 5px;border-radius:999px;background:rgba(255,255,255,.85);backdrop-filter:blur(8px);border:1px solid rgba(128,128,128,.2);box-shadow:0 4px 16px rgba(0,0,0,.08);font:600 13px Inter,system-ui,sans-serif;color:#2a2230}
[data-theme="dark"] .wkA-chip{background:rgba(40,36,46,.85);color:#f1ecf5}
.wkA-chip.on{display:flex}
.wkA-chip i{width:28px;height:28px;border-radius:50%;background:var(--accent,#e8709a);color:#fff;display:grid;place-items:center;font-style:normal;text-transform:uppercase}
.wkA-chip b{font-weight:600;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wkA-chip button{border:0;background:rgba(128,128,128,.15);color:inherit;font:inherit;padding:6px 12px;border-radius:999px;cursor:pointer;transition:background .2s}
.wkA-chip button:hover{background:rgba(232,112,154,.28)}
.wkA-toast{position:fixed;left:50%;bottom:28px;z-index:10001;transform:translate(-50%,20px);opacity:0;background:#2a2230;color:#fff;padding:11px 20px;border-radius:999px;font:500 14px Inter,system-ui,sans-serif;transition:all .4s;pointer-events:none}
.wkA-toast.show{opacity:1;transform:translate(-50%,0)}
@media(max-width:820px){.wkA-chip{top:10px;right:10px}.wkA-chip b{display:none}}`;
    document.head.appendChild(st);

    overlay = document.createElement("div");
    overlay.className = "wkA-ov";
    overlay.innerHTML = `
<form class="wkA-card" autocomplete="on">
  <img class="wkA-ava" alt="" src="avatar.png" onerror="this.style.display='none'">
  <h2>Добро пожаловать 🌸</h2>
  <p class="wkA-sub">Войди, чтобы твоя история сохранялась</p>
  <div class="wkA-tabs"><button type="button" data-m="login" class="on">Войти</button><button type="button" data-m="register">Регистрация</button></div>
  <input name="username" placeholder="Ник (латиница, цифры)" autocomplete="username" maxlength="20" required>
  <input name="password" type="password" placeholder="Пароль (от 6 символов)" autocomplete="current-password" maxlength="100" required>
  <input name="password2" type="password" placeholder="Повтори пароль" autocomplete="new-password" maxlength="100" style="display:none">
  <div class="wkA-err"></div>
  <button class="wkA-go" type="submit">Войти</button>
</form>`;
    document.body.appendChild(overlay);

    chip = document.createElement("div");
    chip.className = "wkA-chip";
    chip.innerHTML = `<i></i><b></b><button type="button">Выйти</button>`;
    chip.querySelector("button").onclick = () => { if (confirm("Выйти из аккаунта?")) logout(); };
    document.body.appendChild(chip);

    const form = overlay.querySelector("form");
    overlay.querySelectorAll(".wkA-tabs button").forEach(b => b.onclick = () => setMode(b.dataset.m));
    form.onsubmit = async e => {
      e.preventDefault();
      const err = form.querySelector(".wkA-err"), go = form.querySelector(".wkA-go");
      err.textContent = "";
      const username = form.username.value.trim(), password = form.password.value;
      if (mode === "register" && password !== form.password2.value) { err.textContent = "Пароли не совпадают"; return; }
      go.disabled = true; const old = go.textContent; go.textContent = "Секунду…";
      try {
        const r = await _fetch(API + "/auth/" + mode, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password })
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) { err.textContent = d.error || "Ошибка, попробуй позже"; go.disabled = false; go.textContent = old; return; }
        go.textContent = "Готово ✨";
        await afterAuth(d);
      } catch (x) {
        err.textContent = "Ошибка сети. Проверь интернет";
        go.disabled = false; go.textContent = old;
      }
    };
  }

  function setMode(m) {
    mode = m;
    const f = overlay.querySelector("form");
    overlay.querySelectorAll(".wkA-tabs button").forEach(b => b.classList.toggle("on", b.dataset.m === m));
    f.password2.style.display = m === "register" ? "" : "none";
    f.password2.required = m === "register";
    f.password.autocomplete = m === "register" ? "new-password" : "current-password";
    f.querySelector(".wkA-go").textContent = m === "register" ? "Создать аккаунт" : "Войти";
    f.querySelector(".wkA-sub").textContent = m === "register" ? "Придумай ник и пароль — почта не нужна" : "Войди, чтобы твоя история сохранялась";
    f.querySelector(".wkA-err").textContent = "";
  }

  function openModal(m) {
    if (!overlay) return;
    setMode(m || "login");
    chip.classList.remove("on");
    overlay.classList.add("open");
    requestAnimationFrame(() => overlay.classList.add("show"));
    setTimeout(() => overlay.querySelector("input").focus(), 200);
  }

  function refreshChip() {
    const u = LS.getItem("wk_user") || "?";
    chip.querySelector("i").textContent = u[0];
    chip.querySelector("b").textContent = u;
    chip.classList.add("on");
  }

  if (document.readyState === "loading") addEventListener("DOMContentLoaded", init);
  else init();
})();
