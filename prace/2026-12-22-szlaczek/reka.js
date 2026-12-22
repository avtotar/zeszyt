// Ręka, która przepisuje. Dostaje jeden wiersz i oddaje jeden wiersz.
// Nie wie, który to wiersz z kolei, ani co było na początku.
(function (root) {
  const N = 1024;        // tyle punktów widzi w przepisywanej linii (potęga dwójki)
  const SRODEK = 13;     // wysokość, wokół której porusza się dłoń
  const PROMIEN = 12.5;  // zamach, przy którym jest jej wygodnie
  const SKOK = 40;       // odstęp, w którym naturalnie wraca

  const COS = new Float64Array(N), SIN = new Float64Array(N);
  for (let i = 0; i < N; i++) { COS[i] = Math.cos(2 * Math.PI * i / N); SIN[i] = Math.sin(2 * Math.PI * i / N); }

  function rowno(pts, n) {
    const d = [0];
    for (let i = 1; i < pts.length; i++)
      d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = d[d.length - 1] || 1, out = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const t = (L * i) / (n - 1);
      while (j < d.length - 2 && d[j + 1] < t) j++;
      const u = (t - d[j]) / ((d[j + 1] - d[j]) || 1);
      out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u,
                pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u]);
    }
    return out;
  }

  function gauss() {
    return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  }

  function przepisz(wiersz, W) {
    const p = rowno(wiersz, N);
    const k0 = W / SKOK, K = Math.min(400, Math.ceil(k0 * 9));
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      re[i] = p[i][0] - (W * i) / (N - 1);
      im[i] = p[i][1] - SRODEK;
    }
    // co widzi: ruch rozłożony na obroty w lewo (k > 0) i w prawo (k < 0)
    const A = new Float64Array(2 * K + 1), B = new Float64Array(2 * K + 1);
    for (let k = -K; k <= K; k++) {
      let a = 0, b = 0;
      for (let i = 0; i < N; i++) {
        const f = (-k * i) & (N - 1), c = COS[f], s = SIN[f];
        a += re[i] * c - im[i] * s;
        b += re[i] * s + im[i] * c;
      }
      A[k + K] = a / N; B[k + K] = b / N;
    }
    // nawyki: ostre rogi się zaokrąglają, a jeden ruch przychodzi łatwiej niż inne
    for (let k = -K; k <= K; k++) {
      const lubi = Math.exp(-(((k - k0) / (k0 * 0.33)) ** 2));
      const g = Math.exp(-((k / (k0 * 13)) ** 2)) * (0.9 + 0.2 * lubi) * (Math.abs(k) < k0 * 0.3 ? 0.9 : 1);
      A[k + K] *= g; B[k + K] *= g;
    }
    // budowa nadgarstka: obrót nie jest kołem, tylko pochyloną elipsą
    const ra = -0.34 * Math.cos(0.75), rb = 0.34 * Math.sin(0.75);
    for (let k = 1; k <= K; k++) {
      const w = 0.25 * Math.exp(-(((k - k0) / (k0 * 0.4)) ** 2));
      const a = A[k + K], b = -B[k + K];
      A[K - k] += w * (ra * a - rb * b - A[K - k]);
      B[K - k] += w * (ra * b + rb * a - B[K - k]);
    }
    // drżenie
    for (let k = 1; k <= k0 * 2; k++) {
      const s = 0.55 / Math.sqrt(k0);
      A[K + k] += s * gauss(); B[K + k] += s * gauss();
      A[K - k] += s * gauss(); B[K - k] += s * gauss();
    }
    const X = new Float64Array(N), Y = new Float64Array(N), M = new Float64Array(N + 1);
    for (let i = 0; i < N; i++) {
      let x = 0, y = 0;
      for (let k = -K; k <= K; k++) {
        const f = (k * i) & (N - 1), c = COS[f], s = SIN[f];
        x += A[k + K] * c - B[k + K] * s;
        y += A[k + K] * s + B[k + K] * c;
      }
      X[i] = x; Y[i] = y; M[i + 1] = M[i] + x * x + y * y;
    }
    // zamach wraca do wygodnego, miejsce po miejscu
    const okno = Math.round(N / k0), out = [];
    for (let i = 0; i < N; i++) {
      const a = Math.max(0, i - okno), b = Math.min(N, i + okno);
      const moc = Math.sqrt((M[b] - M[a]) / (b - a)) || 1e-6;
      const g = Math.min(1.25, Math.max(0.8, (PROMIEN / moc) ** 0.2));
      out.push([(W * i) / (N - 1) + X[i] * g, SRODEK + Y[i] * g]);
    }
    return out;
  }

  // mój pierwszy wiersz: domy, świerki, kot, płot, wszystko jedną kreską
  const DOM = [[0,0],[2,0],[2,15],[-2,15],[13,28],[18,23],[18,29],[22,29],[22,20],[28,15],[24,15],[24,0],[27,0]];
  const SWIERK = [[0,0],[9,0],[9,4],[0,4],[7,12],[3,12],[11,29],[19,12],[15,12],[22,4],[13,4],[13,0],[22,0]];
  const KOT = [[0,0],[4,0],[3,7],[6,13],[5,22],[8,19],[12,19],[15,22],[14,13],[18,7],[18,0],[25,0],[28,5],[26,10],[29,5],[29,0]];
  const PLOT = [[0,0],[0,11],[3,15],[6,11],[6,0],[10,0],[10,11],[13,15],[16,11],[16,0],[20,0],[20,11],[23,15],[26,11],[26,0]];
  function poczatek(W) {
    const kolej = [DOM, SWIERK, KOT, PLOT, SWIERK, DOM, SWIERK, SWIERK, KOT];
    const szer = m => Math.max(...m.map(q => q[0]));
    const wyb = []; let suma = 0, i = 0;
    while (suma + szer(kolej[i % 9]) + 8 < W - 8) { const m = kolej[i++ % 9]; wyb.push(m); suma += szer(m) + 8; }
    const odstep = 8 + (W - suma - 8) / (wyb.length + 1);
    const out = [[0, 0]]; let x = odstep;
    for (const m of wyb) { for (const q of m) out.push([x + q[0], q[1]]); x += szer(m) + odstep; }
    out.push([W, 0]);
    return out;
  }

  const R = { przepisz, poczatek, rowno };
  if (typeof module !== "undefined") module.exports = R; else root.Reka = R;
})(this);
