# LiveEQ Academy – Test- und Release-Bericht

**Version:** 0.4.0-beta.1 · **Branch:** Lokale Feature-Entwicklung auf Grundlage der bestehenden v0.3.1 Beta

## Implementierte Funktionen

Eigenständiger visueller Mixer mit acht Audiokanälen, Main LR und zwei Monitorwegen, vier konzeptionell unterschiedliche Mischpultprofile, analoger Direktkanal und digitale Kanalebenen/Sends-on-Fader, echte Web-Audio-Signalketten, HPF, Bell-EQ, Web-Audio-Compressor, Hall/Delay-Sends, Pre/Post-Monitore, Mute/Solo, Pan, Master-Fader, Sample-Peak-/Gain-Reduction-Anzeigen, synthetische Demo, Import eigener Stems, synchrone Starts und nativen Loop (bei ungleichen Längen mit Stille aufgefüllt), Szenen und neun geführte Übungen.

Die Engine und Oberfläche wurden modular neu hinzugefügt; bisheriger Mixer, EQ Lab, Lektionen, Ear Training, Fortschritt und Session-Store wurden beibehalten. Keine Verbindung zu Learning-by-Doing.

## Bestätigte Testresultate

- **45 von 45 Unit-Tests bestanden** (inklusive 13 neuer Tests zur Visual-Console).
- Statische Syntax- und HTML-Verweisprüfung erfolgreich.
- Lokaler HTTP-Asset-Test mit acht Seiten und sieben Skripten erfolgreich.
- Browser-Test mit originalen Quelltexten erfolgreich: Profilwechsel, Demo/Play, Layer, M32-Sendflip, geführte HPF-Übung, Szenen sowie Tablet-Viewport.

## Testmethoden

1. **Node Unit Tests**: `npm test`; Testdateien unter `tests/`, inklusive neuer `visual-console.test.cjs`. WebAudio-Mocks für Signalwege, Pegelparameter, Solo, Mute, Pre/Post-Sends, Demo, synchronen Start, Pause/Stop, Loop, zu lange Importvorgänge und Szenen.
2. **Statische Prüfung**: `python tests/static_check.py`; interne Referenzen und JavaScript-Syntax.
3. **HTTP-Asset-Smoketest**: `python tests/web_server_test.py`; lokale HTML-/JS-/CSS-Auslieferung.
4. **Chromium UI/Audio-Test mit realer Browser-JavaScript-Laufzeit**: `python tests/browser_console_test.py`. Testet Profile, UI-Klicks, WebAudio-Demo/Play, Sends-on-Fader, Layer, eine geführte Aufgabe, Szene speichern/laden und Tablet-Viewport. Screenshots sind unter `screenshots/Mischpultauswahl.png`, `screenshots/Gefuehrte-Uebung.png` und `screenshots/Tablet-Ansicht.png` im Projektpaket enthalten; sie wurden mit Chromium und den echten Quelltexten gerendert. Da das Browser-Testsystem lokale HTTP-Navigation mit `ERR_BLOCKED_BY_ADMINISTRATOR` blockiert, werden die *originalen* HTML-, CSS- und JS-Quellen direkt in ein Browserdokument geladen. Das testet die Benutzerinteraktionen und Web Audio, **nicht** die End-to-End-Navigation unter `http://localhost` oder in Electron.

## Offene Prüfungen

- Echte manuelle Hörtests mit WAV/MP3 und Kopfhörer-/Monitorhardware auf macOS, Windows, iPadOS und Android.
- DSP-Lautheitsmessung nach professionellen Standards: RMS-Abgleich ist nur eine Näherung und kein verifizierter LUFS- oder True-Peak-Vergleich.
- Mehrstündiger CPU-/RAM-Dauerlauf mit großen Stems und wiederholtem Loop/Dateiwechsel auf Zielgeräten.
- macOS-/Windows-/Linux-Installer bauen, signieren und auf frischen Rechnern testen; Electron-Abhängigkeiten benötigen npm-Zugriff.
- Verbesserte Szenen-Migration bei späterer Schema-Änderung, ausgefeilteres Bus-Routing, mehr Hardwaredetails, mehrstufiges Hilfesystem und Expertentests.

## Release-Entscheidung

**Entwickler-Beta.** Funktion und Absicherung wurden durch automatisierte Tests verbessert; eine vollständig fehlerfreie, für alle Nutzer freigegebene Installation ist nicht nachgewiesen. Dieses Paket ist eine überprüfte Quelle für weiteres Testen.

## Bedienkonzepte und Quellen

Die Profile orientieren sich an den offiziellen Herstellerunterlagen in `LIVE-MIXER-ANLEITUNG.md`; keine Original-UI, keinen Markenbesitz und keinen Hardwarezugriff behaupten.

## Git / Verteilung

Das bestehende Archiv enthielt die lokale Git-Historie der LiveEQ-Academy-Entwickler-Beta. Die Visual-Mixer-Änderungen werden lokal im Branch `feat/visual-live-mixer` committed. Ein direkter GitHub-Push ist in dieser Containerumgebung nicht möglich: DNS-Auflösung von `github.com` schlägt fehl. Das Ziel-Repository war zuletzt leer. Es werden daher ein vollständiges Source-ZIP und ein Git-Ready-ZIP inklusive lokaler Commit-Historie zur Verfügung gestellt. Weder Learning-by-Doing noch andere Repositories werden verändert.
