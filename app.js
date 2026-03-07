// English Essay Lab (static)
// - Multi-book support
// - Quote bank with theme-specific meanings
// - Spaced repetition memoriser
// - 3-paragraph plan editor (3 quotes each)
// - Rubric grading + optional AI grading (OpenAI API key stored locally)

const STORAGE = {
  books: "eel_v3_books",
  activeBookId: "eel_v3_activeBookId",
  quotes: "eel_v3_quotes",
  memory: "eel_v3_memory",
  plans: "eel_v3_plans",
  settings: "eel_v3_settings"
};

const DEFAULT_THEMES = [
  "Friendship",
  "Isolation",
  "Dreams",
  "Power",
  "Prejudice",
  "Fear",
  "Hope",
  "Violence",
  "Mercy"
];

// Starter pack: Of Mice and Men (optional import)
const STARTER_PACKS = {
  omm: {
    key: "omm",
    title: "Of Mice and Men",
    author: "John Steinbeck",
    themes: ["Friendship", "Isolation", "Dreams", "Power", "Prejudice", "Fear", "Hope", "Violence", "Mercy"],
    quotes: [
      {
        text: "Guys like us, that work on ranches, are the loneliest guys in the world.",
        speaker: "George",
        location: "Chapter 1",
        themes: ["Isolation", "Friendship"],
        themeNotes: {
          Isolation: "Loneliness is framed as the normal condition of migrant labour, not personal failure.",
          Friendship: "George positions companionship as rare resistance to that loneliness."
        }
      },
      {
        text: "With us it ain't like that. We got a future.",
        speaker: "George",
        location: "Chapter 1",
        themes: ["Friendship", "Dreams", "Hope"],
        themeNotes: {
          Friendship: "'With us' builds a shared identity.",
          Dreams: "The dream functions as survival language.",
          Hope: "Hope is spoken into existence through repetition."
        }
      },
      {
        text: "A guy needs somebody—to be near him.",
        speaker: "Crooks",
        location: "Chapter 4",
        themes: ["Isolation", "Hope"],
        themeNotes: {
          Isolation: "Loneliness becomes psychological risk.",
          Hope: "Even guarded characters still long for connection."
        }
      },
      {
        text: "S'pose you couldn't go into the bunk house and play rummy 'cause you was black.",
        speaker: "Crooks",
        location: "Chapter 4",
        themes: ["Prejudice", "Power", "Isolation"],
        themeNotes: {
          Prejudice: "Racism is shown as daily structure.",
          Power: "Role-reversal forces empathy and shows social powerlessness.",
          Isolation: "Spaces enforce separation."
        }
      },
      {
        text: "I get lonely.",
        speaker: "Curley's wife",
        location: "Chapter 5",
        themes: ["Isolation", "Prejudice"],
        themeNotes: {
          Isolation: "A brief confession reveals her confinement.",
          Prejudice: "Gender limits shape her behaviour and voice."
        }
      },
      {
        text: "They left all the weak ones here.",
        speaker: "Candy",
        location: "Chapter 2",
        themes: ["Power", "Prejudice"],
        themeNotes: {
          Power: "People are ranked by usefulness.",
          Prejudice: "Age/disability become social inferiority."
        }
      },
      {
        text: "I think I knowed from the very first. I think I knowed we'd never do her.",
        speaker: "Candy",
        location: "Chapter 5",
        themes: ["Dreams", "Hope"],
        themeNotes: {
          Dreams: "The dream is fragile under material conditions.",
          Hope: "Hope sustains even when failure is likely."
        }
      },
      {
        text: "Tell me about the rabbits, George.",
        speaker: "Lennie",
        location: "Chapter 1 / 6",
        themes: ["Dreams", "Hope", "Mercy"],
        themeNotes: {
          Dreams: "The request makes the dream a ritual.",
          Hope: "Imagined comfort replaces security.",
          Mercy: "George uses the dream to calm Lennie at the end."
        }
      },
      {
        text: "Maybe ever'body in the whole damn world is scared of each other.",
        speaker: "Crooks",
        location: "Chapter 4",
        themes: ["Fear", "Power", "Isolation"],
        themeNotes: {
          Fear: "Fear is social, not just personal.",
          Power: "Mistrust sustains hierarchy.",
          Isolation: "Mutual fear blocks solidarity."
        }
      },
      {
        text: "No, Lennie. I ain't mad. I never been mad, an' I ain't now.",
        speaker: "George",
        location: "Chapter 6",
        themes: ["Mercy", "Friendship", "Violence"],
        themeNotes: {
          Mercy: "He tries to make the final moment calm.",
          Friendship: "Care remains even in separation.",
          Violence: "Violence is framed as tragic necessity."
        }
      },
      {
        text: "You hadda, George. I swear you hadda.",
        speaker: "Slim",
        location: "Chapter 6",
        themes: ["Mercy", "Violence"],
        themeNotes: {
          Mercy: "Slim reframes the act as reluctant compassion.",
          Violence: "The ranch moral world normalises force."
        }
      },
      {
        text: "I done a bad thing.",
        speaker: "Lennie",
        location: "Chapter 5",
        themes: ["Fear", "Violence"],
        themeNotes: {
          Fear: "He fears George's reaction.",
          Violence: "Simple diction heightens tragedy."
        }
      }
    ],
    templates: [
      {
        id: "omm-isolation",
        title: "Isolation (3-paragraph)",
        theme: "Isolation",
        prompt: "How does Steinbeck present isolation in Of Mice and Men?",
        thesis:
          "Steinbeck presents isolation as a structural condition of ranch life, where race, gender, age, and disability decide who belongs and who is silenced.",
        paragraphs: [
          {
            claim: "Migrant life produces loneliness even in shared spaces.",
            quoteHints: [
              "Guys like us, that work on ranches, are the loneliest guys in the world.",
              "With us it ain't like that. We got a future.",
              "Maybe ever'body in the whole damn world is scared of each other."
            ],
            link: "Companionship becomes abnormal—and therefore fragile—in this environment."
          },
          {
            claim: "Crooks shows racial isolation as enforced power.",
            quoteHints: [
              "A guy needs somebody—to be near him.",
              "S'pose you couldn't go into the bunk house and play rummy 'cause you was black.",
              "I get lonely."
            ],
            link: "Steinbeck ties private pain to public systems of exclusion."
          },
          {
            claim: "By the end, isolation collapses hope and leaves only loss.",
            quoteHints: [
              "I think I knowed from the very first. I think I knowed we'd never do her.",
              "No, Lennie. I ain't mad. I never been mad, an' I ain't now.",
              "You hadda, George. I swear you hadda."
            ],
            link: "Even compassion is expressed through separation and violence."
          }
        ],
        conclusion:
          "Ultimately, the novella argues that loneliness is produced by social arrangements, and individual kindness can only partly resist them."
      }
    ]
  }
};

const BOX_INTERVALS = [0, 1, 3, 7, 14, 30];

const AI_PRESETS = [
  {
    id: "ollama-free",
    name: "Free local model (Ollama)",
    provider: "ollama",
    baseUrl: "http://localhost:11434",
    model: "llama3.2:latest",
    apiKey: "",
    note: "Free/local. Install Ollama then run: ollama pull llama3.2"
  },
  {
    id: "openrouter-free",
    name: "OpenRouter free model",
    provider: "openrouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "nvidia/nemotron-3-nano-30b-a3b:free",
    apiKey: "",
    note: "Requires OpenRouter key. Uses a free-tier model."
  },
  {
    id: "openai",
    name: "OpenAI (paid)",
    provider: "openai",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4.1-mini",
    apiKey: "",
    note: "Requires OpenAI key."
  }
];

const ADVANCED_VOCAB_BANK = [
  {
    word: "multifaceted",
    meaning: "having many connected parts or dimensions that need to be considered together",
    example: "Steinbeck presents Curley’s wife as a multifaceted figure whose isolation is shaped by both gendered expectations and social class."
  },
  {
    word: "juxtaposition",
    meaning: "placing two ideas, images, or characters side by side to highlight contrast",
    example: "The juxtaposition of George and Crooks reveals how different forms of loneliness operate on the ranch."
  },
  {
    word: "inexorable",
    meaning: "impossible to stop or prevent; relentless",
    example: "The novel frames the collapse of the American Dream as an inexorable result of economic hardship."
  },
  {
    word: "paradoxical",
    meaning: "appearing contradictory but containing a deeper truth",
    example: "George’s final act is paradoxical, combining violence with compassion in the same moment."
  },
  {
    word: "ostensibly",
    meaning: "apparently or on the surface, though not necessarily in reality",
    example: "Slim is ostensibly neutral, yet his authority quietly shapes how others interpret moral decisions."
  },
  {
    word: "ameliorate",
    meaning: "to make a difficult situation better or more tolerable",
    example: "The dream of the farm functions as a narrative device to ameliorate the men’s daily alienation."
  },
  {
    word: "pernicious",
    meaning: "causing serious harm in a gradual or subtle way",
    example: "Steinbeck critiques the pernicious effects of prejudice, showing how routine exclusion damages identity."
  },
  {
    word: "ubiquitous",
    meaning: "present everywhere; widespread",
    example: "Fear is ubiquitous in the novella, influencing characters across every social position."
  },
  {
    word: "evocative",
    meaning: "bringing strong images, feelings, or memories to mind",
    example: "The recurring image of rabbits is evocative because it transforms a simple fantasy into emotional refuge."
  },
  {
    word: "ambivalent",
    meaning: "having mixed or conflicting feelings about something",
    example: "Candy is ambivalent about hope, clinging to the dream while also anticipating its failure."
  },
  {
    word: "hegemony",
    meaning: "dominance by one social group over others, especially through accepted norms",
    example: "The bunkhouse hierarchy reflects a hegemony that normalises racial and economic inequality."
  },
  {
    word: "quintessential",
    meaning: "the most perfect or typical example of a quality",
    example: "Lennie becomes the quintessential tragic outsider whose innocence is incompatible with a brutal social order."
  }
];

let state = {
  books: [],
  activeBookId: null,
  quotes: [],
  memory: {},
  plans: [],
  settings: {
    aiConnections: [],
    activeAiConnectionId: null,
    gradeCustomRubricText: "",
    memoryTimerSeconds: 0,
    memoriseTimerSeconds: 0,
    vocabCurrentWord: null,
    vocabRecentWords: []
  }
};

let memorySession = null;
let memoryChecked = false;
let memoryTimerInterval = null;
let memoryTimerRemaining = 0;

let memoriseSession = null;
let memoriseTimerInterval = null;
let memoriseTimerRemaining = 0;

const $ = (id) => document.getElementById(id);

// -----------------
// MODAL (replaces window.prompt/confirm so buttons work reliably)
// -----------------

let modal = {
  backdrop: null,
  titleEl: null,
  bodyEl: null,
  actionsEl: null,
  resolve: null
};

function initModal() {
  modal.backdrop = $("modalBackdrop");
  modal.titleEl = $("modalTitle");
  modal.bodyEl = $("modalBody");
  modal.actionsEl = $("modalActions");

  // Close on background click
  modal.backdrop?.addEventListener("click", (e) => {
    if (e.target === modal.backdrop) closeModal(null);
  });

  // Escape to close
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.backdrop?.classList.contains("hidden")) {
      closeModal(null);
    }
  });
}

function closeModal(result) {
  try {
    modal.backdrop?.classList.add("hidden");
    modal.backdrop?.setAttribute("aria-hidden", "true");
    modal.titleEl.textContent = "";
    modal.bodyEl.innerHTML = "";
    modal.actionsEl.innerHTML = "";
  } finally {
    if (modal.resolve) {
      const r = modal.resolve;
      modal.resolve = null;
      r(result);
    }
  }
}

function showModal({ title, bodyHtml, actions }) {
  modal.titleEl.textContent = title || "";
  modal.bodyEl.innerHTML = bodyHtml || "";
  modal.actionsEl.innerHTML = "";

  (actions || []).forEach((a) => {
    const btn = document.createElement("button");
    btn.textContent = a.text;
    btn.className = a.className || "ghost";
    btn.addEventListener("click", () => closeModal(a.id));
    modal.actionsEl.appendChild(btn);
  });

  modal.backdrop?.classList.remove("hidden");
  modal.backdrop?.setAttribute("aria-hidden", "false");

  return new Promise((resolve) => {
    modal.resolve = resolve;
  });
}

async function modalConfirm({ title, message, danger = false, confirmText = "Confirm", cancelText = "Cancel" }) {
  const res = await showModal({
    title: title || "Confirm",
    bodyHtml: `<p class="small">${escapeHtml(message || "")}</p>`,
    actions: [
      { id: "cancel", text: cancelText, className: "ghost" },
      { id: "confirm", text: confirmText, className: danger ? "danger" : "primary" }
    ]
  });
  return res === "confirm";
}

async function modalPrompt({ title, label, defaultValue = "", placeholder = "", confirmText = "OK" }) {
  const inputId = `modal-input-${crypto.randomUUID()}`;
  const body = `
    <label>${escapeHtml(label || "Value")}</label>
    <input id="${inputId}" value="${escapeHtml(defaultValue)}" placeholder="${escapeHtml(placeholder)}" />
  `;

  const resP = showModal({
    title: title || "Input",
    bodyHtml: body,
    actions: [
      { id: "cancel", text: "Cancel", className: "ghost" },
      { id: "ok", text: confirmText, className: "primary" }
    ]
  });

  // focus
  setTimeout(() => {
    const el = document.getElementById(inputId);
    el?.focus();
    el?.select?.();
  }, 0);

  const res = await resP;
  if (res !== "ok") return null;
  return document.getElementById(inputId)?.value?.trim() || "";
}

function init() {
  initModal();
  loadState();
  ensureAtLeastOneBook();
  bindNav();
  bindEvents();
  renderAll();
}

function loadState() {
  state.books = safeJson(STORAGE.books, []);
  state.activeBookId = localStorage.getItem(STORAGE.activeBookId) || null;
  state.quotes = safeJson(STORAGE.quotes, []);
  state.memory = safeJson(STORAGE.memory, {});
  state.plans = safeJson(STORAGE.plans, []);

  const rawSettings = safeJson(STORAGE.settings, {});
  state.settings = { ...state.settings, ...rawSettings };

  // migration from old single-key settings
  if (!Array.isArray(state.settings.aiConnections)) state.settings.aiConnections = [];
  if (typeof state.settings.activeAiConnectionId !== "string") state.settings.activeAiConnectionId = null;
  if (typeof state.settings.gradeCustomRubricText !== "string") state.settings.gradeCustomRubricText = "";
  if (typeof state.settings.memoryTimerSeconds !== "number") state.settings.memoryTimerSeconds = 0;
  if (typeof state.settings.memoriseTimerSeconds !== "number") state.settings.memoriseTimerSeconds = state.settings.memoryTimerSeconds || 0;
  if (!state.settings.vocabCurrentWord || typeof state.settings.vocabCurrentWord !== "object") state.settings.vocabCurrentWord = null;
  if (
    state.settings.vocabCurrentWord &&
    (typeof state.settings.vocabCurrentWord.word !== "string" ||
      typeof state.settings.vocabCurrentWord.meaning !== "string" ||
      typeof state.settings.vocabCurrentWord.example !== "string")
  ) {
    state.settings.vocabCurrentWord = null;
  }
  if (!Array.isArray(state.settings.vocabRecentWords)) state.settings.vocabRecentWords = [];

  if ((rawSettings.openaiKey || rawSettings.openaiModel) && !rawSettings._legacyMigrated) {
    const migrated = {
      id: crypto.randomUUID(),
      name: "Migrated OpenAI",
      provider: "openai",
      baseUrl: "https://api.openai.com/v1",
      model: rawSettings.openaiModel || "gpt-4.1-mini",
      apiKey: rawSettings.openaiKey || ""
    };
    state.settings.aiConnections.unshift(migrated);
    state.settings.activeAiConnectionId = migrated.id;
    state.settings._legacyMigrated = true;
    delete state.settings.openaiKey;
    delete state.settings.openaiModel;
  }

  // ensure at least one default connection helper exists (not active unless chosen)
  if (!state.settings.aiConnections.length) {
    const p = AI_PRESETS[0];
    state.settings.aiConnections.push({
      id: crypto.randomUUID(),
      name: p.name,
      provider: p.provider,
      baseUrl: p.baseUrl,
      model: p.model,
      apiKey: p.apiKey
    });
    state.settings.activeAiConnectionId = state.settings.aiConnections[0].id;
  }
}

function saveState() {
  localStorage.setItem(STORAGE.books, JSON.stringify(state.books));
  if (state.activeBookId) localStorage.setItem(STORAGE.activeBookId, state.activeBookId);
  localStorage.setItem(STORAGE.quotes, JSON.stringify(state.quotes));
  localStorage.setItem(STORAGE.memory, JSON.stringify(state.memory));
  localStorage.setItem(STORAGE.plans, JSON.stringify(state.plans));
  localStorage.setItem(STORAGE.settings, JSON.stringify(state.settings));
}

function ensureAtLeastOneBook() {
  if (state.books.length) {
    if (!state.activeBookId || !state.books.some((b) => b.id === state.activeBookId)) {
      state.activeBookId = state.books[0].id;
    }
    return;
  }

  const book = {
    id: crypto.randomUUID(),
    title: "(New book)",
    author: "",
    themes: [...DEFAULT_THEMES],
    createdAt: new Date().toISOString()
  };

  state.books = [book];
  state.activeBookId = book.id;
  saveState();
}

function currentBook() {
  return state.books.find((b) => b.id === state.activeBookId) || state.books[0];
}

function bookQuotes() {
  return state.quotes.filter((q) => q.bookId === currentBook().id);
}

function bookPlans() {
  return state.plans.filter((p) => p.bookId === currentBook().id);
}

function starterForBook(book) {
  if (!book) return null;
  const title = (book.title || "").toLowerCase().trim();
  if (title === "of mice and men") return STARTER_PACKS.omm;
  return null;
}

function bindNav() {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
      $(btn.dataset.tab).classList.add("active");
    });
  });
}

function bindEvents() {
  // Sidebar
  $("bookSelect").addEventListener("change", () => {
    state.activeBookId = $("bookSelect").value;
    saveState();
    renderAll();
  });

  $("goBooksBtn").addEventListener("click", () => {
    document.querySelector(".tab-btn[data-tab='books']").click();
  });

  // Books
  $("addBookBtn").addEventListener("click", addBook);
  $("aiBookThemesBtn").addEventListener("click", aiSuggestBookThemes);
  $("createOmmpackBtn").addEventListener("click", createOmmpackBook);

  // Quotes
  $("loadPrebuiltBtn").addEventListener("click", loadPrebuiltToForm);
  $("importAllPrebuiltBtn").addEventListener("click", importStarterQuotes);
  $("saveQuoteBtn").addEventListener("click", saveQuoteFromForm);
  $("aiSuggestQuoteThemesBtn").addEventListener("click", aiSuggestQuoteThemes);
  $("aiQuoteMeaningsBtn").addEventListener("click", aiFillQuoteMeanings);
  $("clearQuoteBtn").addEventListener("click", clearQuoteForm);

  $("quoteFilterTheme").addEventListener("change", renderQuoteList);
  $("quoteSearch").addEventListener("input", renderQuoteList);
  $("quoteSort").addEventListener("change", renderQuoteList);

  // Recall (legacy memorise system)
  $("startMemorySessionBtn").addEventListener("click", startMemorySession);
  $("memoryTheme").addEventListener("change", renderMemoryDueCount);
  $("checkMemoryAnswerBtn").addEventListener("click", checkMemoryAnswer);
  $("memoryAgainBtn").addEventListener("click", () => rateMemory("again"));
  $("memoryHardBtn").addEventListener("click", () => rateMemory("hard"));
  $("memoryGoodBtn").addEventListener("click", () => rateMemory("good"));
  $("memoryEasyBtn").addEventListener("click", () => rateMemory("easy"));
  $("aiMemoryHintBtn").addEventListener("click", aiMemoryHint);

  // Memorise (typing run)
  $("memoriseSource").addEventListener("change", onMemoriseSourceChange);
  $("memoriseTheme").addEventListener("change", onMemoriseThemeChange);
  $("startMemoriseBtn").addEventListener("click", startMemoriseRun);
  $("nextMemoriseStageBtn").addEventListener("click", moveToNextMemoriseStage);
  $("resetMemoriseBtn").addEventListener("click", resetMemoriseRun);
  $("memoriseTypeInput").addEventListener("input", renderMemoriseWordStream);
  $("memoriseTypeInput").addEventListener("keydown", onMemoriseTypingKeydown);

  // Expand Vocabulary
  $("nextVocabWordBtn").addEventListener("click", showNextVocabularyWord);
  $("gradeVocabSentenceBtn").addEventListener("click", gradeVocabularySentence);
  $("clearVocabSentenceBtn").addEventListener("click", () => {
    $("vocabSentenceInput").value = "";
    setOutputMarkdown("vocabGradeOutput", "");
  });

  // Plans
  $("newPlanBtn").addEventListener("click", () => buildPlanEditor());
  $("loadTemplateBtn").addEventListener("click", loadTemplateIntoEditor);
  $("aiDraftPlanBtn").addEventListener("click", aiDraftPlan);
  $("aiPolishPlanBtn").addEventListener("click", aiPolishPlanLanguage);
  $("savePlanBtn").addEventListener("click", savePlanFromEditor);
  $("copyPlanBtn").addEventListener("click", copyPlanToClipboard);

  // Grade
  $("aiGradeBtn").addEventListener("click", gradeAI);
  $("gradeRubricText").addEventListener("input", () => {
    state.settings.gradeCustomRubricText = $("gradeRubricText").value;
    saveState();
  });
  $("gradeRubricFile").addEventListener("change", onRubricFilePicked);
  $("clearRubricBtn").addEventListener("click", () => {
    $("gradeRubricText").value = "";
    if ($("gradeRubricFile")) $("gradeRubricFile").value = "";
    state.settings.gradeCustomRubricText = "";
    saveState();
  });
  $("goSettingsFromGradeBtn").addEventListener("click", () => {
    document.querySelector(".tab-btn[data-tab='settings']")?.click();
  });

  // Settings
  $("applyAiPresetBtn").addEventListener("click", applyAiPresetToForm);
  $("aiProvider").addEventListener("change", applyProviderDefaults);
  $("saveAiConnBtn").addEventListener("click", saveAiConnectionFromForm);
  $("testAiConnBtn").addEventListener("click", testAiConnectionFromForm);
  $("clearAiConnFormBtn").addEventListener("click", clearAiConnectionForm);
}

function renderAll() {
  renderBookSelect();
  renderBookList();

  renderThemeControls();
  renderStarterQuoteSelect();
  renderQuoteList();

  renderMemoryControls();
  renderMemoryDueCount();
  renderMemoriseControls();
  renderVocabularyControls();

  renderPlanControls();
  renderSavedPlans();

  renderSettingsControls();
  renderGradeControls();
}

// -----------------
// BOOKS
// -----------------

function addBook() {
  const title = $("newBookTitle").value.trim();
  const author = $("newBookAuthor").value.trim();
  const themesRaw = $("newBookThemes").value.trim();

  if (!title) {
    alert("Title required.");
    return;
  }

  const themes = themesRaw
    ? themesRaw.split(",").map((t) => toTitle(norm(t))).filter(Boolean)
    : [...DEFAULT_THEMES];

  const book = {
    id: crypto.randomUUID(),
    title,
    author,
    themes: Array.from(new Set(themes)),
    createdAt: new Date().toISOString()
  };

  state.books.unshift(book);
  state.activeBookId = book.id;

  $("newBookTitle").value = "";
  $("newBookAuthor").value = "";
  $("newBookThemes").value = "";

  saveState();
  renderAll();
  alert("Book added.");
}

function createOmmpackBook() {
  const pack = STARTER_PACKS.omm;
  // Avoid duplicates by title
  const existing = state.books.find((b) => (b.title || "").toLowerCase().trim() === pack.title.toLowerCase());
  if (existing) {
    state.activeBookId = existing.id;
    saveState();
    renderAll();
    alert("Of Mice and Men already exists. Switched to it.");
    return;
  }

  const book = {
    id: crypto.randomUUID(),
    title: pack.title,
    author: pack.author,
    themes: [...pack.themes],
    createdAt: new Date().toISOString()
  };

  state.books.unshift(book);
  state.activeBookId = book.id;

  saveState();
  renderAll();
  alert("Starter book added. You can import its quotes in Quotes.");
}

function renderBookSelect() {
  const select = $("bookSelect");
  select.innerHTML = "";

  state.books.forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b.id;
    opt.textContent = b.author ? `${b.title} — ${b.author}` : b.title;
    select.appendChild(opt);
  });

  select.value = currentBook().id;
}

function renderBookList() {
  const host = $("bookList");
  const active = currentBook().id;

  host.innerHTML = state.books
    .map((b) => {
      const isActive = b.id === active;
      const themeCount = (b.themes || []).length;
      const quoteCount = state.quotes.filter((q) => q.bookId === b.id).length;
      return `
        <div class="quote-card" data-id="${b.id}">
          <p><strong>${escapeHtml(b.title)}</strong>${b.author ? ` <span class="small">— ${escapeHtml(b.author)}</span>` : ""}</p>
          <p class="small">Themes: ${themeCount} • Quotes: ${quoteCount} ${isActive ? "• (current)" : ""}</p>
          <div class="actions">
            <button class="ghost" data-action="switch">Use</button>
            <button class="ghost" data-action="edit">Edit</button>
            <button class="danger" data-action="delete">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");

  host.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bookId = btn.closest(".quote-card").dataset.id;
      const action = btn.dataset.action;
      if (action === "switch") {
        state.activeBookId = bookId;
        saveState();
        renderAll();
      }
      if (action === "edit") editBook(bookId);
      if (action === "delete") deleteBook(bookId);
    });
  });
}

async function editBook(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;

  const titleId = `book-title-${crypto.randomUUID()}`;
  const authorId = `book-author-${crypto.randomUUID()}`;
  const themesId = `book-themes-${crypto.randomUUID()}`;

  const bodyHtml = `
    <div class="row three">
      <div>
        <label>Title</label>
        <input id="${titleId}" value="${escapeHtml(book.title)}" />
      </div>
      <div>
        <label>Author</label>
        <input id="${authorId}" value="${escapeHtml(book.author || "")}" />
      </div>
      <div>
        <label>Themes (comma-separated)</label>
        <input id="${themesId}" value="${escapeHtml((book.themes || []).join(", "))}" />
      </div>
    </div>
    <p class="small">Tip: themes control the checkboxes and filters for this book.</p>
  `;

  const resP = showModal({
    title: "Edit book",
    bodyHtml,
    actions: [
      { id: "cancel", text: "Cancel", className: "ghost" },
      { id: "save", text: "Save", className: "primary" }
    ]
  });

  setTimeout(() => {
    document.getElementById(titleId)?.focus();
  }, 0);

  const res = await resP;
  if (res !== "save") return;

  const title = document.getElementById(titleId)?.value?.trim() || "";
  const author = document.getElementById(authorId)?.value?.trim() || "";
  const themesRaw = document.getElementById(themesId)?.value || "";

  if (!title) {
    alert("Title required.");
    return;
  }

  book.title = title;
  book.author = author;
  book.themes = Array.from(
    new Set(
      themesRaw
        .split(",")
        .map((t) => toTitle(norm(t)))
        .filter(Boolean)
    )
  );

  saveState();
  renderAll();
}

async function deleteBook(bookId) {
  const book = state.books.find((b) => b.id === bookId);
  if (!book) return;

  const qCount = state.quotes.filter((q) => q.bookId === bookId).length;
  const pCount = state.plans.filter((p) => p.bookId === bookId).length;

  const ok = await modalConfirm({
    title: "Delete book",
    message: `Delete “${book.title}”? This will also delete ${qCount} quote(s) and ${pCount} plan(s) for this book.`,
    danger: true,
    confirmText: "Delete"
  });

  if (!ok) return;

  state.books = state.books.filter((b) => b.id !== bookId);
  state.quotes = state.quotes.filter((q) => q.bookId !== bookId);
  state.plans = state.plans.filter((p) => p.bookId !== bookId);

  if (state.books.length === 0) {
    state.activeBookId = null;
    ensureAtLeastOneBook();
  } else if (state.activeBookId === bookId) {
    state.activeBookId = state.books[0].id;
  }

  saveState();
  renderAll();
}

// -----------------
// THEMES / CONTROLS
// -----------------

function renderThemeControls() {
  renderThemeCheckboxes();
  fillThemeSelect($("quoteFilterTheme"), true);
  fillThemeSelect($("memoryTheme"), true);
  fillThemeSelect($("memoriseTheme"), false);
  fillThemeSelect($("planTheme"), false);
}

function renderThemeCheckboxes() {
  const wrap = $("themeCheckboxes");
  const notes = $("themeNotesArea");
  wrap.innerHTML = "";
  notes.innerHTML = "";

  const themes = currentBook().themes || [];

  themes.forEach((theme) => {
    const id = `theme-${slug(theme)}`;

    const pill = document.createElement("label");
    pill.className = "theme-pill";
    pill.innerHTML = `<input type="checkbox" value="${escapeHtml(theme)}" id="${id}" /> ${escapeHtml(theme)}`;
    wrap.appendChild(pill);

    const noteBox = document.createElement("div");
    noteBox.className = "note-box hidden";
    noteBox.dataset.theme = theme;
    noteBox.innerHTML = `
      <label>${escapeHtml(theme)} meaning</label>
      <textarea id="note-${slug(theme)}" rows="2" placeholder="Meaning for ${escapeHtml(theme)}"></textarea>
      <div class="actions">
        <button type="button" class="ghost ai-theme-meaning-btn" data-theme="${escapeHtml(theme)}">AI: fill/strengthen ${escapeHtml(theme)} analysis</button>
      </div>
    `;
    notes.appendChild(noteBox);

    noteBox.querySelector(".ai-theme-meaning-btn")?.addEventListener("click", () => aiFillOrStrengthenThemeMeaning(theme));

    pill.querySelector("input").addEventListener("change", updateThemeNoteVisibility);
  });
}

function updateThemeNoteVisibility() {
  (currentBook().themes || []).forEach((theme) => {
    const box = document.querySelector(`.note-box[data-theme="${theme}"]`);
    const cb = document.getElementById(`theme-${slug(theme)}`);
    if (!box || !cb) return;
    if (cb.checked) box.classList.remove("hidden");
    else box.classList.add("hidden");
  });
}

function fillThemeSelect(select, withAll) {
  const themes = currentBook().themes || [];
  select.innerHTML = withAll ? `<option value="all">All</option>` : "";
  themes.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t;
    opt.textContent = t;
    select.appendChild(opt);
  });
}

// -----------------
// STARTER QUOTES
// -----------------

function renderStarterQuoteSelect() {
  const select = $("prebuiltSelect");
  const pack = starterForBook(currentBook());

  if (!pack) {
    select.innerHTML = `<option value="">(none for this book)</option>`;
    $("importAllPrebuiltBtn").disabled = true;
    $("loadPrebuiltBtn").disabled = true;
    return;
  }

  $("importAllPrebuiltBtn").disabled = false;
  $("loadPrebuiltBtn").disabled = false;

  select.innerHTML = `<option value="">Select...</option>`;
  pack.quotes.forEach((q, i) => {
    const opt = document.createElement("option");
    opt.value = String(i);
    opt.textContent = `${q.speaker || "?"} (${q.location || "?"}) — ${shorten(q.text, 45)}`;
    select.appendChild(opt);
  });
}

function loadPrebuiltToForm() {
  const idx = $("prebuiltSelect").value;
  if (idx === "") return;

  const pack = starterForBook(currentBook());
  if (!pack) return;
  const q = pack.quotes[Number(idx)];
  if (!q) return;

  $("editingQuoteId").value = "";
  $("quoteText").value = q.text;
  $("quoteSpeaker").value = q.speaker;
  $("quoteLocation").value = q.location;
  $("quoteMemorise").value = "yes";

  (currentBook().themes || []).forEach((theme) => {
    const cb = document.getElementById(`theme-${slug(theme)}`);
    if (cb) cb.checked = (q.themes || []).includes(theme);

    const area = document.getElementById(`note-${slug(theme)}`);
    if (area) area.value = q.themeNotes?.[theme] || "";
  });

  updateThemeNoteVisibility();
}

function importStarterQuotes() {
  const pack = starterForBook(currentBook());
  if (!pack) return;

  const existingKey = new Set(bookQuotes().map((q) => `${q.text}|${q.speaker}|${q.location}`));

  let added = 0;
  pack.quotes.forEach((q) => {
    const key = `${q.text}|${q.speaker}|${q.location}`;
    if (existingKey.has(key)) return;

    const newQuote = {
      id: crypto.randomUUID(),
      bookId: currentBook().id,
      text: q.text,
      speaker: q.speaker,
      location: q.location,
      themes: [...(q.themes || [])],
      themeNotes: { ...(q.themeNotes || {}) },
      memorise: true,
      createdAt: new Date().toISOString()
    };

    state.quotes.unshift(newQuote);
    ensureMemoryEntry(newQuote.id);
    added += 1;
  });

  saveState();
  renderAll();
  alert(`Imported ${added} quotes.`);
}

// -----------------
// QUOTES
// -----------------

function saveQuoteFromForm() {
  const id = $("editingQuoteId").value;
  const text = $("quoteText").value.trim();
  const speaker = $("quoteSpeaker").value.trim();
  const location = $("quoteLocation").value.trim();
  const memorise = $("quoteMemorise").value === "yes";

  if (!text) return alert("Quote required.");

  const themes = (currentBook().themes || []).filter((theme) => document.getElementById(`theme-${slug(theme)}`)?.checked);
  if (!themes.length) return alert("Select at least one theme.");

  const themeNotes = {};
  (currentBook().themes || []).forEach((theme) => {
    const value = document.getElementById(`note-${slug(theme)}`)?.value.trim();
    if (value) themeNotes[theme] = value;
  });

  if (id) {
    const idx = state.quotes.findIndex((q) => q.id === id);
    if (idx >= 0) {
      state.quotes[idx] = {
        ...state.quotes[idx],
        text,
        speaker,
        location,
        themes,
        themeNotes,
        memorise,
        updatedAt: new Date().toISOString()
      };
      if (memorise) ensureMemoryEntry(id);
    }
  } else {
    const newQuote = {
      id: crypto.randomUUID(),
      bookId: currentBook().id,
      text,
      speaker,
      location,
      themes,
      themeNotes,
      memorise,
      createdAt: new Date().toISOString()
    };

    state.quotes.unshift(newQuote);
    ensureMemoryEntry(newQuote.id);
  }

  saveState();
  clearQuoteForm();
  renderAll();
}

function clearQuoteForm() {
  $("editingQuoteId").value = "";
  $("quoteText").value = "";
  $("quoteSpeaker").value = "";
  $("quoteLocation").value = "";
  $("quoteMemorise").value = "yes";
  $("prebuiltSelect").value = "";

  (currentBook().themes || []).forEach((theme) => {
    const cb = document.getElementById(`theme-${slug(theme)}`);
    if (cb) cb.checked = false;
    const area = document.getElementById(`note-${slug(theme)}`);
    if (area) area.value = "";
  });
  updateThemeNoteVisibility();
  $("quoteAiOutput").innerHTML = "";
}

function renderQuoteList() {
  const host = $("quoteList");
  const themeFilter = $("quoteFilterTheme").value;
  const search = $("quoteSearch").value.toLowerCase().trim();
  const sort = $("quoteSort").value;

  let data = [...bookQuotes()];

  if (themeFilter !== "all") {
    data = data.filter((q) => q.themes.includes(themeFilter));
  }

  if (search) {
    data = data.filter((q) => {
      const hay = `${q.text} ${q.speaker} ${q.location}`.toLowerCase();
      return hay.includes(search);
    });
  }

  if (sort === "location") {
    data.sort((a, b) => String(a.location || "").localeCompare(String(b.location || ""), undefined, { numeric: true }));
  } else {
    data.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
  }

  if (!data.length) {
    host.innerHTML = `<p class="small">No quotes yet.</p>`;
    return;
  }

  host.innerHTML = data
    .map((q) => {
      const noteLines = q.themes
        .map((t) => {
          const note = q.themeNotes?.[t];
          return note ? `<li><strong>${escapeHtml(t)}:</strong> ${escapeHtml(note)}</li>` : "";
        })
        .filter(Boolean)
        .join("");

      return `
        <div class="quote-card" data-id="${q.id}">
          <p class="quote-text">“${escapeHtml(q.text)}”</p>
          <p class="small">${escapeHtml(q.speaker || "")} ${q.location ? `• ${escapeHtml(q.location)}` : ""}</p>
          <div class="chips">${q.themes.map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join("")}</div>
          ${noteLines ? `<details><summary>Theme meanings</summary><ul>${noteLines}</ul></details>` : ""}
          <div class="actions">
            <button class="ghost" data-action="edit">Edit</button>
            <button class="ghost" data-action="toggle-memory">${q.memorise ? "Remove from recall set" : "Add to recall set"}</button>
            <button class="danger" data-action="delete">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");

  host.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".quote-card");
      const id = card.dataset.id;
      const action = btn.dataset.action;
      if (action === "edit") editQuote(id);
      if (action === "delete") deleteQuote(id);
      if (action === "toggle-memory") toggleMemoryFlag(id);
    });
  });
}

function editQuote(id) {
  const q = state.quotes.find((x) => x.id === id);
  if (!q) return;

  $("editingQuoteId").value = q.id;
  $("quoteText").value = q.text;
  $("quoteSpeaker").value = q.speaker || "";
  $("quoteLocation").value = q.location || "";
  $("quoteMemorise").value = q.memorise ? "yes" : "no";

  (currentBook().themes || []).forEach((theme) => {
    const cb = document.getElementById(`theme-${slug(theme)}`);
    if (cb) cb.checked = (q.themes || []).includes(theme);
    const area = document.getElementById(`note-${slug(theme)}`);
    if (area) area.value = q.themeNotes?.[theme] || "";
  });

  updateThemeNoteVisibility();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteQuote(id) {
  const q = state.quotes.find((qq) => qq.id === id);
  if (!q) return;

  const ok = await modalConfirm({
    title: "Delete quote",
    message: "Delete this quote?",
    danger: true,
    confirmText: "Delete"
  });
  if (!ok) return;

  state.quotes = state.quotes.filter((qq) => qq.id !== id);
  delete state.memory[id];
  saveState();
  renderAll();
}

function toggleMemoryFlag(id) {
  const q = state.quotes.find((x) => x.id === id);
  if (!q) return;
  q.memorise = !q.memorise;
  if (q.memorise) ensureMemoryEntry(id);
  saveState();
  renderAll();
}

// -----------------
// MEMORY
// -----------------

function renderMemoryControls() {
  fillThemeSelect($("memoryTheme"), true);

  const timerEl = $("memoryTimer");
  if (timerEl) {
    const saved = Number(state.settings.memoryTimerSeconds || 0);
    if (Array.from(timerEl.options).some((o) => Number(o.value) === saved)) {
      timerEl.value = String(saved);
    }
    timerEl.onchange = () => {
      state.settings.memoryTimerSeconds = Number(timerEl.value || 0);
      saveState();
    };
  }

  $("memoryTimerDisplay").textContent = "";
}

function ensureMemoryEntry(quoteId) {
  if (!state.memory[quoteId]) {
    state.memory[quoteId] = {
      box: 0,
      lapses: 0,
      nextReview: new Date().toISOString()
    };
  }
}

function getMemoriseQuotes(theme = "all") {
  const themes = currentBook().themes || [];
  const themeOk = (q) => theme === "all" ? true : (q.themes || []).includes(theme);

  return bookQuotes().filter((q) => {
    if (!q.memorise) return false;
    if (!themes.length) return true;
    if (!themeOk(q)) return false;
    ensureMemoryEntry(q.id);
    return true;
  });
}

function getDueQuotes(theme = "all") {
  const now = Date.now();
  return getMemoriseQuotes(theme).filter((q) => new Date(state.memory[q.id].nextReview).getTime() <= now);
}

function renderMemoryDueCount() {
  const theme = $("memoryTheme")?.value || "all";
  const due = getDueQuotes(theme).length;
  const total = getMemoriseQuotes(theme).length;
  $("memoryDueCount").textContent = `Due now: ${due} • In set: ${total}`;
}

function clearMemoryTimer() {
  if (memoryTimerInterval) {
    clearInterval(memoryTimerInterval);
    memoryTimerInterval = null;
  }
  memoryTimerRemaining = 0;
  if ($("memoryTimerDisplay")) $("memoryTimerDisplay").textContent = "";
}

function startMemoryTimerForCard() {
  clearMemoryTimer();

  const seconds = Number($("memoryTimer")?.value || state.settings.memoryTimerSeconds || 0);
  if (!seconds || seconds <= 0) return;

  memoryTimerRemaining = seconds;
  $("memoryTimerDisplay").textContent = `Timer: ${memoryTimerRemaining}s`;

  memoryTimerInterval = setInterval(() => {
    memoryTimerRemaining -= 1;
    if (memoryTimerRemaining <= 0) {
      clearMemoryTimer();
      $("memoryTimerDisplay").textContent = "Timer: Time up";
      $("memoryReveal").classList.remove("hidden");
      $("memoryScoreBox").textContent = "Time up — check the target and then rate yourself.";
      return;
    }
    $("memoryTimerDisplay").textContent = `Timer: ${memoryTimerRemaining}s`;
  }, 1000);
}

function startMemorySession() {
  const theme = $("memoryTheme").value;
  const mode = $("memoryMode").value;
  const timerSeconds = Number($("memoryTimer")?.value || 0);
  state.settings.memoryTimerSeconds = timerSeconds;
  saveState();

  const dueQueue = getDueQuotes(theme);
  const queue = dueQueue.length ? dueQueue : getMemoriseQuotes(theme);
  const source = dueQueue.length ? "due" : "practice";

  memorySession = { mode, theme, queue: [...queue], source, timerSeconds, current: null, currentThemeForCard: null };
  memoryChecked = false;
  $("memoryAiOutput").innerHTML = "";

  if (!queue.length) {
    clearMemoryTimer();
    $("memoryPrompt").textContent = "No cards";
    $("memoryMeta").textContent = "Add quotes and set Recall set = Yes.";
    $("memoryTypeArea").classList.add("hidden");
    $("memoryReveal").classList.add("hidden");
    $("memoryTarget").textContent = "";
    return;
  }

  showNextMemoryCard();
}

function showNextMemoryCard() {
  if (!memorySession) return;

  clearMemoryTimer();

  $("memoryAnswer").value = "";
  $("memoryScoreBox").textContent = "";
  $("memoryReveal").classList.add("hidden");
  $("memoryTypeArea").classList.add("hidden");
  memoryChecked = false;

  if (!memorySession.queue.length) {
    memorySession.current = null;
    $("memoryPrompt").textContent = "Session complete";
    $("memoryMeta").textContent = memorySession.source === "due" ? "No more due cards." : "Practice round complete. Press Start to run again.";
    $("memoryTarget").textContent = "";
    renderMemoryDueCount();
    return;
  }

  const quote = memorySession.queue.shift();
  memorySession.current = quote;

  const activeTheme = memorySession.theme !== "all" ? memorySession.theme : (quote.themes[0] || (currentBook().themes?.[0] || "Theme"));
  memorySession.currentThemeForCard = activeTheme;

  const targetMeaning = quote.themeNotes?.[activeTheme] || "(No meaning saved for this theme yet.)";

  if (memorySession.mode === "flash") {
    $("memoryPrompt").textContent = `“${quote.text}”`;
    $("memoryMeta").textContent = `${quote.speaker || ""} ${quote.location ? `• ${quote.location}` : ""} • Theme: ${activeTheme}`;
    $("memoryTarget").textContent = targetMeaning;
    $("memoryReveal").classList.remove("hidden");
  }

  if (memorySession.mode === "type-analysis") {
    $("memoryPrompt").textContent = `Explain this quote for theme: ${activeTheme}`;
    $("memoryMeta").textContent = `“${quote.text}”`;
    $("memoryTarget").textContent = targetMeaning;
    $("memoryTypeArea").classList.remove("hidden");
    $("memoryReveal").classList.remove("hidden");
  }

  if (memorySession.mode === "type-quote") {
    $("memoryPrompt").textContent = `Write the quote for: ${activeTheme}`;
    $("memoryMeta").textContent = targetMeaning;
    $("memoryTarget").textContent = quote.text;
    $("memoryTypeArea").classList.remove("hidden");
    $("memoryReveal").classList.remove("hidden");
  }

  if (memorySession.mode === "ai-judge-analysis") {
    $("memoryPrompt").textContent = `Write an exam-ready analysis for theme: ${activeTheme}`;
    $("memoryMeta").textContent = `“${quote.text}”`;
    $("memoryTarget").textContent = targetMeaning;
    $("memoryTypeArea").classList.remove("hidden");
    $("memoryReveal").classList.remove("hidden");
    $("memoryAiOutput").innerHTML = "";
  }

  startMemoryTimerForCard();
}

async function checkMemoryAnswer() {
  if (!memorySession || !memorySession.current) return;
  if (memorySession.mode === "flash") return;

  const answer = $("memoryAnswer").value.trim();
  if (!answer) {
    $("memoryScoreBox").textContent = "Write an answer first.";
    return;
  }

  if (memorySession.mode === "ai-judge-analysis") {
    const conn = requireActiveAiConnection();
    if (!conn) return;

    const q = memorySession.current;
    const theme = memorySession.currentThemeForCard || q.themes?.[0] || "Theme";
    const target = $("memoryTarget").textContent.trim();

    setOutputMarkdown("memoryAiOutput", "AI: judging your analysis...");

    const system = "You are an English marker. Return markdown only.";
    const user = [
      `Quote: ${q.text}`,
      `Speaker: ${q.speaker || "unknown"}`,
      `Location: ${q.location || "unknown"}`,
      `Theme: ${theme}`,
      `Expected direction: ${target}`,
      `Student analysis: ${answer}`,
      "Mark the analysis out of 10, explain briefly, and give one improved version in 1-2 sentences.",
      "Format: markdown with headings and bullet points."
    ].join("\n");

    try {
      const text = await requestAiChat({ connection: conn, system, user });
      setOutputMarkdown("memoryAiOutput", text);

      const scoreMatch = String(text).match(/\b(10|[0-9](?:\.[0-9])?)\s*\/\s*10\b/);
      if (scoreMatch) {
        $("memoryScoreBox").textContent = `AI score: ${scoreMatch[1]}/10`;
      } else {
        $("memoryScoreBox").textContent = "AI judged your response. See feedback below.";
      }

      memoryChecked = true;
    } catch (e) {
      setOutputMarkdown("memoryAiOutput", `AI judging failed:\n\n${friendlyConnectionError(e, conn)}`);
    }
    return;
  }

  const expected = $("memoryTarget").textContent.trim();
  const score = similarity(answer, expected);
  $("memoryScoreBox").textContent = `Match score: ${score}%`;
  memoryChecked = true;
}

async function rateMemory(level) {
  if (!memorySession || !memorySession.current) return;
  clearMemoryTimer();
  if (memorySession.mode !== "flash" && !memoryChecked) {
    const ok = await modalConfirm({
      title: "Continue?",
      message: "You haven't checked your typed answer. Continue anyway?",
      confirmText: "Continue",
      cancelText: "Go back"
    });
    if (!ok) return;
  }

  const id = memorySession.current.id;
  ensureMemoryEntry(id);
  const m = state.memory[id];

  if (level === "again") {
    m.box = 0;
    m.lapses += 1;
  } else if (level === "hard") {
    m.box = Math.max(1, m.box);
  } else if (level === "good") {
    m.box = Math.min(5, m.box + 1);
  } else if (level === "easy") {
    m.box = Math.min(5, m.box + 2);
  }

  const days = BOX_INTERVALS[m.box] ?? 1;
  const next = new Date();
  next.setDate(next.getDate() + days);
  m.nextReview = next.toISOString();

  if (level === "again") {
    memorySession.queue.push(memorySession.current);
  }

  saveState();
  renderMemoryDueCount();
  showNextMemoryCard();
}

// -----------------
// MEMORISE (typing run)
// -----------------

function renderMemoriseControls() {
  const timerEl = $("memoriseTimer");
  if (timerEl) {
    const saved = Number(state.settings.memoriseTimerSeconds || 0);
    if (Array.from(timerEl.options).some((o) => Number(o.value) === saved)) {
      timerEl.value = String(saved);
    }
    timerEl.onchange = () => {
      state.settings.memoriseTimerSeconds = Number(timerEl.value || 0);
      saveState();
    };
  }

  populateMemoriseQuoteSelect();
  onMemoriseSourceChange();

  if (!memoriseSession) {
    $("memoriseStageInfo").textContent = "";
    $("memoriseTimerDisplay").textContent = "";
    $("memoriseProgress").textContent = "";
    $("memoriseWordStream").innerHTML = "";
    $("memoriseResult").innerHTML = "";
    $("memoriseTypeInput").value = "";
    $("memoriseFullText").textContent = "";
    $("nextMemoriseStageBtn").classList.add("hidden");
  }

  if (memoriseSession && memoriseSession.bookId !== currentBook().id) {
    resetMemoriseRun();
  }
}

function onMemoriseSourceChange() {
  const source = $("memoriseSource")?.value || "quote-analysis";
  const isCustom = source === "custom";

  $("memoriseCustomWrap")?.classList.toggle("hidden", !isCustom);
  $("memoriseTheme").disabled = isCustom;
  $("memoriseQuote").disabled = isCustom;

  if (!isCustom) populateMemoriseQuoteSelect();
}

function onMemoriseThemeChange() {
  populateMemoriseQuoteSelect();
}

function getMemoriseQuoteAnalysisOptions(theme) {
  if (!theme) return [];
  return bookQuotes().filter((q) => {
    if (!(q.themes || []).includes(theme)) return false;
    return String(q.themeNotes?.[theme] || "").trim();
  });
}

function populateMemoriseQuoteSelect() {
  const host = $("memoriseQuote");
  const theme = $("memoriseTheme")?.value;
  if (!host) return;

  const options = getMemoriseQuoteAnalysisOptions(theme);
  host.innerHTML = `<option value="">Select quote...</option>`;

  options.forEach((q) => {
    const opt = document.createElement("option");
    opt.value = q.id;
    opt.textContent = `${q.speaker || "?"} (${q.location || "?"}) — ${shorten(q.text, 55)}`;
    host.appendChild(opt);
  });
}

function buildMemorisePassageFromInputs() {
  const source = $("memoriseSource").value;

  if (source === "custom") {
    const text = $("memoriseCustomPassage").value.trim();
    return { text, meta: "Custom passage" };
  }

  const theme = $("memoriseTheme").value;
  const quoteId = $("memoriseQuote").value;
  const q = state.quotes.find((item) => item.id === quoteId);
  if (!q || !theme) return { text: "", meta: "" };

  const analysis = String(q.themeNotes?.[theme] || "").trim();
  return {
    text: analysis,
    meta: `${q.speaker || "Unknown"} • ${q.location || "Unknown"} • ${theme}`
  };
}

function clearMemoriseTimer() {
  if (memoriseTimerInterval) {
    clearInterval(memoriseTimerInterval);
    memoriseTimerInterval = null;
  }
  memoriseTimerRemaining = 0;
  $("memoriseTimerDisplay").textContent = "";
}

function startMemoriseTimer() {
  clearMemoriseTimer();
  if (!memoriseSession) return;

  const seconds = Number(memoriseSession.timerSeconds || 0);
  if (!seconds || seconds <= 0) return;

  memoriseTimerRemaining = seconds;
  $("memoriseTimerDisplay").textContent = `Timer: ${memoriseTimerRemaining}s`;

  memoriseTimerInterval = setInterval(() => {
    memoriseTimerRemaining -= 1;
    if (memoriseTimerRemaining <= 0) {
      clearMemoriseTimer();
      $("memoriseTimerDisplay").textContent = "Timer: Time up";
      completeMemoriseStage("timeout");
      return;
    }
    $("memoriseTimerDisplay").textContent = `Timer: ${memoriseTimerRemaining}s`;
  }, 1000);
}

function tokenizeMemoriseWords(text) {
  return String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function normalizeMemoriseWord(word) {
  return String(word || "")
    .toLowerCase()
    .replace(/[^a-z0-9']/g, "");
}

function splitWordParts(word) {
  const match = String(word).match(/^([^A-Za-z0-9']*)([A-Za-z0-9']+)([^A-Za-z0-9']*)$/);
  if (!match) {
    return { prefix: "", core: String(word), suffix: "" };
  }
  return { prefix: match[1], core: match[2], suffix: match[3] };
}

function maskWordByLettersForMemorise(word, intensity = 0.5) {
  const { prefix, core, suffix } = splitWordParts(word);
  if (!core) return word;
  if (core.length <= 2) return `${prefix}${core[0]}_${suffix}`;

  const keepLast = intensity < 0.75;
  const tail = keepLast ? core.slice(-1) : "";
  const middleLen = Math.max(1, core.length - 1 - (keepLast ? 1 : 0));
  const hiddenMiddle = "_".repeat(Math.max(1, Math.round(middleLen * Math.min(1, intensity + 0.25))));

  return `${prefix}${core[0]}${hiddenMiddle}${tail}${suffix}`;
}

function memoriseDeterministicPick(wordIndex, stage) {
  return ((wordIndex * 89 + stage * 97 + 31) % 100) / 100;
}

function maskWordForMemoriseStage(word, stage, maxStages, maskMode, wordIndex) {
  if (stage <= 0) return word;

  const maxStep = Math.max(1, maxStages - 1);
  const ratio = Math.min(1, stage / maxStep);
  const mode = maskMode === "mixed"
    ? ((wordIndex + stage) % 2 === 0 ? "words" : "letters")
    : maskMode;

  const pick = memoriseDeterministicPick(wordIndex, stage);

  if (ratio >= 0.99) {
    if (mode === "letters") return maskWordByLettersForMemorise(word, 1);
    return "_".repeat(Math.max(3, Math.min(12, String(word).length)));
  }

  if (mode === "words") {
    const hideRatio = Math.min(0.92, ratio * 0.95);
    if (pick < hideRatio) {
      return "_".repeat(Math.max(3, Math.min(12, String(word).length)));
    }
    return word;
  }

  if (mode === "letters") {
    if (pick < Math.min(0.95, ratio * 1.08)) {
      return maskWordByLettersForMemorise(word, ratio);
    }
    return word;
  }

  if (pick < ratio * 0.65) {
    return "_".repeat(Math.max(3, Math.min(12, String(word).length)));
  }

  return maskWordByLettersForMemorise(word, ratio * 0.9);
}

function renderMemoriseProgress() {
  if (!memoriseSession) {
    $("memoriseProgress").textContent = "";
    return;
  }

  const total = memoriseSession.words.length;
  const done = memoriseSession.typedWords.length;
  const stageLabel = `${memoriseSession.stage + 1}/${memoriseSession.maxStages}`;
  $("memoriseProgress").textContent = `Stage ${stageLabel} • Progress: ${done}/${total} words`;
}

function renderMemoriseWordStream() {
  const host = $("memoriseWordStream");
  if (!host) return;

  if (!memoriseSession) {
    host.innerHTML = "";
    return;
  }

  const typed = memoriseSession.typedWords;
  const currentTyped = $("memoriseTypeInput")?.value.trim() || "";
  const wordsHtml = memoriseSession.words.map((word, index) => {
    const masked = maskWordForMemoriseStage(word, memoriseSession.stage, memoriseSession.maxStages, memoriseSession.maskMode, index);

    let classes = "memorise-word";
    if (index < typed.length) {
      const ok = normalizeMemoriseWord(typed[index]) === normalizeMemoriseWord(word);
      classes += ok ? " is-correct" : " is-wrong";
    } else if (index === typed.length && !memoriseSession.stageCompleted) {
      classes += " is-active";
      if (currentTyped) {
        const expectedStart = normalizeMemoriseWord(word).slice(0, normalizeMemoriseWord(currentTyped).length);
        if (normalizeMemoriseWord(currentTyped) !== expectedStart) classes += " is-wrong-live";
      }
    }

    if (masked.includes("_")) classes += " is-masked";

    return `<span class="${classes}">${escapeHtml(masked)}</span>`;
  }).join(" ");

  host.innerHTML = wordsHtml;
  renderMemoriseProgress();
}

function startMemoriseRun() {
  const source = $("memoriseSource").value;
  const maskMode = $("memoriseMaskMode").value;
  const timerSeconds = Number($("memoriseTimer")?.value || 0);
  const maxStages = Math.max(2, Number($("memoriseStages")?.value || 5));

  state.settings.memoriseTimerSeconds = timerSeconds;
  saveState();

  const passage = buildMemorisePassageFromInputs();
  const words = tokenizeMemoriseWords(passage.text);

  if (!words.length) {
    alert(source === "custom"
      ? "Enter a custom passage first."
      : "Select a quote and make sure the selected theme has saved analysis.");
    return;
  }

  memoriseSession = {
    bookId: currentBook().id,
    source,
    maskMode,
    timerSeconds,
    maxStages,
    stage: 0,
    fullText: passage.text,
    meta: passage.meta,
    words,
    typedWords: [],
    stageStartedAt: Date.now(),
    stageCompleted: false,
    results: []
  };

  $("memoriseResult").innerHTML = "";
  $("memoriseFullText").textContent = passage.text;
  $("nextMemoriseStageBtn").classList.add("hidden");

  renderMemoriseStage();
}

function renderMemoriseStage() {
  if (!memoriseSession) return;

  memoriseSession.typedWords = [];
  memoriseSession.stageCompleted = false;
  memoriseSession.stageStartedAt = Date.now();
  $("memoriseTypeInput").value = "";
  $("memoriseTypeInput").disabled = false;
  $("nextMemoriseStageBtn").classList.add("hidden");

  const stageNum = memoriseSession.stage + 1;
  const final = stageNum === memoriseSession.maxStages;

  $("memoriseStageInfo").textContent = final
    ? `Stage ${stageNum}/${memoriseSession.maxStages} • Final memory stage (${memoriseSession.meta || ""})`
    : `Stage ${stageNum}/${memoriseSession.maxStages} • Type the full passage, then continue`;

  renderMemoriseWordStream();
  startMemoriseTimer();

  setTimeout(() => {
    $("memoriseTypeInput").focus();
  }, 0);
}

function commitMemoriseCurrentWord() {
  if (!memoriseSession || memoriseSession.stageCompleted) return;

  const input = $("memoriseTypeInput");
  const typed = (input?.value || "").trim();
  if (!typed) return;

  if (memoriseSession.typedWords.length >= memoriseSession.words.length) return;

  memoriseSession.typedWords.push(typed);
  input.value = "";

  if (memoriseSession.typedWords.length >= memoriseSession.words.length) {
    completeMemoriseStage("done");
    return;
  }

  renderMemoriseWordStream();
}

function onMemoriseTypingKeydown(e) {
  if (!memoriseSession || memoriseSession.stageCompleted) return;

  if ([" ", "Enter", "Tab"].includes(e.key)) {
    e.preventDefault();
    commitMemoriseCurrentWord();
    return;
  }

  if (e.key === "Backspace") {
    const input = $("memoriseTypeInput");
    if (!input.value.trim() && memoriseSession.typedWords.length > 0) {
      e.preventDefault();
      memoriseSession.typedWords.pop();
      renderMemoriseWordStream();
    }
  }
}

function summariseMemoriseStage(stageResult) {
  const scoreLine = `Stage ${stageResult.stage + 1}: ${stageResult.correct}/${stageResult.total} correct (${stageResult.accuracy}%)`;
  const speedLine = `Time: ${stageResult.seconds}s • Estimated pace: ${stageResult.wpm} WPM`;
  return `${scoreLine}\n${speedLine}`;
}

function completeMemoriseStage(reason = "done") {
  if (!memoriseSession || memoriseSession.stageCompleted) return;

  memoriseSession.stageCompleted = true;
  clearMemoriseTimer();
  $("memoriseTypeInput").disabled = true;

  const seconds = Math.max(1, Math.round((Date.now() - memoriseSession.stageStartedAt) / 1000));
  const total = memoriseSession.words.length;
  let correct = 0;

  for (let i = 0; i < total; i += 1) {
    const expected = normalizeMemoriseWord(memoriseSession.words[i]);
    const typed = normalizeMemoriseWord(memoriseSession.typedWords[i] || "");
    if (expected && typed && expected === typed) correct += 1;
  }

  const accuracy = Math.round((correct / total) * 100);
  const wpm = Math.max(0, Math.round((memoriseSession.typedWords.length / Math.max(1, seconds)) * 60));

  const result = {
    stage: memoriseSession.stage,
    seconds,
    total,
    correct,
    accuracy,
    wpm,
    reason
  };
  memoriseSession.results[memoriseSession.stage] = result;

  renderMemoriseWordStream();

  const isFinal = memoriseSession.stage >= memoriseSession.maxStages - 1;
  const header = isFinal
    ? "## Memorise run complete"
    : "## Stage complete";

  const lines = [
    header,
    "",
    summariseMemoriseStage(result)
  ];

  if (reason === "timeout") {
    lines.push("", "Timer ended this stage before you finished the passage.");
  }

  if (!isFinal) {
    lines.push("", "Press **Next stage** for stronger masking.");
    $("nextMemoriseStageBtn").classList.remove("hidden");
  } else {
    const finalAvg = Math.round(
      memoriseSession.results
        .filter(Boolean)
        .reduce((sum, r) => sum + r.accuracy, 0) /
      Math.max(1, memoriseSession.results.filter(Boolean).length)
    );

    lines.push("", `Average accuracy across stages: **${finalAvg}%**.`);
    lines.push("At this point you should be able to type the full passage from memory.");
    $("nextMemoriseStageBtn").classList.add("hidden");
  }

  setOutputMarkdown("memoriseResult", lines.join("\n"));
}

function moveToNextMemoriseStage() {
  if (!memoriseSession) return;
  if (!memoriseSession.stageCompleted) return;
  if (memoriseSession.stage >= memoriseSession.maxStages - 1) return;

  memoriseSession.stage += 1;
  renderMemoriseStage();
}

function resetMemoriseRun() {
  clearMemoriseTimer();
  memoriseSession = null;

  $("memoriseTypeInput").value = "";
  $("memoriseTypeInput").disabled = false;
  $("memoriseStageInfo").textContent = "";
  $("memoriseProgress").textContent = "";
  $("memoriseWordStream").innerHTML = "";
  $("memoriseResult").innerHTML = "";
  $("nextMemoriseStageBtn").classList.add("hidden");
}

// -----------------
// PLANS
// -----------------

function renderPlanControls() {
  fillThemeSelect($("planTheme"), false);
  renderTemplateSelect();
}

function renderTemplateSelect() {
  const select = $("templateSelect");
  const pack = starterForBook(currentBook());

  select.innerHTML = `<option value="">(none)</option>`;
  if (!pack || !pack.templates?.length) return;

  pack.templates.forEach((t, i) => {
    const opt = document.createElement("option");
    opt.value = String(i);
    opt.textContent = `${t.title} (${t.theme})`;
    select.appendChild(opt);
  });
}

function buildPlanEditor(seed = null) {
  const host = $("planEditor");
  const theme = $("planTheme").value;
  const qlist = theme ? bookQuotes().filter((q) => q.themes.includes(theme)) : bookQuotes();

  host.innerHTML = `
    <label>Thesis</label>
    <textarea id="planThesis" rows="2"></textarea>

    ${[1, 2, 3]
      .map(
        (p) => `
      <div class="quote-card">
        <p><strong>Paragraph ${p}</strong></p>
        <label>Claim</label>
        <textarea id="plan-p${p}-claim" rows="2"></textarea>
        ${[1, 2, 3]
          .map(
            (s) => `
          <div class="note-box">
            <label>Quote ${s}</label>
            ${buildQuoteSelectHtml(qlist, `plan-p${p}-s${s}`)}
            <p class="small" id="plan-note-p${p}-s${s}"></p>
            <label>Analysis</label>
            <textarea id="plan-p${p}-analysis${s}" rows="2"></textarea>
          </div>
        `
          )
          .join("")}
        <label>Link</label>
        <textarea id="plan-p${p}-link" rows="2"></textarea>
      </div>
    `
      )
      .join("")}

    <label>Conclusion</label>
    <textarea id="planConclusion" rows="2"></textarea>
  `;

  host.querySelectorAll("select[data-role='quote-select']").forEach((sel) => {
    sel.addEventListener("change", () => {
      const quote = state.quotes.find((q) => q.id === sel.value);
      const noteId = sel.dataset.noteTarget;
      const theme = $("planTheme").value;
      const note = theme ? quote?.themeNotes?.[theme] : "";
      if ($(noteId)) $(noteId).textContent = note || "";
    });
  });

  if (seed) {
    $("planPrompt").value = seed.prompt || $("planPrompt").value;
    $("planTheme").value = seed.theme || $("planTheme").value;

    $("planThesis").value = seed.thesis || "";
    $("planConclusion").value = seed.conclusion || "";

    [1, 2, 3].forEach((p) => {
      const para = seed.paragraphs?.[p - 1];
      if (!para) return;
      $(`plan-p${p}-claim`).value = para.claim || "";
      $(`plan-p${p}-link`).value = para.link || "";

      [1, 2, 3].forEach((s) => {
        const hint = para.quoteHints?.[s - 1];
        if (!hint) return;

        const match = findQuoteByHint(hint, seed.theme || $("planTheme").value);
        const sel = $(`plan-p${p}-s${s}`);
        if (match && sel) {
          sel.value = match.id;
          sel.dispatchEvent(new Event("change"));
        }
      });
    });
  }
}

function loadTemplateIntoEditor() {
  const idx = $("templateSelect").value;
  if (idx === "") return;
  const pack = starterForBook(currentBook());
  if (!pack) return;
  const template = pack.templates[Number(idx)];
  if (!template) return;

  // Ensure editor exists and matches current theme list
  $("planTheme").value = template.theme;
  buildPlanEditor(template);
}

// Removed redundant auto-fill quotes feature.

async function savePlanFromEditor() {
  const editor = $("planEditor");
  if (!editor.innerHTML.trim()) return alert("Create a plan first.");

  const prompt = $("planPrompt").value.trim();
  const theme = $("planTheme").value;
  const thesis = $("planThesis")?.value.trim() || "";
  const conclusion = $("planConclusion")?.value.trim() || "";

  const paragraphs = [1, 2, 3].map((p) => {
    const quotes = [1, 2, 3].map((s) => {
      const quoteId = $(`plan-p${p}-s${s}`)?.value || "";
      const analysis = $(`plan-p${p}-analysis${s}`)?.value.trim() || "";
      return { quoteId, analysis };
    });

    return {
      claim: $(`plan-p${p}-claim`)?.value.trim() || "",
      quotes,
      link: $(`plan-p${p}-link`)?.value.trim() || ""
    };
  });

  const suggested = prompt ? shorten(prompt, 45) : `Essay plan (${new Date().toLocaleDateString()})`;
  const titleInput = await modalPrompt({
    title: "Save plan",
    label: "Plan name",
    defaultValue: suggested,
    confirmText: "Save"
  });

  if (titleInput === null) return;
  const title = titleInput || suggested;

  state.plans.unshift({
    id: crypto.randomUUID(),
    bookId: currentBook().id,
    title,
    createdAt: new Date().toISOString(),
    prompt,
    theme,
    thesis,
    paragraphs,
    conclusion
  });

  saveState();
  renderSavedPlans();
  alert("Saved.");
}

function renderSavedPlans() {
  const host = $("savedPlans");
  const plans = bookPlans();

  if (!plans.length) {
    host.innerHTML = `<p class="small">No saved plans.</p>`;
    return;
  }

  host.innerHTML = plans
    .map(
      (p) => `
      <div class="quote-card" data-id="${p.id}">
        <p><strong>${escapeHtml(p.title || p.prompt || "Plan")}</strong></p>
        <p class="small">${escapeHtml(p.theme || "")} • ${new Date(p.createdAt).toLocaleString()}</p>
        <div class="actions">
          <button class="ghost" data-action="load">Load</button>
          <button class="danger" data-action="delete">Delete</button>
        </div>
      </div>
    `
    )
    .join("");

  host.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.closest(".quote-card").dataset.id;
      const action = btn.dataset.action;
      if (action === "load") loadSavedPlan(id);
      if (action === "delete") deleteSavedPlan(id);
    });
  });
}

function loadSavedPlan(id) {
  const plan = state.plans.find((p) => p.id === id);
  if (!plan) return;
  $("planPrompt").value = plan.prompt || "";
  $("planTheme").value = plan.theme || $("planTheme").value;
  buildPlanEditor();

  $("planThesis").value = plan.thesis || "";
  $("planConclusion").value = plan.conclusion || "";

  [1, 2, 3].forEach((p) => {
    const data = plan.paragraphs[p - 1];
    if (!data) return;

    $(`plan-p${p}-claim`).value = data.claim || "";
    $(`plan-p${p}-link`).value = data.link || "";

    [1, 2, 3].forEach((s) => {
      const slot = data.quotes[s - 1];
      if (!slot) return;
      const sel = $(`plan-p${p}-s${s}`);
      if (!sel) return;

      const exists = Array.from(sel.options).some((o) => o.value === slot.quoteId);
      if (!exists && slot.quoteId) {
        const q = state.quotes.find((qq) => qq.id === slot.quoteId);
        if (q) {
          const opt = document.createElement("option");
          opt.value = q.id;
          opt.textContent = `${q.speaker || "?"} (${q.location || "?"})`;
          sel.appendChild(opt);
        }
      }

      sel.value = slot.quoteId;
      sel.dispatchEvent(new Event("change"));
      $(`plan-p${p}-analysis${s}`).value = slot.analysis || "";
    });
  });

  document.querySelector(".tab-btn[data-tab='plans']").click();
}

async function deleteSavedPlan(id) {
  const plan = state.plans.find((p) => p.id === id);
  const ok = await modalConfirm({
    title: "Delete plan",
    message: `Delete plan${plan?.title ? ` “${plan.title}”` : ""}?`,
    danger: true,
    confirmText: "Delete"
  });
  if (!ok) return;

  state.plans = state.plans.filter((p) => p.id !== id);
  saveState();
  renderSavedPlans();
}

async function copyPlanToClipboard() {
  const editor = $("planEditor");
  if (!editor.innerHTML.trim()) return alert("Create a plan first.");

  const prompt = $("planPrompt").value.trim();
  const theme = $("planTheme").value;
  const thesis = $("planThesis")?.value.trim() || "";
  const conclusion = $("planConclusion")?.value.trim() || "";

  const lines = [];
  lines.push(`# ${currentBook().title}${currentBook().author ? ` — ${currentBook().author}` : ""}`);
  if (prompt) lines.push(`Prompt: ${prompt}`);
  if (theme) lines.push(`Theme: ${theme}`);
  lines.push("");
  if (thesis) {
    lines.push("Thesis:");
    lines.push(thesis);
    lines.push("");
  }

  [1, 2, 3].forEach((p) => {
    lines.push(`Paragraph ${p}:`);
    const claim = $(`plan-p${p}-claim`)?.value.trim() || "";
    if (claim) lines.push(`- Claim: ${claim}`);

    [1, 2, 3].forEach((s) => {
      const quoteId = $(`plan-p${p}-s${s}`)?.value || "";
      const q = state.quotes.find((qq) => qq.id === quoteId);
      const analysis = $(`plan-p${p}-analysis${s}`)?.value.trim() || "";
      if (q) lines.push(`- Q${s}: "${q.text}" (${q.speaker || ""}${q.location ? `, ${q.location}` : ""})`);
      if (analysis) lines.push(`  - Analysis: ${analysis}`);
    });

    const link = $(`plan-p${p}-link`)?.value.trim() || "";
    if (link) lines.push(`- Link: ${link}`);
    lines.push("");
  });

  if (conclusion) {
    lines.push("Conclusion:");
    lines.push(conclusion);
  }

  await navigator.clipboard.writeText(lines.join("\n"));
  alert("Copied.");
}

function buildQuoteSelectHtml(list, id) {
  const noteTarget = `plan-note-${id.split("plan-")[1]}`;
  return `
    <select data-role="quote-select" id="${id}" data-note-target="${noteTarget}">
      <option value="">Select...</option>
      ${list
        .map(
          (q) => `<option value="${q.id}">${escapeHtml(q.speaker || "?")} (${escapeHtml(q.location || "?")}) — ${escapeHtml(shorten(q.text, 60))}</option>`
        )
        .join("")}
    </select>
  `;
}

function findQuoteByHint(hintText, theme) {
  const hint = (hintText || "").toLowerCase().trim();
  if (!hint) return null;
  const inTheme = theme ? bookQuotes().filter((q) => q.themes.includes(theme)) : bookQuotes();
  return (
    inTheme.find((q) => (q.text || "").toLowerCase().trim() === hint) ||
    inTheme.find((q) => (q.text || "").toLowerCase().includes(hint)) ||
    null
  );
}

// -----------------
// AI FEATURES (books/quotes/memorise/plans)
// -----------------

function requireActiveAiConnection() {
  const conn = getActiveAiConnection();
  if (!conn) {
    alert("No AI connection configured. Open Settings.");
    return null;
  }
  return conn;
}

function setOutputMarkdown(elId, text) {
  const el = $(elId);
  if (!el) return;
  el.innerHTML = markdownToHtml(text || "");
}

async function aiSuggestBookThemes() {
  const title = $("newBookTitle").value.trim();
  const author = $("newBookAuthor").value.trim();
  if (!title) return alert("Enter a book title first.");

  const conn = requireActiveAiConnection();
  if (!conn) return;

  const system = "You are an English curriculum assistant. Return only a comma-separated list, no explanations.";
  const user = [
    `Book: ${title}${author ? ` by ${author}` : ""}`,
    "Give 8-12 high-utility essay themes for senior English study.",
    "Output format: comma-separated themes only."
  ].join("\n");

  try {
    const text = await requestAiChat({ connection: conn, system, user });
    const cleaned = normalizeCsvThemeList(text);
    $("newBookThemes").value = cleaned.join(", ");
  } catch (e) {
    alert(`AI theme suggestion failed:\n\n${friendlyConnectionError(e, conn)}`);
  }
}

async function aiSuggestQuoteThemes() {
  const quoteText = $("quoteText").value.trim();
  if (!quoteText) return alert("Enter a quote first.");

  const themes = currentBook().themes || [];
  if (!themes.length) return alert("Current book has no themes.");

  const conn = requireActiveAiConnection();
  if (!conn) return;

  const system = "You are an English teacher. Pick only from provided themes. Return only a comma-separated list.";
  const user = [
    `Quote: ${quoteText}`,
    `Speaker: ${$("quoteSpeaker").value.trim() || "unknown"}`,
    `Location: ${$("quoteLocation").value.trim() || "unknown"}`,
    `Allowed themes: ${themes.join(", ")}`,
    "Choose the best 2-4 themes. Output only comma-separated themes from the allowed list."
  ].join("\n");

  setOutputMarkdown("quoteAiOutput", "AI: suggesting themes...");

  try {
    const text = await requestAiChat({ connection: conn, system, user });
    const picked = normalizeCsvThemeList(text).filter((t) => themes.includes(t));

    if (!picked.length) {
      setOutputMarkdown("quoteAiOutput", `AI returned no valid themes.\n\nRaw:\n\n${text}`);
      return;
    }

    themes.forEach((theme) => {
      const cb = document.getElementById(`theme-${slug(theme)}`);
      if (cb) cb.checked = picked.includes(theme);
    });
    updateThemeNoteVisibility();

    setOutputMarkdown("quoteAiOutput", `Suggested themes: **${picked.join(", ")}**`);
  } catch (e) {
    setOutputMarkdown("quoteAiOutput", `AI theme suggestion failed:\n\n${friendlyConnectionError(e, conn)}`);
  }
}

async function aiFillQuoteMeanings() {
  const quoteText = $("quoteText").value.trim();
  if (!quoteText) return alert("Enter a quote first.");

  const selectedThemes = (currentBook().themes || []).filter((theme) => document.getElementById(`theme-${slug(theme)}`)?.checked);
  if (!selectedThemes.length) return alert("Select at least one theme first.");

  const conn = requireActiveAiConnection();
  if (!conn) return;

  const system = "You are an English teacher. Return valid JSON only.";
  const user = [
    `Quote: ${quoteText}`,
    `Speaker: ${$("quoteSpeaker").value.trim() || "unknown"}`,
    `Location: ${$("quoteLocation").value.trim() || "unknown"}`,
    `Themes to fill: ${selectedThemes.join(", ")}`,
    "Return JSON object where each key is theme and each value is a concise 1-2 sentence interpretation for essay analysis.",
    "No markdown, no commentary, JSON only."
  ].join("\n");

  setOutputMarkdown("quoteAiOutput", "AI: generating theme meanings...");

  try {
    const text = await requestAiChat({ connection: conn, system, user });
    const parsed = parseJsonFromText(text);

    if (!parsed || typeof parsed !== "object") {
      setOutputMarkdown("quoteAiOutput", `Could not parse JSON. Raw response:\n\n${text}`);
      return;
    }

    selectedThemes.forEach((theme) => {
      const val = parsed[theme];
      if (typeof val === "string" && val.trim()) {
        const area = document.getElementById(`note-${slug(theme)}`);
        if (area) area.value = val.trim();
      }
    });

    setOutputMarkdown("quoteAiOutput", "Theme meanings filled. Review and edit before saving.");
  } catch (e) {
    setOutputMarkdown("quoteAiOutput", `AI meaning generation failed:\n\n${friendlyConnectionError(e, conn)}`);
  }
}

async function aiFillOrStrengthenThemeMeaning(theme) {
  const quoteText = $("quoteText").value.trim();
  if (!quoteText) return alert("Enter a quote first.");

  const conn = requireActiveAiConnection();
  if (!conn) return;

  const area = document.getElementById(`note-${slug(theme)}`);
  if (!area) return;

  const existing = area.value.trim();
  const mode = existing ? "strengthen" : "fill";

  const system = "You are a concise English essay coach. Return markdown only.";
  const user = [
    `Book: ${currentBook().title}${currentBook().author ? ` by ${currentBook().author}` : ""}`,
    `Quote: ${quoteText}`,
    `Speaker: ${$("quoteSpeaker").value.trim() || "unknown"}`,
    `Location: ${$("quoteLocation").value.trim() || "unknown"}`,
    `Theme: ${theme}`,
    existing ? `Current analysis: ${existing}` : "Current analysis: (none)",
    mode === "strengthen"
      ? "Improve the current analysis into a sharper exam-ready point in 1-2 sentences. Keep same idea but make it more analytical and specific."
      : "Write a strong exam-ready analysis in 1-2 sentences focused on this theme.",
    "Output only the final analysis sentence(s) in markdown, no headings."
  ].join("\n");

  setOutputMarkdown("quoteAiOutput", `AI: ${mode}ening **${theme}** analysis...`);

  try {
    const text = await requestAiChat({ connection: conn, system, user });
    const cleaned = stripMarkdownForTextarea(text);
    if (cleaned) area.value = cleaned;
    setOutputMarkdown("quoteAiOutput", `Updated **${theme}** analysis:\n\n${text}`);
  } catch (e) {
    setOutputMarkdown("quoteAiOutput", `AI ${mode} failed for **${theme}**:\n\n${friendlyConnectionError(e, conn)}`);
  }
}

async function aiMemoryHint() {
  const conn = requireActiveAiConnection();
  if (!conn) return;

  const q = memorySession?.current || getDueQuotes($("memoryTheme")?.value || "all")[0] || getMemoriseQuotes($("memoryTheme")?.value || "all")[0];
  if (!q) {
    setOutputMarkdown("memoryAiOutput", "No current card. Start a memory session first.");
    return;
  }

  const theme = memorySession?.currentThemeForCard || q.themes?.[0] || "Theme";
  const meaning = q.themeNotes?.[theme] || "";

  const system = "You are a study coach. Provide short, useful mnemonic help in markdown.";
  const user = [
    `Quote: ${q.text}`,
    `Speaker: ${q.speaker || "unknown"}`,
    `Location: ${q.location || "unknown"}`,
    `Theme: ${theme}`,
    `Known meaning: ${meaning || "(none)"}`,
    "Give: 1) quick memory hook, 2) 10-second recall drill, 3) one exam-ready analysis sentence."
  ].join("\n");

  setOutputMarkdown("memoryAiOutput", "AI: generating memory hint...");

  try {
    const text = await requestAiChat({ connection: conn, system, user });
    setOutputMarkdown("memoryAiOutput", text);
  } catch (e) {
    setOutputMarkdown("memoryAiOutput", `AI memory hint failed:\n\n${friendlyConnectionError(e, conn)}`);
  }
}

async function aiDraftPlan() {
  const conn = requireActiveAiConnection();
  if (!conn) return;

  const prompt = $("planPrompt").value.trim();
  const theme = $("planTheme").value;
  if (!prompt) return alert("Enter a prompt first.");
  if (!theme) return alert("Select a theme first.");

  if (!$("planEditor").innerHTML.trim()) buildPlanEditor();

  const currentProgress = collectCurrentPlanProgress();
  if (currentProgress.completion >= 0.99) {
    setOutputMarkdown("planAiOutput", "Your plan already looks complete. Use **AI: improve sentences** to polish language.");
    return;
  }

  const quoteCandidates = bookQuotes()
    .filter((q) => q.themes.includes(theme))
    .slice(0, 24)
    .map((q) => ({
      id: q.id,
      text: q.text,
      speaker: q.speaker,
      location: q.location,
      meaning: q.themeNotes?.[theme] || ""
    }));

  if (!quoteCandidates.length) {
    setOutputMarkdown("planAiOutput", "No quotes available for this theme. Add quotes first.");
    return;
  }

  const validIds = quoteCandidates.map((q) => q.id);

  const system = "You are a senior English teacher. Complete ONLY missing plan fields in markdown.";
  const user = [
    `Book: ${currentBook().title}${currentBook().author ? ` by ${currentBook().author}` : ""}`,
    `Prompt: ${prompt}`,
    `Theme: ${theme}`,
    `Current progress (fill only blanks, do not overwrite filled fields): ${JSON.stringify(currentProgress.state)}`,
    `Available quote bank for this theme (use IDs exactly): ${JSON.stringify(quoteCandidates)}`,
    "Output format (MARKDOWN EXACTLY):",
    "## Thesis",
    "<leave blank if already present, otherwise provide>",
    "## Paragraph 1",
    "- Claim: ... (only if missing)",
    "- Link: ... (only if missing)",
    "- Quote IDs: id1, id2, id3 (only missing slots)",
    "- Analysis 1: ... (only if missing)",
    "- Analysis 2: ... (only if missing)",
    "- Analysis 3: ... (only if missing)",
    "## Paragraph 2",
    "(same)",
    "## Paragraph 3",
    "(same)",
    "## Conclusion",
    "<only if missing>",
    "Hard rules:",
    "- Exactly 3 paragraphs in output.",
    "- claim: 20-36 words, starts with 'Steinbeck', includes one of: presents/suggests/reveals/critiques/exposes.",
    "- link: 14-28 words, starts with 'Therefore,' and answers prompt.",
    "- Use only quote IDs from provided list.",
    "- Return markdown only."
  ].join("\n");

  setOutputMarkdown("planAiOutput", "AI: drafting remaining parts...");

  try {
    const text = await requestAiChat({ connection: conn, system, user });

    let data = parsePlanDraftMarkdown(text, validIds);

    // Fallback repair only if parse fails
    if (!data || !Array.isArray(data.paragraphs) || data.paragraphs.length < 3) {
      const repairSystem = "Convert essay plan markdown to valid JSON only.";
      const repairUser = [
        "Convert this markdown plan into strict JSON with keys thesis, conclusion, paragraphs.",
        "Each paragraph must have claim, link, quoteIds (array), analyses (array).",
        `Valid quote IDs: ${validIds.join(", ")}`,
        "JSON only.",
        "---",
        text
      ].join("\n");

      const repaired = await requestAiChat({ connection: conn, system: repairSystem, user: repairUser });
      const repairedJson = parseJsonFromText(repaired);
      if (repairedJson && Array.isArray(repairedJson.paragraphs)) {
        data = repairedJson;
      }
    }

    if (!data || !Array.isArray(data.paragraphs) || data.paragraphs.length < 3) {
      setOutputMarkdown(
        "planAiOutput",
        `${text}\n\n---\n\nCould not parse this draft into the editor. Try again, or use **AI: improve sentences**.`
      );
      return;
    }

    applyDraftToPlanEditor(data, { prompt, theme, fillMissingOnly: true });
    setOutputMarkdown("planAiOutput", `${text}\n\n---\n\nRemaining plan fields were filled.`);
  } catch (e) {
    setOutputMarkdown("planAiOutput", `AI draft remaining failed:\n\n${friendlyConnectionError(e, conn)}`);
  }
}

async function aiPolishPlanLanguage() {
  const conn = requireActiveAiConnection();
  if (!conn) return;

  if (!$("planEditor").innerHTML.trim()) {
    setOutputMarkdown("planAiOutput", "Create or draft a plan first.");
    return;
  }

  const prompt = $("planPrompt").value.trim();
  const theme = $("planTheme").value;

  const current = [1, 2, 3].map((p) => ({
    claim: $(`plan-p${p}-claim`)?.value.trim() || "",
    link: $(`plan-p${p}-link`)?.value.trim() || ""
  }));

  const system = "You are a senior English marker. Improve only claims and links. Return JSON only.";
  const user = [
    `Prompt: ${prompt}`,
    `Theme: ${theme}`,
    `Current plan language: ${JSON.stringify(current)}`,
    "Return JSON: { paragraphs: [{claim:'',link:''},{...},{...}] }",
    "Rules:",
    "- Keep each claim 20-36 words and analytical.",
    "- Each claim must start with 'Steinbeck' and include one of presents/suggests/reveals/critiques/exposes.",
    "- Each link must start with 'Therefore,' and explicitly answer the prompt.",
    "- Preserve paragraph intent (do not change argument direction).",
    "JSON only."
  ].join("\n");

  setOutputMarkdown("planAiOutput", "AI: improving topic sentences and links...");

  try {
    const text = await requestAiChat({ connection: conn, system, user });
    const data = parseJsonFromText(text);
    if (!data || !Array.isArray(data.paragraphs)) {
      setOutputMarkdown("planAiOutput", `Could not parse polish response. Raw:\n\n${text}`);
      return;
    }

    for (let p = 1; p <= 3; p++) {
      const para = data.paragraphs[p - 1] || {};
      const currentClaim = $(`plan-p${p}-claim`)?.value.trim() || "";
      const currentLink = $(`plan-p${p}-link`)?.value.trim() || "";

      $(`plan-p${p}-claim`).value = normalizePlanClaim(String(para.claim || currentClaim), theme, prompt, p);
      $(`plan-p${p}-link`).value = normalizePlanLink(String(para.link || currentLink), prompt, theme, p);
    }

    setOutputMarkdown("planAiOutput", "Polished: claims and links were improved.");
  } catch (e) {
    setOutputMarkdown("planAiOutput", `AI polish failed:\n\n${friendlyConnectionError(e, conn)}`);
  }
}

function collectCurrentPlanProgress() {
  const state = {
    thesis: $("planThesis")?.value.trim() || "",
    conclusion: $("planConclusion")?.value.trim() || "",
    paragraphs: [1, 2, 3].map((p) => ({
      claim: $(`plan-p${p}-claim`)?.value.trim() || "",
      link: $(`plan-p${p}-link`)?.value.trim() || "",
      quoteIds: [1, 2, 3].map((s) => $(`plan-p${p}-s${s}`)?.value || ""),
      analyses: [1, 2, 3].map((s) => $(`plan-p${p}-analysis${s}`)?.value.trim() || "")
    }))
  };

  const fields = [];
  fields.push(Boolean(state.thesis));
  fields.push(Boolean(state.conclusion));
  state.paragraphs.forEach((p) => {
    fields.push(Boolean(p.claim));
    fields.push(Boolean(p.link));
    p.quoteIds.forEach((id) => fields.push(Boolean(id)));
    p.analyses.forEach((a) => fields.push(Boolean(a)));
  });

  const completion = fields.filter(Boolean).length / fields.length;
  return { state, completion };
}

function applyDraftToPlanEditor(data, { prompt, theme, fillMissingOnly = false }) {
  const thesisNow = $("planThesis")?.value.trim() || "";
  const conclusionNow = $("planConclusion")?.value.trim() || "";

  if (!fillMissingOnly || !thesisNow) {
    $("planThesis").value = normalizePlanThesis(String(data.thesis || thesisNow || ""), theme, prompt);
  }

  if (!fillMissingOnly || !conclusionNow) {
    $("planConclusion").value = String(data.conclusion || conclusionNow || "").trim();
  }

  for (let p = 1; p <= 3; p++) {
    const para = data.paragraphs[p - 1] || {};

    const claimEl = $(`plan-p${p}-claim`);
    const linkEl = $(`plan-p${p}-link`);

    const claimNow = claimEl?.value.trim() || "";
    const linkNow = linkEl?.value.trim() || "";

    if (!fillMissingOnly || !claimNow) {
      claimEl.value = normalizePlanClaim(String(para.claim || claimNow || ""), theme, prompt, p);
    }

    if (!fillMissingOnly || !linkNow) {
      linkEl.value = normalizePlanLink(String(para.link || linkNow || ""), prompt, theme, p);
    }

    let quoteIds = Array.isArray(para.quoteIds) ? para.quoteIds.filter(Boolean) : [];
    const analyses = Array.isArray(para.analyses) ? para.analyses : [];

    // fill missing quote IDs from available theme quotes
    const fallbackIds = bookQuotes()
      .filter((q) => q.themes.includes(theme))
      .map((q) => q.id)
      .filter((id) => !quoteIds.includes(id));

    while (quoteIds.length < 3 && fallbackIds.length) {
      quoteIds.push(fallbackIds.shift());
    }

    for (let s = 1; s <= 3; s++) {
      const sel = $(`plan-p${p}-s${s}`);
      const currentSel = sel?.value || "";
      const qid = quoteIds[s - 1] || "";

      if (sel && (!fillMissingOnly || !currentSel)) {
        const has = Array.from(sel.options).some((o) => o.value === qid);
        if (has) {
          sel.value = qid;
          sel.dispatchEvent(new Event("change"));
        }
      }

      const analysisEl = $(`plan-p${p}-analysis${s}`);
      const currentAnalysis = analysisEl?.value.trim() || "";
      const analysisRaw = String(analyses[s - 1] || "").trim();
      if (analysisEl && (!fillMissingOnly || !currentAnalysis)) {
        analysisEl.value = analysisRaw;
      }
    }
  }
}

function parsePlanDraftMarkdown(mdText, validQuoteIds = []) {
  const src = String(mdText || "");
  if (!src.trim()) return null;

  const validSet = new Set(validQuoteIds);

  const section = (nameRegex) => {
    const lines = src.split(/\r?\n/);
    let start = -1;
    for (let i = 0; i < lines.length; i++) {
      if (nameRegex.test(lines[i])) {
        start = i + 1;
        break;
      }
    }
    if (start < 0) return "";
    let end = lines.length;
    for (let i = start; i < lines.length; i++) {
      if (/^##\s+/.test(lines[i])) {
        end = i;
        break;
      }
    }
    return lines.slice(start, end).join("\n").trim();
  };

  const thesis = section(/^##\s*Thesis\b/i);
  const conclusion = section(/^##\s*Conclusion\b/i);

  const paragraphs = [];
  for (let p = 1; p <= 3; p++) {
    const block = section(new RegExp(`^##\\s*(Paragraph|Body)\\s*${p}\\b`, "i"));

    const lineValue = (labelRegex) => {
      const m = block.match(labelRegex);
      return (m?.[1] || "").trim();
    };

    const claim = lineValue(/[-*]\s*Claim\s*:\s*(.+)/i);
    const link = lineValue(/[-*]\s*Link\s*:\s*(.+)/i);

    let quoteIds = lineValue(/[-*]\s*Quote\s*IDs?\s*:\s*(.+)/i)
      .split(/[,|]/)
      .map((x) => x.trim())
      .filter(Boolean);

    quoteIds = quoteIds.filter((id) => validSet.has(id));

    // fallback: extract any valid ids found in block
    if (!quoteIds.length && validQuoteIds.length) {
      const found = validQuoteIds.filter((id) => block.includes(id));
      quoteIds = found.slice(0, 3);
    }

    const analyses = [];
    const analysisRegex = /[-*]\s*Analysis\s*\d*\s*:\s*(.+)/gi;
    let m;
    while ((m = analysisRegex.exec(block))) {
      const v = String(m[1] || "").trim();
      if (v) analyses.push(v);
    }

    paragraphs.push({
      claim,
      link,
      quoteIds,
      analyses
    });
  }

  if (!paragraphs.some((p) => p.claim || p.link || p.quoteIds.length)) return null;

  return { thesis, conclusion, paragraphs };
}

function normalizePlanThesis(thesis, theme, prompt) {
  const t = thesis.trim();
  if (t.length >= 35) return t;
  return `Steinbeck presents ${theme.toLowerCase()} as central to ${extractPromptFocus(prompt)}, revealing how social pressures shape character choices and outcomes.`;
}

function normalizePlanClaim(claim, theme, prompt, paragraphIndex) {
  let c = claim.trim();
  if (!c) c = `Steinbeck presents ${theme.toLowerCase()} as a force that drives conflict and meaning in this part of the essay.`;

  if (!/^Steinbeck\b/i.test(c)) c = `Steinbeck ${c.charAt(0).toLowerCase()}${c.slice(1)}`;
  if (!/\b(presents|suggests|reveals|critiques|exposes)\b/i.test(c)) c = c.replace(/^Steinbeck\b/i, "Steinbeck suggests");

  if (wordCount(c) < 14) {
    c = `Steinbeck suggests that ${theme.toLowerCase()} is not incidental but central to ${extractPromptFocus(prompt)}, and this paragraph develops that argument through close analysis.`;
  }

  if (wordCount(c) > 38) c = trimToWords(c, 36);
  return c;
}

function normalizePlanLink(link, prompt, theme, paragraphIndex) {
  let l = link.trim();
  if (!l) l = `Therefore, Steinbeck suggests that ${theme.toLowerCase()} directly shapes the novel’s response to ${extractPromptFocus(prompt)}.`;
  if (!/^Therefore,?/i.test(l)) l = `Therefore, ${l.charAt(0).toLowerCase()}${l.slice(1)}`;

  const focus = extractPromptFocus(prompt);
  if (focus && !l.toLowerCase().includes(focus.toLowerCase().split(" ")[0])) {
    l = `${trimEndPunctuation(l)} This directly addresses ${focus}.`;
  }

  if (wordCount(l) < 10) {
    l = `Therefore, Steinbeck suggests that ${theme.toLowerCase()} is essential to understanding ${focus || "the central question"}.`;
  }

  if (wordCount(l) > 28) l = trimToWords(l, 26);
  return l;
}

function extractPromptFocus(prompt) {
  const p = String(prompt || "").trim();
  if (!p) return "the essay question";
  return p.replace(/[?!.]+$/, "");
}

// -----------------
// EXPAND VOCABULARY
// -----------------

function renderVocabularyControls() {
  const active = getActiveAiConnection();
  const activeSummary = $("vocabActiveAiSummary");
  if (activeSummary) {
    activeSummary.textContent = active
      ? `Active AI grader: ${active.name} • ${active.model}`
      : "Active AI grader: none configured. Set one in AI Setup.";
  }

  let card = state.settings.vocabCurrentWord;
  if (!card && ADVANCED_VOCAB_BANK.length) {
    card = pickNextVocabularyWord();
    if (card) {
      state.settings.vocabCurrentWord = card;
      state.settings.vocabRecentWords = Array.from(new Set([...(state.settings.vocabRecentWords || []), card.word])).slice(-60);
      saveState();
    }
  }

  if (!card) {
    $("vocabWordDisplay").textContent = "No words available.";
    $("vocabMeaningDisplay").textContent = "";
    $("vocabExampleDisplay").textContent = "";
    return;
  }

  $("vocabWordDisplay").innerHTML = `<strong>Word:</strong> ${escapeHtml(card.word)}`;
  $("vocabMeaningDisplay").innerHTML = `<strong>Meaning:</strong> ${escapeHtml(card.meaning)}`;
  $("vocabExampleDisplay").innerHTML = `<strong>Essay example:</strong> ${escapeHtml(card.example)}`;
}

function pickNextVocabularyWord() {
  if (!ADVANCED_VOCAB_BANK.length) return null;

  const recent = new Set((state.settings.vocabRecentWords || []).map((w) => String(w || "").toLowerCase()));
  let candidates = ADVANCED_VOCAB_BANK.filter((item) => !recent.has(String(item.word || "").toLowerCase()));

  if (!candidates.length) {
    state.settings.vocabRecentWords = [];
    candidates = [...ADVANCED_VOCAB_BANK];
  }

  const idx = Math.floor(Math.random() * candidates.length);
  return { ...candidates[idx] };
}

function showNextVocabularyWord() {
  const next = pickNextVocabularyWord();
  if (!next) {
    alert("No vocabulary words available.");
    return;
  }

  state.settings.vocabCurrentWord = next;
  state.settings.vocabRecentWords = Array.from(new Set([...(state.settings.vocabRecentWords || []), next.word])).slice(-60);
  saveState();

  $("vocabSentenceInput").value = "";
  setOutputMarkdown("vocabGradeOutput", "");
  renderVocabularyControls();
}

async function gradeVocabularySentence() {
  const sentence = $("vocabSentenceInput").value.trim();
  const card = state.settings.vocabCurrentWord;

  if (!card) {
    alert("Show a hard word first.");
    return;
  }

  if (!sentence) {
    alert("Write a sentence first.");
    return;
  }

  const targetWord = String(card.word || "").trim();
  if (!targetWord) {
    alert("Current word is invalid. Show another hard word.");
    return;
  }

  const targetRegex = new RegExp(`\\b${escapeRegExp(targetWord)}(?:s|ed|ing)?\\b`, "i");
  if (!targetRegex.test(sentence)) {
    setOutputMarkdown(
      "vocabGradeOutput",
      `Your sentence needs to include **${targetWord}** directly. Try again using the exact target word.`
    );
    return;
  }

  const connection = getActiveAiConnection();
  if (!connection) {
    alert("No AI connection configured. Open AI Setup.");
    return;
  }

  setOutputMarkdown("vocabGradeOutput", "AI: grading your sentence...");

  const system =
    "You are a strict senior-English tutor. Grade one student sentence for accurate, formal use of a target advanced vocabulary word. Return markdown only.";

  const user = [
    `Target word: ${targetWord}`,
    `Meaning: ${card.meaning}`,
    `Model example: ${card.example}`,
    `Student sentence: ${sentence}`,
    "Grade criteria (0-10 total):",
    "- Correct meaning usage (0-4)",
    "- Grammar + sentence control (0-2)",
    "- Formal essay tone (0-2)",
    "- Integration quality in argument context (0-2)",
    "Required output format:",
    "## Score",
    "<X/10 + one-line judgement>",
    "## What works",
    "- ...",
    "## What to improve",
    "- ...",
    "## Better version",
    "<one improved sentence using the same target word>"
  ].join("\n");

  try {
    const text = await requestAiChat({ connection, system, user });
    setOutputMarkdown("vocabGradeOutput", text || "(No text returned.)");
  } catch (e) {
    setOutputMarkdown("vocabGradeOutput", `AI grading failed.\n\n${friendlyConnectionError(e, connection)}`);
  }
}

// -----------------
// SETTINGS (AI connections)
// -----------------

function getActiveAiConnection() {
  const list = state.settings.aiConnections || [];
  let active = list.find((c) => c.id === state.settings.activeAiConnectionId);
  if (!active) active = list[0] || null;
  if (active && state.settings.activeAiConnectionId !== active.id) {
    state.settings.activeAiConnectionId = active.id;
  }
  return active;
}

function renderSettingsControls() {
  renderAiPresetSelect();
  renderAiConnectionsList();

  const active = getActiveAiConnection();
  if (active) {
    $("aiConnEditingId").value = active.id;
    $("aiConnName").value = active.name || "";
    $("aiProvider").value = active.provider || "custom";
    $("aiBaseUrl").value = active.baseUrl || "";
    $("aiApiKey").value = active.apiKey || "";
    $("aiModel").value = active.model || "";
  }

  $("aiSetupStatus").textContent = "";
}

function renderAiPresetSelect() {
  const select = $("aiPresetSelect");
  const existing = select.value;
  select.innerHTML = `<option value="">Select preset...</option>`;

  AI_PRESETS.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.name;
    select.appendChild(opt);
  });

  if (existing && Array.from(select.options).some((o) => o.value === existing)) {
    select.value = existing;
  }
}

function applyAiPresetToForm() {
  const id = $("aiPresetSelect").value;
  if (!id) return;

  const p = AI_PRESETS.find((x) => x.id === id);
  if (!p) return;

  $("aiConnEditingId").value = "";
  $("aiConnName").value = p.name;
  $("aiProvider").value = p.provider;
  $("aiBaseUrl").value = p.baseUrl;
  $("aiModel").value = p.model;
  $("aiApiKey").value = p.apiKey || "";
  $("aiSetupStatus").textContent = p.note || "Preset applied.";
}

function clearAiConnectionForm() {
  $("aiConnEditingId").value = "";
  $("aiConnName").value = "";
  $("aiProvider").value = "openai";
  $("aiBaseUrl").value = "https://api.openai.com/v1";
  $("aiModel").value = "";
  $("aiApiKey").value = "";
  $("aiSetupStatus").textContent = "Form cleared.";
}

function applyProviderDefaults() {
  const provider = $("aiProvider").value;
  const base = $("aiBaseUrl").value.trim();
  const model = $("aiModel").value.trim();

  if (provider === "ollama") {
    if (!base || /openai\.com|openrouter\.ai/i.test(base)) $("aiBaseUrl").value = "http://localhost:11434";
    if (!model) $("aiModel").value = "llama3.2:latest";
    $("aiSetupStatus").textContent = "Ollama selected. If model missing run: ollama pull llama3.2";
    return;
  }

  if (provider === "openrouter") {
    if (!base || /openai\.com|localhost:11434/i.test(base)) $("aiBaseUrl").value = "https://openrouter.ai/api/v1";
    if (!model) $("aiModel").value = "nvidia/nemotron-3-nano-30b-a3b:free";
    $("aiSetupStatus").textContent = "OpenRouter selected. Add your OpenRouter API key.";
    return;
  }

  // provider-specific defaults

  if (provider === "openai") {
    if (!base || /openrouter\.ai|localhost:11434/i.test(base)) $("aiBaseUrl").value = "https://api.openai.com/v1";
    if (!model) $("aiModel").value = "gpt-4.1-mini";
    $("aiSetupStatus").textContent = "OpenAI selected.";
    return;
  }

  // custom
  $("aiSetupStatus").textContent = "Custom endpoint selected. Use an OpenAI-compatible /chat/completions API.";
}

function saveAiConnectionFromForm() {
  const editingId = $("aiConnEditingId").value;
  const name = $("aiConnName").value.trim();
  const provider = $("aiProvider").value;
  const baseUrl = normalizeBaseUrl($("aiBaseUrl").value.trim());
  const model = $("aiModel").value.trim();
  const apiKey = $("aiApiKey").value.trim();

  if (!name) return alert("Connection name required.");
  if (!baseUrl) return alert("Base URL required.");
  if (!model) return alert("Model required.");

  if (editingId) {
    const idx = state.settings.aiConnections.findIndex((c) => c.id === editingId);
    if (idx >= 0) {
      state.settings.aiConnections[idx] = { ...state.settings.aiConnections[idx], name, provider, baseUrl, model, apiKey };
      state.settings.activeAiConnectionId = editingId;
    }
  } else {
    const conn = { id: crypto.randomUUID(), name, provider, baseUrl, model, apiKey };
    state.settings.aiConnections.unshift(conn);
    state.settings.activeAiConnectionId = conn.id;
    $("aiConnEditingId").value = conn.id;
  }

  saveState();
  renderAiConnectionsList();
  renderGradeControls();
  renderVocabularyControls();
  $("aiSetupStatus").textContent = "Saved and set as active.";
}

async function testAiConnectionFromForm() {
  const conn = {
    id: "test",
    name: $("aiConnName").value.trim() || "Test",
    provider: $("aiProvider").value,
    baseUrl: normalizeBaseUrl($("aiBaseUrl").value.trim()),
    model: $("aiModel").value.trim(),
    apiKey: $("aiApiKey").value.trim()
  };

  if (!conn.baseUrl || !conn.model) return alert("Base URL + model required for test.");

  $("aiSetupStatus").textContent = "Testing connection...";

  try {
    if ((conn.provider || "").toLowerCase() === "ollama") {
      const models = await getOllamaInstalledModels(conn);
      const hasModel = models.some((m) => m === conn.model || m.startsWith(`${conn.model}:`) || conn.model.startsWith(`${m}:`));
      if (!hasModel) {
        $("aiSetupStatus").textContent = `Ollama is running, but model not found: ${conn.model}. Run: ollama pull ${conn.model}`;
        return;
      }
    }

    const text = await requestAiChat({
      connection: conn,
      system: "You are a quick test assistant.",
      user: "Reply with exactly: AI connection OK"
    });
    $("aiSetupStatus").textContent = `Success: ${shorten(text || "(empty response)", 120)}`;
  } catch (e) {
    $("aiSetupStatus").textContent = `Failed: ${friendlyConnectionError(e, conn)}`;
  }
}

function renderAiConnectionsList() {
  const host = $("aiConnectionsList");
  const conns = state.settings.aiConnections || [];

  if (!conns.length) {
    host.innerHTML = `<p class="small">No saved AI connections.</p>`;
    return;
  }

  host.innerHTML = conns
    .map((c) => {
      const active = c.id === state.settings.activeAiConnectionId;
      return `
        <div class="quote-card" data-id="${c.id}">
          <p><strong>${escapeHtml(c.name)}</strong>${active ? " <span class='small'>(active)</span>" : ""}</p>
          <p class="small">${escapeHtml(c.provider)} • ${escapeHtml(c.model)}</p>
          <p class="small">${escapeHtml(c.baseUrl)}</p>
          <div class="actions">
            <button class="ghost" data-action="use">Use</button>
            <button class="ghost" data-action="edit">Edit</button>
            <button class="danger" data-action="delete">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");

  host.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.closest(".quote-card")?.dataset.id;
      const action = btn.dataset.action;
      if (!id) return;

      if (action === "use") {
        state.settings.activeAiConnectionId = id;
        saveState();
        renderAiConnectionsList();
        renderGradeControls();
        renderVocabularyControls();
        return;
      }

      if (action === "edit") {
        const c = state.settings.aiConnections.find((x) => x.id === id);
        if (!c) return;
        $("aiConnEditingId").value = c.id;
        $("aiConnName").value = c.name || "";
        $("aiProvider").value = c.provider || "custom";
        $("aiBaseUrl").value = c.baseUrl || "";
        $("aiApiKey").value = c.apiKey || "";
        $("aiModel").value = c.model || "";
        $("aiSetupStatus").textContent = `Editing: ${c.name}`;
        return;
      }

      if (action === "delete") {
        const c = state.settings.aiConnections.find((x) => x.id === id);
        const ok = await modalConfirm({
          title: "Delete AI connection",
          message: `Delete “${c?.name || "this connection"}”?`,
          danger: true,
          confirmText: "Delete"
        });
        if (!ok) return;

        state.settings.aiConnections = state.settings.aiConnections.filter((x) => x.id !== id);
        if (!state.settings.aiConnections.length) {
          const p = AI_PRESETS[0];
          const fallback = {
            id: crypto.randomUUID(),
            name: p.name,
            provider: p.provider,
            baseUrl: p.baseUrl,
            model: p.model,
            apiKey: p.apiKey
          };
          state.settings.aiConnections.push(fallback);
        }
        if (!state.settings.aiConnections.some((x) => x.id === state.settings.activeAiConnectionId)) {
          state.settings.activeAiConnectionId = state.settings.aiConnections[0].id;
        }

        saveState();
        renderSettingsControls();
        renderGradeControls();
        renderVocabularyControls();
      }
    });
  });
}

function normalizeBaseUrl(url) {
  return String(url || "").replace(/\/+$/, "");
}

function chatCompletionsUrl(connection) {
  const base = normalizeBaseUrl(connection.baseUrl || "");
  if (base.endsWith("/chat/completions")) return base;
  return `${base}/chat/completions`;
}

function ollamaRootUrl(connection) {
  const base = normalizeBaseUrl(connection.baseUrl || "http://localhost:11434");
  return base.replace(/\/v1$/i, "");
}

async function requestAiChat({ connection, system, user }) {
  const provider = (connection.provider || "").toLowerCase();

  if (provider === "ollama") {
    return requestOllamaChat({ connection, system, user });
  }

  return requestOpenAiCompatChat({ connection, system, user });
}

async function requestOpenAiCompatChat({ connection, system, user }) {
  const url = chatCompletionsUrl(connection);
  const headers = {
    "Content-Type": "application/json"
  };

  if (connection.apiKey) {
    headers.Authorization = `Bearer ${connection.apiKey}`;
  }

  if ((connection.provider || "").toLowerCase() === "openrouter") {
    headers["HTTP-Referer"] = location.origin && location.origin !== "null" ? location.origin : "https://localhost";
    headers["X-Title"] = "English Essay Lab";
  }

  const body = {
    model: connection.model,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    temperature: 0.2
  };

  const resp = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body)
  });

  if (!resp.ok) {
    const t = await resp.text();
    throw new Error(`HTTP ${resp.status}: ${t.slice(0, 300)}`);
  }

  const data = await resp.json();
  return extractChatCompletionText(data);
}

async function requestOllamaChat({ connection, system, user }) {
  const root = ollamaRootUrl(connection);
  const model = connection.model;

  // 1) Try OpenAI-compatible endpoint (newer Ollama versions)
  try {
    const text = await requestOpenAiCompatChat({
      connection: {
        ...connection,
        baseUrl: `${root}/v1`,
        apiKey: ""
      },
      system,
      user
    });
    if (text) return text;
  } catch {
    // fall through to native endpoint
  }

  // 2) Fallback: native Ollama endpoint
  const resp = await fetch(`${root}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user }
      ],
      stream: false,
      options: {
        temperature: 0.2
      }
    })
  });

  if (!resp.ok) {
    const t = await resp.text();
    throw new Error(`Ollama /api/chat failed (HTTP ${resp.status}): ${t.slice(0, 300)}`);
  }

  const data = await resp.json();
  const text = data?.message?.content || data?.response || "";
  if (!text) throw new Error("Ollama returned an empty response.");
  return text;
}

async function getOllamaInstalledModels(connection) {
  const root = ollamaRootUrl(connection);
  const resp = await fetch(`${root}/api/tags`);
  if (!resp.ok) {
    const t = await resp.text();
    throw new Error(`Could not read installed Ollama models (HTTP ${resp.status}): ${t.slice(0, 240)}`);
  }
  const data = await resp.json();
  return (data?.models || []).map((m) => m.model || m.name).filter(Boolean);
}

function friendlyConnectionError(err, connection) {
  const msg = String(err?.message || err || "Unknown error");
  const provider = (connection?.provider || "").toLowerCase();

  if (/Failed to fetch|NetworkError|Load failed|TypeError/i.test(msg)) {
    if (provider === "ollama") {
      return [
        msg,
        "",
        "Checks:",
        "1) Ollama is running (try: ollama serve)",
        `2) Base URL is correct (${connection.baseUrl || "http://localhost:11434"})`,
        "3) If app opened via file://, run local server: python -m http.server 8080 and open http://localhost:8080",
        "4) If browser still blocks, allow your origin in OLLAMA_ORIGINS and restart Ollama"
      ].join("\n");
    }

    return [
      msg,
      "",
      "Check base URL, model name, API key, and CORS restrictions in your browser."
    ].join("\n");
  }

  return msg;
}

function extractChatCompletionText(data) {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content.map((x) => (typeof x === "string" ? x : x?.text || "")).join("\n");
  }
  return "";
}

// -----------------
// GRADE
// -----------------

function renderGradeControls() {
  const active = getActiveAiConnection();
  if (!active) {
    $("activeAiSummary").textContent = "Active AI: none configured.";
  } else {
    $("activeAiSummary").textContent = `Active AI: ${active.name} • ${active.model}`;
  }

  if ($("gradeRubricText")) {
    $("gradeRubricText").value = state.settings.gradeCustomRubricText || "";
  }
}

async function onRubricFilePicked(e) {
  const file = e?.target?.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    $("gradeRubricText").value = text;
    state.settings.gradeCustomRubricText = text;
    saveState();
  } catch {
    alert("Could not read rubric file.");
  }
}

async function gradeAI() {
  const prompt = $("gradePrompt").value.trim();
  const essay = $("gradeEssay").value.trim();
  if (!essay) return alert("Paste an essay first.");

  const connection = getActiveAiConnection();
  if (!connection) {
    alert("No AI connection configured. Open Settings.");
    return;
  }

  setOutputMarkdown("gradeOutput", "Grading…");

  const book = currentBook();
  const customRubric = $("gradeRubricText")?.value?.trim() || state.settings.gradeCustomRubricText || "";
  state.settings.gradeCustomRubricText = customRubric;
  saveState();

  const system =
    "You are an experienced English teacher. Grade the essay against the prompt. Do not invent quotations or page numbers. If the essay lacks evidence, say so explicitly.";

  const user = [
    `BOOK: ${book.title}${book.author ? ` — ${book.author}` : ""}`,
    prompt ? `PROMPT: ${prompt}` : "PROMPT: (not provided)",
    customRubric
      ? `CUSTOM RUBRIC (must follow this):\n${customRubric}`
      : "No custom rubric provided. Use strong senior-English criteria.",
    "Return in markdown format with headings + bullet points.",
    "Required structure:",
    "1) Overall grade/band with one-sentence justification",
    "2) Criteria breakdown aligned to the rubric",
    "3) 5 concrete improvements (actionable)",
    "4) A rewritten thesis (1–2 sentences)",
    "5) One improved paragraph (150–220 words) using existing evidence only",
    "",
    "ESSAY:",
    essay
  ].join("\n");

  try {
    const text = await requestAiChat({ connection, system, user });
    setOutputMarkdown("gradeOutput", text || "(No text returned.)");
  } catch (e) {
    setOutputMarkdown("gradeOutput", `AI grading failed.\n\n${friendlyConnectionError(e, connection)}`);
  }
}

// -----------------
// UTIL
// -----------------

function markdownToHtml(mdText) {
  const src = String(mdText || "");
  let s = escapeHtml(src);

  // fenced code blocks
  s = s.replace(/```([\s\S]*?)```/g, (_, code) => `<pre><code>${code.trim()}</code></pre>`);

  // headings
  s = s.replace(/^###\s+(.*)$/gm, "<h4>$1</h4>");
  s = s.replace(/^##\s+(.*)$/gm, "<h3>$1</h3>");
  s = s.replace(/^#\s+(.*)$/gm, "<h2>$1</h2>");

  // inline formatting
  s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*(.+?)\*/g, "<em>$1</em>");
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");

  // bullet lists (simple)
  s = s.replace(/(?:^|\n)((?:[-*]\s+.*(?:\n|$))+)/g, (block) => {
    const items = block
      .trim()
      .split(/\n/)
      .map((line) => line.replace(/^[-*]\s+/, "").trim())
      .filter(Boolean)
      .map((item) => `<li>${item}</li>`)
      .join("");
    return `\n<ul>${items}</ul>\n`;
  });

  // paragraphs
  const parts = s
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      if (/^<(h2|h3|h4|ul|pre)/.test(p)) return p;
      return `<p>${p.replace(/\n/g, "<br/>")}</p>`;
    });

  return parts.join("\n");
}

function stripMarkdownForTextarea(text) {
  let s = String(text || "").trim();
  s = s.replace(/```[\s\S]*?```/g, (m) => m.replace(/```/g, "").trim());
  s = s.replace(/^#{1,6}\s+/gm, "");
  s = s.replace(/\*\*(.*?)\*\*/g, "$1");
  s = s.replace(/\*(.*?)\*/g, "$1");
  s = s.replace(/`([^`]+)`/g, "$1");
  s = s.replace(/^[-*]\s+/gm, "");
  return s.trim();
}

function parseJsonFromText(text) {
  const t = String(text || "").trim();
  if (!t) return null;

  // direct JSON
  try {
    return JSON.parse(t);
  } catch {}

  // fenced JSON
  const fenced = t.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced) {
    try {
      return JSON.parse(fenced[1]);
    } catch {}
  }

  // first object/array slice
  const firstObj = t.indexOf("{");
  const lastObj = t.lastIndexOf("}");
  if (firstObj >= 0 && lastObj > firstObj) {
    const chunk = t.slice(firstObj, lastObj + 1);
    try {
      return JSON.parse(chunk);
    } catch {}
  }

  return null;
}

function normalizeCsvThemeList(text) {
  return Array.from(
    new Set(
      String(text || "")
        .replace(/[\n;]+/g, ",")
        .split(",")
        .map((x) => toTitle(norm(x)))
        .filter(Boolean)
    )
  );
}

function safeJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "");
  } catch {
    return fallback;
  }
}

function norm(s) {
  return String(s || "").replace(/\s+/g, " ").trim();
}

function toTitle(s) {
  const x = norm(s);
  if (!x) return "";
  return x.slice(0, 1).toUpperCase() + x.slice(1);
}

function slug(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function shorten(s, n) {
  const x = String(s || "");
  return x.length <= n ? x : `${x.slice(0, n - 1)}…`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeRegExp(text) {
  return String(text || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function similarity(a, b) {
  if (!a || !b) return 0;
  const t1 = tokenize(a);
  const t2 = tokenize(b);
  if (!t1.length || !t2.length) return 0;

  const set2 = new Set(t2);
  let hits = 0;
  t1.forEach((w) => {
    if (set2.has(w)) hits += 1;
  });

  return Math.round((hits / Math.max(t1.length, t2.length)) * 100);
}

function tokenize(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((x) => x.length > 2);
}

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n));
}

function countVeryLongSentences(text) {
  const sentences = String(text).split(/[.!?]\s+/);
  return sentences.filter((s) => s.trim().split(/\s+/).length > 35).length;
}

function hasTextSpeak(text) {
  return /\b(u|ur|lol|idk|omg)\b/i.test(String(text));
}

function wordCount(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length;
}

function trimToWords(text, n) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (words.length <= n) return words.join(" ");
  return `${words.slice(0, n).join(" ")}.`;
}

function trimEndPunctuation(text) {
  return String(text || "").replace(/[\s.!?;,]+$/, "");
}

init();
