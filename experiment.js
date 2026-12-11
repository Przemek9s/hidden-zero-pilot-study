// Hidden-zero pilot – jsPsych 8, mobile first (button and form responses only).
// Order: consent -> attention check -> random condition -> 15 Magen pairs -> CRT-V (random order)
//        -> BNT -> CRT-V familiarity -> demographics/feedback -> end.

const params = new URLSearchParams(window.location.search);
const TEST_MODE = params.get("test") === "1";
// Tester link (?tester=1): data ARE saved to DataPipe (to test the whole chain), but marked as a test:
// file name starts with TEST_ and every row has is_test = true. Exclude these from analysis and delete before publication.
const IS_TESTER = params.get("tester") === "1";

// Data saving: DataPipe experiment "Hidden-zero pilot 2026-27 (raw data)" -> private Zenodo deposition (created 11.12.2026).
// Saved only by the save trial at the end (plugin-pipe), so no consent / under 18 / abort = nothing is sent.
// Set to null to download a CSV at the end instead (testing only).
const DATAPIPE_ID = "7omB3UuUq0n6";

const jsPsych = initJsPsych({
  display_element: "jspsych-target",
  show_progress_bar: true,          // progress bar (11.12.2026, author's decision) – moves after every screen
  auto_update_progress_bar: true,
  // label of the whole-study bar; text from teksty.md ("pasek_calosc"), shown once the texts are loaded
  message_progress_bar: function (p) { return T.pasek_calosc ? t("pasek_calosc") : ""; },
  // every screen starts at the top (otherwise a long previous screen leaves the page scrolled down)
  on_trial_start: function () { window.scrollTo(0, 0); setTimeout(window.hzPlaceBar, 0); },
  on_finish: function () {
    if (window.STUDY_ABORTED) return; // no consent or under 18: nothing is saved or shown
    if (window.PREVIEW_MODE) {
      // Preview build (artifact): show the recorded data instead of saving it anywhere
      const rows = jsPsych.data.get().filter({ task: "discounting" }).values();
      document.body.innerHTML =
        "<div style='padding:16px;font-family:sans-serif'><h3>Podgląd – dane NIE zostały nigdzie zapisane</h3>" +
        "<p>Warunek: <b>" + condition + "</b>. Wybory SS: " + rows.filter((r) => r.choice === "SS").length + " z 15.</p>" +
        "<pre style='white-space:pre-wrap;font-size:11px'>" + jsPsych.data.get().ignore(["user_agent"]).csv() + "</pre></div>";
      return;
    }
    if (DATAPIPE_ID === null || TEST_MODE) {
      jsPsych.data.get().localSave("csv", `hidden_zero_pilot_${participantId}.csv`);
    }
  },
});

// Keep the whole-study progress bar on screen when the phone keyboard is open.
// iPhone Safari does not shrink the page for the keyboard; it pans a "visual viewport" over it, which hides
// fixed/sticky elements at the top. So the bar is position:fixed and is moved down by the pan (visualViewport.offsetTop).
// The page gets top padding equal to the bar height so the bar never covers the content.
(function keepProgressBarVisible() {
  function place() {
    const bar = document.getElementById("jspsych-progressbar-container");
    if (!bar) return;
    document.body.style.paddingTop = bar.offsetHeight + "px";
    const vv = window.visualViewport;
    // Move the bar only while a text field is focused (= keyboard open), and never further than the keyboard
    // pan (layout height minus visible height). Otherwise an overscroll ("pulling the page too far") or a stale
    // offset left the bar in the middle of the screen (seen on iPhone, 11.12.2026).
    const el = document.activeElement;
    const typing = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA") && !/^(radio|checkbox|button|submit)$/.test(el.type);
    const maxPan = vv ? Math.max(0, window.innerHeight - vv.height) : 0;
    const dy = vv && typing ? Math.min(Math.max(0, vv.offsetTop), maxPan) : 0;
    bar.style.transform = dy > 0 ? "translateY(" + dy + "px)" : "";
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", place);
    window.visualViewport.addEventListener("scroll", place);
  }
  window.addEventListener("scroll", place, { passive: true });
  window.addEventListener("resize", place);
  document.addEventListener("focusin", function () { setTimeout(place, 50); setTimeout(place, 400); });
  document.addEventListener("focusout", function () { setTimeout(place, 50); setTimeout(place, 400); });
  window.hzPlaceBar = place;
})();

const participantId = jsPsych.randomization.randomID(10); // anonymous, not linked to any person
let condition = null; // set in start(): balanced by DataPipe when configured, otherwise random

jsPsych.data.addProperties({
  participant_id: participantId,
  is_test: IS_TESTER,
  test_mode: TEST_MODE,
  experiment_version: "pilot-2026-12-08",
});

const timeline = [];

// ---------- texts shown to participants: teksty.md (edited by the author on GitHub) ----------
// Sections "## key" in teksty.md; everything above the first "## " is an editing note and is not shown.
let T = {};
const REQUIRED_TEXTS = ["zgoda", "przycisk_zgoda", "przycisk_brak_zgody", "koniec_brak_zgody", "kontrola_uwagi",
  "kontrola_uwagi_a", "kontrola_uwagi_b", "kontrola_uwagi_c", "kontrola_uwagi_d", "pole_wiek", "koniec_ponizej_18",
  "instrukcja_wybory", "przycisk_rozpocznij", "pytanie_wybor", "instrukcja_zadania", "pytanie_znajomosc_zadan",
  "odpowiedz_tak", "odpowiedz_nie", "pytanie_plec", "plec_kobieta", "plec_mezczyzna", "plec_inna", "plec_brak",
  "pytanie_uwagi", "sekcja_wybory", "sekcja_zagadki", "sekcja_liczby", "sekcja_koniec", "wynik", "pasek_calosc", "przerwa_wybory", "przerwa_zagadki", "przerwa_liczby", "przerwa_koniec", "przycisk_przerwa", "koniec_juz_udzial", "zapis_nieudany", "przycisk_ponow", "komunikat_wpisz", "komunikat_wybierz", "komunikat_liczba", "przycisk_dalej", "przycisk_zakoncz", "zapisywanie", "podziekowanie"];

function parseTexts(md) {
  const out = {};
  let key = null, buf = [];
  md.split(/\r?\n/).forEach(function (line) {
    const m = line.match(/^##\s+([A-Za-z0-9_]+)\s*$/);
    if (m) {
      if (key) out[key] = buf.join("\n").trim();
      key = m[1]; buf = [];
    } else if (key) {
      buf.push(line);
    }
  });
  if (key) out[key] = buf.join("\n").trim();
  return out;
}
function inlineHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
}
// one line of text (buttons, answer options, short questions)
function t(key) {
  return inlineHtml(T[key].replace(/\s*\n\s*/g, " "));
}
// several paragraphs: blank line = new paragraph, "# " = heading
function paragraphs(key) {
  return T[key].split(/\n\s*\n/).map(function (p) {
    p = p.trim().replace(/\s*\n\s*/g, " ");
    return p.startsWith("# ") ? "<h2>" + inlineHtml(p.slice(2)) + "</h2>" : "<p>" + inlineHtml(p) + "</p>";
  }).join("");
}
// small label above the screen: which part of the study ("Część 1 z 3 · Wybory")
// with i and n: also "3 / 15" and a small bar showing progress within this part
function sec(key, i, n) {
  if (!n) return `<div class="section-label">${t(key)}</div>`;
  return `<div class="section-head"><div class="section-label">${t(key)}<span class="section-count">${i} / ${n}</span></div>` +
    `<div class="section-bar"><div style="width:${Math.round((100 * i) / n)}%"></div></div></div>`;
}
// coloured screen between parts of the study ("Za chwilę część 2 z 3…"); recorded as task "interlude"
function interlude(key) {
  return {
    type: jsPsychHtmlButtonResponse,
    stimulus: `<div class="text interlude-text">${paragraphs(key)}</div>`,
    choices: [t("przycisk_przerwa")],
    data: { task: "interlude", part: key },
    on_load: function () { document.body.classList.add("interlude"); },
    on_finish: function () { document.body.classList.remove("interlude"); },
  };
}
// ---------- saving helpers (DataPipe) ----------
const SAVING = DATAPIPE_ID !== null && !TEST_MODE && !window.PREVIEW_MODE;
const FILE_PREFIX = IS_TESTER ? "TEST_" : "";
const DONE_KEY = "hidden_zero_pilot_2026_done"; // set in this browser after a successful save (one participation per device)
function storageGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function storageSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode etc. – ignore */ } }
// DataPipe answers {"message":"Success"}; a network error comes back as an Error object – treat anything else as failure
async function pipeSave(filename, csv) {
  try {
    const r = await jsPsychPipe.saveData(DATAPIPE_ID, filename, csv);
    return !!(r && r.message === "Success");
  } catch (e) {
    return false;
  }
}
const wait = (ms) => new Promise((res) => setTimeout(res, ms));

// Polish messages for empty / invalid form fields (instead of the browser's default, e.g. English "Fill out this field")
document.addEventListener("invalid", function (e) {
  const el = e.target;
  if (!el.validity || !T.komunikat_wpisz) return;
  el.setCustomValidity("");
  if (el.validity.valid) return;
  if (el.type === "radio") el.setCustomValidity(T.komunikat_wybierz.replace(/\s+/g, " "));
  else if (el.type === "number" && !el.validity.valueMissing) el.setCustomValidity(T.komunikat_liczba.replace(/\s+/g, " "));
  else el.setCustomValidity(T.komunikat_wpisz.replace(/\s+/g, " "));
}, true);
["input", "change"].forEach(function (ev) {
  document.addEventListener(ev, function (e) {
    const el = e.target;
    if (el.setCustomValidity) {
      el.setCustomValidity("");
      // a radio group shares one validity state: clear it on every radio of the group
      if (el.type === "radio" && el.form) el.form.querySelectorAll('input[name="' + el.name + '"]').forEach((r) => r.setCustomValidity(""));
    }
  }, true);
});

async function loadTexts() {
  const r = await fetch("teksty.md", { cache: "no-store" });
  if (!r.ok) throw new Error("teksty.md: HTTP " + r.status);
  const md = await r.text();
  T = parseTexts(md);
  // short fingerprint of teksty.md, saved with the data, so later edits of the texts are traceable
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(md));
  const texts_sha = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 10);
  jsPsych.data.addProperties({ texts_sha: texts_sha });
  const missing = REQUIRED_TEXTS.filter((k) => !T[k]);
  if (missing.length) throw new Error("teksty.md – brak sekcji: " + missing.join(", "));
}

function buildTimeline() {

// ---------- device info ----------
timeline.push({
  type: jsPsychCallFunction,
  func: function () {
    const portrait = window.matchMedia("(orientation: portrait)").matches;
    jsPsych.data.addProperties({
      user_agent: navigator.userAgent,
      screen_w: window.screen.width,
      screen_h: window.screen.height,
      viewport_w: window.innerWidth,
      viewport_h: window.innerHeight,
      orientation_start: portrait ? "portrait" : "landscape",
      touch: navigator.maxTouchPoints > 0,
      is_mobile: /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent),
    });
  },
});

// ---------- consent: text in teksty.md ("zgoda"); same text as etyka/zalacznik_7_zgoda.md ----------
timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `<div class="text">${paragraphs("zgoda")}</div>`,
  choices: [t("przycisk_zgoda"), t("przycisk_brak_zgody")],
  button_layout: "grid",
  grid_columns: 1,
  data: { task: "consent" },
  on_finish: function (data) {
    data.consent = data.response === 0;
    if (!data.consent) {
      window.STUDY_ABORTED = true;
      jsPsych.abortExperiment(
        `<div class='text'><p>${t("koniec_brak_zgody")}</p></div>`
      );
    }
  },
});

// ---------- attention check (before randomisation of the task; see CLAUDE.md) ----------
timeline.push({
  type: jsPsychSurveyHtmlForm,
  html: `
    <div class="text">
      ${paragraphs("kontrola_uwagi")}
      <label class="opt"><input type="radio" name="ac_choice" value="a" required> ${t("kontrola_uwagi_a")}</label>
      <label class="opt"><input type="radio" name="ac_choice" value="b"> ${t("kontrola_uwagi_b")}</label>
      <label class="opt"><input type="radio" name="ac_choice" value="c"> ${t("kontrola_uwagi_c")}</label>
      <label class="opt"><input type="radio" name="ac_choice" value="d"> ${t("kontrola_uwagi_d")}</label>
      <p><label>${t("pole_wiek")} <input type="number" name="ac_age" inputmode="numeric" min="1" max="120" required></label></p>
    </div>`,
  button_label: t("przycisk_dalej"),
  data: { task: "attention_check" },
  on_finish: function (data) {
    const age = parseInt(data.response.ac_age, 10);
    data.ac_choice = data.response.ac_choice;
    data.age = age;
    data.attention_pass = data.response.ac_choice === "d" && age >= 16 && age <= 99;
    // KEB: adults only. Under 18 -> end without saving (consent says 18+).
    if (age < 18) {
      window.STUDY_ABORTED = true;
      jsPsych.abortExperiment(
        `<div class='text'><p>${t("koniec_ponizej_18")}</p></div>`
      );
      return;
    }
    // Start marker (adults after consent): ID, condition and time only – no answers. Lets us count
    // people who started but did not finish, per condition (drop-out; cf. S1 2020). Fire and forget.
    if (SAVING) {
      const fields = { trial_type: "start_marker", participant_id: participantId, condition: condition,
        is_test: IS_TESTER, is_mobile: /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent), started_at: new Date().toISOString() };
      const csv = Object.keys(fields).join(",") + "\n" + Object.values(fields).map(String).join(",") + "\n";
      pipeSave(`${FILE_PREFIX}START_${participantId}.csv`, csv);
    }
  },
});

// ---------- discounting task: 15 Magen pairs ----------
timeline.push(interlude("przerwa_wybory"));
timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `${sec("sekcja_wybory")}<div class="text">${paragraphs("instrukcja_wybory")}</div>`,
  choices: [t("przycisk_rozpocznij")],
  data: { task: "discounting_instructions" },
});

MAGEN_PAIRS.forEach(function (pair, idx) {
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: `${sec("sekcja_wybory", idx + 1, MAGEN_PAIRS.length)}<p class="question">${t("pytanie_wybor")}</p>`,
    choices: [optionText(pair, "ss", condition), optionText(pair, "ll", condition)],
    button_layout: "grid",
    grid_columns: 1,
    data: { task: "discounting", item: pair.item, ss: pair.ss, ll: pair.ll, delay: pair.delay },
    on_finish: function (data) {
      data.choice = data.response === 0 ? "SS" : "LL"; // option A (first) is always SS, as in S1
    },
  });
});

// ---------- CRT-V (random order, open answers) ----------
timeline.push(interlude("przerwa_zagadki"));
timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `${sec("sekcja_zagadki")}<div class="text">${paragraphs("instrukcja_zadania")}</div>`,
  choices: [t("przycisk_dalej")],
  data: { task: "crtv_instructions" },
});

jsPsych.randomization.shuffle(CRTV_ITEMS).forEach(function (it, idx) {
  timeline.push({
    type: jsPsychSurveyHtmlForm,
    html: `${sec("sekcja_zagadki", idx + 1, CRTV_ITEMS.length)}<div class="text"><p>${it.text}</p>
           <input type="text" name="answer" class="wide" autocomplete="off" required></div>`,
    button_label: t("przycisk_dalej"),
    autofocus: "",
    data: { task: "crtv", item: it.code },
    on_finish: function (data) {
      data.answer = data.response.answer; // coded later (correct / intuitive / other) – see analiza/
    },
  });
});

// ---------- BNT (fixed order, numeric answers) ----------
timeline.push(interlude("przerwa_liczby"));
BNT_ITEMS.forEach(function (it, idx) {
  timeline.push({
    type: jsPsychSurveyHtmlForm,
    html: `${sec("sekcja_liczby", idx + 1, BNT_ITEMS.length)}<div class="text"><p>${it.text}</p>
           <p class="num-row"><input type="text" name="answer" class="num" inputmode="decimal" autocomplete="off" required> <span>${it.unit}</span></p></div>`,
    button_label: t("przycisk_dalej"),
    data: { task: "bnt", item: it.code },
    on_finish: function (data) {
      data.answer = data.response.answer;
    },
  });
});

// ---------- CRT-V familiarity (end, Yes/No per item; Sirota et al., 2021, Appendix S1) ----------
timeline.push(interlude("przerwa_koniec"));
timeline.push({
  type: jsPsychSurveyHtmlForm,
  html:
    `${sec("sekcja_koniec")}<div class="text">${paragraphs("pytanie_znajomosc_zadan")}` +
    CRTV_ITEMS.map(
      (it) => `<div class="fam"><p>${it.text}</p>
        <label class="opt-inline"><input type="radio" name="${it.code}" value="tak" required> ${t("odpowiedz_tak")}</label>
        <label class="opt-inline"><input type="radio" name="${it.code}" value="nie"> ${t("odpowiedz_nie")}</label></div>`
    ).join("") +
    `</div>`,
  button_label: t("przycisk_dalej"),
  data: { task: "crtv_familiarity" },
});

// ---------- demographics and feedback ----------
timeline.push({
  type: jsPsychSurveyHtmlForm,
  html: `${sec("sekcja_koniec")}<div class="text">
      ${paragraphs("pytanie_plec")}
      <label class="opt"><input type="radio" name="gender" value="kobieta" required> ${t("plec_kobieta")}</label>
      <label class="opt"><input type="radio" name="gender" value="mezczyzna"> ${t("plec_mezczyzna")}</label>
      <label class="opt"><input type="radio" name="gender" value="inna"> ${t("plec_inna")}</label>
      <label class="opt"><input type="radio" name="gender" value="brak"> ${t("plec_brak")}</label>
      ${paragraphs("pytanie_uwagi")}
      <textarea name="feedback" rows="4" class="wide"></textarea>
    </div>`,
  button_label: t("przycisk_zakoncz"),
  data: { task: "demographics" },
  on_finish: function (data) {
    data.gender = data.response.gender;
    data.feedback = data.response.feedback;
    data.orientation_end = window.matchMedia("(orientation: portrait)").matches ? "portrait" : "landscape";
  },
});

// ---------- save data (DataPipe -> Zenodo), with retries ----------
// Up to 3 attempts; if all fail, the participant sees a message with a "try again" button (loop),
// so nobody is told "saved" when the data did not arrive.
let saveOk = false;
if (SAVING) {
  timeline.push({
    timeline: [
      {
        type: jsPsychCallFunction,
        async: true,
        func: async function (done) {
          jsPsych.getDisplayElement().innerHTML = `<div class="text"><p>${t("zapisywanie")}</p></div>`;
          const csv = jsPsych.data.get().csv();
          for (let attempt = 1; attempt <= 3 && !saveOk; attempt++) {
            saveOk = await pipeSave(`${FILE_PREFIX}${participantId}.csv`, csv);
            if (!saveOk && attempt < 3) await wait(2000 * attempt);
          }
          if (saveOk && !IS_TESTER) storageSet(DONE_KEY, new Date().toISOString());
          done({ task: "save", save_ok: saveOk });
        },
      },
      {
        timeline: [{
          type: jsPsychHtmlButtonResponse,
          stimulus: () => `<div class="text"><p>${t("zapis_nieudany")}</p></div>`,
          choices: () => [t("przycisk_ponow")],
          data: { task: "save_failed" },
        }],
        conditional_function: () => !saveOk,
      },
    ],
    loop_function: () => !saveOk,
  });
}

timeline.push({
  type: jsPsychHtmlButtonResponse,
  // personal feedback after saving (does not affect the data): number of later-larger (LL) choices; no CRT-V/BNT answers
  // are shown, so solutions do not spread among students who have not taken part yet
  stimulus: function () {
    const ll = jsPsych.data.get().filter({ task: "discounting", choice: "LL" }).count();
    return `<div class="text">${paragraphs("podziekowanie")}<div class="feedback">${paragraphs("wynik").replace(/\{LL\}/g, String(ll))}</div></div>`;
  },
  choices: [t("przycisk_zakoncz")],
  data: { task: "end" },
});

} // end buildTimeline

// ---------- condition assignment and start ----------
async function start() {
  try {
    await loadTexts();
  } catch (e) {
    document.getElementById("jspsych-target").innerHTML =
      "<div class='text'><p>Nie udało się wczytać badania. Spróbuj ponownie za kilka minut.</p><p style='color:#888;font-size:12px'>" +
      String(e.message).replace(/</g, "&lt;") + "</p></div>";
    return;
  }
  if (SAVING && !IS_TESTER && storageGet(DONE_KEY)) {
    document.getElementById("jspsych-target").innerHTML = `<div class='text'><p>${t("koniec_juz_udzial")}</p></div>`;
    return;
  }
  let source = "random";
  if (DATAPIPE_ID !== null && !TEST_MODE && !window.PREVIEW_MODE) {
    try {
      const c = await jsPsychPipe.getCondition(DATAPIPE_ID); // DataPipe: balanced, cycles 0, 1, 0, 1…
      if (c === 0 || c === 1) {
        condition = ["hidden", "explicit"][c];
        source = "datapipe_balanced";
      }
    } catch (e) {
      /* fall back to random assignment */
    }
  }
  if (condition === null) {
    condition = jsPsych.randomization.sampleWithoutReplacement(["hidden", "explicit"], 1)[0];
  }
  jsPsych.data.addProperties({ condition: condition, condition_source: source });
  buildTimeline();
  jsPsych.run(timeline);
}

start();
