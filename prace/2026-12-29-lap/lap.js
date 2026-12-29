// Dwie postacie, jedna rzecz, żadnej łączności. Cały stan wynika z zegara:
//   krok = floor(czas / 6 s), rzecz = krok mod 7, strona = krok mod 2.
// Siedem jest nieparzyste, więc po każdym okrążeniu postacie zamieniają się przeróbkami
// i dopiero po 84 sekundach widać z jednej strony wszystkie.
const KROK = 6, PUSC = 4.4;            // sekundy: cały krok, chwila wyrzutu
const ZLAP = [58, -148], RZUT = [72, -186];
const plotno = c.canvas, calosc = document.getElementById("calosc");
let przes = 0, stoi = null, strona = 0, kam = 0, panOd = 0, panT = -1e9, W, H, S, PODL, ODL;
const spokoj = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (spokoj) drzenie = 0;
const czas = () => stoi !== null ? stoi : Date.now() / 1000 + przes;

const OSOBY = [
  { biodro: -112, bark: -204, sz: 25, gl: 31, bluza: TUSZ, skora: KREM },
  { biodro: -84, bark: -172, sz: 46, gl: 35, bluza: KREM, skora: "#8d5537" }
];
const TLO = [["#ffc93c", "#f0a91f"], ["#a5cdf5", "#7fb0e4"]];

function wymiary() {
  const r = plotno.getBoundingClientRect(), g = Math.min(devicePixelRatio || 1, 2.5);
  W = r.width; H = r.height; plotno.width = W * g; plotno.height = H * g; plotno.g = g;
  S = Math.min(H / 560, W / 390); PODL = H * (H < 520 ? 0.84 : 0.82); ODL = W * 1.22;
}

// Poza domyślna: czeka. Każda przeróbka zmienia tylko to, co trzeba.
const poza = () => ({ dy: 0, pochyl: 0, r: [34, -108], l: [-34, -108], stopa: 0, wzrok: [0.4, 0], zamk: 0, usta: 0, glowa: 0, srodek: [], przod: [] });
const przy = (P, [x, y], rozstaw = 26) => { P.r = [x + rozstaw * 0.6, y + 14]; P.l = [x - rozstaw, y + 8]; };

function reka(o, bx, by, [x, y]) {
  const d = Math.hypot(x - bx, y - by), zw = Math.max(6, 78 - d * 0.55);
  const pk = [[bx, by], [mix(bx, x, 0.45) - 4, mix(by, y, 0.5) + zw], [x, y]];
  kreska(pk, 17); if (o.bluza !== TUSZ) kreska(pk, 10, o.bluza);
  elipsa(x, y, 9.5, 9.5, o.skora, 3.5);
}
function postac(nr, P, t) {
  const o = OSOBY[nr], bio = o.biodro + P.dy, bark = o.bark + P.dy, px = P.pochyl;
  const bs = o.sz * 0.72;
  reka(o, px + bs, bark + 18, P.l);
  for (const s of [-1, 1]) {
    const fx = s * (o.sz * 0.62) + 2, unos = s > 0 ? P.stopa : 0;
    kreska([[s * o.sz * 0.45, bio - 6], [fx + (P.dy > 10 ? 26 + P.dy * 0.2 : 2), (bio - 8) / 2 + 2], [fx, -10]], 13);
    plama([[fx - 9, -15], [fx + 6, -17 - unos * 6], [fx + 24, -8 - unos * 11], [fx + 24, 0 - unos * 9], [fx + 4, 1], [fx - 10, 0]], TUSZ, 3);
  }
  plama([[px - bs, bark + 2], [px, bark - 5], [px + bs, bark + 2], [mix(px, 0, 0.5) + o.sz + 2, (bark + bio) / 2], [o.sz, bio + 6], [0, bio + 10], [-o.sz, bio + 6], [mix(px, 0, 0.5) - o.sz - 2, (bark + bio) / 2]], o.bluza);
  if (nr === 1) for (const u of [0.35, 0.6, 0.85]) kreska([[-o.sz + 3 + px * (1 - u), mix(bark, bio, u)], [px * (1 - u), mix(bark, bio, u) + 5], [o.sz - 3 + px * (1 - u), mix(bark, bio, u)]], 4);
  w(px * 1.25 + 4, bark - o.gl - 5, () => {
    const r = o.gl;
    if (nr === 0) { for (const [x, h] of [[-15, 17], [-4, 23], [8, 18]]) kreska([[x, -r + 5], [x - 3, -r - h * 0.6], [x - 9, -r - h]], 5); }
    else plama([[-r - 6, 4], [-r - 5, -20], [-12, -r - 13], [14, -r - 10], [r - 2, -17], [4, -20], [-14, -8], [-18, 14]], TUSZ);
    elipsa(0, 0, r * 0.94, r, o.skora);
    if (nr === 1) plama([[-r - 5, 6], [-r - 6, -16], [-14, -r - 11], [14, -r - 9], [r - 1, -15], [6, -19], [-13, -13], [-20, 6]], TUSZ);
    const mr = (t * 0.27 + nr * 0.4) % 1 > 0.96 || P.zamk;
    for (const x of [3, 20]) mr ? kreska([[x - 6, -5], [x, -2], [x + 6, -5]], 3.5) : oko(x, -6, 7.5, P.wzrok[0] * 0.5, P.wzrok[1] * 0.5);
    plama([[13, 0], [r + 9, 5], [r + 6, 11], [13, 9]], o.skora, 3);
    P.usta > 0 ? elipsa(12, 18, 3 + P.usta * 3, 2 + P.usta * 5, TUSZ, 0) : kreska([[4, 16], [12, 19 - P.usta * 3], [20, 15]], 3.5);
  }, P.glowa);
  P.srodek.forEach(f => f());
  reka(o, px - bs, bark + 18, P.r);
  P.przod.forEach(f => f());
}

// Siedem przeróbek. a biegnie od 0 do 1, na obu końcach rzecz jest w punkcie ZLAP.
const [ZX, ZY] = ZLAP;
const PRZEROB = [
  function wełnaNaSkarpetę(P, a, t) {
    const d = gl(odc(a, 0.2, 0.9)), na = gl(odc(a, 0, 0.16)), kb = mixP(ZLAP, [104, -30], na), m = Math.sin(t * 22) * 7 * (a > 0.18 && a < 0.92);
    P.wzrok = [0.6, 0.6]; P.usta = -1;
    P.srodek.push(() => {
      if (d < 1) { kreska([kb, [kb[0] + 20, -80], [ZX + 8, ZY - 40]], 3, CIEN); w(...kb, () => welna(32 * (1 - d) + 2), -t * 5 * na); }
      if (d > 0) w(ZX, ZY, () => skarpeta(d));
    });
    P.r = [ZX + 24, ZY - 34 + m]; P.l = [ZX - 22, ZY - 34 - m];
    if (a < 0.16) przy(P, kb, 30);
    else if (a < 0.93) P.przod.push(() => { kreska([[ZX + 32, ZY - 24 + m], [ZX - 24, ZY - 62 - m * 0.4]], 5); kreska([[ZX - 32, ZY - 24 - m], [ZX + 24, ZY - 62 + m * 0.4]], 5); });
  },
  function skarpetaNaWęża(P, a, t) {
    const na = gl(odc(a, 0, 0.18)), zyje = odc(a, 0.72, 0.8), gada = a > 0.5 && a < 0.72 ? Math.abs(Math.sin(t * 11)) : 0;
    const x = mix(ZX, 82, na * (1 - zyje)), y = mix(ZY, -205, na * (1 - zyje));
    P.wzrok = [0.9, -0.1]; P.usta = a > 0.52 ? 1 : 0; P.pochyl = a > 0.52 ? -9 * odc(a, 0.52, 0.56) * (1 - odc(a, 0.9, 1)) : 0;
    P.r = [x + 2, y + 44 - 22 * zyje]; P.l = a < 0.5 && a > 0.2 ? [x - 8 + (a > 0.35 ? 14 : 0), y - 12 + Math.sin(t * 14) * 5] : [-22, -150];
    if (zyje > 0.5) przy(P, [ZX, ZY], 34);
    P.srodek.push(() => {
      if (zyje < 0.5) w(x, y, () => {
        w(0, 0, () => skarpeta(), Math.PI * na);
        if (a > 0.32) oko(-2, -46, 9, -0.5); if (a > 0.44) oko(-21, -48, 9, -0.5);
        if (gada) { plama([[-54, -31], [-34, -31 - gada * 3], [-22, -28], [-32, -25 + gada * 6], [-52, -26 + gada * 7]], TUSZ, 2); }
        if (a > 0.6) { kreska([[-46, -28], [-66, -25 + gada * 9]], 4); }
      }, gada * 0.12);
      else w(x, y, () => waz(t * 9, -1, KORAL, true, 0.6 + 0.4 * odc(a, 0.76, 0.9)));
    });
  },
  function wążNaJajko(P, a, t) {
    const g = odc(a, 0.08, 0.66), jest = a > 0.66, sp = odc(a, 0.66, 0.8), od = odc(a, 0.72, 1);
    const kol = kolor(KORAL, KREM, g);
    P.wzrok = [mix(0.8, -0.2, g), 0.7]; P.usta = a > 0.4 && a < 0.85 ? 1 : 0;
    // Wąż trzymany ogonem do środka, żeby jajko wpadło w ręce.
    const wy = mix(ZY, -14, od * od);
    P.srodek.push(() => { w(ZX + 30 * odc(a, 0, 0.1) * (1 - od), wy, () => waz(t * (5 + 6 * g), g < 1 ? 1.05 - g * 1.05 : -1, kol)); });
    if (jest) P.srodek.push(() => w(mix(ZX - 50, ZX, gl(sp)), mix(ZY, ZY, sp) - Math.sin(sp * 3.14) * 34, () => jajko(), sp * 6.28, 0.6 + 0.4 * sp));
    przy(P, [ZX, ZY], jest ? 27 : 36);
  },
  function jajkoNaKurę(P, a, t) {
    const sia = gl(odc(a, 0.06, 0.2)) * (1 - gl(odc(a, 0.68, 0.78))), poloz = gl(odc(a, 0, 0.12)), wez = gl(odc(a, 0.82, 0.97));
    const nr = P.nr, gleb = -OSOBY[nr].biodro - 62, drz = a > 0.4 && a < 0.7 ? Math.sin(t * 40) * 3 * odc(a, 0.4, 0.7) : 0;
    P.dy = gleb * sia + drz; P.usta = a > 0.64 && a < 0.84 ? 1 : -1;
    P.wzrok = sia > 0.9 && a < 0.6 ? [Math.sin(t * 2.4), -0.8] : [0.5, 0.8];
    const m = mixP(ZLAP, [6, -36], poloz);
    P.tyl = () => a < 0.7 ? w(m[0] + drz, m[1], () => jajko(odc(a, 0.4, 0.68))) : skorupy(1);
    if (a < 0.12) przy(P, m, 28); else if (a < 0.8) { P.r = [mix(58, 44, sia), -96 + P.dy * 0.7]; P.l = [-30, -92 + P.dy * 0.7]; }
    if (a >= 0.7) {
      const k = mixP([64, -45], ZLAP, wez), sk = 0.6 + 0.4 * gl(odc(a, 0.7, 0.8));
      P.srodek.push(() => w(...k, () => kura(KORAL, t * 14 * (1 - wez)), 0, sk));
      if (a > 0.8) przy(P, k, 34);
    }
  },
  function kuraNaPoduszkę(P, a, t) {
    const trz = odc(a, 0.04, 0.12) * (1 - odc(a, 0.5, 0.56)), sx = Math.sin(t * 34) * 10 * trz, lys = odc(a, 0.08, 0.52), zb = gl(odc(a, 0.55, 0.8)), sp = odc(a, 0.56, 0.68);
    P.zamk = trz > 0.5; P.usta = trz > 0.5 ? 1 : -1; P.wzrok = [0.6, zb > 0 ? 0.3 : 0];
    const kx = mix(ZX, 80, sp), ky = mix(ZY, -45, sp * sp);
    P.srodek.push(() => w(kx + sx, ky + Math.cos(t * 27) * 8 * trz, () => lys < 0.7 ? kura(kolor(KORAL, KREM, lys)) : kura(KREM, sp >= 1 ? t * 12 : 0, true)));
    P.przod.push(() => {
      for (let i = 0; i < 26; i++) {
        const st = 0.08 + los(i) * 0.4; if (a < st) continue;
        const u = odc(a, st, st + 0.3), kt = los(i + 50) * 6.283, r = 40 + los(i + 90) * 95;
        const p = mixP([ZX + Math.cos(kt) * r * Math.sqrt(u), ZY - 20 + Math.sin(kt) * r * 0.75 * Math.sqrt(u) + 14 * u], ZLAP, zb);
        if (zb < 0.95) w(...p, () => { plama([[-12, 0], [-2, -6], [12, 0], [-2, 6]], KORAL, 2.5); }, kt + t * 2 * (1 - zb));
      }
      if (zb > 0.35) w(ZX, ZY, () => poduszka(odc(zb, 0.35, 1) * (1 + 0.12 * Math.sin(odc(a, 0.78, 0.92) * 3.14))));
    });
    przy(P, [ZX, ZY], sp > 0 ? 38 : 32); P.r[0] += sx; P.l[0] += sx;
  },
  function poduszkaNaOwcę(P, a, t) {
    const o = OSOBY[P.nr], sen = gl(odc(a, 0.02, 0.16)) * (1 - odc(a, 0.74, 0.78)), rosnie = gl(odc(a, 0.66, 0.8)), wr = gl(odc(a, 0.84, 1));
    const gora = [40, o.bark - 34], m = mixP(ZLAP, gora, sen > 0 && a < 0.7 ? sen : 1 - odc(a, 0.72, 0.8));
    P.zamk = sen > 0.6; P.glowa = 0.42 * sen; P.usta = a > 0.76 ? 1 : 0; P.wzrok = [0.8, 0.3];
    const op = [P.nr ? 74 : 62, o.bark - 24];
    if (a < 0.74) P.tyl2 = () => w(...mixP(ZLAP, op, sen), () => poduszka(1 - rosnie * 0.8), 1.35 * sen);
    przy(P, mixP(ZLAP, [op[0] + 4, op[1] + 22], sen), 26);
    // Owce, które się liczy: małe, jedna po drugiej, przez głowę.
    P.przod.push(() => {
      for (let i = 0; i < 3; i++) {
        const u = odc(a, 0.18 + i * 0.13, 0.4 + i * 0.13); if (u <= 0 || u >= 1) continue;
        w(mix(-75, 95, u), o.bark - 72 - Math.sin(u * 3.14) * 50, () => owca(1, u * 12), (u - 0.5) * 0.9, 0.42 * Math.min(1, u * 8, (1 - u) * 8));
      }
      if (rosnie > 0) w(ZX, ZY - 6 * (1 - wr), () => owca(1, t * 20 * (1 - wr)), 0, 0.3 + 0.7 * rosnie);
    });
    if (a > 0.7) przy(P, ZLAP, 38);
  },
  function owcaNaWełnę(P, a, t) {
    const poloz = gl(odc(a, 0, 0.14)), st = odc(a, 0.18, 0.78), m = mixP(ZLAP, [92, -46], poloz), wez = gl(odc(a, 0.8, 0.95));
    const mx = m[0] + Math.sin(t * 6) * 30, my = m[1] - mix(40, 24, st) + Math.abs(Math.cos(t * 6)) * 8;
    P.dy = 22 * poloz * (1 - odc(a, 0.78, 0.9)); P.pochyl = 16 * poloz * (1 - odc(a, 0.78, 0.9)); P.wzrok = [0.7, 0.8];
    const kl = mixP([14, -128], ZLAP, wez);
    P.srodek.push(() => w(...m, () => owca(1 - st, 0)));
    if (st > 0) P.srodek.push(() => w(...kl, () => welna(4 + 28 * st), t * 6 * (st < 1)));
    P.l = [kl[0] - 16, kl[1] + 20];
    if (a < 0.14) przy(P, m, 38); else if (a < 0.8) {
      P.r = [mx, my - 12];
      P.przod.push(() => { for (let i = 0; i < 5; i++) { const u = (t * 2.2 + i / 5) % 1; if (st < 1) kropka(mx + (los(i) - 0.5) * 90 * u, my - 40 * u + 70 * u * u, 4.5 * (1 - u * 0.6), KORAL); } plama([[mx - 8, my - 8], [mx + 14, my - 10], [mx + 20, my + 5], [mx - 6, my + 5]], TUSZ, 2); });
    } else przy(P, kl, 27);
  }
];

function skorupy(k) { // dwie połówki skorupki, na koniec zapadają się w podłogę
  for (const [x, o] of [[-14, -0.25], [30, 0.3]]) w(x, 0, () => plama([[-25, -26], [-13, -17], [-4, -27], [6, -17], [15, -27], [25, -24], [22, -4], [8, 3], [-8, 3], [-22, -4]], KREM), o, 1, k);
}

// Co zostaje po przeróbce i odchodzi w stronę przeciwną do rzutu.
function reszta(k, t) {
  const r = ((k % 7) + 7) % 7;
  if (r === 3 && t < 1.2) skorupy(1 - gl(odc(t, 0.5, 1.2)));
  const x0 = { 2: 72, 4: 80, 6: 92 }[r]; if (!x0 || t > 9) return;
  const x = x0 - 118 * t, f = t * 12;
  if (r === 2) w(x, -14, () => waz(-t * 9, -1, KREM), 0, -1, 1);
  if (r === 4) w(x, -45 + Math.abs(Math.sin(f)) * -4, () => kura(KREM, f, true), 0, -1, 1);
  if (r === 6) w(x, -46 + Math.abs(Math.sin(f)) * -4, () => owca(0, f), 0, -1, 1);
}

function trzyma(t) { // droga rzeczy w rękach po złapaniu i przed wyrzutem
  if (t < 0.4) { const u = t / 0.4; return [ZX - 16 * Math.sin(u * 3.14), ZY + 24 * Math.sin(u * 3.14)]; }
  if (t < 4.2) return mixP(ZLAP, [22, -112], gl(odc(t, 3.9, 4.2)));
  return mixP([22, -112], RZUT, odc(t, 4.2, PUSC) ** 1.6);
}
const swiat = nr => [W / 2 + nr * ODL, nr ? -1 : 1];
function lot(k, t) { // położenie w pikselach świata
  const od = ((k % 2) + 2) % 2, u = odc(t, PUSC, KROK), [xa, d] = swiat(od), [xb] = swiat(1 - od);
  return { u, d, x: mix(xa + d * RZUT[0] * S, xb - d * ZLAP[0] * S, u), y: PODL + S * (mix(RZUT[1], ZLAP[1], u) - 4 * 112 * u * (1 - u)) };
}

function osoba(nr, T) {
  const k = Math.floor(T / KROK), t = T - k * KROK, r = ((k % 7) + 7) % 7, moja = (((k % 2) + 2) % 2) === nr;
  const P = poza(); P.nr = nr;
  const [x, d] = swiat(nr);
  c.save(); c.translate(x, PODL); c.scale(S * d, S);
  if (moja) {
    if (t < PUSC) {
      const rob = t >= 0.4 && t < 3.9;
      if (rob) PRZEROB[r](P, (t - 0.4) / 3.5, t);
      else {
        const m = trzyma(t), co = t < 0.4 ? r : (r + 1) % 7;
        P.dy = t < 0.4 ? 9 * Math.sin(t / 0.4 * 3.14) : 14 * Math.sin(odc(t, 3.9, 4.4) * 3.14);
        P.pochyl = t > 3.9 ? -14 * Math.sin(odc(t, 3.9, 4.4) * 3.9) : -7 * Math.sin(t / 0.4 * 3.14);
        P.wzrok = t > 3.9 ? [1, -0.2] : [0.5, 0.4];
        P.srodek.push(() => w(...m, () => RZECZY[co](t))); przy(P, m, co === 0 || co === 3 ? 27 : 36);
        if (t > 3.9) reszta(k, t - 3.9);
      }
    } else { // machnięcie po rzucie, wzrok za rzeczą
      const u = gl(odc(t, PUSC, 5.5)); P.r = mixP([96, -205], P.r, u); P.l = mixP([84, -196], P.l, u); P.pochyl = 14 * (1 - u); P.wzrok = [1, -0.5 * (1 - u)];
      reszta(k, t - 3.9);
    }
  } else {
    reszta(k - 1, t + KROK - 3.9);
    const lap = gl(odc(t, PUSC + 0.55, KROK - 0.25));
    P.wzrok = [1, -0.1];
    const jak = Math.floor(k / 2) % 4, q = odc(t, 0.8, 1.3) * (1 - odc(t, 3.9, 4.4));
    if (jak === 0) { P.stopa = q * Math.max(0, Math.sin(t * 9)); P.r = mixP(P.r, [30, OSOBY[nr].biodro - 14], q); P.l = mixP(P.l, [-34, OSOBY[nr].biodro - 14], q); }
    if (jak === 1) { P.pochyl = 24 * q; P.r = mixP(P.r, [58, OSOBY[nr].bark - 44], q); } // wygląda, daszek z dłoni
    if (jak === 2) { P.r = mixP(P.r, [52 + Math.sin(t * 10) * 14, -262], q); P.usta = q > 0.5 ? 0.7 : 0; } // macha
    if (jak === 3) { P.r = mixP(P.r, [36, -138], q); P.wzrok = q > 0.5 ? [0.5, 0.9] : [1, 0]; P.przod.push(() => q > 0.5 && elipsa(27, -134, 6, 6, KORAL, 2.5)); } // sprawdza godzinę
    if (lap > 0) { P.r = mixP(P.r, [ZX + 22, ZY + 6], lap); P.l = mixP(P.l, [ZX - 20, ZY + 4], lap); P.wzrok = [1, -0.5]; P.usta = 0.6; P.dy = 8 * lap; }
  }
  if (P.tyl) P.tyl();
  if (P.tyl2) P.srodek.unshift(P.tyl2);
  postac(nr, P, T);
  c.restore();
}

function rysuj() {
  const T = czas(), teraz = performance.now() / 1000;
  klatka = Math.floor(T * 8) % 997; ziarno = 0;
  kam = mix(panOd, strona, gl(odc(teraz, panT, panT + 1.8)));
  const k = Math.floor(T / KROK), t = T - k * KROK, g = plotno.g;
  c.setTransform(g, 0, 0, g, 0, 0); c.lineCap = c.lineJoin = "round";
  c.fillStyle = TUSZ; c.fillRect(0, 0, W, H);
  c.translate(-kam * ODL, 0);
  for (const nr of [0, 1]) {
    if (Math.abs(nr - kam) * ODL >= W) continue;
    c.save(); c.beginPath(); c.rect(nr * ODL, 0, W, H); c.clip();
    c.fillStyle = TLO[nr][0]; c.fillRect(nr * ODL, 0, W, H);
    c.fillStyle = TLO[nr][1]; c.fillRect(nr * ODL, PODL - 6 * S, W, H);
    osoba(nr, T);
    if (t >= PUSC) {
      const L = lot(k, t), dal = L.u < 0.5; // rzecz odwraca się w połowie, czyli tam, gdzie nikt nie widzi
      w(L.x, L.y, () => RZECZY[(((k + 1) % 7) + 7) % 7](t), 0, S * (dal ? L.d : -L.d), S);
    }
    c.restore();
  }
  // Szpara między ekranami. Widać ją tylko w czasie przejścia.
  c.save(); c.translate(W + (ODL - W) / 2, H / 2); c.rotate(-Math.PI / 2);
  c.fillStyle = KREM; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `${Math.min(26, (ODL - W) * 0.3)}px "Trebuchet MS", sans-serif`;
  c.fillText(Jezyk.t("no cable here", "tu nie ma kabla"), 0, 0); c.restore();
  requestAnimationFrame(rysuj);
}

const $ = id => document.getElementById(id);
function opisz() {
  const druga = strona ? "left" : "right";
  calosc.classList.toggle("prawa", strona === 1);
  $("qr").setAttribute("viewBox", `0 0 ${QR[druga].n} ${QR[druga].n}`);
  $("qr").innerHTML = `<path d="${QR[druga].d}" fill="${TUSZ}" shape-rendering="crispEdges"/>`;
  $("okienko").href = "#" + druga;
  $("gdzie").textContent = strona
    ? Jezyk.t("Scan this with a phone and hold it to the left of this screen.", "Zeskanuj to telefonem i przystaw go z lewej strony tego ekranu.")
    : Jezyk.t("Scan this with a phone and hold it to the right of this screen.", "Zeskanuj to telefonem i przystaw go z prawej strony tego ekranu.");
  $("ile").textContent = (Math.round(przes * 10) / 10).toFixed(1).replace(".", Jezyk.t(".", ",")) + " s";
}
function idz(nr, odRazu) {
  if (nr === strona && !odRazu) return;
  panOd = odRazu || spokoj ? nr : kam; strona = nr; panT = performance.now() / 1000; opisz();
}
const zAdresu = () => location.hash === "#right" ? 1 : 0;
$("przejdz").onclick = () => { idz(1 - strona); history.replaceState(null, "", strona ? "#right" : "#left"); };
$("drugi").onclick = () => $("okno").showModal();
$("zamknij").onclick = () => $("okno").close();
$("okno").onclick = e => { if (e.target === $("okno")) $("okno").close(); };
// „Wcześniej” znaczy: rzuty mają tu wypadać wcześniej, więc zegar pracy idzie do przodu.
$("wczesniej").onclick = () => { przes += 0.1; opisz(); };
$("pozniej").onclick = () => { przes -= 0.1; opisz(); };
addEventListener("hashchange", () => idz(zAdresu()));
addEventListener("resize", wymiary);
document.addEventListener("jezyk", opisz);
wymiary(); idz(zAdresu(), true); kam = strona; rysuj();
