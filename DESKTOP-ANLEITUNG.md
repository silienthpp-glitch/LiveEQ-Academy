# LiveEQ Academy – Desktop-Anleitung (Beta 0.2.0)

## Für Freunde, Familie und andere Nutzer ohne Programmierkenntnisse

Sobald der Entwickler die Installationspakete über GitHub Actions gebaut hat, kann die Anwendung **ohne Node.js, Python oder lokalen Webserver** gestartet werden:

- **Windows 10/11 (64 Bit):** Installationsdatei `LiveEQ Academy Setup *.exe` doppelklicken und dem Installationsdialog folgen.
- **macOS:** `.dmg` öffnen und die App in den Programme-Ordner ziehen. **Achtung:** Die Beta ist nicht mit einer Apple Developer-ID signiert/notarisiert; macOS kann sie daher blockieren. Für eine reibungslose Verteilung muss sie vorher signiert und notarisiert werden.
- **Linux (x86_64):** `.AppImage` herunterladen, als ausführbar kennzeichnen und starten. Je nach Distribution sind AppImage-Laufzeitvoraussetzungen (z. B. FUSE-Unterstützung) erforderlich.

**Diese ZIP-Datei enthält den Quellcode und die Build-Konfiguration, noch keine fertigen `.exe`-/`.dmg`-/`.AppImage`-Installationspakete.** Installationspakete können erst erzeugt und auf den Zielsystemen getestet werden, wenn Electron und electron-builder aus dem npm-Registry installiert werden können.

## Desktop-App für Entwickler lokal starten

Voraussetzung: Node.js 22+ und npm, einmaliger Internetzugriff zum Installieren der Entwicklungsabhängigkeiten.

```bash
npm install
npm start
```

Das öffnet ein eigenständiges Desktop-Fenster. Die Anwendung benötigt **keinen HTTP-Server**. Das lokale `liveeq://app`-Protokoll stellt die enthaltenen HTML-/CSS-/JS-Dateien bereit.

### Installer erzeugen

Auf dem jeweiligen Betriebssystem:

```bash
npm run dist:win
npm run dist:mac
npm run dist:linux
```

Aufgrund von Code-Signing und nativen Betriebssystemanforderungen sollten Builds **auf dem Zielsystem** oder über GitHub Actions entstehen, nicht als beliebiger Cross-Build. Die Ergebnisse landen im Ordner `release/`. Im Beta-Status sind diese Builds nicht signiert.

### GitHub Actions (ohne lokales Node.js)

1. Projekt in das eigene GitHub-Repository pushen.
2. Im Repository **Actions** öffnen.
3. Workflow **Desktop Installationspakete (Beta)** auswählen und **Run workflow** auslösen.
4. Nach erfolgreichem Durchlauf die drei Artifacts herunterladen: `LiveEQ-Beta-win`, `LiveEQ-Beta-mac`, `LiveEQ-Beta-linux`.
5. Installationspakete auf echten Windows-/Mac-/Linux-Geräten installieren und die vollständige Testliste durchspielen, bevor sie an Freunde weitergegeben werden.

Der Workflow veröffentlicht keine Release-Dateien automatisch. Eine öffentliche Distribution sollte erst nach Tests und passenden Signaturen erfolgen.

## Web-Version ohne Desktop-Abhängigkeiten

```bash
python3 -m http.server 8000
```

Auf Windows alternativ `py -m http.server 8000`. Danach `http://localhost:8000` im Browser öffnen.

## Lokale Speicherung und Daten

- Audio-Dateien bleiben lokal und werden im RAM verarbeitet. Beim Schließen/Neuladen müssen sie neu gewählt werden.
- Lernstände bleiben im Webbrowser oder in der Desktop-App (separater Speicherort) gespeichert. **Web- und Desktop-Fortschritt werden nicht automatisch synchronisiert**.
- Zum Wechsel: Unter **Fortschritt** im einen Programm JSON exportieren und im anderen importieren.
- Import nur von vertrauenswürdigen Quellen; keine persönlichen Audiodateien und keine geheimen Zugangsdaten nach GitHub pushen.

## Audio & Gehörschutz

Vor der ersten Wiedergabe Kopfhörer und Systemausgang leise stellen. EQ-Boosts können Pegel deutlich erhöhen. Die Mixer-Kompression ersetzt keinen echten Hard-Limiter oder sicheres Gain-Staging. Das Tool ist ein Lernprototyp und **nicht für direkte Steuerung einer echten PA** gedacht.

## Fehlerbehandlung

| Problem | Lösung |
|---|---|
| `npm` wird nicht gefunden | Node.js LTS installieren; VS Code / Terminal neu öffnen |
| `npm install` scheitert | Verbindung zu `registry.npmjs.org` prüfen; Firewall/Proxy konfigurieren |
| Leeres Fenster | App neu starten, Paket-Dateien prüfen und Konsole in Entwicklerumgebung ansehen |
| Audio startet nicht | Audio-Datei auswählen, Wiedergabe per Klick starten, System-Ausgabe kontrollieren |
| WAV/MP3 lädt nicht | Datei prüfen, kurze ungeschützte WAV/MP3-Datei testen; beschädigte/DRM-Dateien werden nicht unterstützt |
| Mehrspur-Mixer weist Dateien zurück | Max. 12 Stems, je 60 MB, gesamt 180 MB, max. 10 Minuten und 320 MB dekodierter Speicher |
| Fortschritt fehlt nach Wechsel | Web- und Desktop-Lernstände sind getrennt. JSON-Export/Import benutzen |
| macOS verweigert Öffnen | Unsigned Beta: Vor öffentlicher Weitergabe als Entwickler signieren/notarisieren |

## Was derzeit nicht garantiert ist

Automatisierte Chromium-/Audio- und echte Installer-Tests müssen auf regulären Geräten oder CI-Runners noch erfolgreich durchlaufen. Es gibt keine Updater-Funktion, keine Cloud-Synchronisierung, kein SSL/AVB-Netzwerk-Audio, keine automatische Audio-Stem-Trennung, kein echtes Feedback-/Raummodell und keine Hardware-Mischpultsteuerung.


## Funktionen der Version 0.3

Das EQ-Labor und der Mixer können lokale Parameter-Sessions speichern, exportieren und importieren. Audio-Dateien sind absichtlich nicht in diesen Session-Dateien enthalten; lade dieselben Dateien wieder, bevor du eine Mixer-Session wiederherstellst.

Die neue Sample-Peak-Anzeige und die Software-Stummschaltung sind **kein Gehörschutz**. Stelle die Systemlautstärke vor dem Start niedrig ein.
