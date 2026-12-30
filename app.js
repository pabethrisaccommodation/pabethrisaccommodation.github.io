/* ==========================================================================
   Pabethris Group – Interactive Logic & UX
   ========================================================================== */

(function () {
  "use strict";

  const EMAIL = "pabethris4@gmail.com";
  const DRAFT_KEY = "pabethris-chat-draft-v1";
  const THEME_KEY = "pabethris-theme";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobileSheetQuery = window.matchMedia("(max-width: 560px)");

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
    }, 2800);
  }

  /* ---------- Clipboard helper ---------- */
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

  /* ---------- Validation helper ---------- */
  function validateContact(val) {
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const digits = val.replace(/\D/g, "");
    const looksLikePhone = digits.length >= 7 && digits.length <= 15;
    if (looksLikeEmail || looksLikePhone) return null;
    return "Please enter a valid email address or phone/WhatsApp number (at least 7 digits).";
  }

  /* ---------- Dynamic upcoming move-in chips ---------- */
  function upcomingMoveInOptions() {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
    const opts = [];
    for (let offset = 1; offset <= 3; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
      opts.push(fmt.format(d));
    }
    opts.push("Next semester", "Not sure yet");
    return opts;
  }

  /* ---------- Country → popular student city suggestions ---------- */
  const CITY_SUGGESTIONS = {
    Austria: ["Vienna", "Graz", "Innsbruck", "Salzburg", "Linz"],
    Italy: ["Milan", "Rome", "Bologna", "Turin", "Padua"],
    Germany: ["Berlin", "Munich", "Frankfurt", "Hamburg", "Cologne"],
    France: ["Paris", "Lyon", "Toulouse", "Lille", "Bordeaux"],
    Spain: ["Madrid", "Barcelona", "Valencia", "Seville", "Granada"],
    Poland: ["Warsaw", "Krakow", "Wroclaw", "Gdansk", "Poznan"],
    "Czech Republic": ["Prague", "Brno", "Ostrava"],
    Hungary: ["Budapest", "Debrecen", "Szeged", "Pecs"],
    Netherlands: ["Amsterdam", "Rotterdam", "Utrecht", "Eindhoven", "Groningen"],
    "United Kingdom": ["London", "Manchester", "Edinburgh", "Birmingham", "Leeds"]
  };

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

  /* ---------- Header scroll state, reading progress & mobile menu ---------- */
  const header = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  function onScroll() {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (scrollProgress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
      scrollProgress.style.width = pct.toFixed(1) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    onScroll();
    if (window.innerWidth > 920) setMobileMenu(false);
  });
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
    document.addEventListener("click", (e) => {
      if (!mobileMenu.hidden && header && !header.contains(e.target)) {
        setMobileMenu(false);
      }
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
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
    );
    revealEls.forEach((el) => ro.observe(el));
  }

  /* ---------- Copy email button ---------- */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  if (copyEmailBtn) {
    const labelSpan = copyEmailBtn.querySelector("span");
    let copyTimer = null;
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await copyText(EMAIL);
        copyEmailBtn.classList.add("is-copied");
        if (labelSpan) labelSpan.textContent = "Copied";
        showToast("Email copied: " + EMAIL);
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          copyEmailBtn.classList.remove("is-copied");
          if (labelSpan) labelSpan.textContent = "Copy";
        }, 2200);
      } catch (e) {
        showToast("Please copy manually: " + EMAIL);
      }
    });
  }

  /* ---------- Shared lead state (Chat <-> Quick Form <-> Cards) ---------- */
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
      options: () => [
        "Austria", "Italy", "Germany", "France", "Spain",
        "Poland", "Czech Republic", "Hungary", "Netherlands",
        "United Kingdom", "Other"
      ]
    },
    {
      k: "city",
      label: "City / Uni",
      placeholder: "e.g. Vienna, TU Wien",
      q: "Great choice! Which city and university (or college)?",
      options: () => CITY_SUGGESTIONS[data.dest] || []
    },
    {
      k: "when",
      label: "Move-in",
      placeholder: "e.g. September 2027",
      q: "When do you plan to move in? (month and year)",
      options: upcomingMoveInOptions
    },
    {
      k: "budget",
      label: "Budget",
      placeholder: "e.g. €550 / month",
      q: "What’s your approximate monthly rent budget (in euros)?",
      options: () => ["Under €400", "€400–€600", "€600–€900", "€900+", "Flexible"]
    },
    {
      k: "type",
      label: "Room type",
      placeholder: "Pick an option or type one",
      q: "What kind of place feels right for you?",
      options: () => ["Private room", "Shared flat", "Student residence", "Studio", "Not sure yet"]
    },
    {
      k: "contact",
      label: "Contact",
      placeholder: "you@example.com or +43 660…",
      q: "Last one: what’s your email or WhatsApp number so our team can reach you?",
      validate: validateContact
    }
  ];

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

  function summaryText(source) {
    const obj = source || data;
    const lines = ["New student lead – Pabethris", ""];
    steps.forEach((s) => {
      lines.push(s.label + ": " + (obj[s.k] || "Not provided"));
    });
    return lines.join("\n");
  }

  function buildSubject(source) {
    const obj = source || data;
    const parts = ["Accommodation request"];
    if (obj.dest) parts.push(obj.dest);
    parts.push(obj.name || "Student");
    return parts.join(" – ");
  }

  function openMailApp(source) {
    const obj = source || data;
    const subject = buildSubject(obj);
    window.location.href =
      "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(summaryText(obj));
    showToast("Opening your email app…");
  }

  function openGmailCompose(source) {
    const obj = source || data;
    const subject = buildSubject(obj);
    const url =
      "https://mail.google.com/mail/?view=cm&fs=1&to=" +
      encodeURIComponent(EMAIL) +
      "&su=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(summaryText(obj));
    window.open(url, "_blank", "noopener,noreferrer");
    showToast("Opening Gmail compose…");
  }

  /* ---------- UI refs ---------- */
  const chat = document.getElementById("chat");
  const chatBackdrop = document.getElementById("chatBackdrop");
  const fabBtn = document.getElementById("fabBtn");
  const fabDot = document.getElementById("fabDot");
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

  const quickForm = document.getElementById("quickForm");
  const formDraftPill = document.getElementById("formDraftPill");
  const formError = document.getElementById("formError");
  const qfGmail = document.getElementById("qfGmail");
  const qfCopy = document.getElementById("qfCopy");
  const qfClear = document.getElementById("qfClear");

  let data = loadDraft();
  let historyStack = steps.filter((s) => Boolean(data[s.k])).map((s) => s.k);
  let started = false;
  let lastTrigger = null;
  let botTimer = null;

  /* ---------- Sync selections across page ---------- */
  function syncSelectionsUI() {
    const hasAny = steps.some((s) => Boolean(data[s.k]));

    // Destination pills active state
    document.querySelectorAll("[data-dest]").forEach((btn) => {
      const match = btn.getAttribute("data-dest") === data.dest;
      btn.setAttribute("aria-pressed", String(match));
    });

    // Housing type cards selected badge
    document.querySelectorAll("[data-type-card]").forEach((card) => {
      const match = card.getAttribute("data-type-card") === data.type;
      card.classList.toggle("is-selected", match);
    });

    // Floating button draft dot
    if (fabDot) fabDot.hidden = !hasAny;

    // Inline quick form draft pill & field values
    if (formDraftPill) formDraftPill.hidden = !hasAny;
    if (quickForm) {
      steps.forEach((s) => {
        const el = quickForm.elements[s.k];
        if (!el || document.activeElement === el) return;
        const val = data[s.k] || "";
        if (el.tagName === "SELECT") {
          const exists = Array.from(el.options).some((o) => o.value === val);
          el.value = exists ? val : "";
        } else {
          el.value = val;
        }
      });
    }
  }

  /* ---------- Chat logic ---------- */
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
      chatSub.textContent = nextIdx === -1 ? "Ready to send" : "Step " + (answeredCount + 1) + " of " + steps.length;
    }
    if (chatBack) chatBack.hidden = historyStack.length === 0;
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
      "Thank you, " + firstName + "! Review your summary below, then send it straight to our team — we’ll reply personally with student-friendly matches.",
      "bot"
    );
    renderSummaryCard();

    const mailBtn = document.createElement("button");
    mailBtn.type = "button";
    mailBtn.className = "opt opt-primary";
    mailBtn.textContent = "Send via email app";
    mailBtn.addEventListener("click", () => openMailApp(data));

    const row = document.createElement("div");
    row.className = "opt-row";

    const gmailBtn = document.createElement("button");
    gmailBtn.type = "button";
    gmailBtn.className = "opt opt-secondary";
    gmailBtn.textContent = "Open Gmail";
    gmailBtn.addEventListener("click", () => openGmailCompose(data));

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "opt opt-secondary";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", async () => {
      try {
        await copyText(summaryText(data));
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

    row.appendChild(gmailBtn);
    row.appendChild(copyBtn);
    row.appendChild(editBtn);

    opts.appendChild(mailBtn);
    opts.appendChild(row);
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
    const dynamicOpts = typeof step.options === "function" ? step.options() : [];
    if (step.k === "city" && data.dest && dynamicOpts.length) {
      inp.placeholder = "Tap a city above or type city + uni";
    } else {
      inp.placeholder = step.placeholder || "Type your answer…";
    }

    const render = () => {
      const prompt = step.k === "city" && data.dest && dynamicOpts.length
        ? "Great choice! Which city and university in " + data.dest + "? (Tap a city below or type your university too.)"
        : step.q.replace("{name}", data.name || "");
      addMessage(prompt, "bot");

      dynamicOpts.forEach((option) => {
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
      }, 250);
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
        inp.setAttribute("aria-invalid", "true");
        inp.focus();
        return;
      }
    }

    inp.removeAttribute("aria-invalid");
    addMessage(val, "me");
    data[step.k] = val;
    if (!historyStack.includes(step.k)) historyStack.push(step.k);
    saveDraft();
    syncSelectionsUI();
    inp.value = "";
    opts.innerHTML = "";
    askNext(true);
  }

  function rebuildConversation(note) {
    clearTimeout(botTimer);
    msgs.innerHTML = "";
    opts.innerHTML = "";
    inp.removeAttribute("aria-invalid");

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
    syncSelectionsUI();
    msgs.innerHTML = "";
    opts.innerHTML = "";
    inp.value = "";
    inp.removeAttribute("aria-invalid");
    askNext(false);
    inp.focus();
    showToast("Draft cleared");
  }

  function goBackOneStep() {
    if (!historyStack.length) return;
    const lastKey = historyStack.pop();
    delete data[lastKey];
    saveDraft();
    syncSelectionsUI();
    rebuildConversation();
    inp.focus();
  }

  function setChatBackdrop(open) {
    if (chatBackdrop) chatBackdrop.hidden = !open;
    document.body.classList.toggle("chat-sheet-open", open && mobileSheetQuery.matches);
  }

  function openChat(prefill, triggerEl) {
    if (triggerEl) lastTrigger = triggerEl;
    setMobileMenu(false);

    chat.hidden = false;
    setChatBackdrop(true);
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
      syncSelectionsUI();
    }

    if (!started) {
      started = true;
      const hasSaved = steps.some((s) => Boolean(data[s.k]));
      if (prefillApplied) {
        rebuildConversation("Saved “" + prefillApplied + "” for you.");
      } else if (hasSaved) {
        rebuildConversation("Welcome back — I kept your previous answers.");
      } else {
        askNext(false);
      }
    } else if (prefillApplied) {
      rebuildConversation("Updated! I’ve saved “" + prefillApplied + "” for you.");
    } else {
      rebuildConversation();
    }

    setTimeout(() => {
      if (!inp.disabled && !mobileSheetQuery.matches) inp.focus();
    }, 60);
  }

  function closeChat() {
    chat.hidden = true;
    setChatBackdrop(false);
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

  if (chatBackdrop) chatBackdrop.addEventListener("click", closeChat);
  if (chatClose) chatClose.addEventListener("click", closeChat);
  if (chatRestart) chatRestart.addEventListener("click", restartChat);
  if (chatBack) chatBack.addEventListener("click", goBackOneStep);

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    submitAnswer(inp.value);
  });

  inp.addEventListener("input", () => {
    inp.removeAttribute("aria-invalid");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!chat.hidden) closeChat();
      if (mobileMenu && !mobileMenu.hidden) setMobileMenu(false);
    }
  });

  /* ---------- Inline Quick Request Form (synced with same draft!) ---------- */
  function showFormError(msg, fieldEl) {
    if (!formError) return;
    formError.textContent = msg;
    formError.hidden = false;
    if (fieldEl) {
      fieldEl.setAttribute("aria-invalid", "true");
      fieldEl.focus();
    }
  }

  function clearFormError() {
    if (formError) {
      formError.hidden = true;
      formError.textContent = "";
    }
    if (quickForm) {
      quickForm.querySelectorAll("[aria-invalid]").forEach((el) => {
        el.removeAttribute("aria-invalid");
      });
    }
  }

  function readAndValidateQuickForm() {
    if (!quickForm) return null;
    clearFormError();

    const collected = {};
    for (const s of steps) {
      const el = quickForm.elements[s.k];
      const val = el ? el.value.trim() : "";
      if (!val) {
        showFormError("Please fill in “" + s.label + "” before sending.", el);
        return null;
      }
      if (s.k === "contact") {
        const err = validateContact(val);
        if (err) {
          showFormError(err, el);
          return null;
        }
      }
      collected[s.k] = val;
    }

    data = Object.assign({}, data, collected);
    historyStack = steps.filter((s) => Boolean(data[s.k])).map((s) => s.k);
    saveDraft();
    syncSelectionsUI();
    return collected;
  }

  if (quickForm) {
    quickForm.addEventListener("input", (e) => {
      const target = e.target;
      if (!target || !target.name) return;
      target.removeAttribute("aria-invalid");
      if (formError && !formError.hidden) formError.hidden = true;
      const val = target.value.trim();
      if (val) {
        data[target.name] = val;
        if (!historyStack.includes(target.name)) historyStack.push(target.name);
      } else {
        delete data[target.name];
        historyStack = historyStack.filter((k) => k !== target.name);
      }
      saveDraft();
      syncSelectionsUI();
    });

    quickForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const valid = readAndValidateQuickForm();
      if (valid) openMailApp(valid);
    });
  }

  if (qfGmail) {
    qfGmail.addEventListener("click", () => {
      const valid = readAndValidateQuickForm();
      if (valid) openGmailCompose(valid);
    });
  }

  if (qfCopy) {
    qfCopy.addEventListener("click", async () => {
      const valid = readAndValidateQuickForm();
      if (!valid) return;
      try {
        await copyText(summaryText(valid));
        qfCopy.textContent = "Copied ✓";
        showToast("Request details copied");
        setTimeout(() => {
          qfCopy.textContent = "Copy details";
        }, 2000);
      } catch (e) {
        showToast("Copy isn’t available here");
      }
    });
  }

  if (qfClear) {
    qfClear.addEventListener("click", () => {
      data = {};
      historyStack = [];
      clearDraft();
      clearFormError();
      if (quickForm) quickForm.reset();
      syncSelectionsUI();
      if (started) rebuildConversation("Cleared — ready whenever you want to start fresh.");
      showToast("Form cleared");
    });
  }

  /* ---------- Wire CTA / destination / room-type buttons ---------- */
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

  // Initial sync for any saved draft from a previous visit
  syncSelectionsUI();
})();
