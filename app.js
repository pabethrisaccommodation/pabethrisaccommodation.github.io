/* ==========================================================================
   Pabethris Group – Interactive Logic
   ========================================================================== */

(function () {
  "use strict";

  const EMAIL = "pabethris4@gmail.com";
  const DRAFT_KEY = "pabethris-chat-draft-v1";
  const THEME_KEY = "pabethris-theme";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Toast ---------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  /* ---------- Clipboard helper (with legacy fallback) ---------- */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    if (!ok) throw new Error("Copy failed");
    return true;
  }

  /* ---------- Theme toggle ---------- */
  const themeBtn = document.getElementById("themeToggle");

  function currentTheme() {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") return attr;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
      showToast(next === "dark" ? "Dark theme enabled" : "Light theme enabled");
    });
  }

  /* ---------- Header scroll state & mobile menu ---------- */
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMobileMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.hidden = !open;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      setMobileMenu(mobileMenu.hidden);
    });
    mobileMenu.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => setMobileMenu(false));
    });
  }

  /* ---------- Active nav highlight ---------- */
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion && revealEls.length) {
    document.documentElement.classList.add("js-reveal");
    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            ro.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => ro.observe(el));
  }

  /* ---------- Copy email button ---------- */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    const labelSpan = copyEmailBtn.querySelector("span");
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await copyText(EMAIL);
        if (labelSpan) labelSpan.textContent = "Copied!";
        showToast("Email copied: " + EMAIL);
        setTimeout(() => {
          if (labelSpan) labelSpan.textContent = "Copy";
        }, 2000);
      } catch (e) {
        showToast("Please copy manually: " + EMAIL);
      }
    });
  }

  /* ---------- Interactive Chat Guide ---------- */
  const steps = [
    {
      k: "name",
      label: "Name",
      placeholder: "e.g. Ananya",
      q: "Hey! I’m the Pabethris guide. I’ll ask a few quick questions so our team can find your ideal home. First, what’s your name?"
    },
    {
      k: "from",
      label: "From",
      placeholder: "e.g. India, Brazil, Nigeria…",
      q: "Nice to meet you, {name}! Which country are you coming from?"
    },
    {
      k: "dest",
      label: "Destination",
      placeholder: "Type a country or tap above",
      q: "Where are you moving to?",
      o: [
        "Austria",
        "Italy",
        "Germany",
        "France",
        "Spain",
        "Poland",
        "Czech Republic",
        "Hungary",
        "Netherlands",
        "United Kingdom",
        "Other"
      ]
    },
    {
      k: "city",
      label: "City / Uni",
      placeholder: "e.g. Vienna, TU Wien",
      q: "Great choice! Which city and university (or college)?"
    },
    {
      k: "when",
      label: "Move-in",
      placeholder: "e.g. September 2027",
      q: "When do you plan to move in? (month and year)",
      o: ["Within 1 month", "In 2–3 months", "Next semester", "Not sure yet"]
    },
    {
      k: "budget",
      label: "Budget",
      placeholder: "e.g. €550 / month",
      q: "What’s your approximate monthly rent budget (in euros)?",
      o: ["Under €400", "€400–€600", "€600–€900", "€900+", "Flexible"]
    },
    {
      k: "type",
      label: "Room type",
      placeholder: "Pick an option or type one",
      q: "What kind of place feels right for you?",
      o: ["Private room", "Shared flat", "Student residence", "Studio", "Not sure yet"]
    },
    {
      k: "contact",
      label: "Contact",
      placeholder: "you@example.com or +43 660…",
      q: "Last one: what’s your email or WhatsApp number so our team can reach you?",
      validate(val) {
        const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        const digits = val.replace(/\D/g, "");
        const looksLikePhone = digits.length >= 7 && digits.length <= 15;
        if (looksLikeEmail || looksLikePhone) return null;
        return "Please enter a valid email address or phone/WhatsApp number (at least 7 digits).";
      }
    }
  ];

  const chat = document.getElementById("chat");
  const fabBtn = document.getElementById("fabBtn");
  const fabLabel = document.getElementById("fabLabel");
  const chatSub = document.getElementById("chatSub");
  const chatProgress = document.getElementById("chatProgress");
  const chatBack = document.getElementById("chatBack");
  const chatRestart = document.getElementById("chatRestart");
  const chatClose = document.getElementById("chatClose");
  const msgs = document.getElementById("msgs");
  const opts = document.getElementById("opts");
  const inp = document.getElementById("inp");
  const sendBtn = document.getElementById("send");
  const chatForm = document.getElementById("chatForm");

  let data = {};
  let historyStack = [];
  let started = false;
  let lastTrigger = null;
  let botTimer = null;

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (e) {}
  }

  function nextUnansweredIndex() {
    return steps.findIndex((s) => !data[s.k]);
  }

  function scrollMsgsBottom() {
    msgs.scrollTop = msgs.scrollHeight;
  }

  function addMessage(text, kind) {
    const div = document.createElement("div");
    div.className = "m " + kind;
    div.textContent = text;
    msgs.appendChild(div);
    scrollMsgsBottom();
    return div;
  }

  function showTyping() {
    const div = document.createElement("div");
    div.className = "m bot typing";
    div.setAttribute("aria-label", "Typing");
    div.innerHTML = "<span></span><span></span><span></span>";
    msgs.appendChild(div);
    scrollMsgsBottom();
    return div;
  }

  function updateHeaderUI() {
    const answeredCount = steps.filter((s) => Boolean(data[s.k])).length;
    const pct = Math.round((answeredCount / steps.length) * 100);
    if (chatProgress) chatProgress.style.width = pct + "%";

    const nextIdx = nextUnansweredIndex();
    if (chatSub) {
      if (nextIdx === -1) {
        chatSub.textContent = "Ready to send";
      } else {
        chatSub.textContent = "Step " + (answeredCount + 1) + " of " + steps.length;
      }
    }

    if (chatBack) {
      chatBack.hidden = historyStack.length === 0;
    }
  }

  function summaryText() {
    const lines = ["New student lead – Pabethris", ""];
    steps.forEach((s) => {
      lines.push(s.label + ": " + (data[s.k] || "Not provided"));
    });
    return lines.join("\n");
  }

  function renderSummaryCard() {
    const card = document.createElement("div");
    card.className = "m summary-card";
    const dl = document.createElement("dl");
    dl.className = "summary-list";
    steps.forEach((s) => {
      const row = document.createElement("div");
      row.className = "summary-row";
      const dt = document.createElement("dt");
      dt.textContent = s.label;
      const dd = document.createElement("dd");
      dd.textContent = data[s.k] || "—";
      row.appendChild(dt);
      row.appendChild(dd);
      dl.appendChild(row);
    });
    card.appendChild(dl);
    msgs.appendChild(card);
    scrollMsgsBottom();
  }

  function finish() {
    updateHeaderUI();
    opts.innerHTML = "";
    inp.disabled = true;
    sendBtn.disabled = true;
    inp.placeholder = "Guide complete";

    const firstName = data.name || "there";
    addMessage(
      "Thank you, " + firstName + "! Here’s a quick summary of your request. Send it to our team or copy it below.",
      "bot"
    );
    renderSummaryCard();

    const mailBtn = document.createElement("button");
    mailBtn.type = "button";
    mailBtn.className = "opt opt-primary";
    mailBtn.textContent = "Send to Pabethris team via email";
    mailBtn.addEventListener("click", () => {
      const subject = "Accommodation request – " + (data.name || "Student");
      window.location.href =
        "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(summaryText());
      showToast("Opening your email app…");
    });

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "opt opt-secondary";
    copyBtn.textContent = "Copy details";
    copyBtn.addEventListener("click", async () => {
      try {
        await copyText(summaryText());
        copyBtn.textContent = "Copied ✓";
        showToast("Request details copied");
      } catch (e) {
        showToast("Copy isn’t available here");
      }
    });

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "opt opt-secondary";
    editBtn.textContent = "Start over";
    editBtn.addEventListener("click", restartChat);

    opts.appendChild(mailBtn);
    opts.appendChild(copyBtn);
    opts.appendChild(editBtn);
  }

  function askNext(withDelay) {
    clearTimeout(botTimer);
    opts.innerHTML = "";
    updateHeaderUI();

    const nextIdx = nextUnansweredIndex();
    if (nextIdx === -1) {
      finish();
      return;
    }

    inp.disabled = false;
    sendBtn.disabled = false;
    const step = steps[nextIdx];
    inp.placeholder = step.placeholder || "Type your answer…";

    const render = () => {
      addMessage(step.q.replace("{name}", data.name || ""), "bot");
      (step.o || []).forEach((option) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "opt";
        b.textContent = option;
        b.addEventListener("click", () => submitAnswer(option));
        opts.appendChild(b);
      });
    };

    if (withDelay && !prefersReducedMotion) {
      const typing = showTyping();
      botTimer = setTimeout(() => {
        typing.remove();
        render();
      }, 280);
    } else {
      render();
    }
  }

  function submitAnswer(raw) {
    const val = (raw || "").trim();
    const nextIdx = nextUnansweredIndex();
    if (!val || nextIdx === -1) return;

    const step = steps[nextIdx];
    if (typeof step.validate === "function") {
      const err = step.validate(val);
      if (err) {
        addMessage(err, "bot error");
        inp.focus();
        return;
      }
    }

    addMessage(val, "me");
    data[step.k] = val;
    historyStack.push(step.k);
    saveDraft();
    inp.value = "";
    opts.innerHTML = "";
    askNext(true);
  }

  function rebuildConversation(note) {
    clearTimeout(botTimer);
    msgs.innerHTML = "";
    opts.innerHTML = "";

    if (note) addMessage(note, "bot");

    const answered = steps.filter((s) => Boolean(data[s.k]));
    answered.forEach((s) => {
      addMessage(s.q.replace("{name}", data.name || ""), "bot");
      addMessage(data[s.k], "me");
    });

    askNext(false);
  }

  function restartChat() {
    data = {};
    historyStack = [];
    clearDraft();
    msgs.innerHTML = "";
    opts.innerHTML = "";
    inp.value = "";
    askNext(false);
    inp.focus();
    showToast("Chat restarted");
  }

  function goBackOneStep() {
    if (!historyStack.length) return;
    const lastKey = historyStack.pop();
    delete data[lastKey];
    saveDraft();
    rebuildConversation();
    inp.focus();
  }

  function openChat(prefill, triggerEl) {
    if (triggerEl) lastTrigger = triggerEl;
    setMobileMenu(false);

    chat.hidden = false;
    fabBtn.setAttribute("aria-expanded", "true");
    fabBtn.setAttribute("aria-label", "Close Pabethris home search guide");
    fabLabel.textContent = "Close";

    let prefillApplied = null;
    if (prefill && typeof prefill === "object") {
      Object.keys(prefill).forEach((k) => {
        if (prefill[k]) {
          data[k] = prefill[k];
          if (!historyStack.includes(k)) historyStack.push(k);
          prefillApplied = prefill[k];
        }
      });
      saveDraft();
    }

    if (!started) {
      started = true;
      const saved = loadDraft();
      const hasSaved = Object.keys(saved).length > 0 && !prefillApplied;
      if (hasSaved) {
        data = Object.assign({}, saved, data);
        historyStack = steps.filter((s) => Boolean(data[s.k])).map((s) => s.k);
        rebuildConversation("Welcome back — I kept your previous answers.");
      } else if (prefillApplied) {
        rebuildConversation("Great — I’ve saved “" + prefillApplied + "” for you.");
      } else {
        askNext(false);
      }
    } else if (prefillApplied) {
      rebuildConversation("Updated! I’ve saved “" + prefillApplied + "” for you.");
    }

    setTimeout(() => {
      if (!inp.disabled) inp.focus();
    }, 60);
  }

  function closeChat() {
    chat.hidden = true;
    fabBtn.setAttribute("aria-expanded", "false");
    fabBtn.setAttribute("aria-label", "Open Pabethris home search guide");
    fabLabel.textContent = "Chat with us";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  fabBtn.addEventListener("click", () => {
    if (chat.hidden) openChat(null, fabBtn);
    else closeChat();
  });

  if (chatClose) chatClose.addEventListener("click", closeChat);
  if (chatRestart) chatRestart.addEventListener("click", restartChat);
  if (chatBack) chatBack.addEventListener("click", goBackOneStep);

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    submitAnswer(inp.value);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!chat.hidden) closeChat();
      if (mobileMenu && !mobileMenu.hidden) setMobileMenu(false);
    }
  });

  /* Wire all CTA / destination / room-type buttons */
  document.querySelectorAll("[data-open-chat]").forEach((el) => {
    el.addEventListener("click", () => openChat(null, el));
  });

  document.querySelectorAll("[data-dest]").forEach((el) => {
    el.addEventListener("click", () => {
      openChat({ dest: el.getAttribute("data-dest") }, el);
    });
  });

  document.querySelectorAll("[data-type]").forEach((el) => {
    el.addEventListener("click", () => {
      openChat({ type: el.getAttribute("data-type") }, el);
    });
  });
})();
