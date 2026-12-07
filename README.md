# LiveEQ Academy

**Lernen, wie man live mischt, ohne dass ein Mischpult danebensteht.**

LiveEQ Academy ist eine deutschsprachige Lern-App für EQ, Gehörtraining und Live-Mixing. Sie läuft komplett lokal im Browser oder als Desktop-App, ohne Konto, Cloud oder Upload deiner Musik.

Version **0.5.0-beta.1** · [Änderungen](CHANGELOG.md) · [Anleitung Pult-Simulator](docs/PULT-SIMULATOR.md) · [Desktop-Anleitung](docs/DESKTOP-ANLEITUNG.md)

![Pult-Simulator mit Behringer-X32-Bedienkonzept](screenshots/Design-Modern-X32.png)

## Was drin ist

| Bereich | Seite | Inhalt |
|---|---|---|
| Lernen | `lessons.html` | 12 Lektionen mit Wissensfragen |
| Hören | `eq-lab.html` | Eigenen Song laden, EQ mit 4 Bändern, Hoch-/Tiefpass, Analyzer, A/B, Loop |
| Hören | `ear-training.html` | Frequenzen erkennen in drei Schwierigkeitsstufen |
| **Mischen** | `mixer-console.html` | **Pult-Simulator mit 10 echten Bedienkonzepten** |
| Mischen | `mixer.html` | Stem-Mixer für bis zu 12 eigene Spuren |
| Überblick | `progress.html` | Lernstand, Export/Import |

## Pult-Simulator: zehn echte Bedienkonzepte

Jedes Pult hat seine eigene Logik, und genau die übt man hier: Ebenen, Tastenbezeichnungen und den Weg, wie Monitor-Sends auf die Fader kommen.

| Pult | Wie es denkt |
|---|---|
| Analoges Pult | Alle Regler direkt am Kanal |
| Behringer X32 · Midas M32 | Ebenen links/rechts, SEL, **SENDS ON FADER** |
| Behringer WING | Quellen-Konzept (Gain an der Source), drei Fader-Sektionen |
| Yamaha TF-Serie | Touch & Turn, GainFinder, **ON-Tasten statt Mute** |
| Yamaha CL / QL | SELECTED CHANNEL und Centralogic |
| Allen & Heath SQ · Qu | **Mix-Tasten**: Mix wählen, Fader zeigen die Sends |
| Soundcraft Si Expression | **FaderGlow** und VCA statt DCA |
| Soundcraft Ui24R | Bedienung per Tablet mit Mix/Aux-Reitern |

Dazu gibt es 11 geführte Übungen (Gain, Balance, Hochpass, EQ, Kompressor, Hall, Monitormix, „kein Ton“, Pre/Post, DCA-Gruppen, Bus-Master). Bei jeder Übung zeigt „Nächster Schritt“ den **Arbeitsweg am gewählten Pult**. Übungen, bei denen es auf den Weg ankommt, werden nur anerkannt, wenn du ihn auch gehst, also z. B. wirklich über Sends on Fader oder die Mix-Taste.

Unter der Oberfläche läuft ein echter Audioweg: acht Kanäle mit Gain, Hochpass, EQ, Kompressor, Pan, zwei Monitor-Bussen (Pre/Post), Hall und Delay, vier DCA/VCA-Gruppen und einem Schutzbegrenzer am Ausgang.

> Unabhängige Lernsimulation. Die Bedienwege sind vereinfacht nachgebildet, das Aussehen ist ein eigenes Design. Behringer, Midas, Yamaha, Allen & Heath und Soundcraft sind Marken ihrer Inhaber; dieses Projekt steht in keiner Verbindung zu ihnen.

## Drei Designs

Oben rechts in der Navigation umschaltbar, die Wahl wird im Browser gespeichert:

- **Modern**: klar und aufgeräumt
- **Pult**: Hardware-Look mit gebürstetem Metall, Gummitasten, LED-Metern und Fader-Kappen
- **Tablet**: große Touch-Flächen wie in einer iPad-Mixing-App

| Modern | Pult | Tablet |
|---|---|---|
| ![Modern](screenshots/Design-Modern-X32.png) | ![Pult](screenshots/Design-Pult-Si.png) | ![Tablet](screenshots/Design-Tablet-Ui24R.png) |

## Starten

**Im Browser** (Python 3 genügt, kein npm nötig):

```bash
python3 -m http.server 8000
```

Dann **http://localhost:8000** öffnen. Unter Windows ggf. `py -m http.server 8000`. Bitte nicht per Doppelklick (`file://`) öffnen, sonst funktioniert die Speicherung nicht zuverlässig.

**Als Desktop-App** (Entwickler):

```bash
npm install
npm start
```

Installer werden über GitHub Actions oder `npm run dist:win|mac|linux` gebaut, siehe [Desktop-Anleitung](docs/DESKTOP-ANLEITUNG.md).

## Datenschutz und Lautstärke

- Deine Audiodateien werden nur im Browser dekodiert und nie hochgeladen. Nach dem Neuladen sind sie weg.
- Lernstand, Szenen und Design-Wahl liegen im `localStorage` des Browsers.
- Es werden keine externen Schriften, Bibliotheken oder CDNs geladen.
- **Lautstärke:** Alle Ausgänge laufen über Kompressor und Begrenzer auf ca. −1 dBFS. Das ist kein Gehörschutz. Stell die Lautstärke am Gerät vor dem Start niedrig.

## Tests

```bash
node --test tests/*.test.cjs          # Audio-Engine, Pultprofile, DCA, Begrenzer, Designs
python tests/static_check.py          # Dateiverweise und JavaScript-Syntax
python tests/web_server_test.py       # alle Seiten über lokalen Server
python tests/browser_console_test.py  # Chromium: Pulte, Audio, Übungen, Designs (benötigt Playwright)
python tests/smoke_test.py            # Chromium: übrige Seiten (benötigt Playwright)
```

## Projektaufbau

```
*.html                 Seiten
style.css · themes.css Grundstil und die drei Designs (theme.js speichert die Wahl)
console-profiles.js    Die zehn Pultprofile: Ebenen, Begriffe, Arbeitswege, Kennzahlen
console-engine.js      Audio des Pult-Simulators (Web Audio API)
console-app.js         Oberfläche des Pult-Simulators
audio-engine.js        Audio für EQ Lab, Gehörtraining und Stem-Mixer
script.js              Lektionen, EQ Lab, Gehörtraining, Stem-Mixer, Fortschritt
desktop/main.js        Electron-Hülle
docs/                  Anleitungen und frühere Testberichte
original/              Ursprüngliche Startdateien (Archiv)
```

Ein neues Pult hinzufügen: in `console-profiles.js` ein Profil mit Begriffen, Ebenen und Arbeitswegen anlegen und in `ORDER` eintragen. Der Test in `tests/visual-console.test.cjs` prüft, dass nichts fehlt.

## Lizenz

Noch keine Open-Source-Lizenz festgelegt, siehe [LICENSE-NOTE.md](LICENSE-NOTE.md).
