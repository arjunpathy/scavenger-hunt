// ═══════════════════════════════════════════════
//  Office Hunt — App Logic
// ═══════════════════════════════════════════════

// ── State ──────────────────────────────────────
let state = {
  teamName: "",
  questions: [],       // shuffled question set for this team
  currentIdx: 0,       // which question we're on
  startTime: null,
  foundItems: [],
  photoDataURL: null
};

// ── Helpers ────────────────────────────────────

function $(id) { return document.getElementById(id); }

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo(0, 0);
}

/** Seeded shuffle — same team name always gets same (but unique) order */
function seededShuffle(arr, seed) {
  const a = [...arr];
  let s = 0;
  for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildQuestionSet(teamName) {
  // Shuffle all questions with team seed, take QUESTIONS_PER_GAME of them
  const shuffled = seededShuffle(QUESTIONS, teamName.toLowerCase().trim());
  return shuffled.slice(0, Math.min(QUESTIONS_PER_GAME, shuffled.length));
}

function formatDuration(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const secs = s % 60;
  return `${m}m ${secs}s`;
}

function getApiKey() {
  return localStorage.getItem("oh_apikey") || "";
}

function saveTeamResult(teamName, durationMs, foundItems) {
  const results = JSON.parse(localStorage.getItem("oh_results") || "[]");
  // Remove existing entry for same team name
  const filtered = results.filter(r => r.team.toLowerCase() !== teamName.toLowerCase());
  filtered.push({ team: teamName, duration: durationMs, found: foundItems, date: Date.now() });
  // Keep top 20
  filtered.sort((a, b) => a.duration - b.duration);
  localStorage.setItem("oh_results", JSON.stringify(filtered.slice(0, 20)));
}

// ── Photo Validation ───────────────────────────

const CONFIDENCE_THRESHOLD = 95; // Must meet or exceed this to pass

async function validatePhotoWithAI(dataURL, question) {
  const apiKey = getApiKey();

  // No API key? Accept automatically (for demo / offline use)
  if (!apiKey) return { valid: true, confidence: 100, message: "✓ Nice find! (Auto-accepted — no API key set)" };

  try {
    const base64 = dataURL.split(",")[1];
    const mediaType = dataURL.split(";")[0].split(":")[1];

    const prompt = `You are a strict computer vision judge for an office scavenger hunt.

TARGET OBJECT: "${question.answer}"
VALID SYNONYMS: ${question.keywords.join(", ")}

TASK: Analyse the photo and determine if it shows the target object.

SCORING RULES:
- confidence 95–100: The target object is clearly, unambiguously visible and identifiable. It is the main subject or prominently in frame. You are certain.
- confidence 80–94: The object is likely present but something reduces certainty — partially obscured, unusual angle, low light, or could be a similar item.
- confidence 50–79: Uncertain. The object might be present but the photo is unclear, blurry, or the item is barely visible.
- confidence 0–49: The object is not the target, or the photo is too unclear to judge at all.

STRICT RULES:
- Do NOT be generous. Only award 95+ if you are genuinely certain.
- A blurry or partially visible item should score no higher than 85.
- If the wrong item is shown, confidence must be under 50 regardless.
- The photo must show the actual physical object, not a picture of it on a screen.

Reply ONLY with this exact JSON (no markdown, no extra text):
{"confidence": <integer 0-100>, "identified_as": "<what you see in the photo>", "message": "<one fun sentence for the player>"}

Examples:
{"confidence": 97, "identified_as": "stapler", "message": "Bullseye — that stapler is textbook!"}
{"confidence": 82, "identified_as": "possible stapler (blurry)", "message": "Looks like a stapler but take a clearer shot!"}
{"confidence": 12, "identified_as": "coffee mug", "message": "That's a mug — you need a stapler!"}`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 200,
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
            { type: "text", text: prompt }
          ]
        }]
      })
    });

    if (!response.ok) throw new Error("API error " + response.status);

    const data = await response.json();
    const text = data.content.map(c => c.text || "").join("").trim();
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    const confidence = Math.min(100, Math.max(0, parseInt(parsed.confidence) || 0));
    const valid = confidence >= CONFIDENCE_THRESHOLD;

    return {
      valid,
      confidence,
      identified_as: parsed.identified_as || "unknown",
      message: parsed.message || (valid ? "✓ Confirmed!" : "Try again with a clearer photo.")
    };

  } catch (err) {
    console.error("AI check failed:", err);
    return { valid: false, confidence: 0, message: "⚠ Could not analyse photo — please try again." };
  }
}

// ── Render Clue Screen ─────────────────────────

function renderClue() {
  const q = state.questions[state.currentIdx];
  const total = state.questions.length;

  $("team-label").textContent = `👥 ${state.teamName}`;
  $("progress-label").textContent = `${state.currentIdx + 1} / ${total}`;
  $("clue-text").textContent = q.clue;
  $("hint-text").textContent = `Hint: ${q.hint}`;
  $("hint-text").classList.add("hidden");
  $("btn-hint").textContent = "💡 Show hint";

  // Reset photo area
  $("photo-preview").classList.add("hidden");
  $("photo-preview").src = "";
  $("photo-label").classList.remove("hidden");
  $("btn-submit").classList.add("hidden");
  $("check-status").classList.add("hidden");
  $("result-banner").classList.add("hidden");
  $("photo-input").value = "";
  state.photoDataURL = null;

  // Animate sticky note in
  const sticky = $("clue-sticky");
  sticky.classList.remove("slide-in");
  void sticky.offsetWidth;
  sticky.classList.add("slide-in");

  showScreen("screen-clue");
}

// ── Complete Screen ────────────────────────────

function showComplete() {
  const elapsed = Date.now() - state.startTime;
  saveTeamResult(state.teamName, elapsed, state.foundItems);

  $("complete-team").textContent = `Team: ${state.teamName}`;
  $("complete-time").textContent = `⏱ Finished in ${formatDuration(elapsed)}`;

  const list = $("complete-found");
  list.innerHTML = state.foundItems.map((item, i) =>
    `<div class="found-item"><span class="found-num">${i+1}</span>${item}</div>`
  ).join("");

  showScreen("screen-complete");
}

// ── Leaderboard ────────────────────────────────

function renderLeaderboard() {
  const results = JSON.parse(localStorage.getItem("oh_results") || "[]");
  const lb = $("leaderboard");
  if (!results.length) {
    lb.innerHTML = `<p class="empty-board">No teams have finished yet.</p>`;
    return;
  }
  lb.innerHTML = results.map((r, i) => `
    <div class="lb-row">
      <span class="lb-rank">${["🥇","🥈","🥉"][i] || `#${i+1}`}</span>
      <span class="lb-team">${r.team}</span>
      <span class="lb-time">${formatDuration(r.duration)}</span>
    </div>
  `).join("");
}

// ── Event Listeners ────────────────────────────

// Start button
$("btn-start").addEventListener("click", () => {
  const name = $("team-name-input").value.trim();
  if (!name) {
    $("team-name-input").classList.add("shake");
    $("team-name-input").placeholder = "Please enter a team name!";
    setTimeout(() => $("team-name-input").classList.remove("shake"), 500);
    return;
  }
  state.teamName = name;
  state.questions = buildQuestionSet(name);
  state.currentIdx = 0;
  state.startTime = Date.now();
  state.foundItems = [];
  renderClue();
});

// Hint toggle
$("btn-hint").addEventListener("click", () => {
  const hint = $("hint-text");
  hint.classList.toggle("hidden");
  $("btn-hint").textContent = hint.classList.contains("hidden") ? "💡 Show hint" : "💡 Hide hint";
});

// Photo input change
$("photo-input").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    state.photoDataURL = ev.target.result;
    const preview = $("photo-preview");
    preview.src = ev.target.result;
    preview.classList.remove("hidden");
    $("photo-label").classList.add("hidden");
    $("btn-submit").classList.remove("hidden");
    $("result-banner").classList.add("hidden");
  };
  reader.readAsDataURL(file);
});

// Submit photo
$("btn-submit").addEventListener("click", async () => {
  if (!state.photoDataURL) return;

  const q = state.questions[state.currentIdx];

  $("btn-submit").classList.add("hidden");
  $("check-status").classList.remove("hidden");
  $("result-banner").classList.add("hidden");

  const result = await validatePhotoWithAI(state.photoDataURL, q);

  $("check-status").classList.add("hidden");

  const banner = $("result-banner");
  banner.classList.remove("hidden", "success", "fail", "close");

  const confidence = result.confidence ?? 0;
  const meterColor = confidence >= 95 ? "#2D5016" : confidence >= 70 ? "#D4820A" : "#C0392B";
  const meterHTML = (typeof result.confidence === "number")
    ? `<div class="confidence-wrap">
        <div class="confidence-bar-bg">
          <div class="confidence-bar-fill" style="width:${confidence}%;background:${meterColor}"></div>
        </div>
        <span class="confidence-label">${confidence}% confidence${confidence >= 95 ? " ✓" : " — need 95%+"}</span>
      </div>`
    : "";

  if (result.valid) {
    banner.classList.add("success");
    banner.innerHTML = `<div class="result-top"><span class="result-icon">✅</span><span>${result.message}</span></div>${meterHTML}`;
    state.foundItems.push(q.answer);

    setTimeout(() => {
      state.currentIdx++;
      if (state.currentIdx >= state.questions.length) {
        showComplete();
      } else {
        renderClue();
      }
    }, 2200);
  } else {
    // Show whether they were close or completely wrong
    const isClose = confidence >= 70;
    banner.classList.add(isClose ? "close" : "fail");
    banner.innerHTML = `<div class="result-top"><span class="result-icon">${isClose ? "📸" : "❌"}</span><span>${result.message}</span></div>${meterHTML}`;
    // Show photo area again to retry
    setTimeout(() => {
      $("photo-preview").classList.add("hidden");
      $("photo-label").classList.remove("hidden");
      $("btn-submit").classList.add("hidden");
      $("result-banner").classList.add("hidden");
      $("photo-input").value = "";
      state.photoDataURL = null;
    }, 3000);
  }
});

// Play again
$("btn-play-again").addEventListener("click", () => {
  $("team-name-input").value = "";
  showScreen("screen-home");
});

// Admin toggle
$("btn-admin-toggle").addEventListener("click", () => {
  renderLeaderboard();
  const saved = getApiKey();
  $("api-key-input").value = saved;
  $("key-status").textContent = saved ? "✓ API key saved" : "";
  showScreen("screen-admin");
});

$("btn-admin-back").addEventListener("click", () => {
  showScreen("screen-home");
});

$("btn-reset-all").addEventListener("click", () => {
  if (confirm("Reset all leaderboard results?")) {
    localStorage.removeItem("oh_results");
    renderLeaderboard();
  }
});

$("btn-save-key").addEventListener("click", () => {
  const key = $("api-key-input").value.trim();
  if (key) {
    localStorage.setItem("oh_apikey", key);
    $("key-status").textContent = "✓ API key saved";
    $("key-status").style.color = "var(--green)";
  } else {
    localStorage.removeItem("oh_apikey");
    $("key-status").textContent = "Key removed — photos will auto-accept";
    $("key-status").style.color = "var(--amber)";
  }
});
