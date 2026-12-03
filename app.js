"use strict";

const desk = document.querySelector("#desk");
const dialog = document.querySelector("#dialog");
const questionList = document.querySelector("#question-list");
const studentKey = "data-lab-field-missions-v1";
const blank = () => ({done: {}, drafts: {}, notes: {}, last: 0});
let state = blank();

try {
  const saved = JSON.parse(localStorage.getItem(studentKey));
  if (saved && typeof saved === "object") state = {...state, ...saved};
} catch {
  // Practice still works when browser storage is unavailable.
}

let active = indexFromHash() ?? (Number.isInteger(state.last) && missions[state.last] ? state.last : 0);
const visualStates = new Map();
const openedHints = new Map();
let storedLocally = true;

const copy = {
  en: {
    evidence:"Evidence board", mark:"Tap the clues you want to mark.", sort:"Sort values", original:"Original order",
    expand:"Show one card per pupil", collapse:"Hide pupil cards", axis:"Tap a label to highlight its bars.",
    full:"1 full symbol", half:"½ symbol", write:"My working", notes:"Write a calculation or a short plan…",
    chooseOne:"Choose one answer.", chooseMany:"Choose every correct answer.",
    check:"Check answer", hint:"Get a hint", nextHint:"One more hint", closeHint:"Hide hints",
    missing:"Fill in every answer before checking.", wrong:"Take another look. Which clue would help you check your work?",
    partial:"Some parts are right. Check each part on its own.", correct:"Correct! You solved this mission.",
    reflection:"Explain your strategy", reflect:"What was your first step? Explain why you chose it in one sentence."
  },
  id: {
    evidence:"Papan petunjuk", mark:"Ketuk petunjuk yang ingin kamu tandai.", sort:"Urutkan nilai", original:"Urutan awal",
    expand:"Tampilkan satu kartu per anak", collapse:"Sembunyikan kartu", axis:"Ketuk label untuk menandai batangnya.",
    full:"1 simbol penuh", half:"½ simbol", write:"Catatan hitung", notes:"Tulis perhitungan atau langkah awalmu…",
    chooseOne:"Pilih satu jawaban.", chooseMany:"Pilih semua jawaban yang benar.",
    check:"Cek jawaban", hint:"Buka petunjuk", nextHint:"Petunjuk berikutnya", closeHint:"Sembunyikan petunjuk",
    missing:"Isi semua jawaban sebelum mengecek.", wrong:"Coba cek lagi. Petunjuk mana yang bisa membantumu?",
    partial:"Ada bagian yang sudah benar. Cek lagi satu per satu.", correct:"Benar! Misi ini selesai.",
    reflection:"Jelaskan caramu", reflect:"Langkah apa yang kamu pilih dulu? Jelaskan alasannya dalam satu kalimat."
  }
};

function save() {
  try { localStorage.setItem(studentKey, JSON.stringify(state)); } catch { storedLocally = false; }
  if (!storedLocally) document.querySelector(".footer span").textContent = "Progress is kept while this page is open.";
}

questionList.innerHTML = chapters.map(chapter => `
  <div class="number-group">
    <span>${chapter.name}</span>
    <div>${missions.slice(chapter.start, chapter.start + chapter.length).map((mission, i) =>
      `<a href="#${mission.id}">${chapter.start + i + 1}</a>`).join("")}</div>
  </div>`).join("");
questionList.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (link.hash === location.hash) focusMission();
});
function indexFromHash() {
  const index = missions.findIndex(mission => "#" + mission.id === location.hash);
  return index >= 0 ? index : undefined;
}

function current() {
  return missions[active];
}

function tierFor(index) {
  return chapters.findIndex(chapter => index >= chapter.start && index < chapter.start + chapter.length);
}

function updateProgress() {
  const total = missions.filter(mission => state.done[mission.id] === true).length;
  document.querySelector("#progress").value = total;
  document.querySelector("#progress-label").textContent = `${total} / ${missions.length} solved`;
  document.querySelector("#position-label").textContent = `Question ${active + 1} of ${missions.length}`;
  questionList.querySelectorAll("a").forEach((link, index) => {
    const solved = state.done[missions[index].id] === true;
    const status = solved ? ", solved" : "";
    link.setAttribute("aria-label", `Question ${index + 1}${status}`);
    link.classList.toggle("solved", solved);
    if (index === active) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  });
}

function getVisualState() {
  if (!visualStates.has(current().id)) visualStates.set(current().id, {flags: new Set(), sorted: false, expanded: false, tool: null});
  return visualStates.get(current().id);
}

function markButton(label, id, flags, className = "") {
  return `<button type="button" class="mark ${className}" data-mark="${id}" aria-pressed="${flags.has(String(id))}">${label}</button>`;
}

function chips(values, flags, prefix = "") {
  return `<div class="chips">${values.map(({value, index}) => markButton(value, prefix + index, flags, value === "?" ? "unknown" : "")).join("")}</div>`;
}

function indexed(values) {
  return values.map((value, index) => ({value, index}));
}

function table(visual, flags) {
  return `<div class="table-wrap"><table><thead><tr>${visual.columns.map(text => `<th scope="col">${text}</th>`).join("")}</tr></thead>
    <tbody>${visual.rows.map(([name, ...cells], i) => `
      <tr class="${flags.has(String(i)) ? "marked-row" : ""}">
        <th scope="row">${markButton(name, i, flags, "row-mark")}</th>
        ${cells.map(value => `<td>${value}</td>`).join("")}
      </tr>`).join("")}
    </tbody></table></div>`;
}

function pictogram(visual, flags, t, language) {
  const whole = '<i class="leaf" aria-hidden="true"></i>';
  const half = '<i class="leaf half" aria-hidden="true"></i>';
  return `<p class="pictokey">${whole} <span>${t.full} = ${visual.scale} ${visual.unit}</span> ${half} <span>${t.half} = ${visual.scale / 2} ${visual.unit}</span></p>
    <div class="picture-rows">${visual.rows.map(([name, count], i) => {
      const full = Math.floor(count / visual.scale);
      const hasHalf = count % visual.scale !== 0;
      const description = language === "id" ? `${full} simbol penuh${hasHalf ? " dan ½ simbol" : ""}` : `${full} full symbols${hasHalf ? " and one half symbol" : ""}`;
      const marks = whole.repeat(full) + (hasHalf ? half : "");
      return `<div class="picture-row ${flags.has(String(i)) ? "marked-row" : ""}">${markButton(name, i, flags, "row-mark")}<span class="leaves" role="img" aria-label="${description}">${marks}</span></div>`;
    }).join("")}</div>`;
}

function barChart(visual, flags) {
  const ticks = Array.from({length: visual.max / visual.step + 1}, (_, i) => visual.max - i * visual.step);
  return `<div class="chart-key">${visual.rows.map(([name], i) => `<span><i data-series="${i}"></i>${name}</span>`).join("")}</div>
    <div class="bar-layout" style="--columns:${visual.labels.length}">
      <div class="y-ticks" aria-hidden="true">${ticks.map(number => `<span>${number}${visual.scaleUnit ?? ""}</span>`).join("")}</div>
      <div class="chart-area">
        <div class="bar-groups" style="--intervals:${ticks.length - 1}">
          ${visual.labels.map((day, i) => `<div class="bar-group ${flags.has(String(i)) ? "marked-row" : ""}" aria-label="${day}: ${visual.rows.map(([name, values]) => name + " " + graphUnits(values[i], visual.unit)).join(", ")}" role="img">
            ${visual.rows.map(([, values], j) => `<span class="bar" data-series="${j}" style="--height:${100 * values[i] / visual.max}%"></span>`).join("")}
          </div>`).join("")}
        </div>
        <div class="bar-days">${visual.labels.map((day, i) => markButton(day, i, flags)).join("")}</div>
      </div>
    </div>`;
}

function renderEvidence() {
  const {visual, lang = "en"} = current();
  const t = copy[lang];
  const state = getVisualState();
  let content = "";
  switch (visual.type) {
    case "chips": {
      const values = indexed(visual.values);
      if (state.sorted) values.sort((a, b) => a.value - b.value);
      content = chips(values, state.flags);
      if (visual.sortable) content += `<button class="plain-button mini" type="button" data-visual="sorted" aria-pressed="${state.sorted}">${state.sorted ? t.original : t.sort}</button>`;
      break;
    }
    case "groups":
      content = visual.rows.map(([name, values], i) => `<div class="group-row"><strong>${name}</strong>${chips(indexed(values), state.flags, i + "-")}</div>`).join("");
      break;
    case "picture":
      content = pictogram(visual, state.flags, t, lang);
      break;
    case "bars":
      content = barChart(visual, state.flags);
      break;
    case "pie":
      content = pieChart(visual, state.flags, lang);
      break;
    case "dots":
      content = dotPlot(visual, state.flags, lang);
      break;
    case "line":
      content = lineGraph(visual, state.flags);
      break;
    default:
      content = table(visual, state.flags);
      if (visual.expand) {
        content += `<button type="button" class="plain-button mini" data-visual="expanded" aria-expanded="${state.expanded}">${state.expanded ? t.collapse : t.expand}</button>`;
        if (state.expanded) {
          const values = visual.rows.flatMap(([value, frequency]) => Array(frequency).fill(value));
          content += chips(indexed(values), state.flags, "card-");
        }
      }
  }
  desk.querySelector(".evidence-content").innerHTML = content;
}

function toolChoices(mission) {
  const label = mission.lang === "id" ? "Alat bantu hitung" : "Working tools";
  return `<div class="evidence-tools" role="group" aria-label="${label}">
    ${evidenceTools[mission.id].map(({label}, i) =>
      `<button type="button" class="tool-button" data-tool="${i}" aria-pressed="false" aria-controls="evidence-example">${label}</button>`).join("")}
  </div>`;
}

function renderEvidenceExample() {
  const mission = current();
  const state = getVisualState();
  const tool = evidenceTools[mission.id][state.tool];
  desk.querySelectorAll("[data-tool]").forEach(button => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.tool) === state.tool));
  });
  const example = desk.querySelector("#evidence-example");
  example.innerHTML = tool ? `<p class="tool-note">${tool.note}</p>${tool.show(mission.visual, state.flags)}` : "";
}

function responseMarkup(mission, t) {
  if (mission.type === "judge") {
    return mission.options.map((text, i) => `<fieldset class="judge-row">
      <legend>${text}</legend><div class="judge-options">${["Benar","Salah"].map(option =>
        `<label class="option"><input type="radio" name="judge-${i}" value="${option}"><span>${option}</span></label>`).join("")}</div>
      </fieldset>`).join("");
  }
  if (mission.type) {
    const multi = mission.type === "multi";
    return `<fieldset class="options"><legend>${multi ? t.chooseMany : t.chooseOne}</legend>
      ${mission.options.map((text, i) => `<label class="option"><input type="${multi ? "checkbox" : "radio"}" name="choice" value="${i}"><span>${text}</span></label>`).join("")}
    </fieldset>`;
  }
  return `<div class="input-grid">${mission.fields.map((label, i) =>
    `<label>${label}<input type="text" name="number-${i}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div>`;
}

const reflectionPrompts = {
  "seed-envelope": "How could you check your missing number using the mean?",
  "garden-games": "Could another group have that same mean but an even smaller range? Make a set of four scores to show your idea.",
  "reading-teams": "If both groups had the same number of pupils, how would that change your method?",
  "library-tally": "How does the frequency table help you find the middle without writing out every value?",
  "juice-queue": "Suppose the teacher cared only about the median. Would your decision change? Explain.",
  "ring-toss": "Jelaskan kenapa jumlah anak dan jumlah gelang harus dihitung dengan cara yang berbeda.",
  "ticket-ledger": "Tulis satu pernyataan baru tentang penjualan tiket yang bisa kamu buktikan dari tabel."
};

const storyScenes = {
  "seed-envelope": "garden", "pots": "garden", "plant-sale": "garden",
  "last-vote": "games", "garden-games": "games", "ring-toss": "games", "smudged-card": "games",
  "trail-times": "trail", "rain-gauge": "trail",
  "reading-teams": "library", "library-tally": "library", "book-drive": "library",
  "juice-queue": "fair", "recycling": "fair", "ticket-ledger": "fair"
};

function renderMission() {
  const mission = current();
  const language = mission.lang ?? "en";
  const t = copy[language];
  const tier = tierFor(active);
  const chapter = chapters[tier];
  const previous = missions[active - 1];
  const next = missions[active + 1];
  desk.innerHTML = `
    <article class="mission" data-tier="${tier}" lang="${language}" aria-labelledby="mission-heading">
      <div class="mission-intro">
        <div class="question-area">
          <div class="mission-top">
            <span class="level" lang="en">${chapter.name}</span>
            ${mission.lang ? '<span class="exam-tag">TKA</span>' : ""}
          </div>
          <h1 id="mission-heading" tabindex="-1">${mission.title}</h1>
          <p class="story">${mission.story}</p>
        </div>
        <img class="story-art" src="scenes/${mission.scene ?? storyScenes[mission.id]}.webp" width="720" height="480" alt="" decoding="async">
      </div>
      <div class="mission-grid">
        <section class="evidence" aria-labelledby="evidence-heading">
          <div class="evidence-top"><span aria-hidden="true" class="clue-icon">✦</span><strong>${t.evidence}</strong></div>
          <h2 id="evidence-heading">${mission.visual.label}</h2>
          <p class="visual-instruction">${mission.visual.type === "bars" ? t.axis : t.mark}</p>
          <div class="evidence-content"></div>
          ${toolChoices(mission)}
          <div class="evidence-example" id="evidence-example" aria-live="polite"></div>
        </section>
        <section class="response" aria-labelledby="ask">
          <h2 id="ask">${mission.question}</h2>
          <form id="answer-form" aria-labelledby="ask" novalidate>
            ${responseMarkup(mission, t)}
            <div class="actions">
              <button class="primary" type="submit">${t.check}</button>
              <button class="hint-button plain-button" type="button" data-hint aria-controls="hint-box" aria-expanded="false"><span aria-hidden="true">✧</span> ${t.hint}</button>
            </div>
          </form>
          <p class="feedback" id="feedback" role="status"></p>
          <div class="hint-box" id="hint-box" hidden></div>
        </section>
      </div>
      <details class="notes"><summary>${t.write}</summary>
        <label for="work-note">${t.notes}</label><textarea id="work-note" rows="3"></textarea>
      </details>
      <details class="reflect"><summary>${t.reflection}</summary><p>${reflectionPrompts[mission.id] ?? t.reflect}</p></details>
    </article>
    <nav class="mission-controls" aria-label="Previous and next mission">
      ${previous ? `<a class="plain-button previous" href="#${previous.id}">Previous</a>` : ""}
      ${next ? `<a class="primary next" href="#${next.id}">Next mission</a>` :
       `<button class="primary next" type="button" data-dialog="review">Review progress</button>`}
    </nav>`;
  restoreDraft(mission);
  renderEvidence();
  renderEvidenceExample();
  renderHints();
  updateProgress();
}

function restoreDraft(mission) {
  const entries = Array.isArray(state.drafts[mission.id]) ? state.drafts[mission.id] : [];
  desk.querySelectorAll("#answer-form input").forEach(input => {
    if (input.type === "checkbox" || input.type === "radio") {
      input.checked = entries.some(([key, value]) => key === input.name && value === input.value);
    } else {
      input.value = entries.find(([key]) => key === input.name)?.[1] ?? "";
    }
  });
  desk.querySelector("#work-note").value = String(state.notes[mission.id] ?? "");
}

function renderHints() {
  const mission = current();
  const t = copy[mission.lang ?? "en"];
  const hint = openedHints.get(mission.id);
  const button = desk.querySelector("[data-hint]");
  const hintBox = desk.querySelector("#hint-box");
  hintBox.hidden = !hint?.open;
  button.setAttribute("aria-expanded", String(!!hint?.open));
  button.innerHTML = `<span aria-hidden="true">✧</span> ${hint?.open ? t.closeHint : t.hint}`;
  if (hint?.open) {
    hintBox.innerHTML = `<ol>${mission.hints.slice(0, hint.count).map(h => `<li>${h}</li>`).join("")}</ol>
      ${hint.count < mission.hints.length ? `<button type="button" class="plain-button mini" data-more-hint>${t.nextHint}</button>` : ""}`;
  }
}

function parseNumber(raw, percent = false) {
  const normalized = String(raw ?? "").trim().replace(",", ".").replace("−", "-");
  const value = percent ? normalized.replace(/\s*%$/, "") : normalized;
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ? Number(value) : NaN;
}

function grade(mission, data) {
  if (mission.type === "single" || mission.type === "multi") {
    const choices = data.getAll("choice").map(Number);
    if (!choices.length) return "missing";
    if (choices.length === mission.key.length && mission.key.every(value => choices.includes(value))) return "correct";
    return "wrong";
  }
  const values = mission.type === "judge"
    ? mission.key.map((_, i) => data.get("judge-" + i))
    : mission.key.map((_, i) => parseNumber(data.get("number-" + i), mission.percentFields?.includes(i)));
  if (values.some(value => value === null || (typeof value === "number" && !Number.isFinite(value)))) return "missing";
  const matches = mission.key.filter((key, i) => typeof key === "number" ? Math.abs(key - values[i]) < 1e-9 : key === values[i]);
  if (matches.length === mission.key.length) return "correct";
  return matches.length ? "partial" : "wrong";
}

desk.addEventListener("input", event => {
  const mission = current();
  if (event.target.id === "work-note") {
    state.notes[mission.id] = event.target.value;
  } else if (event.target.form?.id === "answer-form") {
    state.drafts[mission.id] = [...new FormData(event.target.form)];
    desk.querySelector("#feedback").textContent = "";
  }
  save();
});

desk.addEventListener("submit", event => {
  if (event.target.id !== "answer-form") return;
  event.preventDefault();
  const mission = current();
  const data = new FormData(event.target);
  state.drafts[mission.id] = [...data];
  const result = grade(mission, data);
  const feedback = desk.querySelector("#feedback");
  feedback.textContent = copy[mission.lang ?? "en"][result];
  feedback.dataset.result = result;
  if (result === "correct") {
    state.done[mission.id] = true;
    updateProgress();
  }
  save();
});

desk.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const mission = current();
  if (button.hasAttribute("data-tool")) {
    const state = getVisualState();
    const tool = Number(button.dataset.tool);
    state.tool = state.tool === tool ? null : tool;
    renderEvidenceExample();
  } else if (button.hasAttribute("data-mark") || button.hasAttribute("data-visual")) {
    const state = getVisualState();
    if (button.hasAttribute("data-mark")) {
      const id = button.dataset.mark;
      if (state.flags.has(id)) state.flags.delete(id);
      else state.flags.add(id);
    } else {
      const action = button.dataset.visual;
      state[action] = !state[action];
    }
    const selector = button.hasAttribute("data-mark")
      ? `[data-mark="${button.dataset.mark}"]${button.dataset.markLocation ? `[data-mark-location="${button.dataset.markLocation}"]` : ":not([data-mark-location])"}`
      : `[data-visual="${button.dataset.visual}"]`;
    renderEvidence();
    if (state.tool !== null) renderEvidenceExample();
    desk.querySelector(selector)?.focus({preventScroll: true});
  } else if (button.hasAttribute("data-hint") || button.hasAttribute("data-more-hint")) {
    const hint = openedHints.get(mission.id) ?? {open:false, count:1};
    if (button.hasAttribute("data-more-hint")) hint.count = Math.min(hint.count + 1, mission.hints.length);
    else hint.open = !hint.open;
    openedHints.set(mission.id, hint);
    renderHints();
    if (button.hasAttribute("data-more-hint")) desk.querySelector("[data-hint]").focus();
  }
});

const terms = [
  ["Mean", "Rata-rata", "Total ÷ number of values"],
  ["Median", "Nilai tengah", "Sort the list first. With two middle values, take their mean."],
  ["Mode", "Modus", "The value or category that appears most often"],
  ["Range", "Jangkauan", "Highest value − lowest value"],
  ["Frequency", "Frekuensi", "How many times a value appears"],
  ["At least / at most", "Setidaknya / paling banyak", "At least 3 includes 3 and higher. At most 3 includes 3 and lower."]
];

function showDialog(name) {
  const heading = document.querySelector("#dialog-title");
  const body = document.querySelector("#dialog-body");
  if (name === "glossary") {
    heading.textContent = "Key terms";
    body.innerHTML = `<dl class="terms">${terms.map(([term, translation, meaning]) =>
      `<div><dt>${term} <span lang="id">${translation}</span></dt><dd>${meaning}</dd></div>`).join("")}</dl>`;
  } else if (name === "teacher") {
    heading.textContent = "Teacher Pass";
    body.innerHTML = `<div class="solutions">${missions.map((mission, i) =>
      `<details lang="${mission.lang ?? "en"}" ${i === active ? "open" : ""}><summary>${i + 1}. ${mission.title}</summary>
        <p class="solution-skill">${mission.skill}</p><ol>${mission.solution.map(step => `<li>${step}</li>`).join("")}</ol></details>`).join("")}</div>`;
  } else {
    heading.textContent = "Mission progress";
    const pending = missions.filter(mission => !state.done[mission.id]);
    body.innerHTML = pending.length
      ? `<p>${missions.length - pending.length} of ${missions.length} solved. Pick a mission to revisit.</p><ul class="review-links">${pending.map(mission => `<li><a href="#${mission.id}" lang="${mission.lang ?? "en"}">${mission.title}</a></li>`).join("")}</ul>`
      : "<p>You solved every mission! Which strategy would you use again on a new data problem?</p>";
  }
  dialog.showModal();
  if (name === "teacher") body.querySelector("details[open]")?.scrollIntoView({block:"nearest"});
}

document.addEventListener("click", event => {
  const name = event.target.closest("[data-dialog]")?.dataset.dialog;
  if (name) showDialog(name);
  if (event.target.closest(".review-links a")) dialog.close();
});

function focusMission() {
  document.querySelector("#mission-heading").focus({preventScroll: true});
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", () => {
  const index = indexFromHash();
  if (index === undefined) return;
  active = index;
  state.last = active;
  save();
  renderMission();
  focusMission();
});

renderMission();
