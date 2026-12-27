// Dźwięki kropli. Wszystko liczone, żadnych nagrań.
// kap() przyjmuje dowolny kontekst, więc da się to samo policzyć w OfflineAudioContext i zmierzyć.
const Dzwiek = (() => {
  const SKALA = [0, 2, 5, 7, 9];
  const ton = i => 196 * 2 ** (Math.floor(i / 5) + SKALA[i % 5] / 12);
  // [krotność, głośność, wybrzmiewanie w s]
  const MATERIAL = {
    blacha: [[1, 1, 1], [2.76, .3, .45], [5.4, .12, .2]],
    emalia: [[1, 1, .6], [2, .3, .3], [3.01, .15, .15]],
    szklo:  [[1, 1, 1.2], [2.32, .2, .5], [4.25, .08, .25]],
    butelka:[[1, 1, .4], [2, .1, .15]],
    guma:   [[1, 1, .16], [1.5, .3, .08]],
    deska:  [[1, 1, .07], [1.93, .6, .05]],
    filc:   [[1, 1, .05]]
  };
  const GLOSNOSC = { blacha: .2, emalia: .24, szklo: .17, butelka: .26, guma: .38, deska: .3, filc: .16 };
  let szum = null;
  function szumDla(ctx) {
    if (szum && szum.sampleRate === ctx.sampleRate) return szum;
    szum = ctx.createBuffer(1, ctx.sampleRate * .1, ctx.sampleRate);
    const d = szum.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return szum;
  }
  // wyjście z małym pogłosem strychu
  function wyjscie(ctx) {
    const we = ctx.createGain(), pog = ctx.createConvolver(), ile = ctx.createGain(), lim = ctx.createDynamicsCompressor();
    const n = Math.floor(ctx.sampleRate * .9), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4; }
    pog.buffer = b; ile.gain.value = .3; lim.threshold.value = -14; lim.ratio.value = 6;
    we.connect(lim); we.connect(pog).connect(ile).connect(lim); lim.connect(ctx.destination);
    return we;
  }
  function kap(ctx, wy, t, { f, material, pan = 0, sila = 1 }) {
    const p = ctx.createStereoPanner(), g0 = GLOSNOSC[material] * sila;
    p.pan.value = pan; p.connect(wy);
    for (const [k, v, d] of MATERIAL[material]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), fk = f * k;
      o.frequency.setValueAtTime(fk * .93, t);
      o.frequency.exponentialRampToValueAtTime(fk, t + .025);   // kropla zawsze trochę podjeżdża
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(g0 * v, t + .004);
      g.gain.exponentialRampToValueAtTime(1e-4, t + .004 + d * 1.6);
      o.connect(g).connect(p); o.start(t); o.stop(t + .02 + d * 1.6);
    }
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = szumDla(ctx);
    fl.type = "bandpass"; fl.Q.value = .8; fl.frequency.value = material === "filc" ? 350 : material === "deska" ? 900 : 3200;
    g.gain.setValueAtTime(g0 * (material === "filc" ? 1.2 : .35), t); g.gain.exponentialRampToValueAtTime(1e-4, t + .04);
    s.connect(fl).connect(g).connect(p); s.start(t); s.stop(t + .05);
  }
  return { ton, wyjscie, kap };
})();
