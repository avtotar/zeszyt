const $ = id => document.getElementById(id);
const plotno = $("scena"), g = plotno.getContext("2d");
const spokojnie = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TAU = Math.PI * 2;

/* ---------- kalendarz ---------- */
const teraz0 = new Date();
const dzis = Date.UTC(teraz0.getFullYear(), teraz0.getMonth(), teraz0.getDate());
const start0 = Slonce.najkrotszy(dzis);
const MIES = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const nazwa = d => { const x = new Date(d); return x.getUTCDate() + " " + Jezyk.t(MONTHS, MIES)[x.getUTCMonth()]; };
const odmiana = (n, a, b, c) => n === 1 ? a : (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14)) ? b : c;
function slownie(s) {
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), k = s % 60, w = [];
  if (Jezyk.teraz === "en") {
    const ile = (n, co) => n + " " + co + (n === 1 ? "" : "s");
    if (h) w.push(ile(h, "hour"));
    if (m) w.push(ile(m, "minute"));
    if (k && !h) w.push(ile(k, "second"));
    return w.join(" and ");
  }
  if (h) w.push(h + " " + odmiana(h, "godzinę", "godziny", "godzin"));
  if (m) w.push(m + " " + odmiana(m, "minutę", "minuty", "minut"));
  if (k && !h) w.push(k + " " + odmiana(k, "sekundę", "sekundy", "sekund"));
  return w.join(" i ");
}

/* ---------- skok ---------- */
const PRZYSIAD = 1.3, LAD = 0.7;
let dzien = dzis, trwa = 0;          // trwa: długość skoku w sekundach
let skok = null;                     // { od: ms, z: strona startu (-1 lewa, 1 prawa) }
let strona = -1, noc = 0, slonce = 0, faza = "";

const KLUCZ = "barani-skok";
const zapisz = () => { try { skok ? localStorage.setItem(KLUCZ, JSON.stringify({ dzien, ...skok })) : localStorage.removeItem(KLUCZ); } catch (e) {} };

function ustawDzien(d) {
  dzien = d;
  trwa = Math.max(0, Math.round(Slonce.dlugosc(d) - Slonce.dlugosc(start0)));
  $("suwak").value = Math.round((d - start0) / Slonce.DOBA);
  $("dzien").textContent = nazwa(d);
  $("suwak").setAttribute("aria-valuetext", nazwa(d));
  $("dzis").hidden = d === dzis;
  faza = "";
}
function opisz(f) {
  if (f === faza) return;
  faza = f;
  requestAnimationFrame(() => { const n = document.querySelector('header'); tekst = [n.offsetWidth + 6, n.offsetHeight + 8]; });
  const p = $("opis"), b = $("hop");
  b.disabled = f === "leci" || !trwa;
  b.textContent = f === "leci" ? Jezyk.t("In the air", "Leci") : f === "noc" ? Jezyk.t("Back again", "Z powrotem") : "Hop";
  const mowia = "In Poland they say that by New Year the day has grown by a ram's leap. On " + nazwa(dzien);
  if (d0()) p.textContent = Jezyk.t(mowia + " it hasn't grown at all yet, this is the shortest day. The ram stays put.", "Mówi się, że na Nowy Rok przybywa dnia na barani skok. " + nazwa(dzien) + " nie przybyło jeszcze nic, to najkrótszy dzień. Baran stoi.");
  else if (f === "leci") {
    const k = new Date(skok.od + (PRZYSIAD + trwa) * 1000);
    p.textContent = Jezyk.t("It lands at ", "Wyląduje o ") + k.toLocaleTimeString(Jezyk.t("en-GB", "pl-PL"), trwa < 3600 ? {} : { hour: "2-digit", minute: "2-digit" }) + "." + (trwa > 600 ? Jezyk.t(" You can close the page, it will fly on.", " Możesz zamknąć stronę, poleci dalej.") : "");
  }
  else if (f === "noc") p.textContent = Jezyk.t("That's all. " + slownie(trwa) + " longer than on the shortest day.", "I tyle. O " + slownie(trwa) + " dłużej niż w najkrótszy dzień.");
  else p.textContent = Jezyk.t(mowia + " the day is " + slownie(trwa) + " longer than the shortest day of winter. The leap will last just as long.", "Mówi się, że na Nowy Rok przybywa dnia na barani skok. " + nazwa(dzien) + " dzień jest o " + slownie(trwa) + " dłuższy niż najkrótszy dzień zimy. Tyle potrwa skok.");
}
const d0 = () => !trwa;

/* ---------- kolory i pory roku ---------- */
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { a = typeof a === "string" ? hex(a) : a; b = typeof b === "string" ? hex(b) : b; return a.map((v, i) => v + (b[i] - v) * t); };
const rgb = c => `rgb(${c.map(Math.round).join()})`;
const kl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const gladko = x => { x = kl(x); return x * x * (3 - 2 * x); };
// miesiąc 0..12 -> ziemia, dalsze wzgórze, liście, ile liści, śnieg
const PORY = [
  [0.5, "#c9cfec", "#9aa0d2", "#5b7a3e", 0, 1], [2.0, "#c4c8e4", "#9599c6", "#5b7a3e", 0, .9],
  [2.7, "#a89a6c", "#85799a", "#7d9a45", .05, 0], [3.7, "#8fa850", "#6f8268", "#8fb04a", .55, 0],
  [5.2, "#7c9c43", "#5f7a5c", "#47722f", 1, 0], [7.2, "#c2a24a", "#93885a", "#4d6d2d", 1, 0],
  [9.0, "#a5924e", "#857663", "#b9862c", .95, 0], [10.2, "#8f7a50", "#746479", "#b4541f", .5, 0],
  [11.0, "#8d8272", "#756c8c", "#8a4a22", 0, 0], [11.5, "#bcc1df", "#9196c5", "#5b7a3e", 0, .9], [12.5, "#c9cfec", "#9aa0d2", "#5b7a3e", 0, 1]];
function pora() {
  const x = new Date(dzien); let m = x.getUTCMonth() + (x.getUTCDate() - 1) / 30.5;
  if (m < .5) m += 12;
  let i = 0; while (PORY[i + 1][0] < m) i++;
  const a = PORY[i], b = PORY[i + 1], t = (m - a[0]) / (b[0] - a[0]);
  return { ziemia: mix(a[1], b[1], t), dal: mix(a[2], b[2], t), lisc: mix(a[3], b[3], t), ile: a[4] + (b[4] - a[4]) * t, snieg: a[5] + (b[5] - a[5]) * t };
}

/* ---------- układ ---------- */
let W, H, s, ZIEMIA, d, tekst = [0, 0];
function rozmiar() {
  d = Math.min(2.5, devicePixelRatio || 1);
  W = plotno.clientWidth; H = plotno.clientHeight;
  plotno.width = W * d; plotno.height = H * d;
  const panel = document.querySelector(".dol").offsetHeight;
  s = Math.min(W / 450, (H - panel - 110) / 330);
  ZIEMIA = H - panel - 46 * Math.min(1, s);
}
// płatki i gwiazdy omijają napis, bo udawały kropki nad literami
const podTekstem = (x, y) => x * s + W / 2 < tekst[0] && y * s + ZIEMIA < tekst[1];
const los = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- rysunek ---------- */
const kolo = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const elipsa = (x, y, a, b, k = 0) => { g.beginPath(); g.ellipse(x, y, a, b, k, 0, TAU); g.fill(); };
function spirala(x, y, r, obr, od, kier = 1) {
  g.beginPath();
  for (let i = 0; i <= 40; i++) { const t = i / 40, a = od + kier * t * obr * TAU, q = r * (1 - t * .88); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.stroke();
}

const NIEBO = ["#ffd98a", "#fbb75c", "#f28d4f", "#dd6258", "#ad4568", "#75366f", "#472b66", "#2b2352"];
const NOC = ["#3d3f86", "#353778", "#2e306b", "#28295f", "#232354", "#1f1e4a", "#1b1a41", "#171639"];
function niebo(ys) {
  g.fillStyle = rgb(mix(NIEBO[7], NOC[7], noc)); g.fillRect(-2000, -2000, 4000, 4000);
  for (let i = 6; i >= 0; i--) {
    g.fillStyle = rgb(mix(NIEBO[i], NOC[i], noc));
    kolo(0, ys, 84 + (i + 1) * 28);
  }
  if (noc > .02) for (let i = 0; i < 90; i++) {
    g.globalAlpha = noc * (.35 + .65 * los(i + 500)) * (spokojnie ? 1 : .75 + .25 * Math.sin(czas * 1.7 + i * 2.1));
    g.fillStyle = "#fff3dc"; const x = (los(i) - .5) * 1100, y = -90 - los(i + 200) * 620; if (!podTekstem(x, y)) kolo(x, y, .7 + los(i + 300) * 1.1);
  }
  g.globalAlpha = 1;
  g.fillStyle = rgb(mix("#fff0bd", "#ffb469", kl((ys + 150) / 190))); kolo(0, ys, 82);
}
function drzewo(x, y, h, P, z) {
  const pien = rgb(mix("#3a2747", "#15143a", noc));
  if (P.ile > .03) {
    g.fillStyle = rgb(mix(P.lisc, "#1d2150", noc * .8 + .12));
    for (let i = 0; i < 16; i++) { const a = i * 2.4, q = Math.sqrt(i / 16) * h * .36; kolo(x + Math.cos(a) * q * 1.1, y - h * .74 + Math.sin(a) * q * .85, h * (.1 + .05 * los(z + i)) * Math.sqrt(P.ile)); }
  }
  g.strokeStyle = pien; g.lineCap = "round";
  const galaz = (x, y, a, l, w, n) => {
    const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l;
    g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke();
    if (n) { galaz(X, Y, a - .35 - los(z + n * 3) * .3, l * .72, w * .66, n - 1); galaz(X, Y, a + .3 + los(z + n * 5) * .35, l * .7, w * .66, n - 1); }
  };
  galaz(x, y, -Math.PI / 2, h * .33, h * .045, 5);
}
function wzgorze(y, amp, faz, kol) {
  g.fillStyle = kol; g.beginPath(); g.moveTo(-1500, 600);
  for (let x = -1500; x <= 1500; x += 15) g.lineTo(x, y + Math.sin(x * .0062 + faz) * amp + Math.sin(x * .013 + faz * 2) * amp * .35);
  g.lineTo(1500, 600); g.fill();
}
function chata(x, y, P) {
  g.fillStyle = rgb(mix("#5a3355", "#191840", noc)); g.fillRect(x - 24, y - 20, 48, 24);
  g.fillStyle = P.snieg > .4 ? rgb(mix(P.ziemia, "#4a4f92", .1 + noc * .8)) : rgb(mix("#8a5a3c", "#24234f", noc));
  g.beginPath(); g.moveTo(x - 31, y - 18); g.lineTo(x - 15, y - 42); g.lineTo(x + 15, y - 42); g.lineTo(x + 31, y - 18); g.fill();
  g.fillStyle = rgb(mix("#5a3355", "#191840", noc)); g.fillRect(x + 6, y - 50, 7, 12);
  g.fillStyle = rgb(mix("#7d4a5c", "#ffd263", gladko(noc * 1.6 - .3)));
  g.fillRect(x - 15, y - 13, 9, 9); g.fillRect(x + 5, y - 13, 9, 9);
  // dym leci w zwykłym tempie
  g.fillStyle = rgb(mix("#e9b7a4", "#55579a", noc));
  for (let i = 0; i < 6; i++) { const t = ((spokojnie ? 2 : czas) * .16 + i / 6) % 1; g.globalAlpha = .55 * (1 - t); kolo(x + 10 + t * 26 + Math.sin(t * 7) * 3, y - 53 - t * 46, 2.5 + t * 7); }
  g.globalAlpha = 1;
}
function plot(P) {
  const k = rgb(mix("#7b3f4c", "#24224f", noc)), k2 = rgb(mix("#5d2f47", "#1b1a42", noc));
  g.fillStyle = k2; g.fillRect(-42, -44, 84, 6); g.fillRect(-42, -19, 84, 6);
  for (let i = 0; i < 6; i++) {
    const x = -39 + i * 14, h = 60 + (los(i + 40) - .5) * 7;
    g.fillStyle = k; g.beginPath(); g.moveTo(x, 3); g.lineTo(x, -h); g.lineTo(x + 4.5, -h - 6); g.lineTo(x + 9, -h); g.lineTo(x + 9, 3); g.fill();
    if (P.snieg > .4) { g.fillStyle = rgb(mix("#f3f1fb", "#6a6fb0", noc)); g.beginPath(); g.moveTo(x - 1, -h + 1); g.lineTo(x + 4.5, -h - 8); g.lineTo(x + 10, -h + 1); g.fill(); }
  }
}

/* baran: układ własny, środek tułowia w (0,0), patrzy w prawo */
const POZY = { // nogi: [udo, łydka] od pionu, dodatnie w przód; przód, przód dalszy, tył, tył dalszy; głowa; wysokość
  stoi: { n: [[0, 0], [.1, .02], [-.12, .1], [0, .12]], gl: 0, h: 62 },
  przysiad: { n: [[.5, -.75], [.6, -.65], [.75, -.85], [.85, -.75]], gl: .18, h: 50 },
  wybicie: { n: [[1.15, -.75], [1.35, -.45], [-.75, -.55], [-.95, -.7]], gl: -.2, h: 62 },
  lot: { n: [[1.2, -.95], [1.42, -.6], [-.9, -1.45], [-1.15, -1.25]], gl: -.05, h: 62 },
  opada: { n: [[.75, .55], [.95, .7], [-.6, -1.5], [-.85, -1.3]], gl: .16, h: 62 } };
const poza = (a, b, t) => { a = a.n ? a : POZY[a]; b = b.n ? b : POZY[b]; t = gladko(t); const m = (x, y) => x + (y - x) * t; return { n: a.n.map((q, i) => q.map((v, j) => m(v, b.n[i][j]))), gl: m(a.gl, b.gl), h: m(a.h, b.h) }; };
const GRZBIET = [[-34, -43], [-17, -47], [0, -48], [17, -46], [-47, -33]];

function baran(P, q) {
  const cien = noc * .5, f = c => rgb(mix(c, "#4a55b4", cien));
  const noga = (x, y, [a, b], dal) => {
    const kx = x + Math.sin(a) * 19, ky = y + Math.cos(a) * 19, sx = kx + Math.sin(b) * 21, sy = ky + Math.cos(b) * 21;
    g.strokeStyle = f(dal ? "#2b1c3a" : "#3c2748"); g.lineJoin = "round"; g.lineCap = "round";
    g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(kx, ky); g.stroke();
    g.lineWidth = 6.5; g.beginPath(); g.moveTo(kx, ky); g.lineTo(sx, sy); g.stroke();
    g.fillStyle = f("#1c1230"); elipsa(sx + 1.5, sy, 5.2, 3.4, -b);
  };
  noga(38, 18, q.n[1], 1); noga(-26, 20, q.n[3], 1);
  noga(29, 20, q.n[0], 0); noga(-36, 18, q.n[2], 0);
  const welna = f("#fff1d6"), welna2 = f("#e8c9a4");
  g.fillStyle = welna2; elipsa(-60, -8, 9, 12, .5);
  const bryla = (dx, dy) => { elipsa(dx, dy, 52, 29); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; kolo(dx + Math.cos(a) * 44, dy + Math.sin(a) * 22 - 4, 15 + los(i + 70) * 3); } };
  g.fillStyle = welna2; bryla(0, 3); g.fillStyle = welna; bryla(0, -2);
  g.strokeStyle = welna2; g.lineWidth = 2.6; g.lineCap = "round";
  [[-40, -10, 9, 0], [-20, -24, 9, 2], [-17, 3, 10, 4], [4, -10, 10, 1], [23, -25, 8, 3], [25, 5, 9, 5], [-36, 13, 7, 2]].forEach(c => spirala(c[0], c[1], c[2], 1.5, c[3], 1));
  // głowa
  g.save(); g.translate(50, -20); g.rotate(q.gl);
  g.fillStyle = welna; kolo(-3, 0, 17);
  g.fillStyle = f("#3c2748");
  g.beginPath(); g.moveTo(-2, -20); g.quadraticCurveTo(14, -25, 21, -13); g.lineTo(35, 5); g.quadraticCurveTo(38, 13, 30, 15 + zuje); g.quadraticCurveTo(16, 17 + zuje, 4, 8); g.closePath(); g.fill();
  g.strokeStyle = f("#7a5570"); g.lineWidth = 1.4; g.beginPath(); g.moveTo(35.5, 9); g.quadraticCurveTo(31, 11.5 + zuje * .5, 26, 10); g.stroke();
  g.fillStyle = f("#1c1230"); kolo(33, 4.5, 1.2);
  g.fillStyle = f("#fff1d6");
  if (mruga) g.fillRect(14.5, -9.6, 7, 1.4); else { elipsa(18, -9, 3.8, 3.4); g.fillStyle = "#1c1230"; g.fillRect(15.6, -10, 5, 2.1); }
  g.fillStyle = welna; kolo(3, -20, 7); kolo(11, -21, 5.5); kolo(-6, -17, 7);
  g.lineCap = "round"; g.strokeStyle = f("#8d5426"); g.lineWidth = 10.5; spirala(-2, -6, 14, 1.25, -1.35, -1);
  g.strokeStyle = f("#dd9a45"); g.lineWidth = 7.5; spirala(-2, -6, 14, 1.25, -1.35, -1);
  g.restore();
  // dzwonek
  g.fillStyle = f("#f4b13d"); g.beginPath(); g.moveTo(49, 3); g.lineTo(56, 3); g.lineTo(59, 14); g.lineTo(46, 14); g.fill(); g.fillStyle = f("#8d5426"); kolo(52.5, 15, 2);
}

function ptak(x, y, k, lot, i, gil) {
  g.save(); g.translate(x, y); g.scale(k, 1);
  const ciem = c => rgb(mix(c, "#24255c", noc * .5));
  const skacze = lot ? 0 : Math.max(0, Math.sin(czas * 1.3 + i * 4) - .93) * 40 * (spokojnie ? 0 : 1);
  g.translate(0, -7 - skacze);
  g.fillStyle = ciem("#2a2140"); g.beginPath(); g.moveTo(-5, -1); g.lineTo(-15, 4); g.lineTo(-13, 0); g.lineTo(-5, -5); g.fill();
  if (!lot) { g.strokeStyle = ciem("#2a2140"); g.lineWidth = 1; g.beginPath(); g.moveTo(-1, 5); g.lineTo(-1, 9 + skacze * .4); g.moveTo(2, 5); g.lineTo(2, 9 + skacze * .4); g.stroke(); }
  g.fillStyle = ciem(gil ? "#e2483d" : "#c9a679"); elipsa(0, 0, 7.4, 6.4, .2);
  g.fillStyle = ciem(gil ? "#69688c" : "#7a4b30"); elipsa(-3, -2.6, 6, 3.6, .35);
  g.fillStyle = ciem(gil ? "#2a2140" : "#5f3925"); kolo(5, -5.4, 4.1);
  g.beginPath(); g.moveTo(8, -7); g.lineTo(12, -4.6); g.lineTo(8, -3.4); g.fill();
  g.fillStyle = "#fff1d6"; kolo(6.2, -6.2, .9);
  if (lot) { g.fillStyle = ciem(gil ? "#4b4a70" : "#7a4b30"); const m = Math.sin(czas * 26 + i); g.beginPath(); g.moveTo(-5, -2); g.lineTo(3, -2); g.lineTo(-5, -2 - 15 * m); g.fill(); }
  g.restore();
}

/* ---------- dźwięk ---------- */
let audio = null;
function dzwonek(ctx, t, glos) {
  [[1, 1], [2.41, .5], [3.77, .28], [5.2, .14]].forEach(([m, a]) => {
    const o = ctx.createOscillator(), v = ctx.createGain();
    o.frequency.value = 640 * m; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(glos * a, t + .003); v.gain.exponentialRampToValueAtTime(.0001, t + .9 / Math.sqrt(m));
    o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + 1);
  });
}
function tup(ctx, t) {
  const o = ctx.createOscillator(), v = ctx.createGain();
  o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
  v.gain.setValueAtTime(.5, t); v.gain.exponentialRampToValueAtTime(.0001, t + .22);
  o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + .25);
}
function graj(co) {
  if (!audio || audio.state !== "running") return;
  const t = audio.currentTime + .01;
  if (co === "lad") { tup(audio, t); tup(audio, t + .09); [0, .13, .24, .42].forEach((x, i) => dzwonek(audio, t + x, .13 - i * .03)); }
  else { tup(audio, t); [0, .12].forEach(x => dzwonek(audio, t + x, .09)); }
}

/* ---------- klatka ---------- */
let czas = 0, poprz = 0, mruga = false, zuje = 0, bylo = 0;
function klatka(ms) {
  const dt = Math.min(.1, (ms - poprz) / 1000 || 0); poprz = ms; czas = ms / 1000;
  const t = skok ? (Date.now() - skok.od) / 1000 : 0;
  const tl = t - PRZYSIAD, p = skok ? kl(tl / trwa) : 0, poLad = tl - trwa;
  const stan = !skok ? "stoi" : poLad < 0 ? "leci" : "noc";
  opisz(stan);
  if (skok) {
    if (bylo < PRZYSIAD && t >= PRZYSIAD && t < PRZYSIAD + .5) graj("start");
    if (bylo < PRZYSIAD + trwa && poLad >= 0 && poLad < .5) graj("lad");
    if (poLad > 0) strona = -skok.z;
    bylo = t;
  }
  // światło: słońce idzie w dół dokładnie tak długo jak skok, noc zapada dopiero po nim
  const celN = stan === "noc" ? gladko((poLad - .3) / 5) : 0;
  noc += (celN - noc) * (1 - Math.exp(-dt * 4)); if (Math.abs(celN - noc) < .002) noc = celN;
  slonce += (p - slonce) * (1 - Math.exp(-dt * 5));
  mruga = (czas % 4.3) < .13; zuje = spokojnie ? 0 : (Math.sin(czas * 5) + 1) * .9 * (czas % 11 < 7 ? 1 : 0);

  const P = pora();
  g.setTransform(d * s, 0, 0, d * s, d * W / 2, d * ZIEMIA);
  const ys = -118 + slonce * 222;
  niebo(ys);
  const pol = W / s / 2;
  wzgorze(-26, 13, 1.1, rgb(mix(mix(P.dal, "#d0607a", .28), "#25265c", noc * .85)));
  const cx = Math.min(pol - 40, 285); chata(cx, -22, P);
  drzewo(-Math.min(pol - 22, 300), -14, 118, P, 3); drzewo(-Math.min(pol + 40, 365), -8, 90, P, 17); drzewo(Math.min(pol + 30, 375), -16, 128, P, 31);
  wzgorze(-4, 3, 0, rgb(mix(mix(P.ziemia, "#e88a78", .14), "#34377a", noc * .8)));

  // baran
  const z = skok ? skok.z : strona, kier = skok ? -skok.z : strona === 1 ? -1 : 1, ZAS = 134;
  let q, x = z * ZAS, y = 0, obr = 0;
  if (!skok) q = POZY.stoi;
  else if (tl < 0) { const a = kl(t / (PRZYSIAD * .75)); q = tl > -.2 ? poza("przysiad", "wybicie", 1 + tl / .2) : poza("stoi", "przysiad", a); obr = -.3 * kl(1 + tl / .2); }
  else if (poLad < 0) {
    x = z * ZAS * (1 - 2 * p); y = 4 * p * (1 - p) * 118; obr = -.3 * Math.cos(p * Math.PI);
    q = p < .3 ? poza("wybicie", "lot", p / .3) : p < .6 ? POZY.lot : poza("lot", "opada", (p - .6) / .35);
  } else { x = -z * ZAS; const a = poLad / LAD; q = a < .35 ? poza("opada", "przysiad", a / .35) : poza("przysiad", "stoi", (a - .35) / .65); obr = .3 * kl(1 - a / .3); }
  plot(P);
  // cień na ziemi
  g.fillStyle = `rgba(38,28,82,${.34 - y / 118 * .2})`; elipsa(x, 3, 58 - y * .15, 5.5 - y * .015);
  const by = -q.h - y;
  g.save(); g.translate(x, by); g.scale(kier, 1); g.rotate(obr); baran(P, q); g.restore();

  // ptaki żyją w zwykłym czasie
  if (skok && tl > 0) {
    const gil = P.snieg > .4;
    for (let i = 0; i < GRZBIET.length; i++) {
      const przylot = 6 + i * 8.5; if (przylot > trwa - 4 || tl < przylot - 3) continue;
      const [a, b] = GRZBIET[(i * 3 + 2) % 5], c = Math.cos(obr), sn = Math.sin(obr);
      const px = x + kier * (a * c - b * sn), py = by + a * sn + b * c + 3;
      const bok = i % 2 ? 1 : -1;
      if (poLad > 0) { const u = poLad / 2.2; if (u < 1) ptak(px + bok * u * (pol + 120), py - (130 + 45 * i) * Math.sqrt(u), bok, true, i, gil); }
      else if (tl < przylot) { const u = (przylot - tl) / 3; ptak(px + bok * u * (pol + 60), py - 130 * u - Math.sin(u * 9) * 9 * u, -bok, true, i, gil); }
      else ptak(px, py, Math.sin(tl * .37 + i * 2) > 0 ? 1 : -1, false, i, gil);
    }
  }
  if (P.snieg > .4 && !spokojnie) {
    g.fillStyle = rgb(mix("#fffaf0", "#aab0e6", noc)); g.globalAlpha = .85;
    for (let i = 0; i < 70; i++) { const v = 22 + los(i) * 22, wys = ZIEMIA / s + 30, yy = (los(i + 60) * wys + czas * v) % wys; const xx = (los(i + 20) - .5) * (2 * pol + 40) + Math.sin(czas * .7 + i) * 9, y1 = yy - ZIEMIA / s - 10; if (!podTekstem(xx, y1)) kolo(xx, y1, .8 + los(i + 90) * 1.5); }
    g.globalAlpha = 1;
  }
  // skarpa pod przyciskami, w cieniu
  g.setTransform(d, 0, 0, d, 0, 0);
  g.fillStyle = "#1b1a3f"; const yb = H - document.querySelector(".dol").offsetHeight;
  g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 60; i++) g.lineTo(W * i / 60, yb - 4 + Math.sin(i * .13 + .6) * 9); g.lineTo(W, H); g.fill();
  requestAnimationFrame(klatka);
}

/* ---------- obsługa ---------- */
function hop() {
  if (!trwa || faza === "leci") return;
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {}
  skok = { od: Date.now(), z: strona }; bylo = 0; faza = ""; zapisz();
}
function innyDzien(x) {
  // kto zmienia dzień w locie, stawia barana z powrotem przy płocie
  if (skok && faza === "noc") strona = -skok.z;
  skok = null; zapisz(); ustawDzien(x);
}
$("hop").onclick = hop;
plotno.onclick = hop;
$("suwak").oninput = e => innyDzien(start0 + e.target.value * Slonce.DOBA);
$("dzis").onclick = () => { innyDzien(dzis); $("suwak").focus(); };
addEventListener("resize", rozmiar);
document.addEventListener("jezyk", () => ustawDzien(dzien));

ustawDzien(dzis);
try {
  const z = JSON.parse(localStorage.getItem(KLUCZ));
  if (z && z.dzien >= start0 && z.dzien <= start0 + 364 * Slonce.DOBA) {
    ustawDzien(z.dzien);
    const t = (Date.now() - z.od) / 1000 - PRZYSIAD;
    if (t < trwa) { skok = { od: z.od, z: z.z }; bylo = t + PRZYSIAD; slonce = kl(t / trwa); }
    else { ustawDzien(dzis); localStorage.removeItem(KLUCZ); }
  }
} catch (e) {}
rozmiar();
requestAnimationFrame(klatka);
