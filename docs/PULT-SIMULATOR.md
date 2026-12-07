# Pult-Simulator – Anleitung

Seite: `mixer-console.html` (in der Navigation „Pult-Simulator“). Version 0.5.0-beta.1.

## 1. Loslegen

1. Lautstärke am Gerät niedrig stellen.
2. Unter **01 · Mischpult wählen** dein Pult anklicken. Darunter steht, wie dieses Pult „denkt“, mit Kennzahlen und einem Praxis-Tipp.
3. **Demo erzeugen** und **Play**: acht selbst erzeugte Übungsspuren (Kick, Snare, Hi-Hat, Bass, Keyboard, Gitarre, Lead- und Backing-Vocal).
4. **Geführte Übungen** oder **Freies Üben** wählen.

Eigene Spuren: Auf jedem Kanal gibt es „Stem laden“. Die Spuren sollten alle zum selben Zeitpunkt beginnen (aus einer Mehrspuraufnahme exportiert).

## 2. Die Bedienoberfläche

| Element | Bedeutung |
|---|---|
| **Ebenen-Tasten** | Holen andere Kanäle, FX-Returns, Bus-Master oder DCA/VCA-Gruppen auf die Fader. Die Namen entsprechen dem echten Pult (z. B. `CH 1-16`, `FX RET`, `GROUP DCA 1-8` beim X32). Nicht belegte Ebenen zeigen, dass es dort am echten Pult weitere Kanäle gibt. |
| **SEL / Sel / EDIT** | Holt den Kanal in den Bearbeitungsbereich unten links. Der Name richtet sich nach dem Pult (z. B. „SELECTED CHANNEL“ bei Yamaha CL/QL). |
| **MUTE / ON** | Bei Yamaha heißt die Taste ON und leuchtet, wenn der Kanal **aktiv** ist. Alle anderen: MUTE leuchtet = stumm. |
| **SOLO / CUE / PAFL / PFL** | Vorhören, je nach Hersteller anders benannt. |
| **Statusanzeige** oben rechts | Sagt immer, was die Fader gerade regeln: Hauptmix oder Monitor-Sends. |
| **Master** rechts | Hauptmix-Fader mit Meter und „Abhören“. |

### Monitor-Sends auf die Fader holen

| Pult | Weg |
|---|---|
| Analog | Aux-Regler direkt am Kanal |
| X32, M32, WING, Yamaha TF, CL/QL | **SENDS ON FADER** drücken, dann den Bus/AUX/MIX wählen |
| Allen & Heath SQ, Qu · Soundcraft Si | **Mix-Taste** (Aux 1, Mix 1 …) über dem Master drücken; zurück mit LR |
| Soundcraft Ui24R | Reiter **AUX 1 / AUX 2** oben; zurück mit MIX |

Solange Sends auf den Fadern liegen, sind Fader-Kappen und Werte orange, und die Statusanzeige sagt, welcher Monitor gerade gemischt wird. Beim Soundcraft Si leuchtet zusätzlich die Faderbahn (FaderGlow).

### DCA- und VCA-Gruppen

Im Bearbeitungsbereich eines Kanals unter „DCA-Zuordnung“ (Soundcraft: VCA) Gruppen anhaken. Auf der DCA/VCA-Ebene bewegt der Gruppenfader alle zugewiesenen Kanäle gemeinsam, und die Gruppen-Mute schaltet sie gemeinsam stumm. Die Kanalfader selbst bleiben dabei stehen. Analoge Pulte haben keine DCAs, dort entfällt die Übung.

## 3. Geführte Übungen

| Nr. | Übung | Worauf geprüft wird |
|---|---|---|
| 1 | Gesang sauber einpegeln | Gain −6 bis +4 dB |
| 2 | Band und Gesang ausbalancieren | Gesang ≥ −8 dB, Bass ≤ −9 dB |
| 3 | Trittschall mit dem Hochpass | 90–170 Hz |
| 4 | Dumpfe Stimme präsenter | 2–6 kHz, +2 bis +6 dB |
| 5 | Pegelspitzen komprimieren | Threshold ≤ −15 dB, Ratio 2:1 bis 5:1 |
| 6 | Hall über Send und Return | Send ≥ 18 %, Return ≥ 10 % **über die FX-Ebene** |
| 7 | Monitormix für den Sänger | Monitor 1 ≥ 65 %, Pre-Fader, **über den Send-Weg des Pults** |
| 8 | Kein Ton trotz Eingangspegel | Kanal aktiv und auf den Hauptmix geroutet |
| 9 | Pre- und Post-Fader | Post-Fader, Kanalfader ≤ −18 dB |
| 10 | Schlagzeug auf eine Gruppe | Kick, Snare, Hi-Hat auf DCA/VCA 1, Gruppe ≤ −6 dB, **über die DCA-Ebene** |
| 11 | Monitor 2 zu laut | Monitor-2-Master ≤ −15 dB **über die Bus-Ebene** |

„Nächster Schritt“ blendet nacheinander den Arbeitsweg am gewählten Pult ein. Der Fortschritt wird pro Pult gespeichert, du kannst also dieselben Übungen am X32 und danach am SQ machen.

Die Prüfungen bewerten Werte und Bedienwege, **nicht die Klangqualität**. Ob es gut klingt, entscheiden deine Ohren.

## 4. Szenen

Unten speichern, laden, exportieren und importieren (JSON). Gespeichert werden Pult, alle Regler, Routing und DCA/VCA-Gruppen, aber keine Audiodateien. Szenen aus Version 0.4 lassen sich weiter laden.

## 5. Grenzen der Simulation

- Acht Kanäle, zwei Monitor-Busse, zwei Effekte, vier DCA/VCA-Gruppen. Die echten Pulte haben viel mehr; die Kennzahlen dazu stehen bei jedem Profil.
- Die Bedienwege sind vereinfacht. Menüseiten, Displays und Sonderfunktionen (z. B. Matrix, Mute-Gruppen, Szenen-Recall des Pults, GEQ) sind nicht nachgebaut.
- Kein echter Mikrofonvorverstärker und keine Phantomspeisung: Der „Gain“ wirkt auf das bereits digitale Signal.
- Keine Rückkopplungs- oder Raumsimulation.
- Es wird keine echte Hardware gesteuert.

## 6. Quellen der Kennzahlen

Hersteller-Datenblätter und Händlerangaben (Stand Dezember 2026), u. a. Behringer WING, Yamaha TF- und CL/QL-Spezifikationen, Allen & Heath SQ/Qu-Datenblätter, Soundcraft Si Expression und Ui24R. Modelle innerhalb einer Serie unterscheiden sich; angegeben ist jeweils das größte bzw. genannte Modell.
