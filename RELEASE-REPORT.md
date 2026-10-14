# LiveEQ Academy – technischer Abschlussbericht (14.10.2026)

**Stand: 0.2.0-beta.1 – Entwickler-Beta (lokal prüfbar, kein freigegebener Installationsrelease).**

## Projekt und vorhandene Funktionen

Das Projekt basiert auf den hochgeladenen SoundCraft-Academy-Dateien (HTML/CSS/JS), nicht auf Angular. Die zwischenzeitlich entwickelte LiveEQ-Version enthielt: sieben responsive Bereiche (Dashboard, Lektionen, EQ Lab, Ear Training, Mehrspur-Mixer, Fortschritt, Fachbibliothek), zwölf Lernmodule mit je zwei Fragen, Web-Audio-basierte Tonverarbeitung, vier Bell-EQ-Bänder mit HPF/Bypass, speicherbare A/B-Sitzungszustände, Rauschsignal-Gehörtraining, bis zu zwölf Audio-Stems, synthetisches Demo, Browser-Speicherung und JSON-Import/Export.

## Gefundene Probleme und Änderungen

| Beobachtung | Lösung/Status |
|---|---|
| Keine Desktop-App, nur lokaler HTTP-Server | Electron-Desktop-Hülle mit eigenem `liveeq://app`-Protokoll und Sicherheitsregeln ergänzt |
| Keine OS-Installationspakete | electron-builder-Konfiguration und manuell startbarer Multi-OS-GitHub-Actions-Workflow ergänzt; Paketbau noch nicht ausgeführt |
| Ungültige/leere/große Audiofiles konnten unklaren Zustand hinterlassen | Dateityp, Länge und Speicherbedarf validiert; EQ-Audio nach Dekodierfehler freigegeben; UI deaktiviert Abspielen bei Fehler |
| Mixer-Decoding erlaubte hohe RAM-Auslastung | Max. 12 Dateien, 60 MB je Datei, 180 MB gesamt, 10 Minuten je Spur und 320 MB dekodierten Speicher eingeführt |
| Mögliche Race-Condition bei `.stop()` und `onended` | Track-Referenz vor Aufruf von `stop()` gesichert und Wiedergabequelle deterministisch freigegeben |
| Wiedergabe nach Seek bis Dateiende konnte erneut am Ende beginnen | Play startet bei Ende wieder bei Position 0 |
| LocalStorage-Ausfall verwirft Fortschritt unmittelbar | Memory-Fallback für die laufende Sitzung ergänzt; Warnung zum JSON-Export |
| Netzwerk- und Pfadrisiken in Desktop-WebView | `nodeIntegration=false`, `contextIsolation=true`, `sandbox=true`, CSP, interne Whitelist, externe HTTPS-Hosts begrenzt |
| Fehlende automatisierte Unit-Tests | Node-Test-Suite mit 13 Tests hinzugefügt |
| Unklare Lizenz bei öffentlicher Freigabe | Lizenzhinweis ergänzt; fremde Bücher und Songs nicht eingebunden |

## Automatisierte Tests in dieser Umgebung

- `python tests/static_check.py` – **bestanden** (interne HTML-Verweise und JavaScript-Syntax)
- `python tests/web_server_test.py` – **bestanden** (7 Seiten und ihre Assets über lokalen HTTP-Server erreichbar)
- `node --test tests/*.test.cjs` – **13/13 bestanden** (Audiozustand mit Mock-AudioContext, Parametereinstellungen, Dateigrenzen, Mute/Solo, Wiedergabe, Desktop-Protokoll, Sicherheitskonfiguration, Lernstand- und Modul-Struktur)
- Git-Sichtprüfung, Packprüfung und Sicherheits-Checks – siehe Terminal-Bericht bzw. Git-Commit

**Einschränkungen der Tests:** Die Node-Audiotests simulieren die Web Audio API und garantieren weder reale Hörqualität noch Latenz. Die Chromium-End-to-End-Tests (`tests/smoke_test.py`) konnten hier **nicht durchgeführt** werden: selbst Aufrufe auf `127.0.0.1`, `file://` und `data:` werden durch die Browser-Sandbox mit `ERR_BLOCKED_BY_ADMINISTRATOR` blockiert. Der Test ist für GitHub Actions konfiguriert, das Ergebnis steht aus. Npm-Installationen können hier ebenfalls wegen `EAI_AGAIN` gegen `registry.npmjs.org` nicht ausgeführt werden; daher kein echtes Electron-Fenster und keine `.exe`-/`.dmg`-/`.AppImage`-Pakete.

## Manuelle Pflichtprüfungen vor Weitergabe

1. Installation auf frischem Windows 11 und aktuellem macOS; optional Linux.
2. Start, Minimieren, Fensterränder, Navigation, Links der Bibliothek, Keyboard/Zoom und Neustart.
3. Neue Lektion bis Ende absolvieren, Fortschritt prüfen, schließen, neu starten.
4. WAV/MP3 laden; Play/Pause/Stop/Seek mehrfach, EQ/HPF/A/B/Bypass und Gain mit **tatsächlich hörbaren** Änderungen und Pegelkontrolle verifizieren.
5. Demo-Mixer und selbst erstellte synchronisierte Stems laden; Mute, Solo, Pan, EQ, Master, Reset, mehrfaches Stoppen, erneutes Laden testen.
6. Schlechte Eingaben: leer, fehlerhaft, unsupported, große Datei, 13 Stems und schnelle Mehrfachklicks.
7. Fortschritt JSON exportieren/importieren und über Programmneustarts testen.
8. Chrome, Firefox, Edge, Safari auf Desktop/Smartphone/Tablet in Bezug auf Layout und Audio prüfen.
9. CPU-/Speicherverbrauch über längere Nutzung und Systemausgangspegel kontrollieren.
10. Code-Signing/Notarisierung, Lizenz, Datenschutz, Update-Kanal und Download-Vertrauenswürdigkeit vor öffentlichem Release klären.

## Offene, nicht verschleierte Risiken

- Browser-/Desktop-Funktionen sind **nicht vollständig interaktiv getestet**; Fehlerfreiheit oder Problemfreiheit für Dritte kann nicht bestätigt werden.
- Hardwareausgabe, Signalspitzen und wahrgenommene Lautstärke hängen von Geräte- und Betriebssystemeinstellungen ab; ein hörsicherer Audio-Limiter ist nicht nachgewiesen.
- Mehrspur-Import verwendet RAM; die Grenzen sind eine Schutzmaßnahme, ersetzen keine echten Langzeittests.
- Eigene Audiodateien bleiben nicht projektübergreifend gespeichert; nur Lernstände werden persistiert.
- Die Desktop-Beta ist aktuell unsigniert; Windows-SmartScreen und macOS-Gatekeeper können warnen bzw. blockieren.
- Die fachliche Didaktik (12 Kapitel und jeweils zwei Fragen) ist ein Einstieg, keine Berufsqualifikation oder Qualitätssicherung nach professionellem Audio-Standard.
- Eigener Song als Stereo-Datei erlaubt Master-EQ-Übung, **nicht** isoliertes Ändern einzelner Instrumente. Hierfür sind Multitrack-Stems nötig.

## Git und Release-Status

- Branch: `main` (lokal)
- Neuer Commit: `feat: add secure LiveEQ desktop beta and audio regression tests` (Commit-Hash per `git log -1 --format=%H` anzeigen)
- GitHub-Remote im vorliegenden Projektstand: keines
- Push: **Nein** – kein neues GitHub-Repository verfügbar, daher keine unbegründete Übertragung in ein anderes Repository.
- Status: **Entwickler-Beta, bereit für private Tests nach Installation der Abhängigkeiten und lokalem Build; nicht als freigegebener Release für technisch unerfahrene Nutzer zertifiziert.**
