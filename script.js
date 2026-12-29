const WORKER_URL = "https://shrill-cell-623cstudy-proxy.orynbasarramazan01.workers.dev";

const chat = document.getElementById("chat");
const form = document.getElementById("form");
const input = document.getElementById("input");
const btn = form.querySelector("button");
const history = [];

function add(role, text) {
  const div = document.createElement("div");
  div.className = "msg " + (role === "user" ? "user" : "bot");
  div.textContent = text; // textContent защищает от XSS
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

add("bot", "Привет! Я твой репетитор 📖 С чем помочь?");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  btn.disabled = true;

  add("user", text);
  history.push({ role: "user", content: text });
  const waiting = add("bot", "Думаю...");

  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    });
    const data = await res.json();
    const answer = data.choices?.[0]?.message?.content
      || data.error?.message || "Ошибка, попробуй позже.";
    waiting.textContent = answer;
    history.push({ role: "assistant", content: answer });
  } catch (err) {
    waiting.textContent = "Ошибка сети 😢";
  }
  btn.disabled = false;
  input.focus();
});
