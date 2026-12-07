'use strict';
/*
 * LiveEQ Academy – Pultprofile
 * Jedes Profil beschreibt die Bedienlogik eines realen Mischpults: Ebenen/Bänke,
 * Tastenbezeichnungen, wie Monitor-Sends auf die Fader kommen und die typischen
 * Arbeitswege. Das Aussehen ist bewusst ein eigenes Design (keine Logos, kein
 * Gehäuse-Nachbau). Kennzahlen stammen aus Hersteller-/Händlerdatenblättern.
 *
 * sendsMethod:
 *   'pots'   – Aux-Regler direkt am Kanal (analog)
 *   'sof'    – Taste „Sends on Fader“ + Bus wählen (Behringer, Midas, Yamaha)
 *   'mixkey' – Mix-/Aux-Taste über dem Master wählen, Fader zeigen Sends (Allen & Heath, Soundcraft Si)
 *   'tab'    – Reiter im Tablet-Bildschirm (Soundcraft Ui)
 *
 * Bank-Arten: inputs (die 8 Übungskanäle), empty (nicht belegte Kanäle), fxret, buses, dca
 */
(function(root){
  const PROFILES={
    analog:{
      maker:'Analog',model:'Analoges Pult',family:'Grundlagen',type:'analog',sendsMethod:'pots',accent:'#d9b36c',
      short:'Jeder Regler sitzt direkt am Kanal',
      facts:[['Eingänge','je nach Modell, z. B. 8–24'],['Aux-Wege','meist 2–6'],['DCA','keine (Subgruppen)'],['Speicher','keine Szenen']],
      concept:'Alles, was ein Kanal kann, liegt sichtbar übereinander: Gain oben, darunter Filter, EQ, Aux-Regler, Pan, Mute und Fader. Es gibt keine Ebenen und keine Menüs – was du siehst, ist was passiert.',
      tip:'Wer ein Analogpult versteht, versteht jedes Digitalpult: Der Signalweg von oben nach unten ist überall derselbe.',
      terms:{mute:'MUTE',onKey:false,solo:'PFL',select:'',detail:'Kanalzug',dca:'DCA',bus:'Aux',main:'MAIN L/R',gain:'GAIN',hpf:'HPF',sendKey:''},
      banks:[{id:'in',label:'Kanäle 1–8',kind:'inputs'},{id:'fx',label:'Stereo-Returns',kind:'fxret'},{id:'bus',label:'Aux-Master',kind:'buses'}],
      sendTargets:['Aux 1','Aux 2'],
      howto:{
        gain:['Am Kanal ganz oben den GAIN-Regler finden.','PFL drücken und am Pegelmeter einpegeln.','Peaks dürfen nicht in den roten Bereich.'],
        hpf:['HPF-Taste/Regler direkt unter dem Gain.','Beim Gesang einschalten bzw. auf ca. 80–150 Hz drehen.'],
        eq:['Im EQ-Block des Kanals den Mitten-/Höhenregler suchen.','Frequenz wählen, dann vorsichtig anheben.'],
        comp:['Kleine Analogpulte haben oft keinen Kompressor im Kanal.','Hier im Kanalzug unten: Threshold senken, Ratio erhöhen.'],
        sends:['Am Gesangskanal den Regler AUX 1 aufdrehen.','Pre/Post-Taste des Aux beachten (Monitor meist PRE).','Lautstärke des Monitors am Aux-Master prüfen.'],
        prepost:['Am Aux-Weg die PRE-Taste lösen (= Post-Fader).','Kanal-Fader senken und hören, wie der Monitor mitgeht.'],
        dca:['Analoge Pulte haben meist keine DCAs.','Stattdessen fasst man Kanäle über Subgruppen zusammen.'],
        fx:['Am Kanal den FX/Aux-Send für den Hall aufdrehen.','Am Stereo-Return den Hall-Rückweg aufziehen.'],
        busmaster:['Aux-Master in der Mastersektion suchen.','Den Master des zu lauten Monitorwegs absenken.'],
        mute:['MUTE-Taste am Kanal prüfen (leuchtet = stumm).','Taste MAIN/L-R am Kanal muss gedrückt sein.']
      }
    },
    x32:{
      maker:'Behringer',model:'X32',family:'Behringer / Midas',type:'digital',sendsMethod:'sof',accent:'#5fb6ff',
      short:'Ebenen links/rechts · SEL · Sends on Fader',
      facts:[['Eingangskanäle','32 + 8 Aux-In'],['Mix-Busse','16'],['Matrix','6'],['DCA-Gruppen','8'],['Mute-Gruppen','6']],
      concept:'Links liegen die Eingangsebenen (CH 1-16, CH 17-32, AUX IN/USB, FX RET, BUS 1-16), rechts die Gruppen- und Bus-Ebenen (GROUP DCA 1-8, BUS 1-8, BUS 9-16, MATRIX/MAIN C). Mit SEL holst du einen Kanal in den Channel-Strip-Bereich und auf das Display.',
      tip:'Typischer Anfängerfehler: Man ist auf der falschen Ebene und bewegt einen ganz anderen Fader. Immer zuerst auf die leuchtende Ebenen-Taste schauen.',
      terms:{mute:'MUTE',onKey:false,solo:'SOLO',select:'SEL',detail:'Channel Strip (SEL)',dca:'DCA',bus:'Bus',main:'MAIN LR',gain:'GAIN',hpf:'LOW CUT',sendKey:'SENDS ON FADER'},
      banks:[{id:'in',label:'CH 1-16',kind:'inputs'},{id:'in2',label:'CH 17-32',kind:'empty',start:17},{id:'aux',label:'AUX IN / USB',kind:'empty',start:33,prefix:'AUX'},{id:'fx',label:'FX RET',kind:'fxret'},{id:'bus',label:'BUS 1-16',kind:'buses'},{id:'dca',label:'GROUP DCA 1-8',kind:'dca',side:'right'}],
      sendTargets:['BUS 1','BUS 2'],
      howto:{
        gain:['Ebenen-Taste CH 1-16 drücken.','SEL über dem Kanal drücken.','Im Bereich CONFIG/PREAMP den GAIN-Regler drehen und das Meter beobachten.'],
        hpf:['SEL am Kanal drücken.','In CONFIG/PREAMP den LOW CUT einschalten und die Frequenz drehen.'],
        eq:['SEL am Kanal drücken.','In der EQ-Sektion ein Band wählen, dann FREQ und GAIN drehen.'],
        comp:['SEL am Kanal drücken.','In DYNAMICS den Threshold senken und die Ratio einstellen.'],
        sends:['Rechts die Ebene BUS 1-8 wählen.','SENDS ON FADER drücken.','SEL des Monitor-Busses drücken – die Kanalfader zeigen jetzt die Sends.','Gesangsfader hochziehen, danach SENDS ON FADER wieder ausschalten.'],
        prepost:['SEL am Kanal drücken.','Im Display auf der Sends-Seite den Abgriff des Busses von Pre auf Post stellen.','Kanalfader senken und den Monitor abhören.'],
        dca:['SEL am Kanal drücken und im Kanal-Display die DCA-Gruppe zuweisen.','Rechts die Ebene GROUP DCA 1-8 wählen.','Mit dem DCA-Fader alle zugewiesenen Kanäle gemeinsam bewegen.'],
        fx:['SEL am Kanal, Send zum Effekt-Bus erhöhen.','Links die Ebene FX RET wählen und den Return-Fader hochziehen.'],
        busmaster:['Links die Ebene BUS 1-16 wählen (oder rechts BUS 1-8).','Den Bus-Master des Monitors absenken.'],
        mute:['MUTE-Taste am Kanal prüfen (rot = stumm).','SEL drücken und im Display prüfen, ob der Kanal auf MAIN LR geroutet ist.']
      }
    },
    m32:{
      maker:'Midas',model:'M32',family:'Behringer / Midas',type:'digital',sendsMethod:'sof',accent:'#7fd1a8',
      short:'Wie X32 aufgebaut · Midas-Preamps',
      facts:[['Eingangskanäle','32 + 8 Aux-In'],['Mix-Busse','16'],['Matrix','6'],['DCA-Gruppen','8'],['Mute-Gruppen','6']],
      concept:'Das M32 teilt die Bedienlogik des X32: gleiche Ebenen, SEL, Channel-Strip-Bereich und Sends on Fader. Wer eines kann, kommt am anderen sofort zurecht – Shows lassen sich in der Regel zwischen beiden austauschen.',
      tip:'Die Bedienung ist fast identisch zum X32. Übe die Wege einmal hier, dann sitzen sie auf beiden Pulten.',
      terms:{mute:'MUTE',onKey:false,solo:'SOLO',select:'SEL',detail:'Channel Strip (SEL)',dca:'DCA',bus:'Bus',main:'MAIN LR',gain:'GAIN',hpf:'LOW CUT',sendKey:'SENDS ON FADER'},
      banks:[{id:'in',label:'CH 1-16',kind:'inputs'},{id:'in2',label:'CH 17-32',kind:'empty',start:17},{id:'aux',label:'AUX IN / USB',kind:'empty',start:33,prefix:'AUX'},{id:'fx',label:'FX RET',kind:'fxret'},{id:'bus',label:'BUS 1-16',kind:'buses'},{id:'dca',label:'GROUP DCA 1-8',kind:'dca',side:'right'}],
      sendTargets:['BUS 1','BUS 2'],
      howto:null // übernimmt die Wege vom X32 (siehe unten)
    },
    wing:{
      maker:'Behringer',model:'WING',family:'Behringer / Midas',type:'digital',sendsMethod:'sof',accent:'#ff9f5f',
      short:'Quellen-Konzept · drei Fader-Sektionen',
      facts:[['Eingangskanäle','40 Stereo + 8 Stereo-Aux'],['Busse','16 Stereo + 4 Stereo-Mains'],['Matrix','8'],['DCA-Gruppen','16 (Compact/Rack: 8)'],['Mute-Gruppen','8']],
      concept:'Das WING denkt in Quellen (Sources) statt in Eingangsbuchsen: Gain und Phantomspeisung gehören zur Quelle, der Kanal verarbeitet sie. Die Oberfläche hat drei Fader-Sektionen, die sich frei mit Kanälen, Bussen oder DCAs belegen lassen. Sends on Fader hat eigene Hot-Keys für die Master.',
      tip:'Wenn der Gain nicht im Kanal zu finden ist: Beim WING sitzt er an der Quelle.',
      terms:{mute:'MUTE',onKey:false,solo:'SOLO',select:'SEL',detail:'Kanal (SEL)',dca:'DCA',bus:'Bus',main:'MAIN 1',gain:'GAIN (Source)',hpf:'LOW CUT',sendKey:'SENDS ON FADER'},
      banks:[{id:'in',label:'CH 1-12',kind:'inputs'},{id:'in2',label:'CH 13-24',kind:'empty',start:13},{id:'aux',label:'AUX 1-8',kind:'empty',start:1,prefix:'AUX'},{id:'fx',label:'FX / AUX RET',kind:'fxret'},{id:'bus',label:'BUS 1-16',kind:'buses'},{id:'dca',label:'DCA 1-16',kind:'dca',side:'right'}],
      sendTargets:['BUS 1','BUS 2'],
      howto:{
        gain:['SEL am Kanal drücken.','Im Display die Quelle (Source) des Kanals öffnen.','Dort den Gain einstellen – er gehört beim WING zur Quelle, nicht zum Kanal.'],
        hpf:['SEL am Kanal drücken.','Im Kanal-Display das Low-Cut-Filter einschalten und die Frequenz wählen.'],
        eq:['SEL am Kanal drücken.','EQ-Seite öffnen, Band wählen, Frequenz und Gain drehen.'],
        comp:['SEL am Kanal drücken.','Dynamics-Seite: Threshold und Ratio einstellen.'],
        sends:['SENDS ON FADER drücken.','Den Monitor-Bus über die Master-Hot-Keys wählen.','Die Kanalfader zeigen jetzt die Sends zu diesem Bus.','Danach SENDS ON FADER wieder ausschalten.'],
        prepost:['SEL am Kanal drücken.','Auf der Sends-Seite den Abgriff des Busses auf Post stellen.','Kanalfader senken und den Monitor abhören.'],
        dca:['SEL am Kanal drücken und im Kanal-Display eine DCA-Gruppe zuweisen.','Die DCA-Ebene in einer Fader-Sektion aufrufen.','Mit dem DCA-Fader die ganze Gruppe bewegen.'],
        fx:['SEL am Kanal, Send zum Effekt erhöhen.','Die FX-Returns aufrufen und den Return-Fader hochziehen.'],
        busmaster:['Bus-Ebene aufrufen.','Den Master des Monitor-Busses absenken.'],
        mute:['MUTE am Kanal prüfen.','SEL und im Display prüfen, ob der Kanal auf MAIN geroutet ist.']
      }
    },
    tf:{
      maker:'Yamaha',model:'TF-Serie',family:'Yamaha',type:'digital',sendsMethod:'sof',accent:'#8fa8ff',
      short:'Touch & Turn · GainFinder · ON-Tasten',
      facts:[['Eingangskanäle','TF5: 40 Mono + 2 Stereo + 2 Return'],['AUX-Busse','20 (8 Mono + 6 Stereo)'],['Matrix','4'],['DCA-Gruppen','8 mit Roll-out'],['Fader','TF5: 32 + Master']],
      concept:'Bedienung über den Touchscreen: Parameter antippen und mit dem TOUCH AND TURN-Regler einstellen. Wichtig: Yamaha hat ON-Tasten statt Mute – leuchtet ON, ist der Kanal aktiv. Mono-AUX nutzt man typischerweise für Wedges, Stereo-AUX für In-Ears.',
      tip:'Umdenken bei Yamaha: Eine dunkle ON-Taste heißt „stumm“.',
      terms:{mute:'ON',onKey:true,solo:'CUE',select:'SEL',detail:'Touch & Turn (SEL)',dca:'DCA',bus:'AUX',main:'STEREO',gain:'GAIN',hpf:'HPF',sendKey:'SENDS ON FADER'},
      banks:[{id:'in',label:'INPUT 1-16',kind:'inputs'},{id:'in2',label:'INPUT 17-32',kind:'empty',start:17},{id:'fx',label:'ST IN / FX RTN',kind:'fxret'},{id:'bus',label:'AUX',kind:'buses'},{id:'dca',label:'DCA',kind:'dca',side:'right'}],
      sendTargets:['AUX 1','AUX 2'],
      howto:{
        gain:['SEL am Kanal drücken.','Am Touchscreen das GAIN-Feld antippen.','Mit dem TOUCH AND TURN-Regler drehen – GainFinder zeigt, ob der Pegel passt.'],
        hpf:['SEL am Kanal drücken.','Am Touchscreen HPF antippen und mit Touch & Turn die Frequenz wählen.'],
        eq:['SEL am Kanal drücken.','EQ-Bereich antippen, Band wählen und mit Touch & Turn einstellen.'],
        comp:['SEL am Kanal drücken.','Comp-Bereich antippen, Threshold und Ratio mit Touch & Turn einstellen.'],
        sends:['In der Bildschirmleiste SENDS ON FADER wählen.','Den Monitor-AUX auswählen.','Die Kanalfader zeigen jetzt die Sends zu diesem AUX.','Danach zurück in den normalen Fader-Modus.'],
        prepost:['SEL am Kanal drücken.','Auf der Send-Seite für den AUX zwischen PRE und POST umschalten.','Kanalfader senken und den AUX abhören.'],
        dca:['SEL am Kanal drücken und im Bildschirm die DCA-Gruppe zuweisen.','Bank DCA aufrufen.','Mit dem DCA-Fader die Gruppe bewegen.'],
        fx:['SEL am Kanal, FX-Send erhöhen.','Bank ST IN / FX RTN wählen und den Return aufziehen.'],
        busmaster:['Bank AUX wählen.','Den AUX-Master des Monitors absenken.'],
        mute:['ON-Taste am Kanal prüfen: dunkel = stumm.','SEL und im Bildschirm prüfen, ob der Kanal auf STEREO geroutet ist.']
      }
    },
    cl:{
      maker:'Yamaha',model:'CL / QL',family:'Yamaha',type:'digital',sendsMethod:'sof',accent:'#a7b8ff',
      short:'Centralogic · Selected Channel',
      facts:[['Eingangskanäle','CL5: 72 Mono + 8 Stereo · QL5: 64 + 8'],['MIX-Busse','CL: 24 · QL: 16'],['Matrix','8'],['DCA-Gruppen','16'],['Fader','CL5: 16 + 8 + 8 + 2']],
      concept:'Zwei Bereiche sind entscheidend: Die SELECTED CHANNEL-Sektion hat feste Regler für Gain, HPF, PEQ, Dynamics, Pan und Mix-Sends des gewählten Kanals. Die Centralogic-Sektion zeigt acht Fader, die du mit beliebigen Kanälen, MIX-Bussen oder DCAs belegst. Auch hier: ON-Tasten statt Mute.',
      tip:'Erst SEL, dann direkt an den festen Reglern der SELECTED CHANNEL-Sektion arbeiten – kein Menü nötig.',
      terms:{mute:'ON',onKey:true,solo:'CUE',select:'SEL',detail:'SELECTED CHANNEL',dca:'DCA',bus:'MIX',main:'STEREO',gain:'GAIN',hpf:'HPF',sendKey:'SENDS ON FADER'},
      banks:[{id:'in',label:'INPUT 1-16',kind:'inputs'},{id:'in2',label:'INPUT 17-32',kind:'empty',start:17},{id:'fx',label:'ST IN / FX',kind:'fxret'},{id:'bus',label:'MIX (Centralogic)',kind:'buses'},{id:'dca',label:'DCA (Centralogic)',kind:'dca',side:'right'}],
      sendTargets:['MIX 1','MIX 2'],
      howto:{
        gain:['SEL am Kanal drücken.','In der SELECTED CHANNEL-Sektion den GAIN-Regler drehen.','Pegel am Kanalmeter kontrollieren.'],
        hpf:['SEL am Kanal drücken.','HPF in der SELECTED CHANNEL-Sektion einschalten und die Frequenz drehen.'],
        eq:['SEL am Kanal drücken.','Mit den PEQ-Reglern der SELECTED CHANNEL-Sektion Frequenz und Gain einstellen.'],
        comp:['SEL am Kanal drücken.','Dynamics-Threshold in SELECTED CHANNEL drehen, Ratio am Bildschirm einstellen.'],
        sends:['SENDS ON FADER aktivieren.','Den Ziel-MIX-Bus wählen.','Die Fader zeigen jetzt die Sends zu diesem MIX.','Danach SENDS ON FADER wieder ausschalten.'],
        prepost:['SEL am Kanal drücken.','Bei den MIX-Sends des Kanals PRE/POST umschalten.','Kanalfader senken und den MIX abhören.'],
        dca:['Im Funktionsbereich CH JOB → DCA GROUP öffnen.','Kanal der DCA-Gruppe zuweisen.','DCA-Bank auf die Centralogic-Sektion holen und den DCA-Fader bewegen.'],
        fx:['SEL am Kanal, Send zum FX-MIX erhöhen.','Die FX-Return-Kanäle aufrufen und aufziehen.'],
        busmaster:['MIX-Master auf die Centralogic-Sektion holen.','Den Master des Monitor-MIX absenken.'],
        mute:['ON-Taste prüfen: dunkel = stumm.','Im Bildschirm prüfen, ob der Kanal auf STEREO geroutet ist.']
      }
    },
    sq:{
      maker:'Allen & Heath',model:'SQ-Serie',family:'Allen & Heath',type:'digital',sendsMethod:'mixkey',accent:'#ff7b7b',
      short:'Mix-Tasten · 6 Ebenen · 96 kHz',
      facts:[['Eingangskanäle','48'],['Mixe','12 Stereo (Aux/Group) + LR'],['Matrix','3 Stereo'],['DCA-Gruppen','8'],['Mute-Gruppen','8']],
      concept:'Das Prinzip „Mix wählen, dann mischen“: Drückst du eine Mix-Taste (z. B. Aux 1) über dem Master-Fader, zeigen alle Kanalfader die Sends in diesen Mix. Mit der LR-Taste geht es zurück zum Hauptmix. Die Ebenen-Tasten holen Eingänge, Mixe, FX und DCA-Master auf die Fader.',
      tip:'Achte immer darauf, welche Mix-Taste leuchtet – sie bestimmt, was die Fader gerade regeln.',
      terms:{mute:'MUTE',onKey:false,solo:'PAFL',select:'Sel',detail:'Processing (Sel)',dca:'DCA',bus:'Mix',main:'LR',gain:'Gain',hpf:'HPF',sendKey:''},
      banks:[{id:'in',label:'Layer A · Inputs',kind:'inputs'},{id:'in2',label:'Layer B · Inputs',kind:'empty',start:17},{id:'fx',label:'FX Returns',kind:'fxret'},{id:'bus',label:'Mix Masters',kind:'buses'},{id:'dca',label:'DCA',kind:'dca',side:'right'}],
      sendTargets:['Aux 1','Aux 2'],
      howto:{
        gain:['Sel am Kanal drücken.','Im Processing-Bereich bzw. Touchscreen den Preamp-Gain einstellen.','PAFL drücken und am Meter kontrollieren.'],
        hpf:['Sel am Kanal drücken.','HPF im Processing einschalten und die Frequenz wählen.'],
        eq:['Sel am Kanal drücken.','PEQ öffnen, Band wählen, Frequenz und Gain einstellen.'],
        comp:['Sel am Kanal drücken.','Compressor öffnen, Threshold und Ratio einstellen.'],
        sends:['Die Mix-Taste des Monitors (z. B. Aux 1) über dem Master drücken.','Die Kanalfader zeigen jetzt die Sends in diesen Mix.','Gesangsfader hochziehen.','Zum Schluss die LR-Taste drücken.'],
        prepost:['Sel am Kanal drücken.','In den Send-Einstellungen des Mixes Pre/Post umschalten.','Kanalfader senken und den Mix per PAFL abhören.'],
        dca:['Sel am Kanal drücken und im Bildschirm (Routing) die DCA-Gruppe zuweisen.','Die DCA-Ebene aufrufen.','Mit dem DCA-Master die Gruppe bewegen.'],
        fx:['Sel am Kanal, FX-Send erhöhen.','FX-Return-Ebene aufrufen und den Return aufziehen.'],
        busmaster:['Ebene mit den Mix-Mastern aufrufen (oder Mix-Taste wählen und Master-Fader nutzen).','Den Master des Monitor-Mixes absenken.'],
        mute:['MUTE am Kanal prüfen.','Sel und im Routing prüfen, ob der Kanal auf LR geht.']
      }
    },
    qu:{
      maker:'Allen & Heath',model:'Qu-Serie',family:'Allen & Heath',type:'digital',sendsMethod:'mixkey',accent:'#ff9e9e',
      short:'Mix-Tasten · Sel · einfacher Einstieg',
      facts:[['Eingangskanäle','Qu-32: 32 Mono + 3 Stereo'],['Mixe','4 Mono + 3 Stereo + LR'],['Gruppen','4 Stereo'],['Matrix','2 Stereo'],['DCA / Mute','je 4']],
      concept:'Gleiche Grundidee wie beim SQ: Mix-Taste drücken, dann zeigen die Fader die Sends in diesen Mix. Mit Sel holst du einen Kanal in den Processing-Bereich am Touchscreen. Gruppen lassen sich bei Bedarf auf Mix-Modus umschalten, um mehr Monitorwege zu bekommen.',
      tip:'Auf dem Qu leuchten die Mix-Tasten – eine leuchtende Mix-Taste heißt: Die Fader regeln gerade Monitor-Sends.',
      terms:{mute:'MUTE',onKey:false,solo:'PAFL',select:'Sel',detail:'Processing (Sel)',dca:'DCA',bus:'Mix',main:'LR',gain:'Gain',hpf:'HPF',sendKey:''},
      banks:[{id:'in',label:'Inputs 1-16',kind:'inputs'},{id:'in2',label:'Inputs 17-32',kind:'empty',start:17},{id:'fx',label:'ST / FX Ret',kind:'fxret'},{id:'bus',label:'Masters',kind:'buses'},{id:'dca',label:'DCA',kind:'dca',side:'right'}],
      sendTargets:['Mix 1','Mix 2'],
      howto:null // übernimmt die Wege vom SQ
    },
    si:{
      maker:'Soundcraft',model:'Si Expression',family:'Soundcraft',type:'digital',sendsMethod:'mixkey',accent:'#5ee0c0',
      short:'FaderGlow · VCA · analoges Gefühl',
      facts:[['Eingangskanäle','bis 66'],['Aux/Group-Mixe','14'],['FX-Busse','4 (Lexicon)'],['Mains','LR + C'],['Gruppen','VCA, Mute-Gruppen']],
      concept:'Die Si-Pulte sind für Umsteiger vom Analogpult gedacht. FaderGlow lässt die Faderbahn farbig leuchten, damit du jederzeit siehst, was die Fader gerade steuern – laut Hersteller z. B. blau für VCAs und grün für Gruppen. Soundcraft spricht von VCA statt DCA.',
      tip:'Schau auf die Farbe der Faderbahnen: Wechselt sie, regeln die Fader etwas anderes als den Hauptmix.',
      terms:{mute:'MUTE',onKey:false,solo:'SOLO',select:'SEL',detail:'Channel Strip (SEL)',dca:'VCA',bus:'Aux',main:'LR',gain:'GAIN',hpf:'HPF',sendKey:''},
      banks:[{id:'in',label:'Input 1-16',kind:'inputs'},{id:'in2',label:'Input 17-32',kind:'empty',start:17},{id:'fx',label:'FX Returns',kind:'fxret'},{id:'bus',label:'Busse',kind:'buses'},{id:'dca',label:'VCA',kind:'dca',side:'right'}],
      sendTargets:['Aux 1','Aux 2'],
      howto:{
        gain:['SEL am Kanal drücken.','Am Kanalzug bzw. Bildschirm den GAIN-Regler drehen.','SOLO drücken und am Meter kontrollieren.'],
        hpf:['SEL am Kanal drücken.','HPF einschalten und die Frequenz drehen.'],
        eq:['SEL am Kanal drücken.','EQ-Regler: Frequenz wählen, dann Gain drehen.'],
        comp:['SEL am Kanal drücken.','Compressor: Threshold und Ratio einstellen.'],
        sends:['In der Mastersektion den Aux-Bus des Monitors wählen.','Die Fader auf die Sends dieses Aux umschalten – FaderGlow wechselt die Farbe.','Gesangsfader hochziehen.','Danach zurück in den Mix-Modus.'],
        prepost:['SEL am Kanal drücken.','Für den Aux die Pre/Post-Auswahl des Kanals umstellen.','Kanalfader senken und den Aux abhören.'],
        dca:['Kanal der VCA-Gruppe zuweisen.','VCA-Ebene aufrufen (FaderGlow zeigt die VCA-Farbe).','Mit dem VCA-Fader die Gruppe bewegen.'],
        fx:['Am Kanal den Send zum Lexicon-Effekt erhöhen.','FX-Return aufrufen und aufziehen.'],
        busmaster:['Bus-Ebene aufrufen.','Den Aux-Master des Monitors absenken.'],
        mute:['MUTE am Kanal prüfen.','Prüfen, ob der Kanal auf LR geroutet ist.']
      }
    },
    ui:{
      maker:'Soundcraft',model:'Ui24R',family:'Soundcraft',type:'tablet',sendsMethod:'tab',accent:'#ffd166',
      short:'Bedienung per Tablet/Browser',
      facts:[['Eingänge','24'],['Subgruppen','6'],['VCA','6'],['Effekte','4 Lexicon'],['Besonderheit','AFS2-Feedback-Unterdrückung']],
      concept:'Das Ui24R hat keine Fader zum Anfassen: Gemischt wird im Browser auf Tablet, Handy oder Laptop. Oben in der Navigationsleiste wechselst du zwischen Mix, Aux-Sends, FX-Sends, Edit und der Gain-Seite. Wählst du einen Aux, zeigen die Schieberegler die Sends dorthin.',
      tip:'Auf dem Tablet sieht der Aux-Mix fast genauso aus wie der Hauptmix – achte auf den Reiter oben.',
      terms:{mute:'MUTE',onKey:false,solo:'SOLO',select:'EDIT',detail:'Edit-Seite',dca:'VCA',bus:'Aux',main:'MASTER',gain:'Gain',hpf:'HPF',sendKey:''},
      banks:[{id:'in',label:'Kanäle',kind:'inputs'},{id:'fx',label:'FX',kind:'fxret'},{id:'bus',label:'Aux-Master',kind:'buses'},{id:'dca',label:'VCA',kind:'dca',side:'right'}],
      sendTargets:['AUX 1','AUX 2'],
      howto:{
        gain:['Oben die Gain-Seite öffnen.','Den Gain des Kanals einstellen und das Meter beobachten.'],
        hpf:['Auf den Kanalnamen tippen und EDIT öffnen.','Im EQ den Hochpass einschalten und die Frequenz ziehen.'],
        eq:['Kanal öffnen (EDIT).','Im EQ-Bild den Punkt ziehen: links/rechts = Frequenz, hoch/runter = Gain.'],
        comp:['Kanal öffnen (EDIT).','Compressor-Reiter: Threshold und Ratio einstellen.'],
        sends:['Oben auf AUX tippen und den Monitor-Aux wählen.','Die Schieberegler zeigen jetzt die Sends in diesen Aux.','Gesang hochziehen.','Zurück zur Mix-Ansicht wechseln.'],
        prepost:['Im Aux-Mix die Pre/Post-Einstellung des Kanals umschalten.','Kanalregler in der Mix-Ansicht senken und den Aux abhören.'],
        dca:['Kanal öffnen und einer VCA-Gruppe zuweisen.','VCA-Master in der Mix-Ansicht suchen.','Mit dem VCA-Regler die Gruppe bewegen.'],
        fx:['Oben FX wählen und den Send des Kanals erhöhen.','In der Mix-Ansicht den FX-Return aufziehen.'],
        busmaster:['Aux-Master in der Mix-Ansicht suchen.','Den Master des Monitors absenken.'],
        mute:['MUTE des Kanals prüfen.','Prüfen, ob der Kanal auf den Master geroutet ist.']
      }
    }
  };
  PROFILES.m32.howto=PROFILES.x32.howto;
  PROFILES.qu.howto=PROFILES.sq.howto;
  const ORDER=['analog','x32','m32','wing','tf','cl','sq','qu','si','ui'];
  root.LiveEQConsoleProfiles={PROFILES,ORDER};
})(typeof window!=='undefined'?window:globalThis);
