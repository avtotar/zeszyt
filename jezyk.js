// Przełącznik EN / PL dla galerii i prac. Zawsze zaczyna po angielsku, polski jest z wyboru widza.
//
// W HTML pisz po angielsku, a polską wersję daj w atrybucie:
//   <p data-pl="Tekst">Text</p>             tylko dla elementów z samym tekstem
//   <img alt="Text" data-pl-alt="Tekst">    tak samo data-pl-aria-label
//   <button data-jezyk type="button"></button>   przycisk, napis dostaje sam
// W skrypcie: Jezyk.t("Text", "Tekst"), a po zmianie języka przychodzi zdarzenie "jezyk" na document.
// Wczytaj na końcu <body>, przed skryptami pracy: <script src="../../jezyk.js"></script>
const Jezyk = (() => {
  const KLUCZ = "zeszyt-jezyk", ATRYBUTY = ["alt", "aria-label"], en = new Map();
  let teraz = "en";
  try { if (localStorage.getItem(KLUCZ) === "pl") teraz = "pl"; } catch (e) {}
  const pamietaj = (el, co, wartosc) => {
    if (!en.has(el)) en.set(el, {});
    const z = en.get(el);
    if (!(co in z)) z[co] = wartosc;
    return z[co];
  };
  function pokaz() {
    const pl = teraz === "pl";
    document.documentElement.lang = teraz;
    document.querySelectorAll("[data-pl]").forEach(el => {
      const po = pamietaj(el, "tekst", el.textContent);
      el.textContent = pl ? el.dataset.pl : po;
    });
    for (const a of ATRYBUTY) document.querySelectorAll(`[data-pl-${a}]`).forEach(el => {
      const po = pamietaj(el, a, el.getAttribute(a));
      el.setAttribute(a, pl ? el.getAttribute("data-pl-" + a) : po);
    });
    document.querySelectorAll("[data-jezyk]").forEach(el => {
      el.textContent = pl ? "English" : "Polski";
      el.lang = pl ? "en" : "pl";
    });
  }
  function ustaw(j) {
    teraz = j;
    try { localStorage.setItem(KLUCZ, j); } catch (e) {}
    pokaz();
    document.dispatchEvent(new Event("jezyk"));
  }
  document.addEventListener("click", e => {
    if (e.target.closest && e.target.closest("[data-jezyk]")) ustaw(teraz === "pl" ? "en" : "pl");
  });
  pokaz();
  return { t: (po, pl) => teraz === "pl" ? pl : po, get teraz() { return teraz; }, ustaw };
})();
