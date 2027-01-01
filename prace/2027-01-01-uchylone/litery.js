// Alfabet rysowany jedną grubością pisaka. Litera nie jest skalowana, tylko układana od nowa
// w dowolnym prostokącie, więc "NO" i "WILL I COOK" mogą zająć to samo miejsce i mieć zdrowe kreski.
// Punkt: [x, y] albo [x, y, 1], gdy róg ma być okrągły. Liczba na początku to szerokość litery.
const Litery = (() => {
  const Z = {
    A: [1, [[0,1],[0,0,1],[1,0,1],[1,1]], [[0,.6],[1,.6]]],
    B: [1, [[0,.48],[0,0],[.9,0,1],[.9,.48,1],[0,.48]], [[0,.48],[1,.48,1],[1,1,1],[0,1],[0,.48]]],
    C: [.95, [[1,.27],[1,0,1],[0,0,1],[0,1,1],[1,1,1],[1,.73]]],
    D: [1, [[0,1],[0,0],[1,0,1],[1,1,1],[0,1],[0,.5]]],
    E: [.85, [[1,0],[0,0],[0,1],[1,1]], [[0,.5],[.82,.5]]],
    F: [.8, [[1,0],[0,0],[0,1]], [[0,.5],[.82,.5]]],
    G: [1, [[1,.27],[1,0,1],[0,0,1],[0,1,1],[1,1,1],[1,.54],[.58,.54]]],
    H: [1, [[0,0],[0,1]], [[1,0],[1,1]], [[0,.5],[1,.5]]],
    I: [0, [[.5,0],[.5,1]]],
    J: [.8, [[1,0],[1,1,1],[0,1,1],[0,.73]]],
    K: [.95, [[0,0],[0,1]], [[1,0],[0,.6]], [[.36,.4],[1,1]]],
    L: [.8, [[0,0],[0,1],[1,1]]],
    M: [1.35, [[0,1],[0,0],[.5,.62],[1,0],[1,1]]],
    N: [1.05, [[0,1],[0,0],[1,1],[1,0]]],
    O: [1, [[.5,0],[1,0,1],[1,1,1],[0,1,1],[0,0,1],[.5,0]]],
    P: [.95, [[0,1],[0,0],[1,0,1],[1,.55,1],[0,.55]]],
    R: [1, [[0,1],[0,0],[1,0,1],[1,.53,1],[0,.53]], [[.54,.6],[1,1]]],
    S: [.95, [[1,.25],[1,0,1],[0,0,1],[0,.49,1],[1,.49,1],[1,1,1],[0,1,1],[0,.75]]],
    T: [.95, [[0,0],[1,0]], [[.5,0],[.5,1]]],
    U: [1, [[0,0],[0,1,1],[1,1,1],[1,0]]],
    V: [1.05, [[0,0],[.5,1],[1,0]]],
    W: [1.45, [[0,0],[.25,1],[.5,.2],[.75,1],[1,0]]],
    Y: [1, [[0,0],[.5,.52],[1,0]], [[.5,.52],[.5,1]]],
    Z: [.95, [[0,0],[1,0],[0,1],[1,1]]],
    "'": [0, [[.5,0],[.5,.2]]],
    ".": [0, [[.5,1],[.5,1.001]]],
    ",": [0, [[.5,1],[.35,1.28]]],
    "?": [.85, [[0,.27],[0,0,1],[1,0,1],[1,.5,1],[.5,.5,1],[.5,.7]], [[.5,1],[.5,1.001]]],
  };
  const kreska = [[.42,-.2],[.68,-.32]], kropka = [[.5,-.26],[.501,-.26]], ogonek = [[1,1],[.78,1.14,1],[.78,1.25,1],[1,1.25]];
  for (const [n, z, d] of [["Ą","A",ogonek],["Ę","E",ogonek],["Ć","C",kreska],["Ń","N",kreska],["Ó","O",kreska],["Ś","S",kreska],["Ź","Z",kreska],["Ż","Z",kropka],["Ł","L",[[-.22,.66],[.55,.4]]]])
    Z[n] = [...Z[z], d];

  const ODSTEP = .36, SPACJA = .62, WASKA = .24; // w szerokościach litery
  const miara = t => [...t].reduce((s, c) => s + (c === " " ? SPACJA : (Z[c][0] || WASKA) + ODSTEP), 0);

  // Wypełnia tekstem prostokąt x, y, w, h. Funkcja "gdzie" pozwala go potem pochylić.
  function pisz(ctx, tekst, x, y, w, h, gdzie = (a, b) => [a, b], maks = .2) {
    // odstępy i spacje mają górną granicę, resztę szerokości biorą litery
    let u = w / miara(tekst), odstep, spacja;
    const znaki = [...tekst], spacji = znaki.filter(c => c === " ").length, liter = znaki.length - spacji;
    const litery = miara(tekst) - spacji * SPACJA - liter * ODSTEP;
    for (let i = 0; i < 6; i++) {
      odstep = Math.min(u * ODSTEP, h * .24); spacja = Math.min(u * SPACJA, h * .36);
      u = (w - liter * odstep - spacji * spacja) / litery;
    }
    const g = Math.min(u * .27, h * maks), e = Math.min(h, u * 2.2); // e: wysokość, od której liczą się kreski i ogonki
    ctx.lineWidth = g; ctx.lineCap = "square"; ctx.lineJoin = "round";
    let px = x + odstep / 2;
    for (const c of tekst) {
      if (c === " ") { px += spacja; continue; }
      const lw = (Z[c][0] || WASKA) * u, a = px + g / 2, sz = Math.max(0, lw - g), wy = h - g;
      for (const k of Z[c].slice(1)) linia(ctx, k.map(p => [...gdzie(a + p[0] * sz, y + g / 2 + (p[1] < 0 ? p[1] * e : p[1] > 1 ? wy + (p[1] - 1) * e : p[1] * wy)), p[2]]));
      px += lw + odstep;
    }
  }
  function linia(ctx, p) {
    const dl = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) {
      const q = p[i], n = p[i + 1];
      if (q[2] && n) {
        const l1 = dl(p[i - 1], q) * (p[i - 1][2] ? .5 : .85), l2 = dl(q, n) * (n[2] ? .5 : .85);
        ctx.arcTo(q[0], q[1], n[0], n[1], Math.min(l1, l2));
      } else ctx.lineTo(q[0], q[1]);
    }
    ctx.stroke();
  }
  return { pisz, linia, miara };
})();
