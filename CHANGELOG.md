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
