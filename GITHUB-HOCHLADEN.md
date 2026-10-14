# LiveEQ Academy: Neue Version zu GitHub hochladen (Mac/Windows)

Dein Zielrepository **https://github.com/silienthpp-glitch/LiveEQ-Academy** ist erstellt und nach letzter Prüfung noch leer.

1. Lade die ZIP **LiveEQ-Academy-v0.3.1-beta.1-Git-Ready.zip** herunter, entpacke sie und öffne **den Ordner `LiveEQ-Academy`** in Visual Studio Code.
2. Öffne **Terminal → Neues Terminal** und prüfe, ob `git status` den Branch `main` und keine ausstehenden Änderungen zeigt.
3. Verbinde das Repository und lade die Commits hoch:

   ```bash
   git remote -v
   git remote add origin https://github.com/silienthpp-glitch/LiveEQ-Academy.git
   git push -u origin main
   ```

   Falls `origin` schon vorhanden ist, **nicht** noch einmal hinzufügen: erst `git remote -v` prüfen. Nur wenn die dort angezeigte URL definitiv nicht stimmt, darfst du sie gezielt korrigieren. **Kein Force-Push.**

4. Öffne dein GitHub-Repository. Die Dateien sollten jetzt unter `main` sichtbar sein. Die Aktionen unter **Actions** prüfen automatisch den statischen Test und können Desktop-Installationspakete vorbereiten.
5. Gib niemals Zugangsdaten oder Personal Access Tokens im Chat weiter.

## Desktop-App auf deinem Mac starten

```bash
npm install
npm test
npm start
```

Sicher mit niedriger Lautstärke testen. Der Electron-Quellcode ist vorbereitet, aber es gibt in diesem Paket **keine** fertig geprüfte `.dmg`-Installationsdatei.
