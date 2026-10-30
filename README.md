# LiveEQ Academy 0.4.0 – Live-Mixer-Training (Entwickler-Beta)

**Neu:** Im Navigationsmenü findest du **Live-Mixer Training**. Die bestehende EQ-/Ear-Training-/Lektions-App bleibt separat unverändert. Learning-by-Doing ist ein anderes Projekt und wurde nicht eingebunden.

Starte lokal: `python3 -m http.server 8000`, dann im Browser `http://localhost:8000/mixer-console.html`. Für Electron-Entwickler: `npm install && npm start`. Die Installationspakete sind nicht gebaut und nicht auf allen Betriebssystemen getestet.

> Ausführliche Bedienung, Quellenvergleich, Datenschutz, Übungsanleitung und Einschränkungen: [LIVE-MIXER-ANLEITUNG.md](LIVE-MIXER-ANLEITUNG.md).
> Testergebnisse: [LIVE-MIXER-TESTBERICHT.md](LIVE-MIXER-TESTBERICHT.md).

---

# LiveEQ Academy – Web & Desktop (0.3.1-beta.1)

Eine lokal nutzbare, **deutschsprachige** Web- und Desktop-Anwendung für die Grundlagen von EQ, Gehörtraining und Live-Mixing. Basiert auf den vom Nutzer bereitgestellten SoundCraft-Academy-HTML/CSS/JS-Dateien. Ursprungsdateien sind unverändert in `original/` archiviert.

## Neuer Desktop-Client

Die Web-Version und die Desktop-Hülle teilen sich die gleiche Audio- und Lern-Engine. **Der Desktop-Quellcode ist vorbereitet, aber ein installierbares Programm ist in dieser ZIP noch nicht gebaut.** Für Entwickler genügen `npm install` und `npm start`; die fertigen OS-Installer werden über `npm run dist:win`, `npm run dist:mac`, `npm run dist:linux` oder über **GitHub Actions → Desktop Installationspakete (Beta)** erstellt. Die Anwendung benötigt dann keinen HTTP-Server.

**[DESKTOP-ANLEITUNG.md](DESKTOP-ANLEITUNG.md)** erklärt Installation, Builds, gespeicherte Daten und Fehlerbehebung auch für Nichtentwickler. **[LOOP-RELEASE-REPORT.md](LOOP-RELEASE-REPORT.md)** beschreibt die neuen Loop-Tests. **[RELEASE-REPORT.md](RELEASE-REPORT.md)** dokumentiert abgeschlossene Prüfungen sowie offen gebliebene Browser-/Installer-Tests. Lizenzstatus: **[LICENSE-NOTE.md](LICENSE-NOTE.md)**.

### Hochladen auf GitHub

Siehe **[GITHUB-HOCHLADEN.md](GITHUB-HOCHLADEN.md)**.

### Kurzstart Desktop (Entwickler)

```bash
npm install
npm start
```

### Prüfungen ohne zusätzliche Node-Pakete

```bash
python tests/static_check.py
node --test tests/*.test.cjs
```

## Starten (Windows und macOS)

1. Entpacke die ZIP und öffne den Ordner `LiveEQ-Academy` in Visual Studio Code.
2. Öffne das integrierte Terminal in diesem Ordner (Terminal → Neues Terminal).
3. Starte einen lokalen HTTP-Server (Python 3 erforderlich):

   ```bash
   python3 -m http.server 8000
   ```

   Auf Windows ggf. stattdessen `py -m http.server 8000` verwenden.
4. Öffne **http://localhost:8000** im Browser (Chrome, Firefox, Edge oder Safari).
5. Stoppe den Server später im Terminal mit `Ctrl+C`.

Alternativ kannst du in VS Code die Extension **Live Server** verwenden und damit `index.html` öffnen. **Nicht per Doppelklick (`file://`) starten**, da die Speicherung und Browser-Sicherheitsfunktionen dann uneinheitlich funktionieren können.

Für **diesen Web-Modus** sind keine zusätzlichen Pakete, kein npm, kein Cloud-Account und keine Internetverbindung nötig. Der **Desktop-Entwicklungsmodus** benötigt zunächst Electron-Abhängigkeiten über npm; fertig verteilte Installer benötigen das später nicht.

## Inhalt

| Seite | Funktion |
|---|---|
| `index.html` | Dashboard mit echtem Lernstand und Einsteigernavigation |
| `lessons.html` | 12 Lernmodule, 2 Wissensfragen pro Lektion, lokaler Abschlussstatus |
| `eq-lab.html` | Eine selbst gewählte Audiodatei dekodieren, abspielen, optional im Loop wiederholen, 4 Bänder mit Peak-/Shelf-Auswahl, HPF, optionalem LPF, Frequenzgang, Analyzer, A/B, Bypass, Sample-Peak-Anzeige und Master-Mute |
| `ear-training.html` | Referenz-/EQ-Hörvergleich mit 3 Schwierigkeitsstufen und Frequenztreffer-Statistik |
| `mixer.html` | Bis zu 12 selbst geladene, gemeinsam startende Audio-Stems, bei aktivierter Loop-Funktion als Session wiederholt; Gain-Fader, Pan, 3-Band-Kanal-EQ, Mute, Solo, Master, Sample-Peak-Anzeige und Master-Mute. Demo mit 6 synthetisch erzeugten Spuren |
| `resources.html` | Fachbibliothek mit gekennzeichneten externen Bildungsquellen und lokalem Glossar |
| `progress.html` | Lernstand anzeigen, im Browser speichern, JSON exportieren/importieren und bei Bedarf löschen |

### Datenschutz und Speicherung

- Kein Netzwerk-Upload: Eigene Audiofiles werden ausschließlich im Browser dekodiert und im RAM gehalten. Ein Neuladen entfernt sie.
- Lernstände (Lektionen und Treffer des Hörtrainings, getrennt nach Schwierigkeitsgrad) stehen im `localStorage` des Browsers (Schlüssel `liveeq-academy-v1`). Zusätzlich speichert `session-store.js` EQ-/Mixer-Parameter unter den Schlüsseln `liveeq-session-v1-eq` und `liveeq-session-v1-mixer`. Musik- und Stem-Dateien werden **nicht** gespeichert.
- Exportiere deinen Fortschritt unter **Fortschritt → Fortschritt exportieren**, bevor du Browserdaten löschst oder den Browser wechselst.
- Bibliotheken, Logos, Schriften und Bilder werden **nicht von externen CDNs** geladen.
- Zum Import nur Dateien aus vertrauenswürdigen Quellen verwenden.

### Neue Loop- und Transportsteuerung (0.3.1-beta.1)

- Im **EQ Lab** nach dem Import den Button **↻ Loop: AUS** anklicken, um den Song fortlaufend zu wiederholen (**↻ Loop: AN**). Die Wiederholung nutzt `AudioBufferSourceNode.loop`, wenn das Format dekodiert werden konnte.
- Im **Mixer** auf **↻ Loop: AUS** klicken, um die gesamte Session erneut abzuspielen. Bei gleich langen Stems geschieht dies über synchrone native Buffer-Loops. Bei unterschiedlich langen Stems wird am Ende die vollständige Session von vorne gestartet; **an der Übergangsstelle kann eine kleine Pause hörbar sein**. Für saubere Loops bitte alle Stems mit exakt demselben Start- und Endpunkt exportieren.
- **Play/Pause** hält die aktuelle Position, **Stop** setzt die Wiedergabe auf 0 zurück, der **Zeitschieber** ermöglicht einen Sprung innerhalb der Datei/Session. Beim Trackwechsel stoppen die bisherigen Quellen.
- Die Loop-Einstellungen für EQ Lab und Mixer sind voneinander unabhängig und werden lokal gespeichert (`liveeq-loop-v1-eq`, `liveeq-loop-v1-mixer`). Nicht die Musikdateien.
- Auf der EQ-/Mixer-Seite funktioniert **Leertaste** für Play/Pause und **L** zum Umschalten des Loops, solange kein Eingabefeld, Schieberegler oder Button fokussiert ist. Das vermeidet Konflikte bei der Tastaturbedienung der Regler.
- Wenn ein Track von alleine endet und Loop AUS ist, wechselt der Play-Button zurück und die Zeitleiste beginnt beim nächsten Start von vorne.

### Audio-Hinweise

- Regle **systemseitige Lautstärke und Kopfhörer vor Beginn herunter**. Diese Anwendung kann Pegelsprünge nicht zuverlässig auf allen Ausgabegeräten verhindern.
- EQ Lab: 4 × `BiquadFilterNode` als Peaking/Low-Shelf/High-Shelf mit Frequenz/Gain/Q, ein vorgeschalteter HPF und optionaler LPF. A/B speichert zwei Reglerzustände nur während dieser Seitensitzung.
- Mixer: `lowshelf` 120 Hz, `peaking` 1 kHz Q=1 und `highshelf` 6,5 kHz pro Kanal; Master-Kompressor schützt **nicht garantiert** vor hohen Lautstärken und ersetzt keinen echten Limiter.
- Die Mixer-Wiedergabe startet alle Spuren mit einem gemeinsamen Audio-Zeitstempel. **Für echte Multitracks müssen alle exportierten Stem-Dateien denselben zeitlichen Ursprung haben**. Verschiedene Stereo-Songs sind keine Stems.
- Nicht jedes Browser-/Betriebssystem-Paar unterstützt jedes Format. WAV und MP3 sind empfohlen. Große Dateien können RAM stark beanspruchen. Im EQ-Lab sind maximal 110 MB Datei und 350 MB dekodierte Audiodaten erlaubt; im Mixer maximal 12 Spuren mit 60 MB je Datei, 180 MB zusammen, 320 MB dekodierter Speicher und 10 Minuten pro Spur.
- Die Demo ist eine bewusst einfache synthetische Lernsequenz, **kein professionell produziertes Multitrack-Recording**.

## Test-Checkliste

1. Auf allen Seiten Navigation + mobile Ansicht prüfen.
2. Bei den Lektionen zwei Antworten richtig geben; in **Fortschritt** abgeschlossenen Kurs prüfen, dann Browser neu laden.
3. Wissensfragen erneut lösen: der Abschluss darf nicht doppelt gezählt werden.
4. **EQ Lab**: WAV/MP3 hochladen, Abspielen, Frequenz und Gain ändern, Bypass vergleichen, Preset A/B prüfen; Loop während des Abspielens an/aus, Pause/Resume, Seek, Stop und neuen Dateiimport kontrollieren.
5. **Ear Training**: Original/Verändert anhören, Antwort geben, Statistik unter **Fortschritt** kontrollieren.
6. **Mixer**: Demo laden, Start, Mute/Solo, Pan und Fader hörbar prüfen, Loop an/aus und Trackwechsel testen; danach eigene synchron exportierte WAV-Spuren laden (gleiche Länge für nahtlosen Loop).
7. EQ-/Mixer-Loop aktivieren, App schließen/neustarten, prüfen ob die Loop-Schalter ihren Status behalten. Fortschritt als JSON exportieren und wieder importieren. Zurücksetzen nur bestätigen, wenn gewünscht.
8. DevTools-Konsole auf Laufzeitfehler prüfen. Unterschiedliche Browser-Audioformate separat testen.

## Grenzen dieser Version / Roadmap

**Funktioniert als MVP:** Audio-EQ mit Browser-Verarbeitung, Übungen, Quiz, lokaler Fortschritt, Multitrack-Stems, Demo, responsive UI.

**Noch nicht implementiert / noch nicht nachgewiesen:** echtes Langzeit-Playback über 30 Minuten auf Hardware, nahtlose Wiederholung bei unterschiedlich langen Stems, echte Audio-/OS-Installationstests, ein signierter Desktop-Release, echter mehrkanaliger Bühnen-/PA-Simulator, Feedback-Ring-Out mit realitätsnaher Raumakustik, Channel-Preamp/Sends/Monitorbus, Reverb-/Delay-Algorithmen, Dynamikprozessoren pro Kanal, automatisches Musik-Source-Separation, Sample-genaue Stem-Ausrichtung nach Analyse, Projektspeichern mit Dateien, serverbasierte Synchronisierung, echte Zertifizierung, barrierefreie Audiotranskription des Hörtests.

**Empfohlene nächste Schritte:**
1. Hörübungen mit rechtssicher lizenzierten professionellen Multitrack-Aufnahmen und Blind-A/B mit Pegelangleichung erweitern.
2. Mehrere unabhängige Aufgabentypen mit wiederholter Kompetenzmessung und Fehleranalyse einführen (nicht nur Trefferquoten).
3. Mixer um Pre/Post-Aux, Routing, Channel-Processing, Kompressor, Gate und Monitor-/FOH-Busse ergänzen.
4. Echte Live-Event-Szenarien entwickeln (Club, Kirche, Konzert, Festival), jeweils mit begründetem Feedback.
5. Strukturierte E-Book-Lernbibliothek aus eigenem oder korrekt lizenziertem Inhalt aufbauen.
6. Automated Browser-/Audiotests, Messung von Peak-/LUFS-Werten und optional Audio-Dateipersistenz mit IndexedDB ergänzen.

## Technologie

Vanilla HTML/CSS/JavaScript, Browser Web Audio API, `localStorage`; Web-Version über einen lokalen statischen HTTP-Server, Desktop-Hülle mit Electron und lokalem sicheren Protokoll. Es wird **kein Angular-Projekt vorgetäuscht** – deine hochgeladenen Originaldateien enthalten keine Angular-Konfiguration. Eine spätere Migration auf Angular ist möglich, aber derzeit unnötig für diese ersten Funktionen.

## Hintergrund / Änderungen

- Ursprüngliche `index.html` und `index(1).html` waren inhaltlich gleich.
- `Mixer.html` wurde zu `mixer.html` vereinheitlicht und zu einer Audioverarbeitung ausgebaut.
- Defekte nicht vorhandene Zielseiten (`login.html`, `community.html`, `lesson-detail.html`) wurden nicht als funktionsfähige Seiten ausgegeben; stattdessen existieren jetzt funktionierende Links.
- Externe Tailwind-CDN-, Feather- und Foto-Abhängigkeiten wurden durch eigene lokale Styles ersetzt.
- Der frühere JavaScript-Fehler (AudioContext als lokale Variable erzeugt, später global referenziert) wurde durch eine sauber initialisierte, gekapselte Audio-Engine vermieden.
- Die ursprünglich statische Fortschrittsanzeige wurde durch echte lokal gespeicherte Quiz- und Hörtestwerte ersetzt.

**Hinweis:** Das Material ist ein didaktischer Prototyp, kein akkreditierter Live-Audio-Lehrgang und ersetzt weder betreute Praxis noch Gehörschutz-/Veranstaltungssicherheitsausbildung.

## GitHub veröffentlichen

Dieses Verzeichnis enthält eine `.gitignore`, die lokale Audio-Dateien und Zugangsdaten vom nächsten Git-Commit ausschließt, sowie eine einfache GitHub-Actions-Prüfung (statische Verweise und JS-Syntax; kein interaktiver Browsertest).

1. Auf https://github.com/new ein **neues leeres Repository** namens `LiveEQ-Academy` anlegen. **Private** wird zunächst empfohlen, damit du vor einer Veröffentlichung alles testen kannst. Bitte **kein README, keine .gitignore und keine Lizenz** bei der Erstellung hinzufügen, da diese Dateien bereits im Projekt vorhanden sind.
2. Falls du die *Git-fertige ZIP* heruntergeladen hast, enthält das Projekt schon ein lokales Git-Repository mit einem ersten Commit. Öffne diesen Projektordner im Terminal und verwende:

   ```bash
   git remote add origin https://github.com/DEIN-BENUTZERNAME/LiveEQ-Academy.git
   git push -u origin main
   ```

   Ersetze `DEIN-BENUTZERNAME` durch deinen tatsächlichen GitHub-Nutzernamen. GitHub fragt gegebenenfalls nach Browseranmeldung oder einem Personal Access Token; **kein Passwort oder Token in den Chat schicken**.
3. Falls du stattdessen die ZIP **ohne** `.git` hast, initialisiere das lokale Repository zuerst mit:

   ```bash
   git init -b main
   git add .
   git commit -m "Initial commit: LiveEQ Academy MVP"
   ```

4. Für spätere Änderungen: `git add .`, `git commit -m "Beschreibung"`, `git push`.

**Optionaler schneller Test:** `python tests/static_check.py`. Einen Browser-Rauchtest gibt es in `tests/smoke_test.py`; er benötigt Playwright und Chromium und wird von der GitHub-Actions-Prüfung **noch nicht** ausgeführt.

**Hinweis:** Es gibt in dieser ChatGPT-GitHub-Verbindung keine Möglichkeit, ein ganz neues Repository per Connector anzulegen. Sobald das leere Repository existiert und für den Connector freigegeben ist, lassen sich die Projektdateien darüber übertragen.

## Sessions und Datenschutz (ab 0.3.0)

Im EQ Lab oder Mixer einen Namen eingeben und **Session speichern** drücken. Die Reglerwerte bleiben auf diesem Gerät erhalten. Mit **JSON exportieren** sicherst du deine Projekte, mit **JSON importieren** stellst du sie wieder her. Ein Musikstück oder Stem wird *nicht* in der JSON-Datei eingebettet. Wähle nach dem erneuten Start dieselbe Datei bzw. dieselben Stems in derselben Reihenfolge, bevor du die Mixer-Session lädst. Schütze deine JSON-Dateien wie andere private Dokumente.

**Abhörsicherheit:** Starte bei geringer Systemlautstärke. Die neue Peak-Anzeige misst digitale Sample-Spitzen nach der Signalbearbeitung, weder kalibrierten Schalldruck noch garantierte True Peaks. Ein Klick auf **Sofort stummschalten** senkt den entsprechenden Softwareausgang auf null.

**Tests:** `node --test tests/*.test.cjs`, `python tests/static_check.py`, `python tests/web_server_test.py`. Der vollständige Teststatus steht im [RELEASE-REPORT.md](RELEASE-REPORT.md); Änderungen in [CHANGELOG.md](CHANGELOG.md).
