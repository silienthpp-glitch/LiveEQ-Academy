# LiveEQ Academy – Prüf- und Releasebericht 0.3.1-beta.1

Stand: 14. Oktober 2026 · Bearbeitungsfokus: Audio-Loop, Wiedergabestatus und Trackwechsel.

## Bestandsaufnahme

Das Ausgangsprojekt war `0.3.0-beta.1` (Vanilla HTML/CSS/JavaScript, Web Audio API, Electron-Desktop-Shell). Vorhanden waren: Dashboard, 12 Lektionen, Ear Training, EQ Lab (4 Bänder, HPF/LPF, A/B, Audioimport), Multitrack-Mixer (bis 12 Tracks), Session-JSON, lokaler Fortschritt und automatisierte Basisprüfungen. Der Electron-Client lag als Code vor, aber nicht als nachweislich installierte Release-App.

## Anforderung und Umsetzung

| Funktion / Risiko | Stand |
| --- | --- |
| Loop-Schalter im EQ Lab | **Implementiert.** `AudioBufferSourceNode.loop` sorgt bei eigenen dekodierten Songs für fortlaufende Wiedergabe. |
| Loop-Schalter im Mixer | **Implementiert.** Gleich lange Stems loopen nativ und synchron; unterschiedlich lange Stems werden am kompletten Session-Ende erneut gemeinsam gestartet. |
| Loop AN/AUS während laufender Wiedergabe | **Implementiert und mit AudioNode-Mocks getestet.** Position bleibt beim Ausschalten erhalten. |
| Pause, Resume, Stop, Seek | **Implementiert, regressionstestgestützt.** Die Position wird beim Pausieren während des Loops auf die aktuelle Runde zurückgeführt. |
| Normaler Track-Ende-Zustand bei Loop AUS | **Implementiert, Unit-Test bestanden.** Play-Button wechselt zurück, erneuter Start beginnt am Anfang. |
| Alter Audiotrack bei neuer Datei | **Unit-getestet.** Alte Quelle wird gestoppt und getrennt. |
| Mehrfach schnelles Loop-Toggling | **Unit-getestet.** Erzeugt keine weiteren Audioquellen. |
| Loop nach Neustart | **Lokaler Speicher und Lese-/Schreibtest bestanden.** Keine Audiodatei wird gespeichert. |
| Sichtbarer Zustand & Tastatur | **Implementiert.** `aria-pressed`, aktive Optik, Space zum Starten/Pausieren, L für Loop (außer beim Bedienen fokussierter Controls). |
| Erneute Wahl derselben Audiodatei | **Verbessert.** Datei-Inputs werden zurückgesetzt, damit dieselbe Datei erneut gewählt werden kann. |
| Fehler beim Import neuer Stems | **Verbessert.** Die vorherige Mixer-Beschriftung bleibt erhalten. |
| Veralteter Demo-Import | **Verbessert.** Generationstoken verhindert, dass ältere Demo-Ladevorgänge neuere Nutzeraktionen überschreiben. |
| Web/Desktop-Codebasis | **Unverändert gemeinsam.** Es ist keine unnötige Framework-Migration erfolgt. |
| Anfängerfreundlichkeit | **Verbessert.** Loop-Beschriftung, Tooltip, Hilfetext und README. |
| Echtzeit-Laufzeit-/Hörtest | **Offen.** Headless Chromium verweigert HTTP- und `file://`-Navigation (`ERR_BLOCKED_BY_ADMINISTRATOR`). |
| Desktop-Installer | **Offen.** Die npm/Electron-Paketinstallation ist in dieser Umgebung nicht verfügbar; `.dmg`, `.exe`, `.AppImage` wurden hier nicht gebaut oder installiert. |

## Erforderliche echte manuelle Tests am Mac / Windows

1. `npm install` und `npm start` ausführen. Auf macOS mit niedriger Systemlautstärke beginnen.
2. **EQ Lab:** WAV/MP3 laden, Play starten, Loop AN; prüfen, dass der Song bei einem natürlichen Ende wieder von vorne beginnt und kein zweiter Song darüber spielt.
3. Während der Loop läuft: Pause, weiter abspielen, Loop AUS, normales Ende abwarten, erneut starten. Wiederholen mit Seek bei 95 % der Länge.
4. Während der Loop läuft eine andere Datei auswählen und kontrollieren, dass nur die neu ausgewählte Datei hörbar ist.
5. **Mixer:** Demo laden, Loop AN, bei Minute/Ende weiterlaufen lassen; Master-Mute, Fader, Pan, EQ und Mute/Solo während der Wiederholung prüfen.
6. Eigene **exakt gleich lange** Stems laden (gemeinsamer Exportstart und -endpunkt) und prüfen, dass an der Loop-Grenze kein hörbarer Versatz entsteht.
7. Eigene **ungleich lange** Stems importieren; prüfen, ob die Session vollständig wiederholt wird, und die mögliche kurze Stille am Übergang notieren.
8. Loop-Einstellung speichern, Seite wechseln, App beenden, neu starten und Schalter prüfen.
9. Mehrmals Play/Pause/Loop rasch hintereinander auslösen, dann Stop; es darf keine Doppelwiedergabe auftreten.
10. Optional mehrere Stunden wiederholen und RAM-/CPU-Last sowie Audioartefakte über die Zeit beobachten.

**Audio-Sicherheit:** Das Programm besitzt eine Sample-Peak-Anzeige und einen Kompressor, aber keinen nachgewiesenen True-Peak-Limiter. Lautstärke beim ersten Test niedrig halten. Diese Prüfung ersetzt keine Gehörschutz- oder Hardware-Sicherheitsanalyse.

## Automatisierte Prüfergebnisse

- `npm test`: **32 Tests bestanden / 32 ausgeführt**. **10 neue Loop- und Wiedergabe-Unit-Tests**.
- `npm run check`: **bestanden**, Dateiverweise und JavaScript-Syntax.
- `python tests/web_server_test.py`: **bestanden**, sieben Seiten und lokale JS/CSS-Dateien über HTTP erreichbar.
- `python tests/smoke_test.py`: **nicht ausführbar**, `ERR_BLOCKED_BY_ADMINISTRATOR` beim Seitenaufruf im Chromium.
- `npm start` / Electron GUI: **hier nicht ausgeführt**, Electron-Abhängigkeiten in dieser Umgebung nicht installiert.
- Installer und Browser-Kompatibilität: **nicht verifiziert**.

Die Unit-Tests verwenden simulierte Web-Audio-Objekte. Sie zeigen Zustands- und Verbindungslogik, beweisen jedoch keine tatsächliche Klangqualität, perfekte Loops oder Langzeitstabilität auf Audiogeräten.

## Technische Einschränkungen und nächste Aufgaben

1. **Seamless-Loop bei unterschiedlich langen Stems:** derzeit vollständiger Session-Neustart; samplegenaue, artefaktfreie Wiederholung benötigt später eine eigene Audio-Scheduler- oder Padder-Strategie.
2. **Browser-Hörtests:** tatsächliche Filterverläufe, Loop-Übergänge, AudioDropouts, macOS Safari und Chromium sowie Windows Edge testen.
3. **Desktop-Release:** Electron-Abhängigkeiten auf Build-Runnern installieren, unsignierte Installer bauen, auf frischen Systemen installieren und manuell testen.
4. **Sicherheit:** `npm audit` und Dependency-Update nach abgeschlossener Installation durchführen; veraltete transitive npm-Pakete vor öffentlichem Release prüfen.
5. **Projektpersistenz:** Songdateien selbst werden nicht dauerhaft eingebettet. Nutzer laden Audiodateien nach Neustart erneut.
6. **Live-Unterricht:** Echtzeit-Monitor-/FOH-Routing, Live-Event-Simulation und Zertifizierungsniveau bleiben langfristige Ziele, keine Funktionen dieser Beta.

## Release-Status und Git

**Status:** Entwickler-Beta. Für eigene Tests geeignet, noch **keine** freigegebene stabile Desktop-Version für Nicht-Techniker.

Lokaler Branch `main`. GitHub-Ziel `silienthpp-glitch/LiveEQ-Academy` ist angelegt, aber aktuell noch **leer**. Push konnte aus dieser Ausführungsumgebung wegen fehlender DNS-Netzverbindung zu `github.com` nicht erfolgen. Das ZIP mit `.git` enthält einen neuen lokalen Commit und kann über den bestehenden GitHub-Zugang des Entwicklers ohne Force-Push hochgeladen werden.
