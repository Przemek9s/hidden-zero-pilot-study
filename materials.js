// Materials for the hidden-zero pilot (PL). Source of wording: ../materialy/*.md
// Do not edit wording here without updating ../materialy and noting the change in a commit.

// 15 Magen et al. (2008) pairs x10 in PLN, fixed order as in S1 2020 (../materialy/pary_magena.csv)
const MAGEN_PAIRS = [
  { item: 1, ss: 55, ll: 75, delay: 61 },
  { item: 2, ss: 69, ll: 87, delay: 102 },
  { item: 3, ss: 33, ll: 80, delay: 14 },
  { item: 4, ss: 54, ll: 80, delay: 30 },
  { item: 5, ss: 31, ll: 85, delay: 7 },
  { item: 6, ss: 67, ll: 75, delay: 119 },
  { item: 7, ss: 60, ll: 85, delay: 46 },
  { item: 8, ss: 43, ll: 75, delay: 22 },
  { item: 9, ss: 50, ll: 72, delay: 34 },
  { item: 10, ss: 49, ll: 58, delay: 42 },
  { item: 11, ss: 45, ll: 77, delay: 28 },
  { item: 12, ss: 20, ll: 85, delay: 18 },
  { item: 13, ss: 80, ll: 84, delay: 140 },
  { item: 14, ss: 47, ll: 54, delay: 92 },
  { item: 15, ss: 41, ll: 75, delay: 20 },
];

function optionText(pair, which, condition) {
  // which: "ss" | "ll"; condition: "hidden" | "explicit"
  if (condition === "hidden") {
    return which === "ss" ? `${pair.ss} zł dziś` : `${pair.ll} zł za ${pair.delay} dni`;
  }
  return which === "ss"
    ? `${pair.ss} zł dziś i 0 zł za ${pair.delay} dni`
    : `0 zł dziś i ${pair.ll} zł za ${pair.delay} dni`;
}

// Polish Verbal CRT, 8 items – Sobków, Olszewska & Sirota (2022), Table 1 (../materialy/crt_v_PL.md)
const CRTV_ITEMS = [
  { code: "VCRT1", text: "Ojciec Mary ma 5 córek i żadnego syna. Ich imiona to Nana, Nene, Nini, Nono. Jak ma na imię piąta córka?" },
  { code: "VCRT3", text: "Pomimo burzliwej nocy pilot samolotu zdecydował się wystartować z lotniska JFK w Nowym Jorku. Niestety, w trakcie lotu pogoda się pogorszyła i samolot rozbił się. Połowa wraku wylądowała w USA a druga połowa w Kanadzie. Gdzie pochowałbyś ocalałych?" },
  { code: "VCRT4", text: "Małpa, ptak i wiewiórka ścigają się na szczyt palmy kokosowej. Jak myślisz, kto pierwszy zerwie banana?" },
  { code: "VCRT5", text: "W różowym parterowym domu mieszkała różowa osoba, która posiadała różowego kota i różową rybkę, miała też różowy komputer, różowe krzesła, różowy stół, różowy telefon, a nawet różowy prysznic – wszystko było różowe! Jak myślisz, w jakim kolorze są schody na piętro?" },
  { code: "VCRT6", text: "Ile zwierząt każdego gatunku zabrał Mojżesz na swoją Arkę?" },
  { code: "VCRT7", text: "Wiatr wieje na zachód, a pociąg elektryczny jedzie na wschód. W którą stronę świata będzie unosił się dym z lokomotywy?" },
  { code: "VCRT8", text: "Jeśli miałbyś tylko jedną zapałkę i wszedłbyś do ciemnego pokoju, w którym znajdowałaby się tylko lampa naftowa, gazeta i drewno to co byś odpalił jako pierwsze?" },
  { code: "VCRT9", text: "Czy byłoby etyczne, gdyby mężczyzna poślubił siostrę wdowy po nim?" },
];

// Berlin Numeracy Test, paper version, PL translation approved 8.12.2026 (../materialy/kwestionariusze_PL.md)
const BNT_ITEMS = [
  { code: "BNT1", unit: "%", text: "W małym miasteczku na 1000 mieszkańców 500 śpiewa w chórze. Spośród 500 członków chóru 100 to mężczyźni. Spośród 500 mieszkańców, którzy nie śpiewają w chórze, 300 to mężczyźni. Jakie jest prawdopodobieństwo, że losowo wybrany mężczyzna śpiewa w chórze? Podaj wynik w procentach." },
  { code: "BNT2a", unit: "razy na 50 rzutów", text: "Wyobraź sobie, że rzucamy 50 razy pięciościenną kostką. Ile razy, średnio, na 50 rzutów kostka pokaże liczbę nieparzystą (1, 3 lub 5)?" },
  { code: "BNT2b", unit: "razy na 70 rzutów", text: "Wyobraź sobie, że rzucamy obciążoną kostką (6 ścian). Prawdopodobieństwo wyrzucenia szóstki jest dwa razy większe niż prawdopodobieństwo każdej z pozostałych liczb. Ile razy, średnio, na 70 rzutów kostka pokaże szóstkę?" },
  { code: "BNT3", unit: "%", text: "W lesie 20% grzybów jest czerwonych, 50% brązowych i 30% białych. Czerwony grzyb jest trujący z prawdopodobieństwem 20%. Grzyb, który nie jest czerwony, jest trujący z prawdopodobieństwem 5%. Jakie jest prawdopodobieństwo, że trujący grzyb w tym lesie jest czerwony? Podaj wynik w procentach." },
];
