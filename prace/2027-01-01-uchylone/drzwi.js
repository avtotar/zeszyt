// Osiem zdań, każde pocięte na cztery części. Drzwi zatrzymują się tylko na cięciach,
// a po każdym cięciu zostaje osiem całych zdań. Interpunkcja stoi na początku następnej części,
// żeby nie wystawała, zanim jest potrzebna.
const TEKST = {
  en: [
    ["NO", "BODY", " IS HOME", " BUT ME."],
    ["DON'T", " STAND", " THERE", " FREEZING."],
    ["LEAVE", " ME", " YOUR COAT", ", SIT DOWN."],
    ["I HATE", " GUESTS", " WHO LEAVE", " HUNGRY."],
    ["NEVER", " AGAIN", " WILL I COOK", " FOR ONE."],
    ["I'M TIRED", " OF PEOPLE", " WHO STOP", " AT HELLO."],
    ["ENOUGH", " TALK", " ABOUT ME", ". AND YOU?"],
    ["SHUT", " THE DOOR", " BEHIND YOU", ". SOUP'S ON."],
  ],
  pl: [
    ["NIE", " MA", " NIKOGO", ", TYLKO JA."],
    ["PRZESTAŃ", " PUKAĆ", " TAK CICHO", ", WEJDŹ."],
    ["IDŹ", " SOBIE", " PO KRZESŁO", " I SIADAJ."],
    ["NIE LUBIĘ", " GOŚCI", ", CO WYCHODZĄ", " GŁODNI."],
    ["NIGDY", " WIĘCEJ", " OBIADÓW", " SOLO."],
    ["MAM DOŚĆ", " LUDZI", " NA SCHODACH", " BEZ IMION."],
    ["KONIEC", " GADANIA", " O MNIE", ". A TY?"],
    ["ZAMKNIJ", " DRZWI", " ZA SOBĄ", ". JEST ZUPA."],
  ],
};
const plotno = document.getElementById("scena"), ctx = plotno.getContext("2d"), rada = document.getElementById("rada");
const spokoj = matchMedia("(prefers-reduced-motion: reduce)");
let W = 0, H = 0, stopnie = [0, 0, 0, 0, 0], x = 0, cel = 0, kierunek = 1, bylOtwarte = false, chwyt = null, klatka = 0;

const wiersze = () => TEKST[Jezyk.teraz];
const zdania = n => wiersze().map(w => w.slice(0, n).join("")).join(n < 4 ? ". " : " ");

function mierz() {
  const r = plotno.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1);
  W = r.width; H = r.height;
  plotno.width = Math.round(W * d); plotno.height = Math.round(H * d);
  ctx.setTransform(d, 0, 0, d, 0, 0);
  const lewy = margines(), miejsce = W - lewy - skrzydlo();
  const szer = [0, 1, 2, 3].map(k => Math.max(...wiersze().map(w => Litery.miara(w[k]))));
  const suma = szer.reduce((a, b) => a + b);
  let s = lewy;
  stopnie = [0, ...szer.map(v => s += miejsce * v / suma)];
  x = stopnie[cel];
  rysuj();
}
const margines = () => Math.max(5, W * .016);
const skrzydlo = () => Math.max(24, W * .04); // tyle drzwi wystaje, gdy są otwarte na oścież

function mieszaj(a, b, t) { return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`; }

function rysuj() {
  const o = x / stopnie[4], jezyk = Jezyk.teraz;
  // im szerzej, tym cieplej
  ctx.fillStyle = mieszaj([196, 214, 214], [255, 190, 120], o); ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = mieszaj([38, 48, 62], [186, 22, 42], o);
  const gora = H * .045, skok = (H - gora * 1.1) / 8, h = skok * .64;
  wiersze().forEach((w, i) => w.forEach((t, k) => {
    const od = k ? stopnie[k] : margines();
    if (od < x) Litery.pisz(ctx, t, od, gora + i * skok + skok * .16, stopnie[k + 1] - od, h);
  }));
  // drzwi: zawias po prawej, wolna krawędź oddala się i maleje
  const sz = W - x, w = H * .05 * o;
  const gdzie = (u, v) => { const s = w * (1 - u); return [x + u * sz, s + v * (H - 2 * s)]; };
  const wielokat = (...p) => { ctx.beginPath(); p.forEach(([a, b]) => ctx.lineTo(...gdzie(a, b))); ctx.closePath(); };
  ctx.fillStyle = "#0f5a45"; wielokat([0, 0], [1, 0], [1, 1], [0, 1]); ctx.fill();
  if (x > .5) { ctx.fillStyle = "#07291f"; const g = Math.min(6, 2 + o * 6); ctx.beginPath(); ctx.moveTo(x, w); ctx.lineTo(x + g, w); ctx.lineTo(x + g, H - w); ctx.lineTo(x, H - w); ctx.fill(); }
  ctx.strokeStyle = "#ffe9dc";
  const napis = jezyk === "pl" ? "UCHYLONE" : "AJAR", poz = Math.min(1, Math.max(0, (sz - W * .12) / (W * .1)));
  if (poz > 0) { ctx.globalAlpha = poz; Litery.pisz(ctx, napis, sz * .1, H * .1, sz * .8, H * .24, (a, b) => gdzie(a / sz, b / H), .14); ctx.globalAlpha = 1; }
  galka(sz, gdzie);
}
function galka(sz, gdzie) {
  const r = Math.min(20, Math.max(7, sz * .16)), cx = x + Math.min(sz * .5, r + 16), cy = H * .53;
  ctx.fillStyle = "#ffbe78"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
}

function powiedz() {
  const t = Jezyk.t;
  rada.textContent = cel === 4 ? t("Now close it, slowly.", "A teraz zamykaj, powoli.")
    : cel === 0 ? (bylOtwarte ? t("Try again, if you like.", "Możesz spróbować jeszcze raz.") : t("Pull the door.", "Pociągnij drzwi."))
    : cel === 1 && !bylOtwarte ? t("Pull it wider.", "Pociągnij szerzej.")
    : t("You hear only what fits through the gap.", "Słychać tylko to, co mieści się w szparze.");
  plotno.setAttribute("aria-valuenow", cel);
  plotno.setAttribute("aria-valuetext", cel ? zdania(cel) : t("closed", "zamknięte"));
}
function ustaw(n) {
  cel = Math.max(0, Math.min(4, n));
  if (cel === 4) { kierunek = -1; bylOtwarte = true; }
  if (cel === 0) kierunek = 1;
  powiedz();
  if (!klatka) klatka = requestAnimationFrame(ruch);
}
function ruch() {
  klatka = 0;
  if (chwyt && chwyt.ruszyl) return;
  const r = stopnie[cel] - x;
  if (Math.abs(r) < .4 || spokoj.matches) { x = stopnie[cel]; rysuj(); return; }
  x += r * .13; rysuj();
  klatka = requestAnimationFrame(ruch);
}
const najblizszy = v => stopnie.reduce((b, s, i) => Math.abs(s - v) < Math.abs(stopnie[b] - v) ? i : b, 0);

plotno.addEventListener("pointerdown", e => {
  if (e.button || chwyt) return;
  chwyt = { id: e.pointerId, od: e.clientX, x, z: cel, ruszyl: false };
  plotno.setPointerCapture(e.pointerId);
});
plotno.addEventListener("pointermove", e => {
  if (!chwyt || e.pointerId !== chwyt.id) return;
  const d = e.clientX - chwyt.od;
  if (!chwyt.ruszyl && Math.abs(d) < 7) return;
  chwyt.ruszyl = true; plotno.classList.add("trzyma");
  x = Math.max(0, Math.min(stopnie[4], chwyt.x + d)); rysuj();
});
function pusc(e) {
  if (!chwyt || e.pointerId !== chwyt.id) return;
  const c = chwyt; chwyt = null; plotno.classList.remove("trzyma");
  if (!c.ruszyl) { if (e.type === "pointerup") ustaw(cel + kierunek); return; }
  // wystarczy lekkie pociągnięcie, żeby drzwi poszły o jeden stopień
  let n = najblizszy(x);
  const d = x - c.x;
  if (n === c.z && Math.abs(d) > 24) n += Math.sign(d);
  if (n !== c.z) kierunek = Math.sign(n - c.z);
  ustaw(n);
}
plotno.addEventListener("pointerup", pusc);
plotno.addEventListener("pointercancel", pusc);
plotno.addEventListener("keydown", e => {
  const k = { ArrowRight: cel + 1, ArrowUp: cel + 1, ArrowLeft: cel - 1, ArrowDown: cel - 1, Home: 0, End: 4, " ": cel + kierunek, Enter: cel + kierunek }[e.key];
  if (k === undefined || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault(); ustaw(k);
});
document.addEventListener("jezyk", () => { powiedz(); mierz(); });
new ResizeObserver(mierz).observe(plotno);
mierz(); powiedz();
// ktoś uchyla, zanim zdążysz zapukać
setTimeout(() => { if (!cel && !chwyt) ustaw(1); }, 900);
