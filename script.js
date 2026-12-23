/* ==========================================================================
   typetest — Core Typing Engine, Audio Synthesizer, Graph Renderer & Stats
   ========================================================================== */

const WORD_BANK = [
    "the", "be", "of", "and", "a", "to", "in", "he", "have", "it", "that", "for", "they", "with",
    "as", "not", "on", "she", "at", "by", "this", "we", "you", "do", "but", "from", "or", "which",
    "one", "would", "all", "will", "there", "say", "who", "make", "when", "can", "more", "if",
    "no", "man", "out", "other", "so", "what", "time", "up", "go", "about", "than", "into", "could",
    "state", "only", "new", "year", "some", "take", "come", "these", "know", "see", "use", "get",
    "like", "then", "first", "any", "work", "now", "may", "such", "give", "over", "think", "most",
    "even", "find", "day", "also", "after", "way", "many", "must", "look", "before", "great",
    "back", "through", "long", "where", "much", "should", "well", "people", "down", "own", "just",
    "because", "good", "each", "those", "feel", "seem", "how", "high", "too", "place", "little",
    "world", "very", "still", "nation", "hand", "old", "life", "tell", "write", "become", "here",
    "show", "house", "both", "between", "need", "mean", "call", "develop", "under", "last", "right",
    "move", "thing", "general", "school", "never", "same", "another", "begin", "while", "number",
    "part", "turn", "real", "leave", "might", "want", "point", "form", "off", "child", "few",
    "small", "since", "against", "ask", "late", "home", "interest", "large", "person", "end",
    "open", "public", "follow", "during", "present", "without", "again", "hold", "govern", "around",
    "possible", "head", "consider", "word", "program", "problem", "however", "lead", "system",
    "set", "order", "eye", "plan", "run", "keep", "face", "fact", "group", "play", "stand",
    "increase", "early", "course", "change", "help", "line", "city", "put", "close", "case",
    "force", "meet", "once", "water", "upon", "war", "build", "hear", "light", "unite", "live",
    "every", "country", "bring", "center", "let", "side", "try", "provide", "continue", "name",
    "certain", "power", "pay", "result", "question", "study", "woman", "member", "until", "far",
    "night", "always", "service", "away", "report", "something", "company", "week", "church",
    "toward", "start", "social", "room", "figure", "nature", "though", "young", "less", "enough"
];

const QUOTES = {
    short: [
        { text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
        { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
        { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
        { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
        { text: "Knowledge is power, but enthusiasm pulls the switch.", author: "Ivern Ball" }
    ],
    medium: [
        { text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", author: "Martin Fowler" },
        { text: "Programs must be written for people to read, and only incidentally for machines to execute.", author: "Harold Abelson" },
        { text: "Perfection is achieved not when there is nothing more to add, but rather when there is nothing more to take away.", author: "Antoine de Saint-Exupery" },
        { text: "The function of good software is to make the complex appear to be simple and effortless to the person using it.", author: "Grady Booch" }
    ],
    long: [
        { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit. When you practice every single day with deliberate focus, speed becomes a natural byproduct of accuracy and rhythm.", author: "Will Durant" },
        { text: "In the midst of chaos, there is also opportunity. Every keystroke is a decision to move forward with clarity, keeping your rhythm steady even when the words ahead look unfamiliar.", author: "Sun Tzu" }
    ]
};

const CODE_SNIPPETS = {
    javascript: [
        "const debounce = (fn, ms) => { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); }; };",
        "async function fetchUser(id) { const res = await fetch(`/api/users/${id}`); return res.ok ? res.json() : null; }",
        "const unique = (arr) => [...new Set(arr)].filter((item) => Boolean(item)).sort((a, b) => a - b);",
        "export function clamp(val, min, max) { return Math.min(Math.max(val, min), max); }"
    ],
    python: [
        "def fibonacci(n): a, b = 0, 1; return [a := b + (b := a) - b for _ in range(n)]",
        "squares = {x: x ** 2 for x in range(1, 15) if x % 2 == 0}",
        "with open('metrics.json', 'r', encoding='utf-8') as f: data = json.load(f)"
    ],
    rust: [
        "fn main() { let nums = vec![1, 2, 3, 4]; let sum: i32 = nums.iter().map(|x| x * 2).sum(); println!(\"{}\", sum); }",
        "pub fn binary_search<T: Ord>(arr: &[T], target: &T) -> Option<usize> { arr.binary_search(target).ok() }"
    ]
};

const SUB_OPTIONS = {
    time: [15, 30, 60, 120],
    words: [10, 25, 50, 100],
    quote: ["short", "medium", "long"],
    code: ["javascript", "python", "rust"],
    zen: [],
    custom: ["edit text"]
};

/* ==========================================================================
   WEB AUDIO SYNTHESIZER (Zero external audio dependencies)
   ========================================================================== */
class KeystrokeSynth {
    constructor() {
        this.ctx = null;
        this.profile = "off"; // "off" | "thock" | "clicky"
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume();
        }
    }

    play(isError = false) {
        if (this.profile === "off") return;
        this.init();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        if (isError) {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(85, now + 0.055);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        } else if (this.profile === "thock") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(195 + Math.random() * 25, now);
            osc.frequency.exponentialRampToValueAtTime(65, now + 0.042);
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        } else {
            // clicky
            osc.type = "sine";
            osc.frequency.setValueAtTime(920 + Math.random() * 120, now);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.025);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
        }

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.065);
    }
}

const synth = new KeystrokeSynth();

/* ==========================================================================
   APPLICATION STATE
   ========================================================================== */
const state = {
    mode: "time",           // "time" | "words" | "quote" | "code" | "zen"
    subOption: 30,          // 15/30/60/120 or 10/25/50/100 or "short" or "javascript"
    punctuation: false,
    numbers: false,
    theme: "cyber-cyan",
    caretStyle: "line",     // "line" | "block" | "underline"
    smoothCaret: true,
    fontSize: "md",         // "sm" | "md" | "lg"
    showLiveStats: true,
    showKeymap: true,
    paceWpm: 0,             // 0 = Off, 60, 90, 120
    paceInterval: null,
    customText: "The art of typing fast is built on rhythm and relaxed fingers. Practice deliberately and accuracy will naturally unlock velocity.",

    // Active Test Runtime
    words: [],              // Target words array
    typedWords: [[]],       // Array of arrays of typed characters
    wordIdx: 0,
    letterIdx: 0,
    isRunning: false,
    isFinished: false,
    startTime: 0,
    elapsedSeconds: 0,
    remainingTime: 30,
    timerInterval: null,
    telemetryInterval: null,

    // Metrics
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    errorKeystrokes: 0,
    currentStreak: 0,
    perSecondHistory: [],   // { sec, wpm, raw, errors }
    secKeystrokes: 0,
    secErrors: 0,
    peakWpm: 0,
    currentQuoteSource: "english 200",
    lastWordsSeed: []
};

/* ==========================================================================
   DOM REFERENCES
   ========================================================================== */
const dom = {
    html: document.documentElement,
    body: document.body,
    brandLogo: document.getElementById("brandLogo"),
    navTestBtn: document.getElementById("navTestBtn"),
    navStatsBtn: document.getElementById("navStatsBtn"),
    navSettingsBtn: document.getElementById("navSettingsBtn"),
    soundToggleBtn: document.getElementById("soundToggleBtn"),
    soundIconOn: document.getElementById("soundIconOn"),
    soundIconOff: document.getElementById("soundIconOff"),
    cmdPaletteBtn: document.getElementById("cmdPaletteBtn"),
    currentThemeLabel: document.getElementById("currentThemeLabel"),

    modifierGroup: document.getElementById("modifierGroup"),
    modifierDivider: document.getElementById("modifierDivider"),
    btnPunctuation: document.getElementById("btnPunctuation"),
    btnNumbers: document.getElementById("btnNumbers"),
    modeGroup: document.getElementById("modeGroup"),
    subModeDivider: document.getElementById("subModeDivider"),
    subOptionGroup: document.getElementById("subOptionGroup"),

    typingView: document.getElementById("typingView"),
    resultsView: document.getElementById("resultsView"),
    capsWarning: document.getElementById("capsWarning"),
    liveCounter: document.getElementById("liveCounter"),
    liveWpm: document.getElementById("liveWpm"),
    liveAcc: document.getElementById("liveAcc"),
    liveStreak: document.getElementById("liveStreak"),
    sourceLabelBtn: document.getElementById("sourceLabelBtn"),
    sourceLabelText: document.getElementById("sourceLabelText"),

    wordsViewport: document.getElementById("wordsViewport"),
    wordsContainer: document.getElementById("wordsContainer"),
    caret: document.getElementById("caret"),
    focusOverlay: document.getElementById("focusOverlay"),
    hiddenInput: document.getElementById("hiddenInput"),
    restartBtn: document.getElementById("restartBtn"),
    zenFinishBtn: document.getElementById("zenFinishBtn"),

    // Results DOM
    newPbBanner: document.getElementById("newPbBanner"),
    resWpm: document.getElementById("resWpm"),
    resWpmRank: document.getElementById("resWpmRank"),
    resAcc: document.getElementById("resAcc"),
    resErrorCount: document.getElementById("resErrorCount"),
    resTestType: document.getElementById("resTestType"),
    resTestModifiers: document.getElementById("resTestModifiers"),
    resRaw: document.getElementById("resRaw"),
    resChars: document.getElementById("resChars"),
    resConsistency: document.getElementById("resConsistency"),
    resTime: document.getElementById("resTime"),
    resBurst: document.getElementById("resBurst"),
    wordHistoryList: document.getElementById("wordHistoryList"),
    resultsChart: document.getElementById("resultsChart"),
    chartTooltip: document.getElementById("chartTooltip"),
    nextTestBtn: document.getElementById("nextTestBtn"),
    repeatTestBtn: document.getElementById("repeatTestBtn"),

    // Modals
    statsModal: document.getElementById("statsModal"),
    settingsModal: document.getElementById("settingsModal"),
    cmdModal: document.getElementById("cmdModal"),
    cmdSearchInput: document.getElementById("cmdSearchInput"),
    cmdList: document.getElementById("cmdList")
};

/* ==========================================================================
   WORD & PROMPT GENERATOR
   ========================================================================== */
function generateWordList(count = 90) {
    if (state.mode === "zen") {
        state.currentQuoteSource = "zen freeflow (Shift + Enter to finish)";
        return [];
    }

    if (state.mode === "custom") {
        state.currentQuoteSource = "custom practice text";
        const cleaned = state.customText.trim().replace(/\s+/g, " ");
        return cleaned ? cleaned.split(" ") : ["custom", "text", "mode"];
    }

    if (state.mode === "quote") {
        const pool = QUOTES[state.subOption] || QUOTES.medium;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        state.currentQuoteSource = `quote · ${chosen.author}`;
        return chosen.text.split(" ");
    }

    if (state.mode === "code") {
        const lang = state.subOption || "javascript";
        const pool = CODE_SNIPPETS[lang] || CODE_SNIPPETS.javascript;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        state.currentQuoteSource = `code · ${lang}`;
        return chosen.split(" ");
    }

    // Standard "time" or "words" mode
    const targetCount = state.mode === "words" ? Number(state.subOption) : count;
    const mods = [];
    if (state.punctuation) mods.push("+punct");
    if (state.numbers) mods.push("+num");
    state.currentQuoteSource = `english 200 ${mods.join(" ")}`.trim();

    const list = [];
    let capitalizeNext = state.punctuation;

    for (let i = 0; i < targetCount; i++) {
        if (state.numbers && Math.random() < 0.14) {
            list.push(String(Math.floor(Math.random() * 999) + 1));
            continue;
        }

        let word = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];

        if (state.punctuation) {
            if (capitalizeNext) {
                word = word.charAt(0).toUpperCase() + word.slice(1);
                capitalizeNext = false;
            }
            const r = Math.random();
            if (r < 0.12) {
                word += ".";
                capitalizeNext = true;
            } else if (r < 0.2) {
                word += ",";
            } else if (r < 0.24) {
                word += "?";
                capitalizeNext = true;
            } else if (r < 0.27) {
                word = `"${word}"`;
            }
        }

        list.push(word);
    }

    return list;
}

/* ==========================================================================
   RENDER & RESET TEST
   ========================================================================== */
function renderSubOptions() {
    const options = SUB_OPTIONS[state.mode] || [];
    dom.subOptionGroup.innerHTML = "";

    const showMods = state.mode === "time" || state.mode === "words";
    dom.modifierGroup.classList.toggle("hidden", !showMods);
    dom.modifierDivider.classList.toggle("hidden", !showMods);

    dom.subModeDivider.classList.toggle("hidden", options.length === 0);
    dom.subOptionGroup.classList.toggle("hidden", options.length === 0);

    options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.className = `config-btn ${String(state.subOption) === String(opt) ? "active" : ""}`;
        btn.textContent = opt;
        btn.addEventListener("click", () => {
            if (state.mode === "custom" && opt === "edit text") {
                openCustomTextModal();
                return;
            }
            state.subOption = opt;
            renderSubOptions();
            initTest();
        });
        dom.subOptionGroup.appendChild(btn);
    });
}

function initTest(repeatPrevious = false) {
    clearInterval(state.timerInterval);
    clearInterval(state.telemetryInterval);
    clearInterval(state.paceInterval);

    state.isRunning = false;
    state.isFinished = false;
    state.wordIdx = 0;
    state.letterIdx = 0;
    state.startTime = 0;
    state.elapsedSeconds = 0;
    state.totalKeystrokes = 0;
    state.correctKeystrokes = 0;
    state.errorKeystrokes = 0;
    state.currentStreak = 0;
    state.perSecondHistory = [];
    state.secKeystrokes = 0;
    state.secErrors = 0;
    state.peakWpm = 0;

    dom.body.classList.remove("is-typing");
    dom.resultsView.classList.add("hidden");
    dom.typingView.classList.remove("hidden");
    dom.zenFinishBtn.classList.toggle("hidden", state.mode !== "zen");

    if (repeatPrevious && state.lastWordsSeed.length > 0) {
        state.words = [...state.lastWordsSeed];
    } else {
        state.words = generateWordList(state.mode === "time" ? 110 : Number(state.subOption));
        state.lastWordsSeed = [...state.words];
    }

    state.typedWords = state.mode === "zen" ? [[]] : state.words.map(() => []);
    dom.sourceLabelText.textContent = state.currentQuoteSource;

    // Live Counter initial display
    if (state.mode === "time") {
        state.remainingTime = Number(state.subOption);
        dom.liveCounter.textContent = state.remainingTime;
    } else if (state.mode === "zen") {
        dom.liveCounter.textContent = "0 words";
    } else {
        dom.liveCounter.textContent = `0 / ${state.words.length}`;
    }

    dom.liveWpm.textContent = "0";
    dom.liveAcc.textContent = "100%";
    dom.liveStreak.textContent = "0";

    renderWordsDOM();
    dom.wordsContainer.style.transform = "translateY(0px)";
    const paceCaret = document.getElementById("paceCaret");
    if (paceCaret) {
        paceCaret.classList.toggle("hidden", state.paceWpm <= 0 || state.mode === "zen");
        paceCaret.style.transform = "translate(0px, 0px)";
    }
    focusArena();
    requestAnimationFrame(() => {
        updateCaretPosition();
        updateKeymapNextHint();
    });
}

function renderWordsDOM() {
    dom.wordsContainer.innerHTML = "";

    if (state.mode === "zen") {
        const wordEl = document.createElement("div");
        wordEl.className = "word active";
        dom.wordsContainer.appendChild(wordEl);
        return;
    }

    state.words.forEach((wordStr, wIndex) => {
        const wordEl = document.createElement("div");
        wordEl.className = `word ${wIndex === 0 ? "active" : ""}`;
        wordEl.dataset.index = wIndex;

        for (let c = 0; c < wordStr.length; c++) {
            const span = document.createElement("span");
            span.className = "letter";
            span.textContent = wordStr[c];
            wordEl.appendChild(span);
        }
        dom.wordsContainer.appendChild(wordEl);
    });
}

function appendMoreWordsIfNeeded() {
    if (state.mode !== "time") return;
    if (state.words.length - state.wordIdx < 35) {
        const extra = generateWordList(50);
        extra.forEach((wordStr) => {
            const wIndex = state.words.length;
            state.words.push(wordStr);
            state.typedWords.push([]);

            const wordEl = document.createElement("div");
            wordEl.className = "word";
            wordEl.dataset.index = wIndex;
            for (let c = 0; c < wordStr.length; c++) {
                const span = document.createElement("span");
                span.className = "letter";
                span.textContent = wordStr[c];
                wordEl.appendChild(span);
            }
            dom.wordsContainer.appendChild(wordEl);
        });
    }
}

/* ==========================================================================
   CARET & LINE SCROLL PHYSICS
   ========================================================================== */
function updateCaretPosition() {
    const wordEls = dom.wordsContainer.children;
    const currentWordEl = wordEls[state.wordIdx];
    if (!currentWordEl) return;

    const letters = currentWordEl.children;
    let targetX = currentWordEl.offsetLeft;
    const targetY = currentWordEl.offsetTop;

    if (state.letterIdx === 0) {
        targetX = currentWordEl.offsetLeft;
    } else if (state.letterIdx <= letters.length) {
        const prevLetter = letters[state.letterIdx - 1];
        targetX = currentWordEl.offsetLeft + prevLetter.offsetLeft + prevLetter.offsetWidth;
    } else if (letters.length > 0) {
        const lastLetter = letters[letters.length - 1];
        targetX = currentWordEl.offsetLeft + lastLetter.offsetLeft + lastLetter.offsetWidth;
    }

    // Line scrolling: keep active line on first or second visible row
    const lineHeight = currentWordEl.offsetHeight + 10;
    let scrollOffset = 0;
    if (targetY > lineHeight * 1.4) {
        const linesDown = Math.floor(targetY / lineHeight) - 1;
        scrollOffset = linesDown * lineHeight;
    }
    dom.wordsContainer.style.transform = `translateY(-${scrollOffset}px)`;

    const padLeft = 18;
    const padTop = 14;
    const finalX = padLeft + targetX;
    const finalY = padTop + targetY - scrollOffset;

    dom.caret.style.height = `${currentWordEl.offsetHeight - 4}px`;
    dom.caret.style.transform = `translate(${finalX - padLeft}px, ${finalY - padTop}px)`;
    updateKeymapNextHint();
}

function updateKeymapNextHint() {
    document.querySelectorAll(".km-key.next-hint").forEach((el) => el.classList.remove("next-hint"));
    if (!state.showKeymap || state.isFinished || state.mode === "zen") return;
    const targetWord = state.words[state.wordIdx];
    if (!targetWord) return;

    const nextChar = state.letterIdx < targetWord.length ? targetWord[state.letterIdx].toLowerCase() : " ";
    const keyEl = document.querySelector(`.km-key[data-key="${CSS.escape(nextChar)}"]`);
    if (keyEl) keyEl.classList.add("next-hint");
}

function flashKeymapKey(char, isError = false) {
    if (!state.showKeymap) return;
    const lower = char.toLowerCase();
    const keyEl = document.querySelector(`.km-key[data-key="${CSS.escape(lower)}"]`);
    if (!keyEl) return;

    const cls = isError ? "pressed-error" : "pressed";
    keyEl.classList.add(cls);
    setTimeout(() => keyEl.classList.remove(cls), 130);
}

function updatePaceCaret() {
    const paceCaret = document.getElementById("paceCaret");
    if (!paceCaret || state.paceWpm <= 0 || !state.isRunning || state.mode === "zen") return;

    const elapsedMin = (performance.now() - state.startTime) / 60000;
    const targetChars = Math.floor(elapsedMin * state.paceWpm * 5);

    let remaining = targetChars;
    let pWordIdx = 0;
    let pLetterIdx = 0;

    while (pWordIdx < state.words.length) {
        const wLen = state.words[pWordIdx].length + 1;
        if (remaining < wLen) {
            pLetterIdx = remaining;
            break;
        }
        remaining -= wLen;
        pWordIdx++;
    }

    const wordEl = dom.wordsContainer.children[Math.min(pWordIdx, dom.wordsContainer.children.length - 1)];
    if (!wordEl) return;

    const letters = wordEl.children;
    let x = wordEl.offsetLeft;
    const y = wordEl.offsetTop;

    if (pLetterIdx > 0 && letters.length > 0) {
        const idx = Math.min(pLetterIdx - 1, letters.length - 1);
        const lEl = letters[idx];
        x = wordEl.offsetLeft + lEl.offsetLeft + lEl.offsetWidth;
    }

    // Match scroll offset of wordsContainer
    const match = dom.wordsContainer.style.transform.match(/-?(\d+(\.\d+)?)px/);
    const scrollOffset = match ? parseFloat(match[1]) : 0;

    paceCaret.style.height = `${wordEl.offsetHeight - 4}px`;
    paceCaret.style.transform = `translate(${x}px, ${y - scrollOffset}px)`;
}

/* ==========================================================================
   TIMER & TELEMETRY LOOP
   ========================================================================== */
function startTestTimers() {
    if (state.isRunning) return;
    state.isRunning = true;
    state.startTime = performance.now();
    dom.body.classList.add("is-typing");
    dom.caret.classList.remove("idle");

    if (state.paceWpm > 0 && state.mode !== "zen") {
        clearInterval(state.paceInterval);
        state.paceInterval = setInterval(updatePaceCaret, 120);
    }

    state.timerInterval = setInterval(() => {
        const elapsedMs = performance.now() - state.startTime;
        state.elapsedSeconds = Math.max(1, Math.round(elapsedMs / 1000));

        // Compute instantaneous and cumulative WPM
        const mins = elapsedMs / 60000;
        const netWpm = Math.max(0, Math.round((state.correctKeystrokes / 5) / mins));
        const rawWpm = Math.max(0, Math.round((state.totalKeystrokes / 5) / mins));
        const instWpm = Math.max(0, Math.round(((state.secKeystrokes - state.secErrors) / 5) * 60));

        if (netWpm > state.peakWpm) state.peakWpm = netWpm;

        state.perSecondHistory.push({
            sec: state.elapsedSeconds,
            wpm: netWpm,
            raw: rawWpm,
            burst: instWpm,
            errors: state.secErrors
        });

        state.secKeystrokes = 0;
        state.secErrors = 0;

        updateLiveHud();

        if (state.mode === "time") {
            state.remainingTime = Math.max(0, Number(state.subOption) - state.elapsedSeconds);
            dom.liveCounter.textContent = state.remainingTime;
            if (state.remainingTime <= 0) {
                finishTest();
            }
        }
    }, 1000);
}

function updateLiveHud() {
    if (!state.isRunning) return;
    const elapsedMins = Math.max(0.01, (performance.now() - state.startTime) / 60000);
    const wpm = Math.max(0, Math.round((state.correctKeystrokes / 5) / elapsedMins));
    const acc = state.totalKeystrokes > 0
        ? Math.max(0, Math.round(((state.totalKeystrokes - state.errorKeystrokes) / state.totalKeystrokes) * 100))
        : 100;

    dom.liveWpm.textContent = wpm;
    dom.liveAcc.textContent = `${acc}%`;
    dom.liveStreak.textContent = state.currentStreak;

    if (state.mode === "zen") {
        dom.liveCounter.textContent = `${state.wordIdx + 1} words`;
    } else if (state.mode !== "time") {
        dom.liveCounter.textContent = `${state.wordIdx} / ${state.words.length}`;
    }
}

/* ==========================================================================
   KEYSTROKE HANDLING ENGINE
   ========================================================================== */
function handleCharacterInput(char) {
    if (state.isFinished) return;
    if (!state.isRunning) startTestTimers();

    if (state.mode === "zen") {
        handleZenChar(char);
        return;
    }

    const targetWord = state.words[state.wordIdx];
    const wordEl = dom.wordsContainer.children[state.wordIdx];
    if (!targetWord || !wordEl) return;

    // Limit maximum extra overhanging letters to 10
    if (state.letterIdx >= targetWord.length + 10) return;

    state.totalKeystrokes++;
    state.secKeystrokes++;
    state.typedWords[state.wordIdx].push(char);

    if (state.letterIdx < targetWord.length) {
        const letterEl = wordEl.children[state.letterIdx];
        const expectedChar = targetWord[state.letterIdx];

        if (char === expectedChar) {
            letterEl.className = "letter correct";
            state.correctKeystrokes++;
            state.currentStreak++;
            synth.play(false);
            flashKeymapKey(char, false);
        } else {
            letterEl.className = "letter incorrect";
            state.errorKeystrokes++;
            state.secErrors++;
            state.currentStreak = 0;
            synth.play(true);
            flashKeymapKey(char, true);
        }
    } else {
        // Overhanging extra letter
        const extraSpan = document.createElement("span");
        extraSpan.className = "letter incorrect extra";
        extraSpan.textContent = char;
        wordEl.appendChild(extraSpan);

        state.errorKeystrokes++;
        state.secErrors++;
        state.currentStreak = 0;
        synth.play(true);
        flashKeymapKey(char, true);
    }

    state.letterIdx++;
    checkWordErrorHighlight(state.wordIdx);
    updateLiveHud();
    updateCaretPosition();

    // Auto-finish if user typed the exact last character of the last word
    const isLastWord = state.wordIdx === state.words.length - 1;
    if (
        state.mode !== "time" &&
        isLastWord &&
        state.letterIdx === targetWord.length &&
        state.typedWords[state.wordIdx].join("") === targetWord
    ) {
        state.correctKeystrokes++;
        finishTest();
    }
}

function handleZenChar(char) {
    const wordEl = dom.wordsContainer.children[state.wordIdx];
    if (!wordEl) return;
    const span = document.createElement("span");
    span.className = "letter correct";
    span.textContent = char;
    wordEl.appendChild(span);

    state.typedWords[state.wordIdx].push(char);
    state.letterIdx++;
    state.totalKeystrokes++;
    state.correctKeystrokes++;
    state.secKeystrokes++;
    state.currentStreak++;
    synth.play(false);
    updateLiveHud();
    updateCaretPosition();
}

function handleSpacebar() {
    if (state.isFinished) return;
    if (state.letterIdx === 0) return; // Prevent jumping on empty word

    if (state.mode === "zen") {
        state.totalKeystrokes++;
        state.correctKeystrokes++;
        state.secKeystrokes++;
        state.wordIdx++;
        state.letterIdx = 0;
        state.typedWords.push([]);

        const newWordEl = document.createElement("div");
        newWordEl.className = "word active";
        dom.wordsContainer.appendChild(newWordEl);
        synth.play(false);
        updateLiveHud();
        updateCaretPosition();
        return;
    }

    const targetWord = state.words[state.wordIdx];
    const typedStr = state.typedWords[state.wordIdx].join("");

    state.totalKeystrokes++;
    state.secKeystrokes++;

    if (typedStr === targetWord) {
        state.correctKeystrokes++; // Count spacebar as valid char
        state.currentStreak++;
        synth.play(false);
        flashKeymapKey(" ", false);
    } else {
        // Count missed characters as errors
        const missed = Math.max(0, targetWord.length - typedStr.length);
        state.errorKeystrokes += Math.max(1, missed);
        state.secErrors++;
        state.currentStreak = 0;
        dom.wordsContainer.children[state.wordIdx].classList.add("has-error");
        synth.play(true);
        flashKeymapKey(" ", true);
    }

    // Advance to next word or finish test
    if (state.wordIdx >= state.words.length - 1 && state.mode !== "time") {
        finishTest();
        return;
    }

    dom.wordsContainer.children[state.wordIdx].classList.remove("active");
    state.wordIdx++;
    state.letterIdx = 0;
    dom.wordsContainer.children[state.wordIdx].classList.add("active");

    appendMoreWordsIfNeeded();
    updateLiveHud();
    updateCaretPosition();
}

function handleBackspace(deleteEntireWord = false) {
    if (state.isFinished || !state.isRunning) return;

    if (state.mode === "zen") {
        const wordEl = dom.wordsContainer.children[state.wordIdx];
        if (state.letterIdx > 0 && wordEl.lastChild) {
            wordEl.removeChild(wordEl.lastChild);
            state.typedWords[state.wordIdx].pop();
            state.letterIdx--;
            synth.play(false);
            updateCaretPosition();
        }
        return;
    }

    const wordEl = dom.wordsContainer.children[state.wordIdx];
    const targetWord = state.words[state.wordIdx];

    if (deleteEntireWord) {
        while (state.letterIdx > 0) {
            removeLastCharInCurrentWord(wordEl, targetWord);
        }
        checkWordErrorHighlight(state.wordIdx);
        synth.play(false);
        updateCaretPosition();
        return;
    }

    if (state.letterIdx > 0) {
        removeLastCharInCurrentWord(wordEl, targetWord);
        checkWordErrorHighlight(state.wordIdx);
        synth.play(false);
        updateCaretPosition();
    } else if (state.wordIdx > 0) {
        // Allow backspacing into the previous word if it was flawed (Monkeytype behavior)
        const prevIdx = state.wordIdx - 1;
        const prevTyped = state.typedWords[prevIdx].join("");
        const prevTarget = state.words[prevIdx];
        if (prevTyped !== prevTarget) {
            wordEl.classList.remove("active");
            state.wordIdx = prevIdx;
            const prevWordEl = dom.wordsContainer.children[prevIdx];
            prevWordEl.classList.add("active");
            state.letterIdx = state.typedWords[prevIdx].length;
            checkWordErrorHighlight(prevIdx);
            synth.play(false);
            updateCaretPosition();
        }
    }
}

function removeLastCharInCurrentWord(wordEl, targetWord) {
    state.letterIdx--;
    const popped = state.typedWords[state.wordIdx].pop();

    if (state.letterIdx >= targetWord.length) {
        // Remove extra letter DOM element
        if (wordEl.lastChild && wordEl.lastChild.classList.contains("extra")) {
            wordEl.removeChild(wordEl.lastChild);
        }
    } else {
        const letterEl = wordEl.children[state.letterIdx];
        if (letterEl) {
            if (popped === targetWord[state.letterIdx]) {
                state.correctKeystrokes = Math.max(0, state.correctKeystrokes - 1);
            }
            letterEl.className = "letter";
        }
    }
}

function checkWordErrorHighlight(wIdx) {
    const wordEl = dom.wordsContainer.children[wIdx];
    const targetWord = state.words[wIdx];
    const typedArr = state.typedWords[wIdx];
    if (!wordEl || !targetWord) return;

    let hasErr = typedArr.length > targetWord.length;
    for (let i = 0; i < typedArr.length && !hasErr; i++) {
        if (typedArr[i] !== targetWord[i]) hasErr = true;
    }
    wordEl.classList.toggle("has-error", hasErr);
}

/* ==========================================================================
   FINISH TEST & RESULTS CALCULATIONS
   ========================================================================== */
function finishTest() {
    if (state.isFinished) return;
    state.isFinished = true;
    state.isRunning = false;
    clearInterval(state.timerInterval);
    clearInterval(state.paceInterval);
    dom.body.classList.remove("is-typing");

    const durationSec = state.mode === "time"
        ? Number(state.subOption)
        : Math.max(1, Math.round((performance.now() - state.startTime) / 1000));
    const durationMin = durationSec / 60;

    // Tally final character breakdown: correct / incorrect / extra / missed
    let correctChars = 0;
    let incorrectChars = 0;
    let extraChars = 0;
    let missedChars = 0;

    const evaluatedWordCount = state.mode === "zen"
        ? state.typedWords.length
        : Math.min(state.wordIdx + 1, state.words.length);

    for (let w = 0; w < evaluatedWordCount; w++) {
        const typed = state.typedWords[w] || [];
        if (state.mode === "zen") {
            correctChars += typed.length + (w < evaluatedWordCount - 1 ? 1 : 0);
            continue;
        }
        const target = state.words[w];
        if (!target) continue;

        for (let i = 0; i < Math.max(typed.length, target.length); i++) {
            if (i < target.length && i < typed.length) {
                if (typed[i] === target[i]) correctChars++;
                else incorrectChars++;
            } else if (i >= target.length) {
                extraChars++;
            } else if (w < state.wordIdx) {
                // Only count missed chars on completed words
                missedChars++;
            }
        }
        // Add space character if word was completed cleanly
        if (w < state.wordIdx && typed.join("") === target) {
            correctChars++;
        }
    }

    const netWpm = Math.max(0, Math.round((correctChars / 5) / durationMin));
    const rawWpm = Math.max(0, Math.round(((correctChars + incorrectChars + extraChars) / 5) / durationMin));
    const accuracy = state.totalKeystrokes > 0
        ? Math.max(0, Math.min(100, Math.round(((state.totalKeystrokes - state.errorKeystrokes) / state.totalKeystrokes) * 100)))
        : 100;

    // Ensure at least 2 points exist in perSecondHistory for the graph
    if (state.perSecondHistory.length === 0) {
        state.perSecondHistory.push({ sec: 1, wpm: netWpm, raw: rawWpm, burst: netWpm, errors: state.errorKeystrokes });
    }
    if (state.perSecondHistory.length === 1) {
        state.perSecondHistory.unshift({ sec: 0, wpm: netWpm, raw: rawWpm, burst: netWpm, errors: 0 });
    }

    // Consistency calculation (100 - coefficient of variation)
    const wpms = state.perSecondHistory.map((p) => p.wpm);
    const mean = wpms.reduce((a, b) => a + b, 0) / wpms.length || 1;
    const variance = wpms.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / wpms.length;
    const stdDev = Math.sqrt(variance);
    const consistency = Math.max(15, Math.min(100, Math.round(100 - (stdDev / mean) * 65)));

    // Populate Results UI
    dom.resWpm.textContent = netWpm;
    dom.resWpmRank.textContent = getSpeedTierLabel(netWpm);
    dom.resAcc.textContent = `${accuracy}%`;
    dom.resErrorCount.textContent = `${state.errorKeystrokes} ${state.errorKeystrokes === 1 ? "mistake" : "mistakes"}`;

    dom.resTestType.textContent = state.mode === "zen" ? "zen" : `${state.mode} ${state.subOption}`;
    const activeMods = ["english"];
    if (state.punctuation) activeMods.push("punct");
    if (state.numbers) activeMods.push("num");
    dom.resTestModifiers.textContent = activeMods.join(" · ");

    dom.resRaw.textContent = rawWpm;
    dom.resChars.textContent = `${correctChars}/${incorrectChars}/${extraChars}/${missedChars}`;
    dom.resConsistency.textContent = `${consistency}%`;
    dom.resTime.textContent = `${durationSec}s`;
    dom.resBurst.textContent = `peak ${Math.max(netWpm, state.peakWpm)} wpm`;

    renderWordReplayChips(evaluatedWordCount);

    // Save result & check if new Personal Best
    const isNewPb = recordSessionToStorage({
        mode: `${state.mode} ${state.mode === "zen" ? "" : state.subOption}`.trim(),
        rawMode: state.mode,
        subOption: state.subOption,
        wpm: netWpm,
        raw: rawWpm,
        acc: accuracy,
        consistency
    });

    dom.newPbBanner.classList.toggle("visible", isNewPb);

    dom.typingView.classList.add("hidden");
    dom.resultsView.classList.remove("hidden");

    requestAnimationFrame(() => drawTelemetryChart());
}

function getSpeedTierLabel(wpm) {
    if (wpm >= 120) return "Grandmaster Velocity";
    if (wpm >= 95) return "Apex Cyber Typist";
    if (wpm >= 75) return "Precision Specialist";
    if (wpm >= 55) return "Fluent Operator";
    if (wpm >= 35) return "Steady Cruiser";
    return "Warmup Cadence";
}

function renderWordReplayChips(count) {
    dom.wordHistoryList.innerHTML = "";
    for (let i = 0; i < count; i++) {
        const typedStr = (state.typedWords[i] || []).join("");
        if (!typedStr) continue;
        const targetStr = state.mode === "zen" ? typedStr : state.words[i];
        const clean = typedStr === targetStr;

        const chip = document.createElement("span");
        chip.className = `wh-chip ${clean ? "clean" : "flawed"}`;
        chip.textContent = clean ? targetStr : `${typedStr} (${targetStr})`;
        dom.wordHistoryList.appendChild(chip);
    }
}

/* ==========================================================================
   CANVAS DUAL-AXIS WPM & ERROR CHART
   ========================================================================== */
function drawTelemetryChart() {
    const canvas = dom.resultsChart;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const pad = { top: 18, right: 34, bottom: 28, left: 42 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const styles = getComputedStyle(dom.html);
    const accentColor = styles.getPropertyValue("--accent").trim() || "#00f0ff";
    const mutedColor = styles.getPropertyValue("--text-muted").trim() || "#8496b0";
    const errorColor = styles.getPropertyValue("--error").trim() || "#ff4d6d";
    const gridColor = styles.getPropertyValue("--border-subtle").trim() || "rgba(148,163,184,0.15)";

    ctx.clearRect(0, 0, width, height);

    const data = state.perSecondHistory;
    const maxWpm = Math.max(60, ...data.map((d) => Math.max(d.wpm, d.raw))) * 1.15;

    // Horizontal grid lines & Y-axis labels
    ctx.font = "500 11px 'JetBrains Mono', monospace";
    ctx.fillStyle = mutedColor;
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;

    const steps = 4;
    for (let i = 0; i <= steps; i++) {
        const y = pad.top + (plotH / steps) * i;
        const val = Math.round(maxWpm - (maxWpm / steps) * i);

        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(width - pad.right, y);
        ctx.stroke();

        ctx.textAlign = "right";
        ctx.fillText(val, pad.left - 8, y + 4);
    }

    const getX = (idx) => pad.left + (idx / Math.max(1, data.length - 1)) * plotW;
    const getY = (val) => pad.top + plotH - (Math.min(val, maxWpm) / maxWpm) * plotH;

    // X-axis second ticks
    ctx.textAlign = "center";
    const tickStride = Math.max(1, Math.ceil(data.length / 8));
    data.forEach((pt, idx) => {
        if (idx % tickStride === 0 || idx === data.length - 1) {
            ctx.fillText(`${pt.sec}s`, getX(idx), height - 8);
        }
    });

    // 1. Dashed Raw WPM Line
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = mutedColor;
    ctx.lineWidth = 1.8;
    data.forEach((pt, idx) => {
        const x = getX(idx);
        const y = getY(pt.raw);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();

    // 2. Smooth Net WPM Area & Line
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
    grad.addColorStop(0, hexToRgba(accentColor, 0.34));
    grad.addColorStop(1, hexToRgba(accentColor, 0.0));

    ctx.beginPath();
    data.forEach((pt, idx) => {
        const x = getX(idx);
        const y = getY(pt.wpm);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.lineTo(getX(data.length - 1), pad.top + plotH);
    ctx.lineTo(getX(0), pad.top + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.6;
    data.forEach((pt, idx) => {
        const x = getX(idx);
        const y = getY(pt.wpm);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // 3. Data nodes & Error markers
    data.forEach((pt, idx) => {
        const x = getX(idx);
        const y = getY(pt.wpm);

        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = accentColor;
        ctx.fill();

        if (pt.errors > 0) {
            ctx.beginPath();
            ctx.arc(x, pad.top + plotH - 6, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = errorColor;
            ctx.fill();
        }
    });

    // Interactive hover inspection on canvas
    canvas.onmousemove = (e) => {
        const cRect = canvas.getBoundingClientRect();
        const mx = e.clientX - cRect.left;
        if (mx < pad.left || mx > width - pad.right) {
            dom.chartTooltip.classList.add("hidden");
            return;
        }
        const ratio = (mx - pad.left) / plotW;
        const idx = Math.min(data.length - 1, Math.max(0, Math.round(ratio * (data.length - 1))));
        const pt = data[idx];
        if (!pt) return;

        dom.chartTooltip.classList.remove("hidden");
        dom.chartTooltip.innerHTML = `<strong>${pt.sec}s</strong> · Net: ${pt.wpm} wpm · Raw: ${pt.raw} · Err: ${pt.errors}`;
        const tipLeft = Math.min(width - 210, Math.max(10, getX(idx) - 70));
        dom.chartTooltip.style.left = `${tipLeft}px`;
        dom.chartTooltip.style.top = `${Math.max(8, getY(pt.wpm) - 38)}px`;
    };

    canvas.onmouseleave = () => {
        dom.chartTooltip.classList.add("hidden");
    };
}

function hexToRgba(hex, alpha) {
    if (!hex.startsWith("#")) return `rgba(0, 240, 255, ${alpha})`;
    const num = parseInt(hex.slice(1), 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/* ==========================================================================
   LOCALSTORAGE PERSONAL BESTS & HISTORY
   ========================================================================== */
const STORAGE_KEY = "typetest_pro_telemetry_v1";

function loadStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { pbs: {}, history: [] };
        return JSON.parse(raw);
    } catch {
        return { pbs: {}, history: [] };
    }
}

function saveStorage(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
        // Ignore private browsing quota errors
    }
}

function recordSessionToStorage(entry) {
    const store = loadStorage();
    let isNewPb = false;

    const pbKey = `${entry.rawMode}-${entry.subOption}`;
    if ((entry.rawMode === "time" || entry.rawMode === "words") && entry.acc >= 75) {
        const prevBest = store.pbs[pbKey] || 0;
        if (entry.wpm > prevBest) {
            store.pbs[pbKey] = entry.wpm;
            isNewPb = prevBest > 0 || entry.wpm >= 30;
        }
    }

    store.history.unshift({
        mode: entry.mode,
        wpm: entry.wpm,
        raw: entry.raw,
        acc: entry.acc,
        consistency: entry.consistency,
        date: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });

    if (store.history.length > 35) store.history.length = 35;
    saveStorage(store);
    return isNewPb;
}

function populateStatsModal() {
    const store = loadStorage();
    const hist = store.history;

    document.getElementById("statTotalTests").textContent = hist.length;
    const bestWpm = hist.length ? Math.max(...hist.map((h) => h.wpm)) : 0;
    const avgWpm = hist.length ? Math.round(hist.reduce((a, b) => a + b.wpm, 0) / hist.length) : 0;
    const avgAcc = hist.length ? Math.round(hist.reduce((a, b) => a + b.acc, 0) / hist.length) : 0;

    document.getElementById("statBestWpm").textContent = bestWpm;
    document.getElementById("statAvgWpm").textContent = avgWpm;
    document.getElementById("statAvgAcc").textContent = `${avgAcc}%`;

    ["time-15", "time-30", "time-60", "time-120", "words-10", "words-25", "words-50", "words-100"].forEach((slot) => {
        const el = document.getElementById(`pb-${slot}`);
        if (el) el.textContent = store.pbs[slot] ? `${store.pbs[slot]} wpm` : "-";
    });

    const tbody = document.getElementById("historyTableBody");
    tbody.innerHTML = "";
    if (hist.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">Complete a typing test to record telemetry</td></tr>`;
        return;
    }

    hist.forEach((item) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${item.mode}</td>
            <td style="color:var(--accent);font-weight:700">${item.wpm}</td>
            <td>${item.raw}</td>
            <td>${item.acc}%</td>
            <td>${item.consistency}%</td>
            <td style="color:var(--text-muted)">${item.date}</td>
        `;
        tbody.appendChild(tr);
    });
}

/* ==========================================================================
   THEMES, SETTINGS & COMMAND PALETTE
   ========================================================================== */
function applyTheme(themeName) {
    state.theme = themeName;
    dom.html.setAttribute("data-theme", themeName);
    dom.currentThemeLabel.textContent = themeName.replace("-", " ");

    document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.themePick === themeName);
    });
    document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.themeBtn === themeName);
    });

    if (!dom.resultsView.classList.contains("hidden")) {
        drawTelemetryChart();
    }
}

const COMMANDS = [
    { label: "Theme: Cyber Cyan (Default)", category: "Appearance", run: () => applyTheme("cyber-cyan") },
    { label: "Theme: Neon Synthwave", category: "Appearance", run: () => applyTheme("synthwave") },
    { label: "Theme: Emerald Matrix", category: "Appearance", run: () => applyTheme("emerald-matrix") },
    { label: "Theme: Sunset Ember", category: "Appearance", run: () => applyTheme("sunset-ember") },
    { label: "Theme: Obsidian Gold", category: "Appearance", run: () => applyTheme("obsidian-gold") },
    { label: "Theme: Arctic Frost (Light)", category: "Appearance", run: () => applyTheme("arctic-frost") },
    { label: "Mode: Time 15s", category: "Test Mode", run: () => switchMode("time", 15) },
    { label: "Mode: Time 30s", category: "Test Mode", run: () => switchMode("time", 30) },
    { label: "Mode: Time 60s", category: "Test Mode", run: () => switchMode("time", 60) },
    { label: "Mode: Words 25", category: "Test Mode", run: () => switchMode("words", 25) },
    { label: "Mode: Words 50", category: "Test Mode", run: () => switchMode("words", 50) },
    { label: "Mode: Inspiring Quotes", category: "Test Mode", run: () => switchMode("quote", "medium") },
    { label: "Mode: Code JavaScript", category: "Test Mode", run: () => switchMode("code", "javascript") },
    { label: "Mode: Code Python", category: "Test Mode", run: () => switchMode("code", "python") },
    { label: "Mode: Zen Freeflow", category: "Test Mode", run: () => switchMode("zen", "") },
    { label: "Sound: Mechanical Thock", category: "Audio", run: () => setSoundProfile("thock") },
    { label: "Sound: Crisp Clicky", category: "Audio", run: () => setSoundProfile("clicky") },
    { label: "Sound: Mute Audio", category: "Audio", run: () => setSoundProfile("off") },
    { label: "Caret: Block Cursor █", category: "Caret", run: () => setCaretStyle("block") },
    { label: "Caret: Vertical Line |", category: "Caret", run: () => setCaretStyle("line") },
    { label: "Caret: Underline _", category: "Caret", run: () => setCaretStyle("underline") },
    { label: "Toggle Punctuation (@)", category: "Modifiers", run: () => dom.btnPunctuation.click() },
    { label: "Toggle Numbers (#)", category: "Modifiers", run: () => dom.btnNumbers.click() }
];

function switchMode(mode, sub) {
    state.mode = mode;
    state.subOption = sub;
    dom.modeGroup.querySelectorAll(".config-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.mode === mode);
    });
    renderSubOptions();
    initTest();
}

function setSoundProfile(profile) {
    synth.profile = profile;
    const isMuted = profile === "off";
    dom.soundIconOn.classList.toggle("hidden", isMuted);
    dom.soundIconOff.classList.toggle("hidden", !isMuted);
    dom.soundToggleBtn.classList.toggle("active", !isMuted);

    document.querySelectorAll("#soundProfileControl .seg-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.sound === profile);
    });
    if (!isMuted) synth.play(false);
}

function setCaretStyle(style) {
    state.caretStyle = style;
    dom.caret.classList.remove("style-line", "style-block", "style-underline");
    dom.caret.classList.add(`style-${style}`);
    document.querySelectorAll("#caretStyleControl .seg-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.caret === style);
    });
    updateCaretPosition();
}

function renderCommandPalette(filter = "") {
    const q = filter.trim().toLowerCase();
    const matches = COMMANDS.filter(
        (c) => c.label.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
    );

    dom.cmdList.innerHTML = "";
    matches.forEach((cmd, idx) => {
        const btn = document.createElement("button");
        btn.className = `cmd-item ${idx === 0 ? "selected" : ""}`;
        btn.innerHTML = `<span>${cmd.label}</span><span class="cmd-category">${cmd.category}</span>`;
        btn.addEventListener("click", () => {
            cmd.run();
            closeAllModals();
        });
        dom.cmdList.appendChild(btn);
    });
}

/* ==========================================================================
   FOCUS & EVENT LISTENERS
   ========================================================================== */
function focusArena() {
    dom.wordsViewport.classList.add("focused");
    dom.focusOverlay.classList.add("hidden");
    dom.hiddenInput.focus({ preventScroll: true });
}

function isAnyModalOpen() {
    const customModal = document.getElementById("customTextModal");
    return (
        !dom.statsModal.classList.contains("hidden") ||
        !dom.settingsModal.classList.contains("hidden") ||
        !dom.cmdModal.classList.contains("hidden") ||
        (customModal && !customModal.classList.contains("hidden"))
    );
}

function closeAllModals() {
    dom.statsModal.classList.add("hidden");
    dom.settingsModal.classList.add("hidden");
    dom.cmdModal.classList.add("hidden");
    const customModal = document.getElementById("customTextModal");
    if (customModal) customModal.classList.add("hidden");
    focusArena();
}

function openCustomTextModal() {
    const customModal = document.getElementById("customTextModal");
    const textarea = document.getElementById("customTextArea");
    if (!customModal || !textarea) return;
    textarea.value = state.customText;
    customModal.classList.remove("hidden");
    textarea.focus();
}

function setupEventListeners() {
    // Global Keydown Handler
    window.addEventListener("keydown", (e) => {
        // Caps Lock Detection
        if (e.getModifierState && e.getModifierState("CapsLock")) {
            dom.capsWarning.classList.remove("hidden");
        } else {
            dom.capsWarning.classList.add("hidden");
        }

        // Ctrl/Cmd + K opens Command Palette
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            if (dom.cmdModal.classList.contains("hidden")) {
                dom.cmdModal.classList.remove("hidden");
                dom.cmdSearchInput.value = "";
                renderCommandPalette("");
                dom.cmdSearchInput.focus();
            } else {
                closeAllModals();
            }
            return;
        }

        // Escape closes modals or resets active test
        if (e.key === "Escape") {
            if (isAnyModalOpen()) {
                closeAllModals();
            } else {
                initTest();
            }
            return;
        }

        if (isAnyModalOpen()) return;

        // Shift + Enter finishes Zen test
        if (state.mode === "zen" && e.shiftKey && e.key === "Enter") {
            e.preventDefault();
            finishTest();
            return;
        }

        // Tab focuses the restart button so Tab + Enter restarts immediately (Monkeytype standard)
        if (e.key === "Tab") {
            e.preventDefault();
            if (!dom.resultsView.classList.contains("hidden")) {
                dom.nextTestBtn.focus();
            } else {
                dom.restartBtn.focus();
            }
            return;
        }

        // If restart or next test button is focused and Enter is pressed
        if (e.key === "Enter" && (document.activeElement === dom.restartBtn || document.activeElement === dom.nextTestBtn)) {
            e.preventDefault();
            initTest();
            return;
        }

        if (state.isFinished) return;

        // Ignore Ctrl/Cmd shortcuts except Backspace
        if ((e.ctrlKey || e.metaKey) && e.key !== "Backspace") return;

        if (e.key === "Backspace") {
            e.preventDefault();
            focusArena();
            handleBackspace(e.ctrlKey || e.altKey || e.metaKey);
            return;
        }

        if (e.key === " ") {
            e.preventDefault();
            focusArena();
            handleSpacebar();
            return;
        }

        if (e.key.length === 1) {
            e.preventDefault();
            focusArena();
            handleCharacterInput(e.key);
        }
    });

    // Mode Toolbar Clicks
    dom.modeGroup.querySelectorAll(".config-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const newMode = btn.dataset.mode;
            const defaultSub = SUB_OPTIONS[newMode][0] ?? "";
            switchMode(newMode, defaultSub);
        });
    });

    dom.btnPunctuation.addEventListener("click", () => {
        state.punctuation = !state.punctuation;
        dom.btnPunctuation.classList.toggle("active", state.punctuation);
        initTest();
    });

    dom.btnNumbers.addEventListener("click", () => {
        state.numbers = !state.numbers;
        dom.btnNumbers.classList.toggle("active", state.numbers);
        initTest();
    });

    // Arena & Header Controls
    dom.wordsViewport.addEventListener("click", () => focusArena());
    dom.brandLogo.addEventListener("click", () => initTest());
    dom.navTestBtn.addEventListener("click", () => initTest());
    dom.sourceLabelBtn.addEventListener("click", () => initTest());
    dom.restartBtn.addEventListener("click", () => initTest());
    dom.zenFinishBtn.addEventListener("click", () => finishTest());
    dom.nextTestBtn.addEventListener("click", () => initTest(false));
    dom.repeatTestBtn.addEventListener("click", () => initTest(true));

    // Sound Quick Toggle
    dom.soundToggleBtn.addEventListener("click", () => {
        const next = synth.profile === "off" ? "thock" : "off";
        setSoundProfile(next);
    });

    // Modals Open/Close
    dom.navStatsBtn.addEventListener("click", () => {
        populateStatsModal();
        dom.statsModal.classList.remove("hidden");
    });

    dom.navSettingsBtn.addEventListener("click", () => {
        dom.settingsModal.classList.remove("hidden");
    });

    dom.cmdPaletteBtn.addEventListener("click", () => {
        dom.cmdModal.classList.remove("hidden");
        dom.cmdSearchInput.value = "";
        renderCommandPalette("");
        dom.cmdSearchInput.focus();
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", () => closeAllModals());
    });

    [dom.statsModal, dom.settingsModal, dom.cmdModal].forEach((modal) => {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeAllModals();
        });
    });

    // Command Palette Search & Enter
    dom.cmdSearchInput.addEventListener("input", (e) => {
        renderCommandPalette(e.target.value);
    });

    dom.cmdSearchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            const firstItem = dom.cmdList.querySelector(".cmd-item");
            if (firstItem) firstItem.click();
        }
    });

    // Footer & Settings Theme Buttons
    document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
        btn.addEventListener("click", () => applyTheme(btn.dataset.themePick));
    });
    document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
        btn.addEventListener("click", () => applyTheme(btn.dataset.themeBtn));
    });

    // Settings Controls
    document.querySelectorAll("#caretStyleControl .seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => setCaretStyle(btn.dataset.caret));
    });

    document.querySelectorAll("#soundProfileControl .seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => setSoundProfile(btn.dataset.sound));
    });

    document.querySelectorAll("#fontSizeControl .seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.fontSize = btn.dataset.size;
            dom.wordsViewport.classList.remove("font-sm", "font-md", "font-lg");
            dom.wordsViewport.classList.add(`font-${state.fontSize}`);
            document.querySelectorAll("#fontSizeControl .seg-btn").forEach((b) => {
                b.classList.toggle("active", b === btn);
            });
            updateCaretPosition();
        });
    });

    const toggleSmoothCaret = document.getElementById("toggleSmoothCaret");
    toggleSmoothCaret.addEventListener("click", () => {
        state.smoothCaret = !state.smoothCaret;
        toggleSmoothCaret.classList.toggle("active", state.smoothCaret);
        dom.caret.classList.toggle("smooth", state.smoothCaret);
    });

    const toggleLiveStats = document.getElementById("toggleLiveStats");
    toggleLiveStats.addEventListener("click", () => {
        state.showLiveStats = !state.showLiveStats;
        toggleLiveStats.classList.toggle("active", state.showLiveStats);
        document.querySelector(".telemetry-pills").classList.toggle("hidden", !state.showLiveStats);
    });

    document.getElementById("clearHistoryBtn").addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        populateStatsModal();
    });

    // Visual Keymap Toggle
    const keymapToggleBtn = document.getElementById("keymapToggleBtn");
    const keymapWrap = document.getElementById("keymapWrap");
    if (keymapToggleBtn && keymapWrap) {
        keymapToggleBtn.addEventListener("click", () => {
            state.showKeymap = !state.showKeymap;
            keymapToggleBtn.classList.toggle("active", state.showKeymap);
            keymapWrap.classList.toggle("hidden", !state.showKeymap);
            updateKeymapNextHint();
        });
    }

    // Ghost Pace Caret Control
    document.querySelectorAll("#paceCaretControl .seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.paceWpm = Number(btn.dataset.pace);
            document.querySelectorAll("#paceCaretControl .seg-btn").forEach((b) => {
                b.classList.toggle("active", b === btn);
            });
            initTest();
        });
    });

    // Custom Text Modal Apply
    const applyCustomBtn = document.getElementById("applyCustomTextBtn");
    const customModal = document.getElementById("customTextModal");
    if (applyCustomBtn) {
        applyCustomBtn.addEventListener("click", () => {
            const val = document.getElementById("customTextArea").value.trim();
            if (val) state.customText = val;
            closeAllModals();
            initTest();
        });
    }
    if (customModal) {
        customModal.addEventListener("click", (e) => {
            if (e.target === customModal) closeAllModals();
        });
    }

    window.addEventListener("resize", () => {
        if (!dom.resultsView.classList.contains("hidden")) {
            drawTelemetryChart();
        } else {
            updateCaretPosition();
        }
    });
}

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
dom.caret.classList.add("smooth", "idle");
renderSubOptions();
setupEventListeners();
initTest();
