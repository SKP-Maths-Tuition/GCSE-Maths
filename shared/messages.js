/* A conversation between the tutor and a parent: the bubbles and the reply box. Used by the parent page and the tutor portal. */
(function () {
  "use strict";
  const css = `
  .msgs { display: flex; flex-direction: column; gap: 8px; max-height: 420px; overflow-y: auto; padding: 6px 2px; }
  .msg { max-width: 82%; padding: 9px 13px; border-radius: 16px; line-height: 1.45; white-space: pre-wrap; word-wrap: break-word; }
  .msg .when { display: block; font-size: .75rem; opacity: .75; margin-top: 4px; }
  .msg.me { align-self: flex-end; background: var(--blue); color: #fff; border-bottom-right-radius: 4px; }
  .msg.them { align-self: flex-start; background: var(--bg); border: 1px solid var(--line); border-bottom-left-radius: 4px; }
  .msg .new { font-weight: 700; color: var(--orange); font-size: .75rem; }
  .msg-form { display: flex; gap: 8px; align-items: flex-end; margin-top: 10px; }
  .msg-form textarea { flex: 1; font: inherit; border: 2px solid var(--line); border-radius: 12px; padding: 9px 11px; min-height: 46px; resize: vertical; background: var(--card); color: var(--text); }
  .msg-empty { color: var(--muted); font-size: .95rem; }
  .unread-dot { display: inline-block; min-width: 20px; padding: 1px 6px; border-radius: 99px; background: var(--orange); color: #fff; font-size: .78rem; font-weight: 700; text-align: center; margin-left: 6px; }`;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const when = (d) => { const x = new Date(d); return isNaN(x) ? "" : x.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); };
  function style() { if (!document.getElementById("msg-style")) { const s = document.createElement("style"); s.id = "msg-style"; s.textContent = css; document.head.appendChild(s); } }
  // me: "tutor" or "parent" (whose messages go on the right). newFor: show "New" on the other side's unread messages.
  function thread(list, me, emptyText) {
    style();
    if (!list.length) return `<div class="msgs"><p class="msg-empty">${esc(emptyText || "No messages yet.")}</p></div>`;
    return `<div class="msgs">${list.map((m) => {
      const mine = m.from === me, unread = !mine && (me === "parent" ? !m.readByParent : !m.readByTutor);
      return `<div class="msg ${mine ? "me" : "them"}">${esc(m.text)}<span class="when">${unread ? `<span class="new">New · </span>` : ""}${when(m.sent)}</span></div>`;
    }).join("")}</div>`;
  }
  function form(placeholder) { style(); return `<form class="msg-form"><textarea maxlength="2000" rows="2" placeholder="${esc(placeholder || "Write a message…")}" aria-label="Message"></textarea><button class="primary">Send</button></form>`; }
  // Scroll to the newest message, and wire the form: send(text) returns a promise of true/false.
  function wire(root, send) {
    const box = root.querySelector(".msgs"); if (box) box.scrollTop = box.scrollHeight;
    const f = root.querySelector(".msg-form"); if (!f) return;
    const ta = f.querySelector("textarea"), btn = f.querySelector("button");
    ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) f.requestSubmit(); });
    f.onsubmit = async (e) => {
      e.preventDefault(); const text = ta.value.trim(); if (!text) return;
      btn.disabled = true; btn.textContent = "Sending…";
      const ok = await send(text).catch(() => false);
      btn.disabled = false; btn.textContent = "Send";
      if (ok) ta.value = ""; else alertNote(f);
    };
  }
  function alertNote(f) { if (!f.nextElementSibling || !f.nextElementSibling.classList.contains("warn")) f.insertAdjacentHTML("afterend", `<p class="warn">Couldn't send. Check the connection and try again.</p>`); }
  window.Messages = { thread, form, wire, style };
})();
