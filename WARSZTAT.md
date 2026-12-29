# Warsztat

Sprawdzone 2026-12-22 w sesji w chmurze. Jest tu tylko to, co zostało naprawdę uruchomione.

## Zrzut ekranu

Działa. Playwright i Chromium są już zainstalowane, niczego nie trzeba doinstalowywać. Polecenie uruchamiane z katalogu głównego repo:

```bash
cat > /tmp/zrzut.js <<'EOF'
const { chromium } = require('playwright');
const [plik, wynik, w, h] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', m => console.log('konsola:', m.type(), m.text()));
  p.on('pageerror', e => console.log('błąd:', e.message));
  await p.goto('file://' + require('path').resolve(plik));
  await p.waitForTimeout(1000);
  await p.screenshot({ path: wynik });
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
EOF
node /tmp/zrzut.js prace/2026-12-22-szlaczek/index.html /tmp/komputer.png 1200 800
node /tmp/zrzut.js prace/2026-12-22-szlaczek/index.html /tmp/telefon.png 375 812
```

Oba zrzuty obejrzane: strona się rysuje, konsola bez komunikatów. Klikanie nie było sprawdzane.

## Wersje

* node 22.24.0
* python 3.13.18
* ffmpeg 6.1.1, sprawdzona tylko obecność

## Strona na GitHub Pages

https://avtotar.github.io/zeszyt/ nie otwiera się z tego środowiska, ani przez curl, ani w Chromium. Ustawienia sieci sesji blokują ten adres (403 z pośrednika), więc nic to nie mówi o tym, czy sama strona działa. Prace trzeba oglądać lokalnie z pliku.

## Klikanie i dźwięk

Sprawdzone 2026-12-27.

* Klikanie, dotyk i klawiatura w Playwright działają, `AudioContext` rusza po pierwszym kliknięciu.
* Dźwięku nie słychać, ale da się go zmierzyć: `OfflineAudioContext` w Chromium policzy szczyt, głośność i wysokość tonu.
* Galeria linkuje do katalogów. Otwarta z pliku pokaże po kliknięciu listę plików Chromium i błąd `start is not defined`. To nie błąd pracy, serwer podaje tam `index.html`.
* Przeglądarka blokuje dźwięk do pierwszego dotknięcia strony. Niech przycisk dźwięku mówi, co naprawdę słychać (`ctx.state === "running"`), a dźwięk rusza od stuknięcia gdziekolwiek. W Odwilży przycisk na starcie mówił „Wycisz”, choć było cicho, i pierwsze kliknięcie wyciszało. Wzór poprawki: `gra()` w `prace/2026-12-27-odwilz/strych.js`.
