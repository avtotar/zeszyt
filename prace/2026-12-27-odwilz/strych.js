// Siedem dziur kapie 24, 25, ... 30 razy na minutę, liczone od pełnej minuty zegara.
// Dlatego co pełną minutę spadają wszystkie naraz, a pomiędzy rozjeżdżają się we wzory.
// Poziom wody to liczba kropel od podstawienia, czysta funkcja czasu, więc nic nie trzeba symulować.
const RAZY = [24, 25, 26, 27, 28, 29, 30], N = 7;
const C = { niebo: "#cfe3ea", snieg: "#ffffff", dach: "#e2432a", dach2: "#b92f1c", sciana: "#f6c9c4", belka: "#d98f86", tusz: "#17336f", woda: "#2f7de0", podloga: "#e3a097", lisc: "#1f8a5b", bialy: "#fffaf5", zolty: "#ffc93c" };

// jednostki: dół w 0, góra ujemna; dno i brzeg to zakres wody; pol to pół szerokości lustra
const RZECZY = {
  garnek:  { en: "pot", pl: "garnek", material: "emalia", nuta: 3, ile: 150, dno: -5, brzeg: -58, pol: 44 },
  sloik:   { en: "jar", pl: "słoik", material: "szklo", nuta: 8, ile: 90, dno: -5, brzeg: -66, pol: 27 },
  wiadro:  { en: "bucket", pl: "wiadro", material: "blacha", nuta: 0, ile: 240, dno: -5, brzeg: -88, pol: 40 },
  szklanka:{ en: "tea glass", pl: "szklanka w koszyczku", material: "szklo", nuta: 10, ile: 60, dno: -7, brzeg: -58, pol: 18 },
  kalosz:  { en: "rubber boot", pl: "kalosz", material: "guma", nuta: 2, ile: 110, dno: -8, brzeg: -88, pol: 18 },
  kubek:   { en: "mug", pl: "kubek", material: "emalia", nuta: 7, ile: 70, dno: -4, brzeg: -44, pol: 24 },
  blacha:  { en: "cake tin", pl: "blacha do ciasta", material: "blacha", nuta: 5, ile: 100, dno: -3, brzeg: -26, pol: 50 },
  butelka: { en: "bottle", pl: "butelka", material: "butelka", nuta: 6, ile: 90, dno: -5, brzeg: -84, pol: 19 },
  kot:     { en: "cat", pl: "kot", material: "filc", nuta: 0, ile: 0, dno: -92, brzeg: -92, pol: 0 },
  kapelusz:{ en: "hat", pl: "kapelusz", material: "filc", nuta: 0, ile: 0, dno: -46, brzeg: -46, pol: 0 }
};
const KOLEJ = Object.keys(RZECZY);

const cv = document.getElementById("scena"), c = cv.getContext("2d");
const spokoj = matchMedia("(prefers-reduced-motion: reduce)");
const miejsca = RAZY.map((n, i) => ({ i, n, okres: 60000 / n, rzecz: null, od: 0, mokro: 0 }));
let W, H, s, podl, gora, kol = [], kalenica, okap, prawy, grubosc, okno, zegar, g;
let wskaznik = 0, podlania = 0, luki = [], bieg = null, ctx = null, wy = null, wyciszone = false;

const numer = (m, t) => Math.floor(t / m.okres + 1e-7);         // ile kropel spadło od początku epoki
const kropel = (m, t) => Math.max(0, numer(m, t) - numer(m, m.od));
const poziom = (r, k) => r.ile ? Math.min(1, k / r.ile) : 0;
const lustro = (m, t) => { if (!m.rzecz) return 0; const r = RZECZY[m.rzecz]; return r.dno + (r.brzeg - r.dno) * poziom(r, kropel(m, t)); };
const spod = x => x < kalenica.x ? okap + (kalenica.y - okap) * x / kalenica.x : kalenica.y + (prawy - kalenica.y) * (x - kalenica.x) / (W - kalenica.x);

function uklad() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(3, devicePixelRatio || 1), hd = document.querySelector("header").getBoundingClientRect();
  W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const waski = W <= 640, bok = waski ? 6 : W * .035, kr = (W - 2 * bok) / N;
  s = Math.min(1.3, kr / (waski ? 108 : 118), H / 560);
  grubosc = waski ? 20 : Math.min(34, H * .05);
  podl = H - (H < 520 ? 52 : 84); gora = podl - 26 * Math.max(.6, s);
  kalenica = { x: W * .7, y: waski ? hd.bottom - r.top + grubosc * 2 + 22 : H * .06 + grubosc * 1.7 };
  okap = waski ? kalenica.y + 120 : Math.max(H * .56, hd.bottom - r.top + grubosc * 2);
  prawy = kalenica.y + (waski ? 60 : H * .21);
  kol = miejsca.map((m, i) => bok + kr * (i + .5));
  const naj = Math.max(...kol.map(x => podl - spod(x))); g = 2 * naj / .75 ** 2;   // najdłuższy lot 0,75 s
  const os = waski ? 1.05 : Math.min(1.35, H / 640);
  const mid = (kalenica.y + gora) / 2;
  okno = { x: waski ? W * .7 : (kol[4] + kol[5]) / 2, y: waski ? mid - 8 : H * .42, s: os };
  zegar = { x: waski ? W * .27 : (kol[3] + kol[2]) / 2 + 6, y: waski ? mid - 8 : H * .47, r: 40 * os };
  miejsca.forEach((m, i) => Object.assign(m.guzik.style, { left: kol[i] - kr / 2 + "px", width: kr + "px", top: spod(kol[i]) + "px", height: podl + 14 - spod(kol[i]) + "px" }));
}

// ---- podstawianie
function stuk(m) {
  dzwiekStart();
  const t = Date.now(), byla = m.rzecz;
  if (byla) {
    const k = kropel(m, t), r = RZECZY[byla];
    if (r.ile && k > 3) luki.push({ x: kol[m.i], y: podl + lustro(m, t) * s, t: performance.now(), sila: .35 + poziom(r, k) });
    if (r.ile && k > r.ile) m.mokro = Math.min(60, m.mokro + k - r.ile);
  } else m.mokro = Math.min(60, m.mokro + kropel(m, t));
  let co;
  do { co = KOLEJ[wskaznik++ % KOLEJ.length]; } while (miejsca.some(q => q.rzecz === co) || (co === "kot" && bieg));
  m.rzecz = co; m.od = t; m.wstaw = performance.now();
  podpisy();
}
function podpisy() {
  miejsca.forEach((m, i) => {
    const r = m.rzecz && RZECZY[m.rzecz];
    m.guzik.setAttribute("aria-label", Jezyk.t(`Hole ${i + 1}: ${r ? r.en : "nothing under it"}`, `Dziura ${i + 1}: ${r ? r.pl : "nic pod nią nie stoi"}`));
  });
  document.getElementById("glos").textContent = !gra() ? Jezyk.t("Sound on", "Włącz dźwięk") : Jezyk.t("Sound off", "Wycisz");
}
miejsca.forEach(m => {
  m.guzik = document.createElement("button"); m.guzik.type = "button"; m.od = Date.now();
  m.guzik.addEventListener("click", () => stuk(m));
  document.getElementById("dziury").append(m.guzik);
});
document.getElementById("glos").addEventListener("click", () => {
  wyciszone = gra(); dzwiekStart();
  if (wy) wy.gain.setTargetAtTime(wyciszone ? 0 : 1, ctx.currentTime, .02);
  podpisy();
});
document.addEventListener("jezyk", () => { podpisy(); uklad(); });

// Przeglądarka nie puszcza dźwięku przed pierwszym dotknięciem strony. Dlatego przycisk mówi,
// co naprawdę słychać, a dźwięk rusza od stuknięcia gdziekolwiek.
function gra() { return !!ctx && ctx.state === "running" && !wyciszone; }
for (const co of ["pointerup", "click", "keydown"]) document.addEventListener(co, e => {
  if (!wyciszone && !gra() && !(e.target.closest && e.target.closest("#glos"))) dzwiekStart();
});

// ---- dźwięk: krople planowane z małym wyprzedzeniem, wspólny zegar z obrazem
function dzwiekStart() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) { ctx = new AC(); wy = Dzwiek.wyjscie(ctx); ctx.onstatechange = podpisy; setInterval(planuj, 30); }
  if (ctx.state !== "running") ctx.resume();
}
function glosKropli(m, t) {          // co zagra kropla spadająca w chwili t
  const pan = (m.i - 3) / 5;
  if (!m.rzecz) return { f: 190 + m.i * 14, material: "deska", pan, sila: .55 };
  const r = RZECZY[m.rzecz], p = poziom(r, kropel(m, t));
  if (!r.ile) return { f: 110, material: "filc", pan };
  return { f: Dzwiek.ton(r.nuta + Math.min(5, Math.floor(p * 6))), material: r.material, pan, sila: p >= 1 ? .6 : 1 };
}
function planuj() {
  if (!ctx || ctx.state !== "running") return;
  const t = Date.now(), zapas = document.hidden ? 1500 : 110;
  for (const m of miejsca) {
    const do_ = numer(m, t + zapas);
    if (m.zagrana === undefined || m.zagrana < numer(m, t) - 1) m.zagrana = numer(m, t);
    while (m.zagrana < do_) {
      const kiedy = ++m.zagrana * m.okres;
      if (kiedy > t - 40) Dzwiek.kap(ctx, wy, ctx.currentTime + Math.max(0, kiedy - t) / 1000, glosKropli(m, kiedy + 1));
    }
  }
}

// ---- rysowanie
const linia = (...p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); };
const kolo = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
const elipsa = (x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); };
function kropla(x, y, r, dl) {       // y to spód
  c.beginPath(); c.arc(x, y - r, r, -.3, Math.PI + .3);
  c.quadraticCurveTo(x - r * .5, y - r * 1.9, x, y - r - dl); c.quadraticCurveTo(x + r * .5, y - r * 1.9, x + r * .955, y - r * 1.3);
  c.closePath(); c.fill();
}
const KSZTALT = {
  garnek() { c.beginPath(); c.moveTo(-46, -62); c.lineTo(-46, -12); c.quadraticCurveTo(-46, 0, -34, 0); c.lineTo(34, 0); c.quadraticCurveTo(46, 0, 46, -12); c.lineTo(46, -62); c.closePath(); },
  sloik() { c.beginPath(); c.moveTo(-23, -80); c.lineTo(-23, -72); c.quadraticCurveTo(-30, -68, -30, -58); c.lineTo(-30, -8); c.quadraticCurveTo(-30, 0, -22, 0); c.lineTo(22, 0); c.quadraticCurveTo(30, 0, 30, -8); c.lineTo(30, -58); c.quadraticCurveTo(30, -68, 23, -72); c.lineTo(23, -80); c.closePath(); },
  wiadro() { linia([-48, -92], [-35, 0], [35, 0], [48, -92]); c.closePath(); },
  szklanka() { linia([-21, -64], [-18, 0], [18, 0], [21, -64]); c.closePath(); },
  kalosz() { c.beginPath(); c.moveTo(-20, -92); c.lineTo(-20, 0); c.lineTo(38, 0); c.quadraticCurveTo(46, -26, 20, -32); c.lineTo(20, -92); c.closePath(); },
  kubek() { c.beginPath(); c.moveTo(-25, -47); c.lineTo(-25, -6); c.quadraticCurveTo(-25, 0, -19, 0); c.lineTo(19, 0); c.quadraticCurveTo(25, 0, 25, -6); c.lineTo(25, -47); c.closePath(); },
  blacha() { linia([-55, -28], [-46, 0], [46, 0], [55, -28]); c.closePath(); },
  butelka() { c.beginPath(); c.moveTo(-9, -104); c.lineTo(-9, -80); c.quadraticCurveTo(-22, -68, -22, -54); c.lineTo(-22, -5); c.quadraticCurveTo(-22, 0, -17, 0); c.lineTo(17, 0); c.quadraticCurveTo(22, 0, 22, -5); c.lineTo(22, -54); c.quadraticCurveTo(22, -68, 9, -80); c.lineTo(9, -104); c.closePath(); }
};
const KOLOR = { garnek: C.bialy, sloik: "#ffffff88", wiadro: "#aebfca", szklanka: "#ffffff88", kalosz: C.zolty, kubek: C.dach, blacha: "#8fa3b3", butelka: "#7cc7a088" };
function rzecz(nazwa, p, fala) {
  c.lineWidth = 3; c.strokeStyle = C.tusz; c.lineJoin = c.lineCap = "round";
  if (nazwa === "kot") return kotSiedzi(p > 0);
  if (nazwa === "kapelusz") {
    c.fillStyle = C.tusz; elipsa(0, -6, 46, 7); c.fill();
    c.beginPath(); c.moveTo(-27, -7); c.lineTo(-24, -40); c.quadraticCurveTo(-12, -50, 0, -45); c.quadraticCurveTo(12, -50, 24, -40); c.lineTo(27, -7); c.closePath(); c.fill();
    c.fillStyle = C.dach; linia([-26.5, -10], [-25.5, -19], [25.5, -19], [26.5, -10]); c.fill(); return;
  }
  const r = RZECZY[nazwa];
  if (nazwa === "garnek") for (const z of [-1, 1]) { c.beginPath(); c.arc(z * 46, -44, 9, 0, 7); c.stroke(); }
  if (nazwa === "kubek") { c.beginPath(); c.arc(26, -25, 12, -1.5, 1.5); c.lineWidth = 6; c.stroke(); c.lineWidth = 3; }
  if (nazwa === "wiadro") { c.beginPath(); c.moveTo(-47, -86); c.quadraticCurveTo(0, -30, 47, -86); }
  KSZTALT[nazwa](); c.fillStyle = KOLOR[nazwa]; c.fill();
  if (nazwa === "garnek") { c.fillStyle = C.dach; for (const x of [-26, 0, 26]) { kolo(x, -30, 6); c.fill(); } }
  c.save(); KSZTALT[nazwa](); c.clip();
  if (p > 0) {
    const y = r.dno + (r.brzeg - r.dno) * p;
    c.fillStyle = C.woda; c.globalAlpha = .82;
    c.beginPath(); c.moveTo(-70, 5); for (let x = -70; x <= 70; x += 5) c.lineTo(x, y + Math.sin(x * .25) * fala * 2.4); c.lineTo(70, 5); c.fill();
    c.globalAlpha = 1;
  }
  c.restore();
  if (nazwa === "wiadro") { c.beginPath(); c.moveTo(-46, -84); c.quadraticCurveTo(0, -26, 46, -84); c.lineWidth = 2.5; c.stroke(); c.lineWidth = 3; linia([-39, -30], [39, -30]); c.stroke(); }
  if (nazwa === "szklanka") {
    linia([-19.5, -34], [19.5, -34]); c.stroke(); linia([-19, -34], [-9, -4], [0, -34], [9, -4], [19, -34]); c.lineWidth = 2; c.stroke(); c.lineWidth = 3;
    c.beginPath(); c.arc(21, -20, 10, -1.4, 1.4); c.stroke();
  }
  if (nazwa === "kalosz") { linia([-20, -5], [40, -5]); c.lineWidth = 5; c.stroke(); c.lineWidth = 3; }
  KSZTALT[nazwa](); c.stroke();
}
function kotSiedzi(zly) {
  c.fillStyle = C.tusz;
  c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-32, -44, -10, -60); c.lineTo(12, -60); c.quadraticCurveTo(30, -40, 26, 0); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(22, -5); c.quadraticCurveTo(52, -4, 46, -34); c.strokeStyle = C.tusz; c.lineWidth = 9; c.stroke();
  elipsa(0, -70, 23, 19); c.fill();
  const u = zly ? [[-20, -76], [-37, -80], [-14, -87]] : [[-21, -74], [-20, -99], [-5, -87]];
  for (const z of [1, -1]) { linia(...u.map(([x, y]) => [x * z, y])); c.fill(); }
  if (zly) { c.fillStyle = C.zolty; for (const z of [-1, 1]) { c.beginPath(); c.arc(z * 9, -71, 5.5, 0, Math.PI); c.fill(); } }
  else { c.strokeStyle = C.zolty; c.lineWidth = 2.5; for (const z of [-1, 1]) { c.beginPath(); c.arc(z * 9, -73, 4.5, .3, 2.8); c.stroke(); } }
}
function kotBiegnie(x, t) {
  c.save(); c.translate(x, podl); c.scale(s, s); c.translate(0, -Math.abs(Math.sin(t * 11)) * 9);
  c.fillStyle = c.strokeStyle = C.tusz; c.lineCap = "round"; c.lineWidth = 8;
  for (const [px, f] of [[-26, 0], [-18, 1.2], [22, 3], [30, 4.2]]) { linia([px, -26], [px + Math.sin(t * 22 + f) * 17, -3]); c.stroke(); }
  elipsa(0, -34, 39, 15); c.fill();
  c.beginPath(); c.moveTo(-34, -38); c.quadraticCurveTo(-56, -44, -66, -66); c.stroke();
  elipsa(42, -48, 17, 14); c.fill(); linia([30, -54], [22, -68], [42, -60]); c.fill(); linia([42, -58], [40, -72], [54, -56]); c.fill();
  c.restore();
}

const los = (i, k = 1) => { const x = Math.sin(i * 127.1 * k + 11.7) * 43758.5; return x - Math.floor(x); };
function dom(t) {
  c.fillStyle = C.niebo; c.fillRect(0, 0, W, H);
  c.fillStyle = C.sciana; linia([0, okap], [kalenica.x, kalenica.y], [W, prawy], [W, gora], [0, gora]); c.fill();
  // krokwie na ścianie szczytowej
  c.strokeStyle = C.belka; c.lineWidth = Math.max(5, 11 * s); c.lineCap = "butt";
  linia([kalenica.x, kalenica.y], [kalenica.x, gora]); c.stroke();
  linia([0, okap + 9], [kalenica.x, kalenica.y + 9], [W, prawy + 9]); c.lineJoin = "miter"; c.stroke();
  // śnieg, potem dachówki
  const ds = grubosc;
  c.fillStyle = C.snieg; c.beginPath(); c.moveTo(0, okap - ds);
  for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, spod(x) - ds - ds * (.62 + .2 * Math.sin(x / W * 19) + .13 * Math.sin(x / W * 43 + 1)));
  c.lineTo(W, prawy - ds); c.lineTo(kalenica.x, kalenica.y - ds); c.fill();
  c.fillStyle = C.dach; linia([0, okap - ds], [kalenica.x, kalenica.y - ds], [W, prawy - ds], [W, prawy], [kalenica.x, kalenica.y], [0, okap]); c.fill();
  c.strokeStyle = C.dach2; c.lineWidth = 2.5;
  const kr = Math.max(16, ds * .95);
  for (let x = kalenica.x % kr; x < W; x += kr) { linia([x, spod(x) - ds], [x + (x < kalenica.x ? -5 : 5), spod(x) - ds * .45], [x, spod(x)]); c.stroke(); }
  c.fillStyle = C.podloga; c.fillRect(0, gora, W, H - gora);
  c.strokeStyle = C.belka; c.lineWidth = 2; linia([0, gora + 1], [W, gora + 1]); c.stroke(); linia([0, podl + 14], [W, podl + 14]); c.stroke();
}
function sprzety(t) {
  // okno
  c.save(); c.translate(okno.x, okno.y); c.scale(okno.s, okno.s);
  c.fillStyle = C.bialy; c.fillRect(-52, -62, 104, 124); c.fillStyle = C.niebo; c.fillRect(-44, -54, 88, 108);
  c.fillStyle = C.snieg; c.beginPath(); c.moveTo(-44, 34); c.quadraticCurveTo(-10, 14, 44, 30); c.lineTo(44, 54); c.lineTo(-44, 54); c.fill();
  c.fillStyle = C.bialy; c.fillRect(-3, -56, 6, 112); c.fillRect(-46, -14, 92, 6); c.fillRect(-60, 58, 120, 10);
  // roślina: liść za każde podlanie, od ósmego kwiaty
  c.translate(20, 58); c.strokeStyle = C.lisc; c.fillStyle = C.lisc; c.lineCap = "round"; c.lineWidth = 3;
  const wys = 16 + Math.min(12, podlania) * 5, giecie = y => Math.sin(y / 22) * 4;
  c.beginPath(); for (let y = 0; y <= wys; y += 3) c.lineTo(giecie(y), -20 - y); c.stroke();
  for (let i = 0; i < Math.min(12, podlania + 1); i++) {
    const y = 10 + i * 5, z = i % 2 ? 1 : -1;
    c.save(); c.translate(giecie(y), -20 - y); c.rotate(z * (1.05 - i * .03)); elipsa(0, -11, 4.5, 11); c.fill(); c.restore();
  }
  for (let i = 0; i < Math.min(4, podlania - 7); i++) {
    const x = [0, -13, 12, -3][i], y = -22 - wys + [0, 14, 22, 38][i];
    c.fillStyle = C.dach; for (let k = 0; k < 5; k++) { kolo(x + Math.cos(k * 1.257) * 5, y + Math.sin(k * 1.257) * 5, 4); c.fill(); }
    c.fillStyle = C.zolty; kolo(x, y, 3); c.fill();
  }
  c.fillStyle = C.tusz; linia([-15, -22], [15, -22], [11, 0], [-11, 0]); c.fill();
  c.restore();
  // zegar
  const d = new Date(t), sek = d.getSeconds() + d.getMilliseconds() / 1000, min = d.getMinutes() + sek / 60, r = zegar.r;
  c.save(); c.translate(zegar.x, zegar.y);
  c.fillStyle = C.bialy; c.strokeStyle = C.tusz; c.lineWidth = r * .1; kolo(0, 0, r); c.fill(); c.stroke();
  c.lineCap = "round";
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.lineWidth = i % 3 ? r * .035 : r * .08; linia([Math.sin(a) * r * .74, -Math.cos(a) * r * .74], [Math.sin(a) * r * .84, -Math.cos(a) * r * .84]); c.stroke(); }
  const wsk = (a, dl, gr, k) => { c.strokeStyle = k; c.lineWidth = r * gr; linia([-Math.sin(a) * r * .12, Math.cos(a) * r * .12], [Math.sin(a) * r * dl, -Math.cos(a) * r * dl]); c.stroke(); };
  wsk((d.getHours() % 12 + min / 60) * Math.PI / 6, .45, .1, C.tusz); wsk(min * Math.PI / 30, .66, .07, C.tusz); wsk(sek * Math.PI / 30, .76, .04, C.dach);
  c.fillStyle = C.dach; kolo(0, 0, r * .07); c.fill();
  c.restore();
}
function kapanie(m, t, tp) {
  const x = kol[m.i], y0 = spod(x) + 2, n = numer(m, t), minelo = t - n * m.okres;
  if (m.rzecz === "kot" && kropel(m, t) >= 2) {            // dwie krople to o jedną za dużo
    bieg = { x, t: tp }; m.rzecz = null; m.od = t; podpisy();
  }
  // kałuża
  const r = m.rzecz && RZECZY[m.rzecz], k = kropel(m, t);
  const mokro = Math.min(60, m.mokro + (!r ? k : r.ile ? Math.max(0, k - r.ile) : 0));
  if (r && !(r.ile && k > r.ile)) m.mokro = Math.max(0, m.mokro - .02);
  if (mokro > .5) { c.fillStyle = C.woda; elipsa(x, podl + 4 * s, (14 + 42 * Math.sqrt(mokro / 60)) * s, (3 + 7 * Math.sqrt(mokro / 60)) * s); c.fill(); }
  // rzecz
  const y = podl + lustro(m, t) * s, bryzg = minelo / 260;
  if (r) {
    const a = Math.min(1, (tp - m.wstaw) / 180), sk = spokoj.matches || k < 1 ? 0 : Math.sin(Math.min(1, minelo / 150) * Math.PI) * 3;
    c.save(); c.translate(x, podl - (1 - a) * (1 - a) * 50 * s - sk * s); c.scale(s, s);
    rzecz(m.rzecz, r.ile ? poziom(r, k) : k, k ? Math.max(0, 1 - minelo / 900) * Math.cos(minelo / 45) : 0);
    c.restore();
  }
  c.fillStyle = C.woda;
  if (bryzg < 1 && (k > 0)) for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) / 1.5, w = r && r.pol ? Math.min(16, r.pol * .8) : 22;
    kolo(x + z * w * s * bryzg, y - Math.sin(bryzg * Math.PI) * (16 + 6 * (i % 2)) * s, 2.6 * Math.max(.7, s) * (1 - bryzg * .5)); c.fill();
  }
  // kropla puchnie u dziury, odrywa się tak, żeby trafić w lustro dokładnie na czas
  const lot = 1000 * Math.sqrt(2 * Math.max(10, y - y0) / g), zostalo = (n + 1) * m.okres - t, R = 8.5 * Math.max(.62, Math.min(1, s));
  c.fillStyle = C.tusz; elipsa(x, y0 - 1, R * 1.5, R * .55); c.fill();
  c.fillStyle = C.woda;
  if (zostalo < lot) { const u = (lot - zostalo) / 1000; kropla(x, Math.min(y, y0 + R * 2.6 + g * u * u / 2), R, R * (1.6 + u * 1.5)); }
  const ros = zostalo < lot ? (lot - zostalo) / m.okres : (m.okres - zostalo + lot) / m.okres;
  const q = Math.min(1, ros); kropla(x, y0 + R * (.5 + 2.1 * q * q), R * (.25 + .75 * q), R * (.4 + 1.2 * q));
}
function lanie(tp) {
  luki = luki.filter(l => {
    const u = (tp - l.t) / 750; if (u >= 1.25) { podlania++; return false; }
    const cx = okno.x + 20 * okno.s, cy = okno.y + 34 * okno.s;
    c.fillStyle = C.woda;
    for (let i = 0; i < 12; i++) {
      const v = u - i * .022; if (v < 0 || v > 1) continue;
      kolo(l.x + (cx - l.x) * v + (los(i) - .5) * 12 * s, l.y + (cy - l.y) * v - Math.sin(v * Math.PI) * 110 * Math.max(.6, s) + (los(i, 2) - .5) * 12 * s, (3 + 7 * los(i, 3)) * l.sila * Math.max(.6, s)); c.fill();
    }
    return true;
  });
}
function klatka(tp) {
  const t = Date.now();
  dom(t); sprzety(t);
  for (const m of miejsca) kapanie(m, t, tp);
  lanie(tp);
  if (bieg) { const u = (tp - bieg.t) / 1000, x = bieg.x + u * Math.max(420, W * .7); if (x > W + 90) bieg = null; else kotBiegnie(x, u); }
  requestAnimationFrame(klatka);
}
dzwiekStart();                       // kto wszedł z galerii, zwykle usłyszy od razu
podpisy(); uklad();
addEventListener("resize", uklad);
if (document.fonts) document.fonts.ready.then(uklad);
requestAnimationFrame(klatka);
