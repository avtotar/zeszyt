// Kreska i siedem rzeczy. Wszystko rysowane przez punkty, które lekko drżą osiem razy na sekundę.
// Zasada koloru: to, co leci, jest zawsze koralowe. To, co zostaje po przeróbce, jest kremowe.
const TUSZ = "#1d1a2b", KORAL = "#f0503c", KREM = "#fff6e6", CIEN = "#b9301f";
const c = document.getElementById("scena").getContext("2d");
let klatka = 0, ziarno = 0, drzenie = 0.9;

const los = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const dr = () => (los(++ziarno + klatka * 57) - 0.5) * 2 * drzenie;
const ogr = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const odc = (x, a, b) => ogr((x - a) / (b - a));
const gl = x => x * x * (3 - 2 * x);
const mix = (a, b, u) => a + (b - a) * u;
const mixP = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const kolor = (a, b, u) => "rgb(" + [1, 3, 5].map(i => Math.round(mix(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), u))) + ")";

function w(x, y, f, obrot = 0, sx = 1, sy = sx) {
  c.save(); c.translate(x, y); c.rotate(obrot); c.scale(sx, sy); f(); c.restore();
}
function sciezka(pk, zamk) {
  const p = pk.map(([x, y]) => [x + dr(), y + dr()]), n = p.length;
  c.beginPath();
  if (zamk) {
    const s = i => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2];
    c.moveTo(...s(n - 1));
    for (let i = 0; i < n; i++) c.quadraticCurveTo(...p[i], ...s(i));
    c.closePath();
  } else {
    c.moveTo(...p[0]);
    for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...p[i], ...(i === n - 2 ? p[n - 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]));
    if (n === 2) c.lineTo(...p[1]);
  }
}
function plama(pk, wyp, gr = 4) {
  sciezka(pk, true); c.fillStyle = wyp; c.fill();
  if (gr) { c.strokeStyle = TUSZ; c.lineWidth = gr; c.stroke(); }
}
function kreska(pk, gr = 4, kol = TUSZ) { sciezka(pk, false); c.strokeStyle = kol; c.lineWidth = gr; c.stroke(); }
// promień powiększony, bo krzywa przechodzi po wewnętrznej stronie punktów
function elipsa(x, y, rx, ry = rx, wyp = TUSZ, gr = 4) {
  const n = 10;
  plama(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.283) * rx * 1.05, y + Math.sin(i / n * 6.283) * ry * 1.05]), wyp, gr);
}
function kropka(x, y, r, kol = TUSZ) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = kol; c.fill(); }

function welna(r = 32) {
  elipsa(0, 0, r, r, KORAL);
  if (r < 8) return;
  const k = r / 32;
  for (const [a, y] of [[0.5, -10], [0.5, 1], [0.5, 12]]) w(0, 0, () => kreska([[-24 * k, y * k], [0, (y - 11) * k], [24 * k, y * k]], 3, CIEN), a);
  w(0, 0, () => { kreska([[-10 * k, 25 * k], [2 * k, 8 * k], [22 * k, 14 * k]], 3, CIEN); });
}
// d: jaka część skarpety jest już zrobiona, od ściągacza w dół
function skarpeta(d = 1) {
  const pelna = [[-17, -44], [17, -44], [17, -20], [16, 8], [28, 18], [46, 22], [50, 38], [34, 46], [2, 44], [-16, 32], [-18, 8], [-17, -20]];
  c.save();
  if (d < 1) { c.beginPath(); c.rect(-70, -56, 140, 6 + 106 * d); c.clip(); }
  plama(pelna, KORAL);
  kreska([[-16, -30], [0, -28], [16, -30]], 3, CIEN);
  kreska([[-17, 14], [-4, 24], [-5, 42]], 3, CIEN); kreska([[34, 20], [29, 32], [35, 45]], 3, CIEN);
  c.restore();
}
function waz(faza = 0, guz = -1, wyp = KORAL, jezyk = true, dl = 1) {
  const n = 15, g = [], d = [], os = u => [mix(-68, 50, u) * dl, Math.sin(u * 9 + faza) * 13 * (1 - u * 0.3)];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), [x, y] = os(u), gr = mix(2, 10, Math.min(1, u * 2.6)) + 15 * Math.exp(-((u - guz) ** 2) / 0.008);
    g.push([x, y - gr]); d.unshift([x, y + gr]);
  }
  const [hx, hy] = os(1);
  if (jezyk && Math.sin(faza * 1.7) > -0.2) { kreska([[hx + 16, hy], [hx + 33, hy + 1]], 3); kreska([[hx + 40, hy - 5], [hx + 33, hy + 1], [hx + 40, hy + 7]], 3); }
  plama(g.concat(d), wyp);
  elipsa(hx + 6, hy - 1, 17, 13, wyp);
  oko(hx + 5, hy - 9, 6); oko(hx + 15, hy - 7, 5);
}
function oko(x, y, r = 6, px = 0.3, py = 0) { elipsa(x, y, r, r, "#fff", 2.5); kropka(x + px * r, y + py * r, r * 0.45); }
function jajko(pek = 0) {
  plama([[0, -38], [17, -27], [28, 2], [23, 26], [0, 35], [-23, 26], [-28, 2], [-17, -27]], KORAL);
  kreska([[-13, -8], [-9, -16]], 3, "#ffa797");
  if (pek > 0) kreska([[-25, 0], [-14, -8], [-6, 5], [4, -7], [13, 5], [25, -3]].slice(0, 2 + Math.round(pek * 4)), 3);
}
function kura(wyp = KORAL, krok = 0, gola = false) {
  const n = Math.sin(krok) * 9;
  for (const s of [-1, 1]) kreska([[s * 7, 22], [s * 7 + s * n, 42], [s * 7 + s * n + 9, 42]], 4);
  elipsa(27, -45, 5, 6, gola ? KREM : CIEN, 3); elipsa(35, -43, 5, 6, gola ? KREM : CIEN, 3);
  if (gola) {
    plama([[-32, -8], [-22, -10], [8, -10], [20, -38], [32, -42], [42, -32], [36, -14], [28, 14], [8, 28], [-18, 22], [-28, 6]], wyp);
    kreska([[-6, 2], [6, 10], [14, 2]], 3);
    for (const [x, y] of [[-14, 6], [-6, 17], [18, 14], [24, -18]]) kreska([[x, y], [x + 3, y - 3]], 2);
  } else {
    plama([[-52, -34], [-34, -30], [-16, -14], [8, -14], [18, -40], [32, -44], [43, -32], [38, -10], [32, 14], [8, 30], [-22, 26], [-40, 6], [-56, -12]], wyp);
    plama([[-22, -4], [4, -8], [18, 0], [4, 16], [-14, 12]], CIEN, 3);
  }
  plama([[41, -34], [55, -29], [42, -23]], "#ffc93c", 3);
  oko(31, -31, 5.5);
}
function poduszka(k = 1) {
  w(0, 0, () => {
    plama([[-50, -36], [-30, -29], [0, -31], [30, -29], [50, -36], [45, -14], [47, 0], [45, 14], [50, 36], [30, 29], [0, 31], [-30, 29], [-50, 36], [-45, 14], [-47, 0], [-45, -14]], KORAL);
    kreska([[-34, -18], [-24, -12]], 3, CIEN); kreska([[34, 18], [24, 12]], 3, CIEN); kreska([[32, -18], [22, -13]], 3, CIEN);
  }, 0, k);
}
// runo: 1 pełne, 0 ostrzyżona
function owca(runo = 1, krok = 0) {
  const n = Math.sin(krok) * 8;
  for (const [x, s] of [[-24, 1], [-12, -1], [14, 1], [25, -1]]) kreska([[x, 18], [x + s * n, 44]], 7);
  elipsa(0, 0, 33, 20, KREM);
  if (runo > 0) {
    const pk = [];
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = i % 2 ? 1.1 : 0.88; pk.push([Math.cos(a) * mix(30, 47, runo) * r, Math.sin(a) * mix(17, 33, runo) * r]); }
    plama(pk, KORAL);
    for (const [x, y] of [[-20, -8], [2, -14], [-8, 8], [15, 6]]) if (runo > 0.4) kreska([[x - 6, y], [x, y - 6], [x + 5, y], [x, y + 3]], 3, CIEN);
  }
  plama([[30, -26], [46, -30], [58, -18], [60, -2], [50, 6], [38, 0], [30, -12]], TUSZ, 3);
  plama([[34, -26], [20, -22], [24, -14], [35, -17]], TUSZ, 2);
  oko(45, -17, 5.5);
}
const RZECZY = [() => welna(), () => skarpeta(), t => waz(t * 7), () => jajko(), () => kura(), () => poduszka(), () => owca()];
