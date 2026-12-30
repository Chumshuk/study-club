"use strict";

/* ================= НАСТРОЙКИ ================= */
const WORKER_URL  = "https://shrill-cell-623cstudy-proxy.orynbasarramazan01.workers.dev";
const DISCORD_URL = "";          // вставь ссылку на свой Discord-сервер или оставь пустой (пункт скроется)
const AVATAR      = "avatar.png"; // файл аватара в репозитории
const MAX_CHATS   = 60;
/* ============================================= */

const FALLBACK = "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd6e4"/><stop offset="1" stop-color="#f08fb0"/></linearGradient></defs><circle cx="60" cy="60" r="60" fill="url(#g)"/><text x="60" y="80" font-size="58" text-anchor="middle">🌸</text></svg>`
);

/* ---------- Переводы ---------- */
const I18N = {
  ru: {
    newChat:"Новый чат", search:"Поиск по чатам", notes:"Заметки", discord:"Наш Discord", langName:"Русский",
    hint:"Чаты и заметки сохраняются только в вашем браузере.", export:"Скачать чат", clearAll:"Очистить данные",
    heroTitle:"Что вы хотите изучить?",
    heroText:"Waguri Study Club помогает учиться по любому школьному предмету: задайте вопрос и получите понятное объяснение, а когда захотите — тест или карточки.",
    ph:"Спросите что угодно", recent:"Недавние", toggleSidebar:"Панель", attach:"Прикрепить изображение", send:"Отправить",
    notesTitle:"Заметки", notesPh:"Новая заметка…", add:"Добавить",
    noNotes:"Здесь пока пусто. Сохраняйте полезные объяснения кнопкой-закладкой под ответом.",
    searchPh:"Поиск по чатам…", noResults:"Ничего не найдено",
    copy:"Копировать", toNote:"В заметки", regen:"Ответить заново", saved:"Сохранено в заметки", copied:"Скопировано",
    errNet:"Не удалось связаться с сервером. Проверьте интернет.",
    errRate:"Слишком много запросов. Подождите минуту (или дневной лимит бесплатной модели исчерпан).",
    errAuth:"Сервер отклонил запрос (проверьте ключ и ALLOWED_ORIGIN в Cloudflare).",
    errModel:"Модель сейчас недоступна. Попробуйте позже.",
    errFormat:"Не удалось составить материал в нужном формате. Попробуйте ещё раз.",
    errGeneric:"Модель не ответила", retry:"Повторить",
    qaQuiz:"📝 Тест", qaCards:"🃏 Карточки", qaSimpler:"🔎 Проще", qaExample:"💡 Пример",
    qaQuizText:"Составь тест по этой теме", qaCardsText:"Сделай карточки по этой теме",
    qaSimplerText:"Объясни проще, как будто мне 10 лет", qaExampleText:"Приведи пример",
    quizWord:"Тест", cardsWord:"Карточки", question:"Вопрос", answer:"Ответ", next:"Далее", finish:"Результат",
    again:"Пройти заново", shuffle:"Перемешать", flipHint:"Нажмите на карточку, чтобы перевернуть",
    resGreat:"Отлично! Каоруко гордится тобой 🌸", resGood:"Хорошо! Ещё чуть-чуть — и будет идеально",
    resTry:"Ничего страшного, давай разберём тему ещё раз вместе",
    image:"изображение", describeImg:"Что на этом изображении? Помоги разобраться.",
    disclaimer:"В ответах бывают ошибки. Проверяйте важное.", privacy:"Конфиденциальность",
    privacyTitle:"Конфиденциальность",
    privacyBody:"Это неофициальный фан-проект. Ответы генерирует ИИ-модель через OpenRouter.\nБесплатные модели могут записывать запросы для улучшения сервисов, поэтому не отправляйте личные данные, пароли и фотографии людей.\nЧаты и заметки хранятся только в вашем браузере и нигде больше не сохраняются.",
    close:"Закрыть", del:"Удалить", confirmClear:"Удалить все чаты и заметки из этого браузера?",
    exportEmpty:"Сначала начните чат", you:"Вы", untitled:"Без названия",
    chips:["Почему производная x² равна 2x?","Объясни фотосинтез простыми словами","Как решать квадратные уравнения?","Чем Present Simple отличается от Present Continuous?"]
  },
  en: {
    newChat:"New chat", search:"Search chats", notes:"Notes", discord:"Our Discord", langName:"English",
    hint:"Chats and notes are stored only in your browser.", export:"Download chat", clearAll:"Clear data",
    heroTitle:"What do you want to learn?",
    heroText:"Waguri Study Club helps you study any school subject: ask a question and get a clear explanation, and whenever you like — a quiz or flashcards.",
    ph:"Ask anything", recent:"Recent", toggleSidebar:"Sidebar", attach:"Attach an image", send:"Send",
    notesTitle:"Notes", notesPh:"New note…", add:"Add",
    noNotes:"Nothing here yet. Save useful explanations with the bookmark button under an answer.",
    searchPh:"Search chats…", noResults:"Nothing found",
    copy:"Copy", toNote:"Save to notes", regen:"Regenerate", saved:"Saved to notes", copied:"Copied",
    errNet:"Couldn't reach the server. Check your connection.",
    errRate:"Too many requests. Wait a minute (or the free model's daily limit is used up).",
    errAuth:"The server rejected the request (check the key and ALLOWED_ORIGIN in Cloudflare).",
    errModel:"The model is unavailable right now. Try again later.",
    errFormat:"Couldn't build the material in the right format. Please try again.",
    errGeneric:"The model didn't answer", retry:"Retry",
    qaQuiz:"📝 Quiz", qaCards:"🃏 Flashcards", qaSimpler:"🔎 Simpler", qaExample:"💡 Example",
    qaQuizText:"Make a quiz on this topic", qaCardsText:"Make flashcards on this topic",
    qaSimplerText:"Explain it more simply, like I'm 10", qaExampleText:"Give me an example",
    quizWord:"Quiz", cardsWord:"Flashcards", question:"Question", answer:"Answer", next:"Next", finish:"Result",
    again:"Try again", shuffle:"Shuffle", flipHint:"Tap the card to flip it",
    resGreat:"Excellent! Kaoruko is proud of you 🌸", resGood:"Good! Just a little more and it's perfect",
    resTry:"No worries, let's go over the topic together once more",
    image:"image", describeImg:"What is in this image? Help me understand it.",
    disclaimer:"Answers may contain mistakes. Check important facts.", privacy:"Privacy",
    privacyTitle:"Privacy",
    privacyBody:"This is an unofficial fan project. Answers are generated by an AI model via OpenRouter.\nFree models may log requests to improve their services, so don't send personal data, passwords or photos of people.\nChats and notes are stored only in your browser and nowhere else.",
    close:"Close", del:"Delete", confirmClear:"Delete all chats and notes from this browser?",
    exportEmpty:"Start a chat first", you:"You", untitled:"Untitled",
    chips:["Why is the derivative of x² equal to 2x?","Explain photosynthesis in simple words","How do I solve quadratic equations?","What's the difference between Present Simple and Present Continuous?"]
  }
};
const QUIZ_PROMPT = {
  ru:`Составь тест из 5 вопросов с 4 вариантами ответа по теме нашего разговора. Верни ТОЛЬКО валидный JSON, без markdown и без пояснений вокруг, строго в формате: {"title":"название теста","questions":[{"q":"вопрос","options":["вариант","вариант","вариант","вариант"],"answer":0,"explain":"короткое объяснение правильного ответа"}]}. Поле "answer" — номер правильного варианта (начиная с 0). НЕ используй LaTeX и обратные слэши: формулы пиши обычным текстом или символами (x², √, π, ½). Пиши на русском.`,
  en:`Make a 5-question multiple-choice quiz (4 options each) about the topic of our conversation. Return ONLY valid JSON, no markdown and no text around it, strictly in this format: {"title":"quiz title","questions":[{"q":"question","options":["option","option","option","option"],"answer":0,"explain":"short explanation of the correct answer"}]}. "answer" is the index of the correct option (starting at 0). Do NOT use LaTeX or backslashes: write formulas in plain text or symbols (x², √, π, ½). Write in English.`
};
const CARDS_PROMPT = {
  ru:`Сделай 8 учебных карточек по теме нашего разговора. Верни ТОЛЬКО валидный JSON, без markdown и без пояснений вокруг, строго в формате: {"title":"название набора","cards":[{"front":"вопрос или термин","back":"краткий ответ или определение"}]}. НЕ используй LaTeX и обратные слэши: формулы пиши обычным текстом или символами (x², √, π). Пиши на русском.`,
  en:`Make 8 study flashcards about the topic of our conversation. Return ONLY valid JSON, no markdown and no text around it, strictly in this format: {"title":"set title","cards":[{"front":"question or term","back":"short answer or definition"}]}. Do NOT use LaTeX or backslashes: write formulas in plain text or symbols (x², √, π). Write in English.`
};

/* ---------- Утилиты ---------- */
const $  = (s, r = document) => r.querySelector(s);
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = () => matchMedia("(max-width: 820px)").matches;
function el(tag, cls, text){ const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

const ICONS = {
  edit:'<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.4 2.6a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z"/>',
  search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  notes:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  sidebar:'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
  globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  clip:'<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  arrowUp:'<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  copy:'<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  bookmark:'<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  refresh:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  trash:'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  discord:'<path d="M9 12h.01M15 12h.01"/><path d="M7.5 7.5c3-1 6-1 9 0 1.5 2.5 2.5 5 3 8-1.5 1.2-3 1.8-4.5 2l-1-2c-2 .5-4 .5-6 0l-1 2c-1.5-.2-3-.8-4.5-2 .5-3 1.5-5.5 3-8z"/>',
  left:'<path d="m15 18-6-6 6-6"/>',
  right:'<path d="m9 18 6-6-6-6"/>'
};
const icon = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ""}</svg>`;

/* ---------- Состояние ---------- */
const state = {
  chats: store.get("wk_chats", []),
  notes: store.get("wk_notes", []),
  lang: store.get("wk_lang", "ru"),
  current: null, view: "chat", busy: false, pendingImg: null
};
const t = k => (I18N[state.lang] && I18N[state.lang][k]) ?? I18N.ru[k] ?? k;

const els = {};
["app","sidebar","scrim","collapseBtn","openSidebar","newChatBtn","newChatTop","searchBtn","notesBtn","chatList",
 "discordLink","langBtn","langName","exportBtn","clearBtn","chatView","notesView","scroll","messages","hero","heroAva",
 "chips","form","input","sendBtn","attachBtn","file","preview","previewImg","previewDel","themeBtn","privacyBtn",
 "searchModal","searchInput","searchResults","infoModal","infoTitle","infoBody","infoClose","noteForm","noteInput",
 "notesList","toast","petals"].forEach(id => els[id] = document.getElementById(id));

const currentChat = () => state.chats.find(c => c.id === state.current) || null;
function saveChats(){
  state.chats.sort((a, b) => b.updated - a.updated);
  state.chats = state.chats.slice(0, MAX_CHATS);
  store.set("wk_chats", state.chats.map(c => ({ ...c, messages: c.messages.map(({ img, ...m }) => m) })));
}
const saveNotes = () => store.set("wk_notes", state.notes);

/* ---------- Markdown + формулы ---------- */
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

function inline(s){
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  s = s.replace(/\*\*(.+?)\*\*|__(.+?)__/g, (_, a, b) => `<b>${a || b}</b>`);
  s = s.replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![*\w])/g, "$1<i>$2</i>");
  s = s.replace(/~~(.+?)~~/g, "<s>$1</s>");
  return s;
}

function md(src){
  const stash = [];
  const keep = h => { stash.push(h); return "\u0000" + (stash.length - 1) + "\u0000"; };
  src = String(src).replace(/\r/g, "");

  src = src.replace(/```[^\n]*\n?([\s\S]*?)(```|$)/g, (_, c) => keep(`<pre><code>${esc(c.replace(/\n$/, ""))}</code></pre>`));
  src = src.replace(/`([^`\n]+)`/g, (_, c) => keep(`<code>${esc(c)}</code>`));

  const mk = (tex, disp) => keep(`<span class="math${disp ? " display" : ""}" data-d="${disp ? 1 : 0}" data-tex="${esc(tex)}">${esc(tex)}</span>`);
  src = src
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, x) => mk(x.trim(), true))
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, x) => mk(x.trim(), true))
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, x) => mk(x.trim(), false))
    .replace(/(?<![\\$\w])\$(?![\s$])([^$\n]+?)(?<![\s\\])\$(?![\d$])/g, (_, x) => mk(x.trim(), false));

  const lines = src.split("\n"); const out = []; let i = 0;
  const isUl = l => /^\s*[-*+]\s+/.test(l);
  const isOl = l => /^\s*\d+[.)]\s+/.test(l);
  const isHr = l => /^\s*([-*_])(\s*\1){2,}\s*$/.test(l);
  const isStart = l => /^#{1,4}\s/.test(l) || isHr(l) || isUl(l) || isOl(l) || /^\s*>/.test(l);
  const isTbl = (a, b) => a && b && a.includes("|") && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(b);

  while (i < lines.length){
    const l = lines[i]; let m;
    if (!l.trim()){ i++; continue; }
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))){ const n = Math.min(m[1].length + 1, 5); out.push(`<h${n}>${inline(m[2])}</h${n}>`); i++; continue; }
    if (isHr(l)){ out.push("<hr>"); i++; continue; }
    if (/^\s*\u0000\d+\u0000\s*$/.test(l)){ out.push(l.trim()); i++; continue; }
    if (/^\s*>/.test(l)){
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])){ buf.push(lines[i].replace(/^\s*>\s?/, "")); i++; }
      out.push(`<blockquote>${inline(buf.join("\n")).replace(/\n/g, "<br>")}</blockquote>`); continue;
    }
    if (isUl(l) || isOl(l)){
      const ord = isOl(l); const startN = ord ? parseInt(l.match(/^\s*(\d+)/)[1], 10) : 1; const items = [];
      while (i < lines.length){
        const ln = lines[i];
        if (!ln.trim()){
          let j = i + 1; while (j < lines.length && !lines[j].trim()) j++;
          if (j < lines.length && (isUl(lines[j]) || isOl(lines[j]))){ i = j; continue; }
          break;
        }
        const mm = ln.match(/^(\s*)(?:[-*+]|\d+[.)])\s+(.*)$/);
        if (mm) items.push({ lvl: mm[1].length >= 2 ? 1 : 0, text: mm[2] });
        else if (/^\s{2,}\S/.test(ln) && items.length) items[items.length - 1].text += " " + ln.trim();
        else break;
        i++;
      }
      const tag = ord ? "ol" : "ul";
      out.push(`<${tag}${ord && startN !== 1 ? ` start="${startN}"` : ""}>` + items.map(it => `<li class="l${it.lvl}">${inline(it.text)}</li>`).join("") + `</${tag}>`);
      continue;
    }
    if (isTbl(l, lines[i + 1])){
      const split = r => r.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());
      const head = split(l); i += 2; const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")){ rows.push(split(lines[i])); i++; }
      out.push(`<div class="tbl"><table><thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    const buf = [l]; i++;
    while (i < lines.length && lines[i].trim() && !isStart(lines[i]) && !isTbl(lines[i], lines[i + 1]) && !/^\s*\u0000\d+\u0000\s*$/.test(lines[i])){ buf.push(lines[i]); i++; }
    out.push(`<p>${inline(buf.join("\n")).replace(/\n/g, "<br>")}</p>`);
  }
  return out.join("").replace(/\u0000(\d+)\u0000/g, (_, n) => stash[+n]);
}

function renderMath(root){
  if (!window.katex) return;
  root.querySelectorAll(".math:not([data-done])").forEach(n => {
    try { katex.render(n.dataset.tex, n, { displayMode: n.dataset.d === "1", throwOnError: false, strict: false }); n.dataset.done = "1"; } catch {}
  });
}
function setMd(node, text){ node.innerHTML = md(String(text ?? "")); renderMath(node); }

/* ---------- Интерфейс: общие функции ---------- */
function avatarImg(cls){
  const i = new Image(); i.className = cls; i.alt = "";
  i.onerror = () => { i.onerror = null; i.src = FALLBACK; };
  i.src = AVATAR; return i;
}
let toastTimer;
function toast(msg){
  els.toast.textContent = msg; els.toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => els.toast.classList.remove("show"), 1900);
}
function scrollBottom(force){
  const s = els.scroll; const near = s.scrollHeight - s.scrollTop - s.clientHeight < 220;
  if (force || near) s.scrollTo({ top: s.scrollHeight, behavior: force && !reduced ? "smooth" : "auto" });
}
function autosize(){ els.input.style.height = "auto"; els.input.style.height = Math.min(els.input.scrollHeight, 200) + "px"; }
const canSend = () => !!(els.input.value.trim() || state.pendingImg);
function setBusy(b){
  state.busy = b; els.sendBtn.disabled = b || !canSend(); els.form.classList.toggle("busy", b);
}

function applyI18n(){
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach(n => n.textContent = t(n.dataset.i18n));
  document.querySelectorAll("[data-i18n-ph]").forEach(n => n.placeholder = t(n.dataset.i18nPh));
  document.querySelectorAll("[data-i18n-title]").forEach(n => { n.title = t(n.dataset.i18nTitle); n.setAttribute("aria-label", t(n.dataset.i18nTitle)); });
  els.langName.textContent = t("langName");
  renderChips(); renderChatList(); renderChat();
  if (state.view === "notes") renderNotes();
}

function renderChips(){
  els.chips.innerHTML = "";
  t("chips").slice(0, 3).forEach((txt, i) => {
    const b = el("button", "chip", txt); b.type = "button"; b.style.setProperty("--i", i);
    b.onclick = () => send(txt, { auto: true });
    els.chips.appendChild(b);
  });
}

/* ---------- Список чатов ---------- */
function renderChatList(){
  els.chatList.innerHTML = "";
  if (!state.chats.length) return;
  els.chatList.appendChild(el("div", "sb-title", t("recent")));
  [...state.chats].sort((a, b) => b.updated - a.updated).forEach(c => {
    const item = el("div", "chat-item" + (c.id === state.current && state.view === "chat" ? " active" : ""));
    item.appendChild(el("span", "ci-title", c.title || t("untitled")));
    const del = el("button", "ci-del", "×"); del.title = t("del"); del.type = "button";
    del.onclick = e => { e.stopPropagation(); deleteChat(c.id); };
    item.appendChild(del);
    item.onclick = () => openChat(c.id);
    els.chatList.appendChild(item);
  });
}
function closeDrawer(){ els.app.classList.remove("drawer"); }
function setView(v){
  state.view = v;
  els.chatView.hidden = v !== "chat"; els.notesView.hidden = v !== "notes";
  els.notesBtn.classList.toggle("active", v === "notes");
  if (v === "notes") renderNotes();
  renderChatList();
}
function openChat(id){ state.current = id; setView("chat"); renderChat(); closeDrawer(); }
function newChat(){
  state.current = null; clearPending(); setView("chat"); renderChat(); closeDrawer();
  if (!isMobile()) els.input.focus();
}
function deleteChat(id){
  state.chats = state.chats.filter(c => c.id !== id); saveChats();
  if (state.current === id){ state.current = null; renderChat(); }
  renderChatList();
}

/* ---------- Сообщения ---------- */
function renderChat(){
  const chat = currentChat();
  els.messages.innerHTML = "";
  const empty = !chat || !chat.messages.length;
  els.chatView.classList.toggle("empty", empty);
  if (!empty){
    chat.messages.forEach((m, i) => { const r = buildMsg(m); r.style.animationDelay = Math.min(i * 30, 300) + "ms"; els.messages.appendChild(r); });
    refreshTail();
    els.scroll.scrollTop = els.scroll.scrollHeight;
  }
}

function buildMsg(m, opts = {}){
  const row = el("div", "msg " + (m.role === "user" ? "user" : "bot"));
  if (m.role === "user"){
    const b = el("div", "bubble");
    if (m.img){ const im = new Image(); im.src = m.img; im.className = "att"; b.appendChild(im); }
    else if (m.hasImg) b.appendChild(el("div", "att-ph", "🖼 " + t("image")));
    if (m.content){ b.appendChild(el("div", "", m.content)); }
    row.appendChild(b);
    return row;
  }
  row.appendChild(avatarImg("ava"));
  const body = el("div", "body"); row.appendChild(body);
  const content = el("div", "prose"); body.appendChild(content);
  if (m.kind === "quiz") renderQuiz(content, m.data);
  else if (m.kind === "cards") renderCards(content, m.data);
  else if (opts.type && !reduced) typeInto(content, m.content, opts.onDone);
  else { setMd(content, m.content); opts.onDone && opts.onDone(); }
  body.appendChild(buildActions(m));
  return row;
}

function buildActions(m){
  const box = el("div", "actions");
  if (m.kind) return box;
  const mk = (ic, title, fn) => { const b = el("button", "icon-btn sm"); b.type = "button"; b.innerHTML = icon(ic, 16); b.title = title; b.onclick = fn; box.appendChild(b); };
  mk("copy", t("copy"), () => { navigator.clipboard && navigator.clipboard.writeText(m.content).then(() => toast(t("copied"))); });
  mk("bookmark", t("toNote"), () => { addNote(m.content); toast(t("saved")); });
  return box;
}

function typeInto(node, full, done){
  const len = full.length, step = Math.max(3, Math.ceil(len / 200));
  let n = 0, timer = null, finished = false;
  node.classList.add("streaming");
  const end = () => {
    if (finished) return; finished = true; clearTimeout(timer);
    node.classList.remove("streaming"); node.removeEventListener("click", end);
    setMd(node, full); done && done(); scrollBottom();
  };
  const tick = () => {
    n = Math.min(len, n + step);
    node.innerHTML = md(full.slice(0, n)); scrollBottom();
    if (n >= len) end(); else timer = setTimeout(tick, 18);
  };
  node.addEventListener("click", end);
  tick();
}

function refreshTail(){
  els.messages.querySelectorAll(".qa,.regen").forEach(n => n.remove());
  if (state.busy || !currentChat()) return;
  const rows = els.messages.querySelectorAll(".msg"); const last = rows[rows.length - 1];
  if (!last || !last.classList.contains("bot") || last.classList.contains("typing")) return;
  const body = last.querySelector(".body");
  const rg = el("button", "icon-btn sm regen"); rg.type = "button"; rg.innerHTML = icon("refresh", 16); rg.title = t("regen"); rg.onclick = regenerate;
  body.querySelector(".actions").appendChild(rg);
  const qa = el("div", "qa");
  [["qaQuiz", "quiz", "qaQuizText"], ["qaCards", "cards", "qaCardsText"], ["qaSimpler", null, "qaSimplerText"], ["qaExample", null, "qaExampleText"]].forEach(([lab, ask, txt], i) => {
    const b = el("button", "chip", t(lab)); b.type = "button"; b.style.setProperty("--i", i);
    b.onclick = () => send(t(txt), { ask, auto: true });
    qa.appendChild(b);
  });
  body.appendChild(qa);
}

function buildTyping(){
  const row = el("div", "msg bot typing"); row.appendChild(avatarImg("ava"));
  const d = el("div", "dots"); d.innerHTML = "<span></span><span></span><span></span>"; row.appendChild(d); return row;
}
function removeErrors(){ els.messages.querySelectorAll(".err").forEach(n => n.remove()); }
function showError(text, retry){
  const box = el("div", "err"); box.appendChild(el("span", "", text));
  const b = el("button", "", t("retry")); b.type = "button"; b.onclick = () => { box.remove(); retry(); }; box.appendChild(b);
  els.messages.appendChild(box); scrollBottom(true);
}

/* ---------- Отправка и запрос к модели ---------- */
function instructionFor(ask){ return (ask === "quiz" ? QUIZ_PROMPT : CARDS_PROMPT)[state.lang]; }

function buildApi(chat){
  const msgs = chat.messages.slice(-14);
  while (msgs.length && msgs[0].role === "assistant") msgs.shift();
  const lastUser = msgs.map(m => m.role).lastIndexOf("user");
  return msgs.map((m, i) => {
    let text = m.content || "";
    if (i === lastUser && m.ask) text = instructionFor(m.ask);
    if (i === lastUser && m.img){
      return { role: "user", content: [{ type: "text", text: text || t("describeImg") }, { type: "image_url", image_url: { url: m.img } }] };
    }
    if (m.hasImg && !m.img) text = "[image] " + text;
    return { role: m.role, content: text };
  });
}

async function send(text, opts = {}){
  if (state.busy) return;
  text = (text || "").trim();
  const img = opts.auto ? null : state.pendingImg;
  if (!text && !img) return;
  if (state.view !== "chat") setView("chat");

  let chat = currentChat();
  if (!chat){
    chat = { id: uid(), title: "", messages: [], updated: Date.now() };
    state.chats.unshift(chat); state.current = chat.id;
  }
  const msg = { role: "user", content: text, ts: Date.now() };
  if (opts.ask) msg.ask = opts.ask;
  if (img){ msg.img = img; msg.hasImg = true; }
  chat.messages.push(msg);
  if (!chat.title) chat.title = (text || t("image")).slice(0, 48);
  chat.updated = Date.now();

  if (!opts.auto){ els.input.value = ""; autosize(); clearPending(); }
  saveChats(); renderChatList();

  if (chat.messages.length === 1) renderChat();
  else { removeErrors(); els.messages.appendChild(buildMsg(msg)); refreshTail(); }
  scrollBottom(true);
  await respond(chat);
}

function errText(status, data){
  if (status === 429) return t("errRate");
  if (status === 401 || status === 403) return t("errAuth");
  if (status === 404) return t("errModel");
  const m = data && data.error && data.error.message;
  return t("errGeneric") + (m ? ` (${String(m).slice(0, 120)})` : ` (${status || "?"})`);
}

function extractJSON(s){
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  const raw = s.slice(a, b + 1).replace(/,\s*([}\]])/g, "$1");
  try { return JSON.parse(raw); } catch { return null; }
}
function validQuiz(j){
  if (!j || !Array.isArray(j.questions) || !j.questions.length) return false;
  j.questions.forEach(q => {
    if (q && typeof q.answer === "string"){
      const s = q.answer.trim();
      q.answer = /^[A-Da-d]$/.test(s) ? s.toUpperCase().charCodeAt(0) - 65 : Number(s);
    }
  });
  return j.questions.every(q => q && typeof q.q === "string" && Array.isArray(q.options) && q.options.length >= 2 &&
    Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
}
function validCards(j){
  return !!(j && Array.isArray(j.cards) && j.cards.length && j.cards.every(c => c && c.front && c.back));
}

async function respond(chat){
  setBusy(true); removeErrors();
  const visible = () => state.current === chat.id && state.view === "chat";
  const typing = buildTyping();
  if (visible()){ els.messages.appendChild(typing); scrollBottom(true); refreshTail(); }
  const ask = chat.messages[chat.messages.length - 1].ask;

  try {
    const res = await fetch(WORKER_URL, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: buildApi(chat), lang: state.lang })
    });
    let data = {}; try { data = await res.json(); } catch {}
    typing.remove();
    let answer = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (typeof answer === "string") answer = answer.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
    if (!res.ok || !answer){ if (visible()) showError(errText(res.status, data), () => respond(chat)); return; }

    let msg;
    if (ask){
      const j = extractJSON(answer);
      if (!(ask === "quiz" ? validQuiz(j) : validCards(j))){ if (visible()) showError(t("errFormat"), () => respond(chat)); return; }
      msg = { role: "assistant", kind: ask, data: j, content: `[${t(ask === "quiz" ? "quizWord" : "cardsWord")}: ${j.title || ""}]`, ts: Date.now() };
    } else {
      msg = { role: "assistant", content: answer, ts: Date.now() };
    }
    chat.messages.push(msg); chat.updated = Date.now(); saveChats(); renderChatList();
    setBusy(false);
    if (visible()){
      els.messages.appendChild(buildMsg(msg, { type: !ask, onDone: refreshTail }));
      if (ask) refreshTail();
      scrollBottom(true);
    }
  } catch (e) {
    typing.remove();
    if (visible()) showError(t("errNet"), () => respond(chat));
  } finally {
    setBusy(false);
  }
}

function regenerate(){
  if (state.busy) return;
  const chat = currentChat(); if (!chat) return;
  while (chat.messages.length && chat.messages[chat.messages.length - 1].role === "assistant") chat.messages.pop();
  if (!chat.messages.length) return;
  saveChats(); renderChat(); respond(chat);
}

/* ---------- Тест ---------- */
function renderQuiz(root, data){
  const qs = data.questions; let i = 0, score = 0;
  const card = el("div", "quiz"); root.appendChild(card);
  const show = () => {
    card.innerHTML = "";
    if (i >= qs.length){
      const r = el("div", "quiz-result");
      r.appendChild(el("div", "quiz-score", `${score} / ${qs.length}`));
      const ratio = score / qs.length;
      r.appendChild(el("p", "", t(ratio >= .8 ? "resGreat" : ratio >= .5 ? "resGood" : "resTry")));
      const b = el("button", "btn primary", t("again")); b.type = "button"; b.onclick = () => { i = 0; score = 0; show(); };
      r.appendChild(b); card.appendChild(r); return;
    }
    const q = qs[i];
    const head = el("div", "quiz-head"); head.append(el("span", "quiz-title", data.title || t("quizWord")), el("span", "", `${i + 1} / ${qs.length}`));
    const bar = el("div", "quiz-bar"); const fill = el("i"); fill.style.width = (i / qs.length * 100) + "%"; bar.appendChild(fill);
    const qEl = el("div", "quiz-q"); setMd(qEl, q.q);
    const opts = el("div", "quiz-opts");
    const foot = el("div", "quiz-foot");
    q.options.forEach((o, k) => {
      const b = el("button", "quiz-opt"); b.type = "button"; b.style.setProperty("--i", k);
      b.appendChild(el("b", "", String.fromCharCode(65 + k)));
      const tx = el("div"); setMd(tx, o); b.appendChild(tx);
      b.onclick = () => {
        if (k === q.answer){ score++; b.classList.add("ok"); } else { b.classList.add("bad"); opts.children[q.answer].classList.add("ok"); }
        [...opts.children].forEach(c => c.disabled = true);
        fill.style.width = ((i + 1) / qs.length * 100) + "%";
        if (q.explain){ const ex = el("div", "quiz-explain"); setMd(ex, q.explain); card.insertBefore(ex, foot); }
        const nx = el("button", "btn primary", t(i + 1 >= qs.length ? "finish" : "next")); nx.type = "button";
        nx.onclick = () => { i++; show(); }; foot.appendChild(nx);
      };
      opts.appendChild(b);
    });
    card.append(head, bar, qEl, opts, foot);
  };
  show();
}

/* ---------- Карточки ---------- */
function renderCards(root, data){
  const cards = data.cards.slice(); let i = 0;
  const wrap = el("div", "cards"); root.appendChild(wrap);
  wrap.appendChild(el("div", "cards-hint", `${data.title ? data.title + " · " : ""}${t("flipHint")}`));
  const stage = el("div", "flip"); const inner = el("div", "flip-in");
  const front = el("div", "face front"), back = el("div", "face back");
  inner.append(front, back); stage.appendChild(inner); wrap.appendChild(stage);
  stage.onclick = () => stage.classList.toggle("flipped");

  const nav = el("div", "cards-nav");
  const mkBtn = (html, fn, cls = "icon-btn") => { const b = el("button", cls); b.type = "button"; b.innerHTML = html; b.onclick = fn; return b; };
  const count = el("span", "count");
  const fill = () => {
    setMd(front, cards[i].front); setMd(back, cards[i].back);
    front.prepend(el("small", "", t("question"))); back.prepend(el("small", "", t("answer")));
    count.textContent = `${i + 1} / ${cards.length}`;
  };
  const go = fn => { const flipped = stage.classList.contains("flipped"); stage.classList.remove("flipped"); setTimeout(() => { fn(); fill(); }, flipped ? 320 : 0); };
  nav.append(
    mkBtn(icon("left"), () => go(() => { i = (i - 1 + cards.length) % cards.length; })),
    count,
    mkBtn(t("shuffle"), () => go(() => { cards.sort(() => Math.random() - .5); i = 0; }), "btn outline"),
    mkBtn(icon("right"), () => go(() => { i = (i + 1) % cards.length; }))
  );
  nav.children[2].style.height = "36px";
  wrap.appendChild(nav); fill();
}

/* ---------- Заметки ---------- */
function addNote(text){
  text = (text || "").trim(); if (!text) return;
  state.notes.unshift({ id: uid(), text, ts: Date.now() }); saveNotes();
  if (state.view === "notes") renderNotes();
}
function renderNotes(){
  els.notesList.innerHTML = "";
  if (!state.notes.length){ els.notesList.appendChild(el("p", "empty-note", t("noNotes"))); return; }
  state.notes.forEach(n => {
    const card = el("div", "note"); const body = el("div", "prose"); setMd(body, n.text);
    const foot = el("div", "note-foot");
    foot.appendChild(el("span", "", new Date(n.ts).toLocaleString(state.lang === "ru" ? "ru-RU" : "en-US", { dateStyle: "medium", timeStyle: "short" })));
    const del = el("button", "icon-btn sm"); del.type = "button"; del.innerHTML = icon("trash", 16); del.title = t("del");
    del.onclick = () => { state.notes = state.notes.filter(x => x.id !== n.id); saveNotes(); renderNotes(); };
    foot.appendChild(del); card.append(body, foot); els.notesList.appendChild(card);
  });
}

/* ---------- Поиск ---------- */
function openModal(m){ m.hidden = false; }
function closeModals(){ els.searchModal.hidden = true; els.infoModal.hidden = true; }
function openSearch(){ closeDrawer(); openModal(els.searchModal); els.searchInput.value = ""; renderSearch(""); setTimeout(() => els.searchInput.focus(), 30); }
function renderSearch(q){
  q = q.trim().toLowerCase(); const box = els.searchResults; box.innerHTML = ""; let found = 0;
  [...state.chats].sort((a, b) => b.updated - a.updated).forEach(c => {
    let snippet = "";
    if (q){
      const inTitle = (c.title || "").toLowerCase().includes(q);
      const hit = c.messages.find(m => (m.content || "").toLowerCase().includes(q));
      if (!inTitle && !hit) return;
      if (hit){ const p = hit.content.toLowerCase().indexOf(q); snippet = (p > 40 ? "…" : "") + hit.content.slice(Math.max(0, p - 40), p + 90).replace(/\s+/g, " ") + "…"; }
    } else snippet = ((c.messages[0] && c.messages[0].content) || "").slice(0, 90);
    found++;
    const b = el("button", "result"); b.type = "button";
    b.append(el("b", "", c.title || t("untitled")), el("span", "", snippet));
    b.onclick = () => { closeModals(); openChat(c.id); };
    box.appendChild(b);
  });
  if (!found) box.appendChild(el("p", "empty-note", t("noResults")));
}

/* ---------- Экспорт / очистка ---------- */
function exportChat(){
  const c = currentChat();
  if (!c || !c.messages.length){ toast(t("exportEmpty")); return; }
  const text = `# ${c.title}\n\n` + c.messages.map(m => `**${m.role === "user" ? t("you") : "Waguri Kaoruko"}:**\n\n${m.content}`).join("\n\n---\n\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  a.download = (c.title || "chat").replace(/[^\p{L}\p{N}]+/gu, "_").slice(0, 40) + ".md";
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function clearAll(){
  if (!confirm(t("confirmClear"))) return;
  state.chats = []; state.notes = []; state.current = null;
  store.set("wk_chats", []); store.set("wk_notes", []);
  setView("chat"); renderChat(); renderChatList();
}

/* ---------- Картинки ---------- */
function readImage(file){
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1280 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = rej; img.src = url;
  });
}
async function attach(file){
  if (!file || !file.type.startsWith("image/")) return;
  try { state.pendingImg = await readImage(file); els.previewImg.src = state.pendingImg; els.preview.hidden = false; setBusy(state.busy); } catch {}
}
function clearPending(){ state.pendingImg = null; els.preview.hidden = true; els.file.value = ""; setBusy(state.busy); }

/* ---------- Тема, лепестки ---------- */
function toggleTheme(){
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next; try { localStorage.setItem("wk_theme", next); } catch {}
}
function makePetals(){
  if (reduced) return;
  for (let i = 0; i < 14; i++){
    const p = document.createElement("i"); const s = 8 + Math.random() * 12;
    p.style.cssText = `left:${Math.random() * 100}%;width:${s}px;height:${s * 1.3}px;animation-duration:${12 + Math.random() * 14}s;animation-delay:${-Math.random() * 24}s;--sway:${(Math.random() * 160 - 80).toFixed(0)}px;--spin:${(Math.random() * 540 + 180).toFixed(0)}deg;opacity:${(.22 + Math.random() * .35).toFixed(2)}`;
    els.petals.appendChild(p);
  }
}

/* ---------- События ---------- */
function toggleSidebar(){
  if (isMobile()) els.app.classList.toggle("drawer");
  else { els.app.classList.toggle("collapsed"); store.set("wk_collapsed", els.app.classList.contains("collapsed")); }
}
els.collapseBtn.onclick = toggleSidebar;
els.openSidebar.onclick = toggleSidebar;
els.scrim.onclick = closeDrawer;
els.newChatBtn.onclick = newChat;
els.newChatTop.onclick = newChat;
els.searchBtn.onclick = openSearch;
els.notesBtn.onclick = () => { setView("notes"); closeDrawer(); };
els.langBtn.onclick = () => { state.lang = state.lang === "ru" ? "en" : "ru"; store.set("wk_lang", state.lang); applyI18n(); };
els.exportBtn.onclick = exportChat;
els.clearBtn.onclick = clearAll;
els.themeBtn.onclick = toggleTheme;
els.privacyBtn.onclick = () => { els.infoTitle.textContent = t("privacyTitle"); els.infoBody.textContent = t("privacyBody"); openModal(els.infoModal); };
els.infoClose.onclick = closeModals;
[els.searchModal, els.infoModal].forEach(m => m.addEventListener("mousedown", e => { if (e.target === m) closeModals(); }));
els.searchInput.addEventListener("input", () => renderSearch(els.searchInput.value));

els.attachBtn.onclick = () => els.file.click();
els.file.onchange = () => attach(els.file.files[0]);
els.previewDel.onclick = clearPending;
els.input.addEventListener("paste", e => {
  const f = [...(e.clipboardData ? e.clipboardData.files : [])].find(x => x.type.startsWith("image/"));
  if (f){ e.preventDefault(); attach(f); }
});
els.input.addEventListener("input", () => { autosize(); setBusy(state.busy); });
els.input.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing){ e.preventDefault(); els.form.requestSubmit(); }
});
els.form.addEventListener("submit", e => { e.preventDefault(); send(els.input.value); });

els.noteForm.addEventListener("submit", e => { e.preventDefault(); addNote(els.noteInput.value); els.noteInput.value = ""; });
els.noteInput.addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) els.noteForm.requestSubmit(); });

document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k"){ e.preventDefault(); openSearch(); }
  if (e.key === "Escape"){ closeModals(); closeDrawer(); }
});
document.addEventListener("pointermove", e => {
  if (!els.chatView.classList.contains("empty") || isMobile() || reduced) return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  els.heroAva.style.transform = `translate(${(x * 16).toFixed(1)}px,${(y * 10).toFixed(1)}px)`;
});

/* ---------- Старт ---------- */
function init(){
  document.querySelectorAll("[data-icon]").forEach(n => n.innerHTML = icon(n.dataset.icon, +n.dataset.size || 20));
  document.querySelectorAll("img[data-avatar]").forEach(img => { img.onerror = () => { img.onerror = null; img.src = FALLBACK; }; img.src = AVATAR; });
  if (DISCORD_URL){ els.discordLink.href = DISCORD_URL; els.discordLink.hidden = false; }
  if (store.get("wk_collapsed", false) && !isMobile()) els.app.classList.add("collapsed");
  makePetals(); applyI18n(); setView("chat"); autosize();
}
init();
