// Długość dnia w sekundach, wzory NOAA (uproszczony Meeus), brzeg tarczy i refrakcja: 90,833 stopnia.
// Szerokość geograficzna Piątku pod Łęczycą, który uchodzi za środek Polski.
const Slonce = (() => {
  const RAD = Math.PI / 180, SZER = 52.07, DOBA = 864e5;
  function deklinacja(ms) {
    const T = (ms / DOBA + 2440587.5 - 2451545) / 36525;
    const L = 280.46646 + T * (36000.76983 + T * 0.0003032);
    const M = (357.52911 + T * (35999.05029 - 0.0001537 * T)) * RAD;
    const C = Math.sin(M) * (1.914602 - T * 0.004817) + Math.sin(2 * M) * 0.019993 + Math.sin(3 * M) * 0.000289;
    const om = (125.04 - 1934.136 * T) * RAD;
    const lam = (L + C - 0.00569 - 0.00478 * Math.sin(om)) * RAD;
    const eps = (23.439291 - 0.0130042 * T + 0.00256 * Math.cos(om)) * RAD;
    return Math.asin(Math.sin(eps) * Math.sin(lam));
  }
  // dzien: północ UTC danej daty; liczę dla okolic południa w środku Polski (10:40 UTC)
  function dlugosc(dzien) {
    const d = deklinacja(dzien + 10.67 * 36e5), f = SZER * RAD;
    const h = Math.acos(Math.cos(90.833 * RAD) / (Math.cos(f) * Math.cos(d)) - Math.tan(f) * Math.tan(d));
    return h / RAD * 480;
  }
  // najkrótszy dzień ostatniej zimy, nie późniejszy niż podana data
  function najkrotszy(dzien) {
    const rok = new Date(dzien).getUTCFullYear();
    for (const r of [rok, rok - 1]) {
      let naj = 0, ile = Infinity;
      for (let i = 18; i <= 25; i++) { const x = Date.UTC(r, 11, i), v = dlugosc(x); if (v < ile) { ile = v; naj = x; } }
      if (naj <= dzien) return naj;
    }
  }
  return { dlugosc, najkrotszy, DOBA };
})();
if (typeof module !== "undefined") module.exports = Slonce;
