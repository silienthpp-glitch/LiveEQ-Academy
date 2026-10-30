# LiveEQ Academy – Visuelles Live-Mixer-Training

**Entwicklungsstand:** 0.4.0-beta.1 · eigenständiges LiveEQ-Projekt, **nicht** Learning-by-Doing.

## 1. Starten (macOS, Windows und Linux mit Browser)

1. ZIP entpacken und den Ordner `LiveEQ-Academy` in VS Code öffnen.
2. Im Terminal `python3 -m http.server 8000` ausführen (Windows gegebenenfalls `py -m http.server 8000`).
3. `http://localhost:8000/mixer-console.html` in Chrome, Safari oder Edge öffnen.
4. Unter **Live-Mixer Training** links im Navigationsmenü findest du die Erweiterung.
5. Optional mit Node.js und funktionierender Paketquelle: `npm install`, anschließend `npm start` für Electron.

Die Webversion funktioniert mit dem eingebauten Python-Server ohne npm, Cloud oder kostenpflichtige API. Ohne eine heruntergeladene/erstellte Electron-Version handelt es sich nicht um eine per Doppelklick installierbare App.

## 2. Geführt üben

1. Profil **Analog**, **Behringer X32**, **Midas M32** oder **Allen & Heath QU-32** wählen.
2. **Demo erzeugen** anklicken: acht selbst erzeugte, synthetische Audiospuren (Kick, Snare, Hi-Hat, Bass, Keyboard, Gitarre, Lead/Backing Vocal) mit identischer Länge.
3. Systemlautstärke niedrig stellen, **Play** drücken.
4. **Geführtes Lernen** wählen; die passende Aufgabe wird vorbereitet und relevante Regler hervorgehoben.
5. Regler selbst verändern und **Lösung prüfen** anklicken. Bei Bedarf Hinweise öffnen.
6. Zwischen den Aufgaben navigieren; Fortschritt wird lokal als separate Audio-Übungsstatistik gespeichert.

Neun Übungen: Gain/Clipping, Balance, HPF, Stimmenpräsenz, Kompressor, Hall, Monitormix, kein Ton trotz Eingang, Pre/Post-Fader. Prüfungen werten konkrete Werte, Routing und überwachte Eingangspeaks aus; **keine objektive Klangqualität** und keine professionelle Leistungsprüfung.

## 3. Freies Üben und Audio importieren

Über **Freies Üben** kannst du alle Parameter ohne automatische Bewertung ändern. Jede der acht Kanalansichten bietet **Stem laden** für eine WAV-/MP3-Datei (M4A/FLAC etc. abhängig vom verwendeten Browser). Das jeweils geladene Signal wird nur auf diesem Kanal verarbeitet und niemals hochgeladen.

Für synchrone Wiedergabe müssen deine Stems am selben Zeitpunkt beginnen. Ungleich lange Stems werden für die Loop-Funktion mit Stille an die längste Spur angepasst. Maximal 55 MB je Datei, zehn Minuten/80 MB nach Dekodierung pro Spur und rund 200 MB für alle dekodierten Stems. Eine Stereo-Musikdatei bleibt genau **eine Stereoquelle**; sie wird nicht automatisch in echte Instrumente aufgetrennt.

## 4. Unterschiede der vier Profile

| Profil | Bedienelemente und vereinfachter Workflow | Bewusst nicht simuliert |
|---|---|---|
| Analog – Grundlagen | Feste acht Kanalzüge, Gain/HPF/EQ/Aux/Fader direkt erreichbar | Modellechte Schaltpläne, alle Analogbus-Varianten |
| Behringer X32 | CH1–4 / CH5–8 Layer, Sel/Detailkanal, Bus wählen, Sends on Fader verändert Monitor-Sends statt Main-Fader | Die realen 32 Eingänge, 16 Busse, DCAs, Routing-Matrix, Szenen-/FX-Bibliothek |
| Midas M32 | Layer-/Buslogik und zusätzlich auswählbarer Eingang→Bus-Fader-Flip für den ausgewählten Kanal | Modellechte Preamps, Faderhardware, sämtliche M32-spezifischen Menüs |
| Allen & Heath QU-32 | Mix-Tasten als Buswahl, Sel/Detailkanal, Custom Layer mit ausgewählten Kanälen; Sendsteuerung über Fader | Die übrigen Mixe, GEQ Flip, PAFL, Szenen/Recall-Safe, Qu-Drive und reale Patch-Matrix |

Die Profile verändern Bedienstruktur, sichtbare Kanäle und Zuordnung der Fader zur gewählten Monitor-Summe. Die Audioverarbeitung bleibt als konsistentes Lernmodell gleich. Die App enthält **keine Hersteller-Logos und keine pixelgenau nachgebaute Firmware**.

### Offizielle Dokumentation für den Konzeptvergleich

- **Behringer X32** – offizielles Produktkapitel zu Kanalzügen, Motorfadern und „Sends On Fader“: https://www.behringer.com/en/products/0603-ACE
- **Midas M32/M32R** – offizielles M32R User Manual; Kapitel 1.13 zu Layer und Fader-Flip: https://mediadl.musictribe.com/media/PLM/data/docs/P0BI9/M32R_M_EN.pdf
- **Allen & Heath Qu Mixer** – Qu Series Reference Guide AP9372; Kapitel zu Layern, Mix-Tasten und Pre-/Post-Fade: https://www.allen-heath.com/content/uploads/2023/06/Qu-Mixer-Reference-Guide-AP9372_10.pdf
- Zusätzlich die offizielle Qu-32 Broschüre mit Custom Layer und Mix Keys: https://www.allen-heath.com/content/uploads/2023/06/Qu_Brochure_AP9457_5_Web.pdf

Herstellerbezeichnungen dienen der Erklärung; LiveEQ Academy ist nicht mit diesen Firmen verbunden.

## 5. Signalweg (vereinfachtes Lernmodell)

`Datei/Demo → digitaler Eingangs-Gain → Eingangsmeter → HPF → Bell-EQ → Compressor → Pre-Monitor-Send → Kanal-Fader → Panorama → Main LR + Post-Monitor-Send + FX-Sends`.

`Main LR + Hall-Return + Delay-Return → Stereo-Master → A/B-Abhörauswahl → Ausgangspegel → Peak-Reducer → Audioausgang`.

Die zwei Monitorbusse besitzen eigene Send-Pegel, Pre-/Post-Schalter und Monitor-Master. Wähle unter **Abhören** Main LR, Monitor 1 oder Monitor 2; dadurch wird über **denselben lokalen Audioausgang** immer nur die ausgewählte Mischung gehört. Es gibt keine physische Mehrkanal-Ausgabe an Bühnenmonitore.

Das virtuelle Gain erhöht/vermindert bereits dekodierte Audiodaten. Es ist **kein analoger Vorverstärker**, erzeugt keine Phantomspannung und kann Übersteuerung bei der ursprünglichen Aufnahme nicht rückgängig machen.

Der Compressor arbeitet mit Web Audio `DynamicsCompressorNode`; die GR-Anzeige nutzt dessen `reduction`-Eigenschaft. Hall ist ein eigens erzeugter kurzer Faltungshall; Delay ist ein einfacher Delay-Send/Return. Diese Werkzeuge sind didaktisch, nicht studio- oder pultmodellgetreu.

## 6. A/B-Vergleich und Sicherheit

Bei **Main LR** lässt sich zwischen Referenz (unbearbeitet vor Filter/Dynamik, aber mit denselben Fader/Pan-Einstellungen) und bearbeitetem Mix wechseln. Der Browser approximiert den Lautheitsabgleich über den gleitenden RMS-Pegel beider Signalzweige und begrenzt die Korrektur auf ±6 dB. Der Effektweg gehört nur zum bearbeiteten Mix. Dies ist **kein** garantierter LUFS-/True-Peak-Abgleich. Am Monitorbus ist A/B nicht wirksam.

Die Ausgabe startet mit geringer Verstärkung. Eine dynamische Peak-Reduktion und Sample-Peak-Warnungen sind eingebaut, garantieren aber **keinen Gehörschutz**. Die Lautstärke am Computer bzw. Kopfhörerverstärker zuerst niedrig stellen. Über **Sofort stumm** wird der Audioausgang auf null gesetzt; er wird erst nach erneutem bewussten Klick freigegeben.

## 7. Szenen und Fortschritt

- **Szene speichern:** Name eingeben und speichern. Es werden die 8 Kanalparameter, Main-/Monitor-/FX-Regler und das gewählte Profil gespeichert.
- **Szene laden:** Gespeicherte Szene wählen; **Zurücksetzen** stellt vorsichtige Standardwerte wieder her.
- **JSON-Export und -Import:** Szenen können als reine Einstellungen mit einem anderen Rechner geteilt werden.
- **Übungen:** abgeschlossene Aufgaben stehen getrennt im lokalen Schlüssel `liveeq-visual-console-progress-v1`.
- Bestehende Lernstände unter `liveeq-academy-v1`, die bisherigen EQ-/Mixer-Projekte und Loop-Einstellungen werden **nicht** überschrieben.

Audio-Stems werden nicht in Szenen gespeichert: Beim Öffnen einer Szene die Audiodateien erneut laden.

## 8. Grenzen und weitere Verbesserungen

- Die neun Übungen überprüfen strukturell sinnvolle Parameterbereiche und Routingzustände, nicht automatisch den Geschmack oder die Qualität eines Mixes.
- Ein echtes Pult hat komplexeres Patchen, Busbearbeitung, Dynamik und Solo-/Mute-Verhalten; unsere Modelle sind bewusst vereinfacht.
- Die eingebaute Demo sind künstliche Übungstöne. Es werden keine fremden Mehrspuraufnahmen ohne Lizenz ausgeliefert. Du kannst eigene, rechtmäßig nutzbare Stems importieren.
- Keine Audioaufnahme, keine echte Mehrkanal-Hardwareausgabe, keine Plug-in-Unterstützung, keine akustische Feedback-Simulation.
- Die Browserumgebung kann bestimmte Dateiformate, AudioContext oder lokale Speicherung blockieren. Safari/Firefox/Windows/macOS-Installer sind noch nicht systematisch getestet.

## 9. GitHub-Veröffentlichung (optional)

Das LiveEQ-Repository `silienthpp-glitch/LiveEQ-Academy` war bei der letzten Prüfung **leer**. Das ZIP mit Git-Historie enthält den alten Basisbranch `main` und den Entwicklungsbranch `feat/visual-live-mixer`. Verbinde es mit dem **LiveEQ-Repository**, niemals mit `Learning-by-Doing`.

```bash
git remote -v
git remote add origin https://github.com/silienthpp-glitch/LiveEQ-Academy.git
git push origin main
git push -u origin feat/visual-live-mixer
```

Wenn `origin` bereits existiert, nicht nochmals `git remote add` ausführen. Vor einem Push den tatsächlichen Inhalt und Branch auf GitHub prüfen. Keine Force-Pushes. Den Feature-Branch erst nach realen Hörtests und einer Sicherheits-/Lizenzprüfung als Release freigeben. Wenn die Remote-Branch zwischenzeitlich verändert wurde, zunächst `git fetch origin` ausführen und die Änderungen abgleichen.
