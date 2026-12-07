# Changelog

## 0.5.0-beta.1 – Echte Pulte und drei Designs (07.12.2026)

### Pult-Simulator
- **10 Pult-Bedienkonzepte** statt 4: Analog, Behringer X32, Midas M32, Behringer WING, Yamaha TF, Yamaha CL/QL, Allen & Heath SQ, Allen & Heath Qu, Soundcraft Si Expression, Soundcraft Ui24R.
- Jedes Pult mit echten Ebenen-Namen, Tastenbezeichnungen (z. B. ON statt Mute bei Yamaha, PAFL bei Allen & Heath, VCA bei Soundcraft), Kennzahlen aus Datenblättern und einem Praxis-Tipp.
- Monitor-Sends so, wie das jeweilige Pult es macht: Aux-Regler, SENDS ON FADER + Bus wählen, Mix-Tasten oder Tablet-Reiter.
- Neue Ebenen für FX-Returns, Bus-Master und DCA/VCA; nicht belegte Ebenen zeigen die Größe des echten Pults.
- **DCA/VCA-Gruppen** (4) im Audioweg: Gruppenfader und Gruppen-Mute wirken auf alle zugewiesenen Kanäle.
- FaderGlow-Anzeige beim Soundcraft Si.
- 11 Übungen (neu: DCA-Gruppe, Bus-Master). „Nächster Schritt“ zeigt den Arbeitsweg am gewählten Pult; Wege-Übungen zählen nur, wenn der echte Weg genutzt wird. Fortschritt pro Pult.
- Code des Simulators lesbar neu geschrieben und in Profildaten (`console-profiles.js`) und Oberfläche (`console-app.js`) getrennt.

### Gesamte App
- **Drei Designs** zum Umschalten in der Navigation: Modern, Pult (Hardware-Look), Tablet (große Touch-Flächen). Wahl wird gespeichert.
- **Schutzbegrenzer** auf ca. −1 dBFS am Ausgang aller Audio-Seiten (zusätzlich zum bestehenden Kompressor).
- Navigation neu geordnet: Pult-Simulator und Stem-Mixer klar getrennt, „Gehörtraining“ auf Deutsch.
- Repo aufgeräumt: Upload-Helfer entfernt, Anleitungen und Berichte nach `docs/` verschoben, README neu.
- Tests erweitert (48 Unit-Tests, Browser-Test für alle Pulte und Designs); Fehler im Rauchtest (falsche Anzahl Menüpunkte) behoben.


## 0.4.0-beta.1 – Visual Live Mixer
- Neue eigenständige Seite `mixer-console.html` mit Lernmodus/Freimodus.
- Vier charakteristisch unterschiedliche Profile: Analog, X32, M32, QU-32.
- Acht Kanäle, Stereo-Main, zwei Pre/Post-Monitorbusse, separater Hall- und Delayweg, Kanal-DSP, Master/Peak-Anzeigen.
- Lokaler synchroner Demo-/Stem-Player, Loop, Stop, Pause, Szenen und angenäherter A/B-RMS-Abgleich.
- Neun geführte Übungen mit nachvollziehbaren Parameter- und Routingkriterien, Glossar und Signalweg.
- Separate Testdateien; Desktop-Whitelist und Navbar aktualisiert. Bestehende Lern-Datenformate nicht verändert.
- Developer-Beta: kein garantierter Schutz vor zu hoher Lautstärke, keine vollständige realhardwaregetreue Emulation, keine OS-Installer.

## 0.3.1-beta.1 – Audio-Loop und zuverlässigerer Transport (14.10.2026)

- Loop-Schalter mit deutlich sichtbarem Zustand im EQ Lab und Mixer; getrennt im `localStorage` gespeichert.
- Native AudioBufferSource-Wiederholung für einzelne Songs und für Mehrspur-Sessions mit exakt gleich langen Stems (synchron auf gemeinsamem Audiotakt).
- Ungleich lange Stems: vollständigen Mix am Session-Ende erneut starten, statt kürzere Spuren unkontrolliert unabhängig zu loopen; **ein hörbarer Übergang bleibt möglich**.
- Pausieren/Fortsetzen, Stop, Umschalten des Loop-Modus während laufender Wiedergabe und Positionsanzeige verbessert.
- Fehlerhafte vorzeitige Stop-Prüfung im visuellen Animationsloop entfernt: natürliches Audio-`onended` steuert das Ende.
- Veraltete Demo-Imports überschreiben keinen neueren Dateiimport mehr.
- Tastaturkurzbefehle außerhalb von Formularen: Leertaste für Play/Pause, L für Loop.
- 10 zusätzliche automatisierte Tests (insgesamt 32) für Loop-/Pause-/Stop-/Trackwechsel-/Persistenz-/Race-Condition-Zustände.
- **Nicht als fertig getestet:** Echte Browser-Audio-End-to-End-Tests durch Sperre nicht möglich, noch keine installierten und getesteten Desktop-Installer.

# LiveEQ Academy – Änderungen

## 0.3.0-beta.1 – Stabilisierung und Session-Presets (14.10.2026)

### Verbesserungen
- Ausgangspegel von EQ Lab standardmäßig 22 % statt 38 %, maximal 55 %; Mixer-Master startet mit -12 dB statt -8 dB.
- Sample-Peak-Anzeige und Clipping-Indikator für EQ Lab und Mixer sowie eine umschaltbare sofortige Stummschaltung.
- Soft-Kompressor am EQ-Ausgang ergänzt; bestehender Mixer-Kompressor bleibt erhalten. **Kein nachgewiesener True-Peak-Limiter und keine Gehörschutzgarantie.**
- Schnell aufeinanderfolgende Dateiimporte werden mit einem Generationszähler vor veralteten Ergebnissen geschützt.
- Asynchrone Startvorgänge können nach einer Pause nicht unerwartet nachträglich Wiedergabe starten.
- Mixer setzt den Wiedergabestatus nach natürlichem Ende aller aktiven Spuren zurück.
- EQ-Labor um vier wählbare Filtertypen (Peak, Low-Shelf, High-Shelf), optionalen Tiefpass und aktualisierte Kurvendarstellung erweitert.
- EQ- und Mixer-Einstellungen lokal als benannte Sessions speichern, laden, löschen, exportieren und importieren; JSON wird streng normalisiert und auf Größe begrenzt.
- Eingebaute Audiosamples werden **nicht** im JSON gespeichert. Zum Wiederherstellen eines Mixes dieselben Stems in derselben Reihenfolge erneut laden.
- Zusätzliche Unit-Tests für Sicherheits-Peak-Anzeige, asynchrone Zustände, Session-Import und -Validierung.
- Electron-Dateiliste um `session-store.js` erweitert.

### Noch offen / Bekannte Risiken
- Browser-End-to-End-Tests werden in dieser Ausführungsumgebung durch `ERR_BLOCKED_BY_ADMINISTRATOR` verhindert; echte Audiowiedergabe und hörbarer Filtereffekt sind hier **nicht** verifiziert.
- Fertige, getestete Windows-/macOS-/Linux-Installer liegen nicht vor.
- EQ-A/B-Presets sind während der Sitzung verfügbar; gespeicherte Projekte enthalten den gerade aktiven EQ-Zustand, nicht beide A/B-Slots.
- Kein speicherpersistentes Multitrack-Audio, keine dynamische Lautheitsangleichung, kein echtes Feedback-/Raum-Simulationsmodell.
- 12 Einführungslektionen mit jeweils zwei Wissensfragen; keine nachgewiesene berufliche Kompetenzdiagnostik.
