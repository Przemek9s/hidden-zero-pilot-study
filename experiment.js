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

const participantId = jsPsych.randomization.randomID(10); // anonymous, not linked to any person
let condition = null; // set in start(): balanced by DataPipe when configured, otherwise random

jsPsych.data.addProperties({
  participant_id: participantId,
  is_test: IS_TESTER,
  test_mode: TEST_MODE,
  experiment_version: "pilot-2026-12-08",
});

const timeline = [];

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

// ---------- consent: same text as etyka/zalacznik_7_zgoda.md (PS (AI), to be approved) ----------
const CONSENT_HTML = `
  <div class="text">
    <h2>Badanie decyzji</h2>
    <p>Zapraszamy do udziału w badaniu naukowym prowadzonym w Centrum Psychologii Ekonomicznej i Badań Decyzji Akademii Leona Koźmińskiego przez dr. Przemysława Sawickiego.</p>
    <p><b>Cel badania.</b> Badamy, jak ludzie wybierają między mniejszą kwotą pieniędzy teraz a większą później. Wyniki pomogą lepiej zrozumieć decyzje finansowe. Badanie jest pilotażem – sprawdzamy też, czy procedura działa poprawnie. Badanie nie jest finansowane ze źródeł zewnętrznych; korzyść z jego realizacji odnosi nauka (psychologia ekonomiczna).</p>
    <p><b>Na czym polega udział.</b> Wybierzesz jedną z dwóch opcji pieniężnych w 15 parach, rozwiążesz kilka krótkich zagadek słownych i zadań liczbowych oraz odpowiesz na kilka pytań o siebie (wiek, płeć). Badanie trwa około 10 minut i odbywa się w całości online. Wybory są hipotetyczne – nie otrzymasz pieniędzy ani innego wynagrodzenia.</p>
    <p><b>Dobrowolność.</b> Udział jest dobrowolny. Możesz w każdej chwili zrezygnować bez podawania powodu i bez żadnych konsekwencji – wystarczy zamknąć stronę; Twoje odpowiedzi nie zostaną wtedy zapisane. Udział lub jego brak nie ma żadnego wpływu na zaliczenia ani oceny.</p>
    <p><b>Anonimowość i dane.</b> Badanie jest anonimowe. Nie zbieramy imienia, nazwiska, adresu e-mail ani numeru albumu, a w danych badania nie zapisujemy adresu IP. Zapisujemy wyłącznie Twoje odpowiedzi, czas odpowiedzi oraz typ urządzenia (telefon lub komputer). Dostęp do danych ma tylko osoba prowadząca badanie. Zanonimizowane wyniki zostaną wykorzystane wyłącznie do celów naukowych: mogą zostać opublikowane w czasopismach naukowych i udostępnione w otwartym repozytorium danych (Repozytorium Otwartych Danych RepOD, Uniwersytet Warszawski). Nie będziemy prosić Cię o udział w kolejnym etapie badania.</p>
    <p><b>Kontakt i wyniki.</b> Pytania o badanie oraz prośby o informację o wynikach można kierować na adres: psawicki@kozminski.edu.pl.</p>
    <p>Klikając „Rozumiem i zgadzam się”, potwierdzasz, że zapoznałeś(-aś) się z powyższymi informacjami i je rozumiesz, masz ukończone 18 lat i zgadzasz się na udział w badaniu.</p>
  </div>`;

timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: CONSENT_HTML,
  choices: ["Rozumiem i zgadzam się", "Nie zgadzam się"],
  button_layout: "grid",
  grid_columns: 1,
  data: { task: "consent" },
  on_finish: function (data) {
    data.consent = data.response === 0;
    if (!data.consent) {
      window.STUDY_ABORTED = true;
      jsPsych.abortExperiment(
        "<div class='text'><p>Dziękujemy. Nie zapisaliśmy żadnych odpowiedzi. Możesz zamknąć tę stronę.</p></div>"
      );
    }
  },
});

// ---------- attention check (before randomisation of the task; see CLAUDE.md) ----------
timeline.push({
  type: jsPsychSurveyHtmlForm,
  html: `
    <div class="text">
      <p>Wyobraź sobie, że rzucamy uczciwą monetą (orzeł i reszka mają po 50% szans). Właśnie wypadł orzeł 5 razy z rzędu. Zaznacz odpowiedź d i wpisz poniżej swój wiek.</p>
      <p><b>Jakie jest prawdopodobieństwo, że w następnym rzucie wypadnie orzeł?</b></p>
      <label class="opt"><input type="radio" name="ac_choice" value="a" required> a) mniej niż 50%</label>
      <label class="opt"><input type="radio" name="ac_choice" value="b"> b) 50%</label>
      <label class="opt"><input type="radio" name="ac_choice" value="c"> c) więcej niż 50%</label>
      <label class="opt"><input type="radio" name="ac_choice" value="d"> d) nie wiem</label>
      <p><label>Wiek: <input type="number" name="ac_age" inputmode="numeric" min="1" max="120" required></label></p>
    </div>`,
  button_label: "Dalej",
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
        "<div class='text'><p>Dziękujemy. Badanie jest przeznaczone dla osób pełnoletnich, dlatego nie zapisaliśmy Twoich odpowiedzi. Możesz zamknąć tę stronę.</p></div>"
      );
    }
  },
});

// ---------- discounting task: 15 Magen pairs ----------
timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `<div class="text"><p>Za chwilę zobaczysz 15 par opcji pieniężnych. Wyobraź sobie, że wybór jest prawdziwy, i za każdym razem wybierz opcję, którą wolisz. Nie ma dobrych ani złych odpowiedzi.</p></div>`,
  choices: ["Rozpocznij"],
  data: { task: "discounting_instructions" },
});

MAGEN_PAIRS.forEach(function (pair) {
  timeline.push({
    type: jsPsychHtmlButtonResponse,
    stimulus: `<p class="question">Którą opcję wybierasz?</p>`,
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
timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `<div class="text"><p>Na kolejnych stronach zobaczysz kilka zadań o różnym stopniu trudności. Odpowiedz na tyle pytań, na ile potrafisz.</p></div>`,
  choices: ["Dalej"],
  data: { task: "crtv_instructions" },
});

jsPsych.randomization.shuffle(CRTV_ITEMS).forEach(function (it) {
  timeline.push({
    type: jsPsychSurveyHtmlForm,
    html: `<div class="text"><p>${it.text}</p>
           <input type="text" name="answer" class="wide" autocomplete="off" required></div>`,
    button_label: "Dalej",
    autofocus: "",
    data: { task: "crtv", item: it.code },
    on_finish: function (data) {
      data.answer = data.response.answer; // coded later (correct / intuitive / other) – see analiza/
    },
  });
});

// ---------- BNT (fixed order, numeric answers) ----------
BNT_ITEMS.forEach(function (it) {
  timeline.push({
    type: jsPsychSurveyHtmlForm,
    html: `<div class="text"><p>${it.text}</p>
           <p><input type="text" name="answer" inputmode="decimal" autocomplete="off" required> ${it.unit}</p></div>`,
    button_label: "Dalej",
    data: { task: "bnt", item: it.code },
    on_finish: function (data) {
      data.answer = data.response.answer;
    },
  });
});

// ---------- CRT-V familiarity (end, Yes/No per item; Sirota et al., 2021, Appendix S1) ----------
timeline.push({
  type: jsPsychSurveyHtmlForm,
  html:
    `<div class="text"><p><b>Czy zetknąłeś(-aś) się z tymi zadaniami przed tym badaniem?</b></p>` +
    CRTV_ITEMS.map(
      (it) => `<div class="fam"><p>${it.text}</p>
        <label class="opt-inline"><input type="radio" name="${it.code}" value="tak" required> Tak</label>
        <label class="opt-inline"><input type="radio" name="${it.code}" value="nie"> Nie</label></div>`
    ).join("") +
    `</div>`,
  button_label: "Dalej",
  data: { task: "crtv_familiarity" },
});

// ---------- demographics and feedback ----------
timeline.push({
  type: jsPsychSurveyHtmlForm,
  html: `<div class="text">
      <p><b>Płeć:</b></p>
      <label class="opt"><input type="radio" name="gender" value="kobieta" required> kobieta</label>
      <label class="opt"><input type="radio" name="gender" value="mezczyzna"> mężczyzna</label>
      <label class="opt"><input type="radio" name="gender" value="inna"> inna</label>
      <label class="opt"><input type="radio" name="gender" value="brak"> wolę nie podawać</label>
      <p><b>Czy któreś pytanie było niejasne? Jeśli tak, napisz które i dlaczego (nieobowiązkowe):</b></p>
      <textarea name="feedback" rows="4" class="wide"></textarea>
    </div>`,
  button_label: "Zakończ",
  data: { task: "demographics" },
  on_finish: function (data) {
    data.gender = data.response.gender;
    data.feedback = data.response.feedback;
    data.orientation_end = window.matchMedia("(orientation: portrait)").matches ? "portrait" : "landscape";
  },
});

// ---------- save data (DataPipe -> Zenodo) ----------
if (DATAPIPE_ID !== null && !TEST_MODE && !window.PREVIEW_MODE) {
  timeline.push({
    type: jsPsychPipe,
    action: "save",
    experiment_id: DATAPIPE_ID,
    filename: `${IS_TESTER ? "TEST_" : ""}${participantId}.csv`,
    data_string: () => jsPsych.data.get().csv(),
    wait_message: "<p>Zapisywanie odpowiedzi…</p>",
  });
}

timeline.push({
  type: jsPsychHtmlButtonResponse,
  stimulus: `<div class="text"><h2>Dziękujemy!</h2><p>Badanie dotyczyło tego, jak sposób przedstawienia opcji wpływa na wybory między mniejszą kwotą teraz a większą później. Twoje odpowiedzi zostały zapisane. Możesz zamknąć tę stronę.</p></div>`,
  choices: ["Zakończ"],
  data: { task: "end" },
});

} // end buildTimeline

// ---------- condition assignment and start ----------
async function start() {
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
