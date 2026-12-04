// ==========================================
// 1. WORD BANK & STATE VARIABLES
// ==========================================
const WORD_LIST = [
  // Fast Everyday Rhythm Words (Builds flow & high WPM)
  "about", "above", "after", "again", "against", "almost", "along", "always",
  "among", "around", "because", "before", "behind", "below", "between", "both",
  "bring", "build", "change", "clear", "close", "come", "could", "course",
  "create", "daily", "decide", "develop", "different", "direct", "discover",
  "down", "during", "early", "easy", "effect", "energy", "enough", "every",
  "example", "experience", "fast", "feel", "field", "final", "find", "first",
  "focus", "follow", "form", "found", "free", "from", "front", "full",
  "future", "general", "give", "good", "great", "group", "grow", "hand",
  "have", "head", "help", "here", "high", "hold", "home", "idea",
  "important", "include", "increase", "inside", "into", "just", "keep", "know",
  "large", "last", "late", "learn", "leave", "level", "light", "like",
  "line", "list", "little", "live", "long", "look", "made", "make",
  "many", "mark", "mean", "might", "mind", "modern", "more", "most",
  "move", "much", "must", "name", "near", "need", "never", "next",
  "night", "note", "number", "often", "only", "open", "order", "other",
  "over", "part", "people", "place", "plan", "play", "point", "power",
  "present", "problem", "program", "project", "public", "quick", "reach", "read",
  "ready", "real", "reason", "result", "right", "round", "same", "scale",
  "second", "seem", "sense", "service", "set", "several", "short", "should",
  "show", "side", "simple", "since", "skill", "small", "smart", "solution",
  "some", "sound", "space", "speed", "start", "state", "still", "story",
  "strong", "study", "style", "such", "support", "sure", "take", "team",
  "tell", "than", "that", "their", "them", "then", "there", "these",
  "they", "thing", "think", "this", "those", "though", "thought", "through",
  "time", "together", "track", "true", "turn", "under", "until", "update",
  "user", "value", "very", "view", "voice", "want", "water", "well",
  "what", "when", "where", "which", "while", "with", "without", "word",
  "work", "world", "would", "write", "year", "young",

  // Tech & Developer Vocabulary (Great for IT portfolios)
  "algorithm", "array", "async", "backend", "binary", "boolean", "branch",
  "browser", "buffer", "cache", "class", "client", "cloud", "cluster",
  "code", "commit", "compile", "console", "cursor", "data", "database",
  "debug", "deploy", "design", "docker", "domain", "engine", "error",
  "event", "export", "filter", "folder", "frame", "frontend", "function",
  "github", "graph", "hash", "header", "index", "input", "integer",
  "interface", "kernel", "keyboard", "latency", "layout", "library", "linux",
  "logic", "loop", "matrix", "memory", "merge", "method", "module",
  "network", "node", "object", "output", "packet", "parser", "pixel",
  "pointer", "port", "process", "protocol", "python", "query", "queue",
  "react", "render", "request", "return", "router", "runtime", "script",
  "search", "server", "socket", "sort", "source", "stack", "storage",
  "stream", "string", "struct", "syntax", "system", "table", "thread",
  "token", "tree", "vector", "version", "virtual", "window"
];


let selectedDuration = 15;
let timeLeft = selectedDuration;
let timerInterval = null;
let isRunning = false;
let isFinished = false;

let targetText = "";
let charIndex = 0;
let correctChars = 0;
let totalTyped = 0;

// DOM Elements
const quoteDisplay = document.getElementById("quote-display");
const hiddenInput = document.getElementById("hidden-input");
const typingBox = document.getElementById("typing-box");
const focusOverlay = document.getElementById("focus-overlay");
const timerEl = document.getElementById("timer");
const liveWpmEl = document.getElementById("live-wpm");
const liveAccEl = document.getElementById("live-acc");
const restartBtn = document.getElementById("restart-btn");
const playAgainBtn = document.getElementById("play-again-btn");
const resultsCard = document.getElementById("results-card");
const modeButtons = document.querySelectorAll(".mode-btn");

// ==========================================
// 2. GENERATE WORDS & INITIALIZE TEST
// ==========================================
function generateWords(count = 45) {
  const words = [];
  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * WORD_LIST.length);
    words.push(WORD_LIST[randomIndex]);
  }
  return words.join(" ");
}

function initTest() {
  clearInterval(timerInterval);
  timeLeft = selectedDuration;
  isRunning = false;
  isFinished = false;
  charIndex = 0;
  correctChars = 0;
  totalTyped = 0;

  timerEl.textContent = `${timeLeft}s`;
  liveWpmEl.textContent = "0";
  liveAccEl.textContent = "100%";
  resultsCard.classList.add("hidden");
  hiddenInput.value = "";

  // Render each character inside its own <span> so we can color it individually
  targetText = generateWords(50);
  quoteDisplay.innerHTML = "";
  targetText.split("").forEach((char, idx) => {
    const span = document.createElement("span");
    span.textContent = char;
    span.classList.add("char");
    if (idx === 0) span.classList.add("current");
    quoteDisplay.appendChild(span);
  });

  focusInput();
}

function focusInput() {
  hiddenInput.focus();
  focusOverlay.classList.add("hidden");
}

// ==========================================
// 3. TYPING LOGIC & LIVE STATS
// ==========================================
hiddenInput.addEventListener("input", () => {
  if (isFinished) return;

  // Start countdown on the very first keystroke
  if (!isRunning) {
    isRunning = true;
    startTimer();
  }

  const typedValue = hiddenInput.value;
  const charSpans = quoteDisplay.querySelectorAll(".char");

  // Handle Backspace
  if (typedValue.length < charIndex) {
    charIndex = typedValue.length;
    charSpans.forEach((span, idx) => {
      span.classList.remove("current");
      if (idx >= charIndex) {
        span.classList.remove("correct", "incorrect");
      }
    });
    if (charSpans[charIndex]) {
      charSpans[charIndex].classList.add("current");
    }
    updateLiveMetrics();
    return;
  }

  // Handle New Character Typed
  const typedChar = typedValue[charIndex];
  const expectedChar = targetText[charIndex];

  if (typedChar == null) return;

  totalTyped++;
  charSpans[charIndex].classList.remove("current");

  if (typedChar === expectedChar) {
    charSpans[charIndex].classList.add("correct");
    correctChars++;
  } else {
    charSpans[charIndex].classList.add("incorrect");
  }

  charIndex++;

  // If user finishes all 50 words before timer ends, append more words seamlessly
  if (charIndex >= charSpans.length - 10) {
    const extraWords = " " + generateWords(30);
    targetText += extraWords;
    extraWords.split("").forEach((char) => {
      const span = document.createElement("span");
      span.textContent = char;
      span.classList.add("char");
      quoteDisplay.appendChild(span);
    });
  }

  const updatedSpans = quoteDisplay.querySelectorAll(".char");
  updatedSpans[charIndex].classList.add("current");

  updateLiveMetrics();
});

function updateLiveMetrics() {
  const timeElapsed = selectedDuration - timeLeft;
  // Standard WPM formula: (Correct Characters / 5) / Minutes Elapsed
  const minutes = timeElapsed > 0 ? timeElapsed / 60 : 1 / 60;
  const wpm = Math.round((correctChars / 5) / minutes);

  const accuracy = totalTyped > 0
    ? Math.round((correctChars / totalTyped) * 100)
    : 100;

  liveWpmEl.textContent = wpm;
  liveAccEl.textContent = `${accuracy}%`;
}

// ==========================================
// 4. TIMER & ENDGAME RESULTS
// ==========================================
function startTimer() {
  timerInterval = setInterval(() => {
    timeLeft--;
    timerEl.textContent = `${timeLeft}s`;
    updateLiveMetrics();

    if (timeLeft <= 0) {
      finishTest();
    }
  }, 1000);
}

function finishTest() {
  clearInterval(timerInterval);
  isFinished = true;
  isRunning = false;

  const finalWpm = Math.round((correctChars / 5) / (selectedDuration / 60));
  const finalAcc = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 0;

  document.getElementById("final-wpm").textContent = finalWpm;
  document.getElementById("final-acc").textContent = `${finalAcc}%`;
  document.getElementById("final-chars").textContent = `${correctChars}/${totalTyped}`;

  resultsCard.classList.remove("hidden");
}

// ==========================================
// 5. EVENT LISTENERS & SHORTCUTS
// ==========================================
typingBox.addEventListener("click", focusInput);

hiddenInput.addEventListener("blur", () => {
  if (!isFinished) {
    focusOverlay.classList.remove("hidden");
  }
});

// Press Tab anytime for instant restart (just like Monkeytype)
window.addEventListener("keydown", (e) => {
  if (e.key === "Tab") {
    e.preventDefault();
    initTest();
  }
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    modeButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedDuration = parseInt(btn.dataset.time, 10);
    initTest();
  });
});

restartBtn.addEventListener("click", initTest);
playAgainBtn.addEventListener("click", initTest);

// Start the game
initTest();
