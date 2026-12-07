'use strict';
/*
 * LiveEQ Academy – Pult-Simulator (Oberfläche)
 * Baut aus einem Pultprofil (console-profiles.js) die passende Bedienoberfläche:
 * Ebenen/Bänke, SEL, Sends on Fader bzw. Mix-Tasten, DCA/VCA und geführte Übungen
 * mit den echten Arbeitswegen des gewählten Pults. Audio: console-engine.js.
 */
(function(){
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const {TrainingConsole,NAMES,DCA_COUNT,clamp}=window.LiveEQTrainingConsole;
  const {PROFILES,ORDER}=window.LiveEQConsoleProfiles;
  const mix=new TrainingConsole();

  /* ---------- Speicher ---------- */
  const PROFILE_KEY='liveeq-visual-console-profile-v1',SCENE_KEY='liveeq-visual-console-scenes-v1',PROGRESS_KEY='liveeq-visual-console-progress-v2';
  const LEGACY={qu32:'qu'};
  function load(key,fallback){try{const v=JSON.parse(localStorage.getItem(key));return v??fallback;}catch{return fallback;}}
  function store(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{say('Speichern nicht möglich. Bitte Speicherberechtigungen prüfen.');return false;}}

  /* ---------- Zustand ---------- */
  let profileId=LEGACY[load(PROFILE_KEY,'analog')]||load(PROFILE_KEY,'analog');
  if(!PROFILES[profileId])profileId='analog';
  const state={
    mode:'guided', bank:'in', selected:6,
    sof:false,          // „Sends on Fader“-Taste gedrückt (Behringer/Midas/Yamaha)
    target:null,        // null = Hauptmix, 0/1 = Monitor-Bus, dessen Sends auf den Fadern liegen
    task:0, hint:0,
    used:{sends:false,banks:new Set(['in'])}
  };
  let scenes=load(SCENE_KEY,[]);if(!Array.isArray(scenes))scenes=[];
  let complete=new Set(load(PROGRESS_KEY,[]));
  let frame=0,lastMatch=0;
  const P=()=>PROFILES[profileId];
  const T=()=>P().terms;
  const sendsOnFaders=()=>{const m=P().sendsMethod;return state.target!==null&&(m==='mixkey'||m==='tab'||(m==='sof'&&state.sof));};
  const dcaAvailable=()=>P().type!=='analog';

  /* ---------- Erklärungen zu Reglern ---------- */
  function tool(key){
    const t=T();
    const tools={
      gainDb:[`${t.gain} · Vorverstärkung`,'Bestimmt, wie stark das Eingangssignal am Anfang des Kanals verstärkt wird. In dieser Simulation wirkt er auf das bereits digitale Signal.','Bei zu leisem oder zu heißem Eingang – immer als Erstes.','Langsam drehen und das Eingangsmeter beobachten; rote Peaks vermeiden.','Zu viel Gain erzeugt Verzerrung. Ein späterer Fader repariert das nicht.'],
      faderDb:['Kanal-Fader','Bestimmt, wie laut der Kanal im Hauptmix ist. Ein Pre-Fader-Monitorsend bleibt davon unberührt.','Für die Balance von Stimme und Instrumenten.','In kleinen Schritten bewegen und im Mix hören.','Ein leiser Fader heißt nicht, dass der Eingang sauber eingepegelt ist.'],
      pan:['Panorama','Verschiebt den Kanal zwischen links und rechts.','Um Instrumente räumlich zu trennen.','Gesang meist mittig lassen.','Extreme Verteilung schwächt die Mono-Kompatibilität.'],
      hpf:[`${t.hpf} · Hochpass`,'Schwächt tiefe Frequenzen unterhalb der Grenzfrequenz ab.','Gegen Trittschall, Rumpeln und unnötige Tiefen.','Frequenz langsam erhöhen, bis die Stimme gerade noch voll klingt.','Zu hoch nimmt Grundton und Wärme weg.'],
      eqFreq:['EQ-Frequenz','Legt fest, welcher Frequenzbereich bearbeitet wird.','Wenn etwas dumpf, nasal oder spitz klingt.','Mit etwas Gain hörend suchen.','Feste Rezepte ersetzen kein Hören.'],
      eqDb:['EQ-Gain','Hebt den gewählten Bereich an oder senkt ihn ab.','Um die Klangbalance zu korrigieren.','Mit ±2 bis 4 dB anfangen.','Große Anhebungen kosten Headroom und fördern Rückkopplungen.'],
      compThreshold:['Compressor-Threshold','Ab dieser Schwelle wird der Pegel reduziert.','Wenn einzelne Stellen zu laut herausspringen.','Absenken, bis die GR-Anzeige leicht arbeitet.','Zu tief klingt gequetscht.'],
      compRatio:['Compressor-Ratio','Wie stark oberhalb der Schwelle reduziert wird.','Um Dynamik zu kontrollieren.','Zum Einstieg 2:1 bis 4:1.','Mehr ist nicht automatisch besser.'],
      reverb:['Hall-Send','Schickt einen Teil des Kanals zum Hall-Effekt. Der Return bringt den Hall in den Mix zurück.','Für Raum und Tiefe.','Send und Return beide vorsichtig öffnen.','Zu viel Hall macht Sprache unverständlich.'],
      delay:['Delay-Send','Schickt Signal zum Delay-Effekt.','Für rhythmische Echos.','Klein anfangen, Return prüfen.','Viel Delay verwischt den Mix.'],
      mon0:[`${P().sendTargets[0]} · Monitor 1`,'Ein eigener Mix für den Bühnenmonitor. Pre-Fader heißt: Der Kanalfader im Hauptmix verändert diesen Send nicht.','Wenn Musiker sich anders hören müssen als das Publikum.','Send erhöhen und den Monitorweg abhören.','Zu laute Monitore fördern Rückkopplungen.'],
      mon1:[`${P().sendTargets[1]} · Monitor 2`,'Zweiter, unabhängiger Monitormix.','Für einen anderen Musiker.','Wie Monitor 1, nur für einen anderen Weg.','Hauptmix und Monitor sind verschiedene Mischungen.'],
      mute:[t.onKey?'ON-Taste':'Mute',t.onKey?'Bei Yamaha heißt die Taste ON: Leuchtet sie, ist der Kanal aktiv. Dunkel bedeutet stumm.':'Schaltet den Kanal stumm – im Hauptmix, auf den Monitoren und in den Effekten.','Bei Pausen oder ungenutzten Kanälen.','Taste drücken und auf die Beleuchtung achten.','Auf echten Pulten kann der Wirkungsbereich je nach Einstellung abweichen.'],
      main:[`Zuweisung ${t.main}`,'Legt fest, ob der Kanal überhaupt im Hauptmix landet.','Wenn das Eingangsmeter ausschlägt, aber nichts zu hören ist.','Zuweisung und Mute prüfen.','Ein Signal kann am Eingang da sein und trotzdem nicht im Master ankommen.'],
      dca:[`${t.dca}-Gruppen`,`Ein ${t.dca}-Fader bewegt alle zugewiesenen Kanalfader gemeinsam, ohne selbst Audio zu führen.`,'Um z. B. das ganze Schlagzeug mit einem Fader zu regeln.','Kanäle zuweisen, dann den Gruppenfader bewegen.','Die einzelnen Kanalfader bleiben stehen – der Gruppenfader wirkt zusätzlich.']
    };
    return tools[key];
  }

  /* ---------- Übungen ---------- */
  const TASKS=[
    {id:'gain',name:'Gesang sauber einpegeln',howto:'gain',help:'Der Gesangskanal ist viel zu heiß eingestellt. Reduziere den Gain, bis keine roten Peaks mehr kommen.',spot:['gainDb'],init:m=>m.setChannel(6,'gainDb',16),
      evaluate:m=>{const c=m.channels[6];return {ok:c.gainDb<=4&&c.gainDb>=-6,why:'Ziel: Gain zwischen −6 und +4 dB. Es geht um Headroom, nicht um eine einzige richtige Zahl.'};}},
    {id:'balance',name:'Band und Gesang ausbalancieren',howto:'gain',help:'Der Gesang geht im Mix unter, der Bass ist zu laut. Korrigiere die beiden Kanalfader im Hauptmix.',spot:['faderDb'],init:m=>{m.setChannel(6,'faderDb',-24);m.setChannel(3,'faderDb',-4);},
      evaluate:m=>({ok:m.channels[6].faderDb>=-8&&m.channels[3].faderDb<=-9,why:'Geprüft wird das Verhältnis: Gesang mindestens −8 dB, Bass höchstens −9 dB. Ob es schön klingt, entscheidest du mit den Ohren.'})},
    {id:'hpf',name:'Trittschall mit dem Hochpass entfernen',howto:'hpf',help:'Im Gesangsmikrofon rumpelt es. Setze den Hochpass so, dass die Tiefen weg sind, die Stimme aber nicht dünn wird.',spot:['hpf'],init:m=>m.setChannel(6,'hpf',25),
      evaluate:m=>({ok:m.channels[6].hpf>=90&&m.channels[6].hpf<=170,why:'Für diese Übung ist 90–170 Hz ein sinnvoller Bereich. Bei echten Stimmen hängt es von Sänger und Raum ab.'})},
    {id:'eq',name:'Dumpfe Stimme präsenter machen',howto:'eq',help:'Die Stimme klingt dumpf. Hebe den Präsenzbereich moderat an.',spot:['eqFreq','eqDb'],init:m=>{m.setChannel(6,'eqFreq',450);m.setChannel(6,'eqDb',-6);},
      evaluate:m=>{const c=m.channels[6];return {ok:c.eqFreq>=2000&&c.eqFreq<=6000&&c.eqDb>=2&&c.eqDb<=6,why:'Gesucht: 2–6 kHz mit +2 bis +6 dB. Größere Anhebungen fördern Rückkopplungen.'};}},
    {id:'comp',name:'Pegelspitzen komprimieren',howto:'comp',help:'Einzelne Stellen der Stimme springen heraus. Fang sie mit einem moderaten Kompressor ab.',spot:['compRatio','compThreshold'],init:m=>{m.setChannel(6,'compRatio',1);m.setChannel(6,'compThreshold',-5);},
      evaluate:m=>{const c=m.channels[6];return {ok:c.compRatio>=2&&c.compRatio<=5&&c.compThreshold<=-15,why:'Threshold unter −15 dB und Ratio zwischen 2:1 und 5:1. Beim Abspielen zeigt GR, ob er arbeitet.'};}},
    {id:'fx',name:'Hall über Send und Return',howto:'fx',help:'Gib dem Gesang etwas Hall. Der Hall-Return ist zugedreht – du musst ihn auf der richtigen Ebene finden.',spot:['reverb'],init:m=>{m.setChannel(6,'reverb',0);m.fxReturn[0]=0;m.sync();},
      evaluate:(m,s)=>{const ok=m.channels[6].reverb>=.18&&m.fxReturn[0]>=.1;const bank=P().type==='analog'||s.used.banks.has('fx');return {ok:ok&&bank,why:ok&&!bank?'Die Werte stimmen – aber nutze den Weg über die FX-Return-Ebene, wie am echten Pult.':'Send am Kanal und Return auf der FX-Ebene müssen beide offen sein.'};}},
    {id:'mon',name:'Monitormix für den Sänger',howto:'sends',help:'Der Sänger hört sich auf Monitor 1 nicht. Gib ihm mehr Stimme auf den Monitor – ohne den Hauptmix zu verändern.',spot:['mon0'],init:m=>{m.setMonitor(6,0,.1,true);},
      evaluate:(m,s)=>{const c=m.channels[6],ok=c.mon[0]>=.65&&c.monPre[0];return {ok:ok&&s.used.sends,why:ok&&!s.used.sends?`Fast: Nutze den echten Weg am Pult (${sendsWord()}), nicht nur den Regler im Kanal.`:'Monitor 1 braucht mindestens 65 % Gesang, Pre-Fader.'};}},
    {id:'silent',name:'Kein Ton trotz Eingangspegel',howto:'mute',help:'Das Gesangsmeter schlägt aus, aber im Hauptmix fehlt die Stimme. Finde beide Fehler im Signalweg.',spot:['mute','main'],init:m=>{m.setChannel(6,'mute',true);m.setChannel(6,'main',false);},
      evaluate:m=>({ok:!m.channels[6].mute&&m.channels[6].main,why:`Der Kanal muss aktiv sein (${T().onKey?'ON leuchtet':'nicht gemutet'}) und auf ${T().main} geroutet.`})},
    {id:'prepost',name:'Pre- und Post-Fader verstehen',howto:'prepost',help:'Stelle Monitor 1 auf Post-Fader und senke dann den Gesangsfader deutlich. Hör dir an, wie der Monitor mitgeht.',spot:['mon0','faderDb'],init:m=>{m.setMonitor(6,0,.7,true);m.setChannel(6,'faderDb',-6);},
      evaluate:m=>{const c=m.channels[6];return {ok:!c.monPre[0]&&c.faderDb<=-18&&c.mon[0]>=.4,why:'Post-Fader aktiv und Kanalfader unter −18 dB: Jetzt folgt der Monitor dem Hauptfader.'};}},
    {id:'dca',name:'Schlagzeug auf eine Gruppe legen',howto:'dca',needsDca:true,help:'Lege Kick, Snare und Hi-Hat auf Gruppe 1 und senke das ganze Schlagzeug damit um mindestens 6 dB.',spot:['dca'],init:m=>{for(let i=0;i<8;i++)for(let j=0;j<DCA_COUNT;j++)if(m.channels[i].dca[j])m.assignDca(i,j,false);m.setDca(0,'db',0);},
      evaluate:(m,s)=>{const members=[0,1,2].every(i=>m.channels[i].dca[0]),others=[3,4,5,6,7].every(i=>!m.channels[i].dca[0]),low=m.dca[0].db<=-6,bank=s.used.banks.has('dca');return {ok:members&&others&&low&&bank,why:!members||!others?`Genau Kick, Snare und Hi-Hat müssen auf ${T().dca} 1 liegen.`:!low?`Senke den ${T().dca}-1-Fader auf −6 dB oder tiefer.`:!bank?`Nutze dafür die ${T().dca}-Ebene des Pults.`:`Alle drei Drum-Kanäle folgen jetzt dem ${T().dca}-Fader.`};}},
    {id:'busmaster',name:'Monitor 2 ist viel zu laut',howto:'busmaster',help:'Der Monitor-2-Master steht ganz oben. Finde den Bus-Master auf der richtigen Ebene und senke ihn deutlich.',spot:[],init:m=>{m.monMaster[1]=0;m.sync();},
      evaluate:(m,s)=>{const ok=m.monMaster[1]<=-15,bank=s.used.banks.has('bus');return {ok:ok&&bank,why:ok&&!bank?'Richtiger Wert – aber übe den Weg über die Bus-Ebene.':'Senke den Master von Monitor 2 auf −15 dB oder tiefer.'};}}
  ];
  const tasks=()=>TASKS.filter(t=>!t.needsDca||dcaAvailable());
  const currentTask=()=>tasks()[state.task]||tasks()[0];
  function sendsWord(){const p=P();return {pots:'Aux-Regler am Kanal',sof:p.terms.sendKey,mixkey:'Mix-Taste',tab:'Aux-Reiter'}[p.sendsMethod];}
  function steps(t){return (P().howto[t.howto]||[]);}

  /* ---------- Bausteine ---------- */
  function say(text){const el=$('#console-notice');if(el)el.textContent=text;}
  function fmt(key,v){
    if(['gainDb','faderDb','eqDb','compThreshold','masterDb','monMaster','dcaDb'].some(k=>key.startsWith(k)))return `${Number(v)>0?'+':''}${v} dB`;
    if(key==='hpf'||key==='eqFreq')return `${v} Hz`;
    if(key==='compRatio')return `${v}:1`;
    if(key==='pan')return Number(v)===0?'C':(v<0?'L':'R')+Math.round(Math.abs(v)*100);
    return `${v} %`;
  }
  function spot(key,i){const t=currentTask();return state.mode==='guided'&&i===6&&t.spot.includes(key);}
  function slider(i,key,label,min,max,step,value,extra=''){
    const id=`vc-${i}-${key}`;
    return `<label class="vc-control ${spot(key,i)?'vc-spotlight':''}" for="${id}"><span>${esc(label)} <output id="${id}-out">${fmt(key,value)}</output></span><input id="${id}" data-channel="${i}" data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" ${extra}></label>`;
  }
  function vfader(attrs,value,min,max,step,label,out,cls=''){
    return `<div class="vc-fader ${cls}"><output>${out}</output><input class="vfader" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${esc(label)}" ${attrs}></div>`;
  }
  function key(label,attrs,on=false,cls=''){return `<button type="button" class="vc-key ${on?'lit':''} ${cls}" aria-pressed="${on}" ${attrs}>${esc(label)}</button>`;}

  /* ---------- Kanalzüge ---------- */
  function inputStrip(i){
    const p=P(),t=p.terms,ch=mix.channels[i],sends=sendsOnFaders(),b=state.target;
    const value=sends?Math.round(ch.mon[b]*100):ch.faderDb;
    const muteLit=t.onKey?!ch.mute:ch.mute;
    const dcas=ch.dca.map((on,j)=>on?`<span class="vc-dca-badge">${t.dca}${j+1}</span>`:'').join('');
    const analog=p.type==='analog'?`<div class="vc-analog">${slider(i,'gainDb',t.gain,-18,18,1,ch.gainDb)}${slider(i,'hpf',t.hpf,20,300,5,ch.hpf)}${slider(i,'eqDb','EQ',-12,12,.5,ch.eqDb)}${slider(i,'mon0',p.sendTargets[0],0,100,1,Math.round(ch.mon[0]*100))}${slider(i,'mon1',p.sendTargets[1],0,100,1,Math.round(ch.mon[1]*100))}${slider(i,'pan','Pan',-1,1,.05,ch.pan)}</div>`:'';
    const task=state.mode==='guided'&&i===6;
    return `<article class="vc-strip ${state.selected===i?'selected':''} ${task?'task-channel':''} ${sends?'glow-sends':'glow-input'}" data-strip="${i}" style="--strip:${p.accent}">
      <div class="vc-strip-head"><span>CH ${i+1}</span><span class="vc-group">${esc(ch.group)}</span></div>
      <button type="button" class="vc-scribble" data-select="${i}" title="Kanal ${i+1} auswählen">${esc(ch.name)}</button>
      <div class="vc-badges">${dcas}${ch.main?'':`<span class="vc-warn-badge">kein ${esc(t.main)}</span>`}</div>
      ${analog}
      <div class="vc-strip-keys">
        ${t.select?key(t.select,`data-select="${i}"`,state.selected===i,'sel'):''}
        ${key(t.solo,`data-toggle="solo" data-i="${i}"`,ch.solo,'solo')}
        ${key(t.mute,`data-toggle="mute" data-i="${i}"`,muteLit,t.onKey?'onkey':'mute')}
      </div>
      <div class="vc-fader-row"><div class="vc-meter" aria-hidden="true"><span data-meter="${i}"></span></div>
      ${vfader(`data-fader="${i}"`,value,sends?0:-60,sends?100:6,1,sends?`Send ${ch.name}`:`Fader ${ch.name}`,sends?value+' %':fmt('faderDb',value),sends?'is-send':'')}</div>
      <label class="vc-file-label">Stem laden<input type="file" data-file="${i}" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac,.aiff"></label>
    </article>`;
  }
  function emptyStrips(bank){
    const start=bank.start||9,prefix=bank.prefix||'CH';
    return `<div class="vc-empty-block"><strong>${esc(prefix)} ${start}–${start+7}</strong><span>Auf diesem Pult gibt es hier weitere Kanäle. Im Übungsaufbau sind sie nicht belegt.</span><div class="vc-empty-row">${Array.from({length:8},(_,k)=>`<div class="vc-empty-strip"><span>${start+k}</span></div>`).join('')}</div><small>Tipp: Die belegten Kanäle findest du auf der Ebene „${esc(P().banks[0].label)}“.</small></div>`;
  }
  function busStrips(){
    const p=P();
    return [0,1].map(b=>`<article class="vc-strip vc-bus glow-bus" style="--strip:${p.accent}"><div class="vc-strip-head"><span>${esc(p.sendTargets[b])}</span><span class="vc-group">Master</span></div><div class="vc-scribble static">Monitor ${b+1}</div>
      <div class="vc-strip-keys">${key('Abhören',`data-listen="mon${b}"`,mix.output==='mon'+b,'solo')}</div>
      <div class="vc-fader-row"><div class="vc-meter"><span data-busmeter="${b}"></span></div>${vfader(`data-busmaster="${b}"`,mix.monMaster[b],-30,0,1,`Master Monitor ${b+1}`,fmt('monMaster',mix.monMaster[b]))}</div></article>`).join('')+
      `<div class="vc-empty-block slim"><strong>Weitere ${esc(p.terms.bus)}-Wege</strong><span>Im Übungsaufbau sind nur zwei Monitorwege belegt.</span></div>`;
  }
  function fxStrips(){
    const p=P(),names=['Hall','Delay'];
    return [0,1].map(f=>`<article class="vc-strip vc-fx glow-fx" style="--strip:${p.accent}"><div class="vc-strip-head"><span>FX ${f+1}</span><span class="vc-group">Return</span></div><div class="vc-scribble static">${names[f]}-Return</div>
      <div class="vc-fader-row"><div class="vc-meter"><span></span></div>${vfader(`data-fxreturn="${f}"`,Math.round(mix.fxReturn[f]*100),0,100,1,`${names[f]}-Return`,Math.round(mix.fxReturn[f]*100)+' %')}</div></article>`).join('');
  }
  function dcaStrips(){
    const p=P(),t=p.terms;
    return mix.dca.map((d,j)=>{const members=mix.channels.map((c,i)=>c.dca[j]?c.name:null).filter(Boolean);const lit=t.onKey?!d.mute:d.mute;
      return `<article class="vc-strip vc-dcastrip glow-dca" style="--strip:${p.accent}"><div class="vc-strip-head"><span>${t.dca} ${j+1}</span><span class="vc-group">${members.length} Kanäle</span></div><div class="vc-scribble static">${members.length?esc(members.join(', ')):'leer'}</div>
      <div class="vc-strip-keys">${key(t.mute,`data-dcamute="${j}"`,lit,t.onKey?'onkey':'mute')}</div>
      <div class="vc-fader-row"><div class="vc-meter"><span></span></div>${vfader(`data-dcafader="${j}"`,d.db,-60,10,1,`${t.dca} ${j+1}`,fmt('dcaDb',d.db))}</div></article>`;}).join('')+
      `<div class="vc-empty-block slim"><strong>${t.dca} 5 und höher</strong><span>Im Übungsaufbau werden vier Gruppen genutzt.</span></div>`;
  }

  /* ---------- Bedienoberfläche ---------- */
  function modeKeys(){
    const p=P(),t=p.terms;
    if(p.sendsMethod==='pots')return `<p class="vc-mode-hint">Monitor-Sends: Aux-Regler direkt am Kanal.</p>`;
    if(p.sendsMethod==='sof'){
      return `<div class="vc-modekeys" role="group" aria-label="Fader-Modus">${key(t.sendKey,'data-action="sof"',state.sof,'big')}
        <span class="vc-modekeys-label">${state.sof?`Jetzt den ${esc(t.bus)} wählen:`:`${esc(t.bus)}-Auswahl`}</span>
        ${p.sendTargets.map((n,b)=>key(`${t.select} ${n}`,`data-target="${b}"`,state.sof&&state.target===b,'target')).join('')}</div>`;
    }
    if(p.sendsMethod==='mixkey'){
      return `<div class="vc-modekeys" role="group" aria-label="Mix-Auswahl"><span class="vc-modekeys-label">Mix-Tasten</span>${key(t.main,'data-target="main"',state.target===null,'target')}${p.sendTargets.map((n,b)=>key(n,`data-target="${b}"`,state.target===b,'target')).join('')}</div>`;
    }
    return `<div class="vc-tabs" role="tablist" aria-label="Ansicht">${['MIX',...p.sendTargets].map((n,k)=>`<button type="button" role="tab" class="vc-tab ${(k===0&&state.target===null)||state.target===k-1?'active':''}" data-target="${k===0?'main':k-1}" aria-selected="${(k===0&&state.target===null)||state.target===k-1}">${esc(n)}</button>`).join('')}</div>`;
  }
  function surface(){
    const p=P(),t=p.terms,bank=p.banks.find(b=>b.id===state.bank)||p.banks[0];
    let strips='';
    if(bank.kind==='inputs')strips=NAMES.map((_,i)=>inputStrip(i)).join('')+(p.type==='analog'||p.type==='tablet'?'':`<div class="vc-empty-block slim"><strong>${esc(bank.label.replace(/\d+-\d+/,''))} 9–16</strong><span>nicht belegt</span></div>`);
    else if(bank.kind==='empty')strips=emptyStrips(bank);
    else if(bank.kind==='buses')strips=busStrips();
    else if(bank.kind==='fxret')strips=fxStrips();
    else if(bank.kind==='dca')strips=dcaStrips();
    const sends=sendsOnFaders();
    const status=sends?`Die Kanalfader regeln jetzt die Sends zu <b>${esc(p.sendTargets[state.target])}</b> (Monitor ${state.target+1}).`:
      (p.sendsMethod==='sof'&&state.sof?`${esc(t.sendKey)} ist an – wähle einen ${esc(t.bus)}.`:`Die Kanalfader regeln den Hauptmix (${esc(t.main)}).`);
    const left=p.banks.filter(b=>b.side!=='right'),right=p.banks.filter(b=>b.side==='right');
    const bankKeys=list=>list.map(b=>key(b.label,`data-bank="${b.id}"`,state.bank===b.id,'bank')).join('');
    return `<section class="vc-surface panel surface-${p.type} method-${p.sendsMethod} ${sends?'mode-sends':''}" style="--accent:${p.accent}" aria-label="Bedienoberfläche ${esc(p.maker)} ${esc(p.model)}">
      <div class="vc-surface-top">
        <div class="vc-plate"><span class="vc-plate-maker">${esc(p.maker)}</span><span class="vc-plate-model">${esc(p.model)}</span><span class="vc-plate-note">Lernmodell</span></div>
        <div class="vc-surface-status" role="status">${status}</div>
      </div>
      <div class="vc-surface-controls">
        ${p.banks.length>1?`<div class="vc-banks" role="group" aria-label="Ebenen"><span class="vc-modekeys-label">${p.type==='tablet'?'Ansicht':'Ebenen'}</span>${bankKeys(left)}${right.length?`<span class="vc-bank-sep"></span>${bankKeys(right)}`:''}</div>`:''}
        ${modeKeys()}
      </div>
      <div class="vc-desk">
        <div class="vc-strips">${strips}</div>
        <aside class="vc-master-section">
          <div class="vc-strip vc-main" style="--strip:${p.accent}"><div class="vc-strip-head"><span>${esc(t.main)}</span><span class="vc-group">Master</span></div>
            <div class="vc-strip-keys">${key('Abhören','data-listen="main"',mix.output==='main','solo')}</div>
            <div class="vc-fader-row"><div class="vc-meter stereo"><span id="vc-main-meter"></span></div>${vfader('data-master="1"',mix.masterDb,-30,0,1,'Master',fmt('masterDb',mix.masterDb))}</div>
          </div>
        </aside>
      </div>
    </section>`;
  }

  /* ---------- Kanal-Detail ---------- */
  function detail(){
    const p=P(),t=p.terms,i=state.selected,ch=mix.channels[i];
    const ctl=[['gainDb',t.gain,-18,18,1],['hpf',t.hpf,20,300,5],['eqFreq','EQ-Frequenz',100,10000,50],['eqDb','EQ-Gain',-12,12,.5],['compThreshold','Comp-Threshold',-40,0,1],['compRatio','Comp-Ratio',1,8,.5],['pan','Pan',-1,1,.05],['reverb','Hall-Send',0,.65,.01],['delay','Delay-Send',0,.65,.01]];
    const val=(k)=>k==='reverb'||k==='delay'?ch[k]:ch[k];
    return `<div class="vc-detail-heading"><div><p class="eyebrow">${esc(t.detail)} · CH ${i+1}</p><h2>${esc(ch.name)} <span class="vc-gr" id="vc-gr">GR 0.0 dB</span></h2></div></div>
      <div class="vc-detail-grid">${ctl.map(([k,l,a,b,s])=>slider(i,k,l,a,b,s,k==='reverb'||k==='delay'?Math.round(val(k)*100)/100:val(k))).join('')}</div>
      <div class="vc-routing"><h3>Routing & Monitore</h3>
        <label class="vc-check ${spot('main',i)?'vc-spotlight':''}"><input data-bool="main" type="checkbox" ${ch.main?'checked':''}> Auf ${esc(t.main)} geroutet</label>
        ${[0,1].map(b=>`<div class="vc-route-row">${slider(i,'mon'+b,p.sendTargets[b],0,100,1,Math.round(ch.mon[b]*100))}<label class="vc-check"><input type="checkbox" data-pre="${b}" ${ch.monPre[b]?'checked':''}> Pre-Fader</label></div>`).join('')}
        ${dcaAvailable()?`<div class="vc-dca-assign ${spot('dca',i)?'vc-spotlight':''}"><span>${esc(t.dca)}-Zuordnung</span>${Array.from({length:DCA_COUNT},(_,j)=>`<label class="vc-check"><input type="checkbox" data-dcaassign="${j}" ${ch.dca[j]?'checked':''}> ${esc(t.dca)} ${j+1}</label>`).join('')}</div>`:''}
      </div>
      <div id="vc-help" class="vc-help" aria-live="polite">Bewege einen Regler – hier steht, was er macht.</div>`;
  }

  /* ---------- Lernen ---------- */
  function learning(){
    const p=P();
    if(state.mode==='free')return `<p class="eyebrow">Freies Üben</p><h2>Ohne Bewertung ausprobieren</h2><p>Probiere die Ebenen, ${esc(sendsWord())} und die ${esc(p.terms.dca)}-Gruppen aus. Der Ton läuft über einen echten lokalen Audioweg.</p>${pathView()}`;
    const list=tasks(),t=currentTask(),done=list.filter(x=>complete.has(profileId+':'+x.id)).length,st=steps(t);
    return `<div class="vc-task-head"><div><span class="chip cyan">Übung ${state.task+1}/${list.length}</span><h2>${esc(t.name)}</h2></div><span class="vc-task-done">${done}/${list.length} am ${esc(p.model)} geschafft</span></div>
      <p>${esc(t.help)}</p>
      <div class="vc-progress-dots" aria-hidden="true">${list.map((x,k)=>`<span class="${complete.has(profileId+':'+x.id)?'done':''} ${k===state.task?'current':''}"></span>`).join('')}</div>
      <div class="vc-task-actions"><button class="button" data-action="evaluate">Lösung prüfen</button><button class="button-outline" data-action="hint">${state.hint>=st.length?'Alle Schritte gezeigt':'Nächster Schritt'}</button><button class="button-outline" data-action="prev-task">Zurück</button><button class="button-outline" data-action="next-task">Weiter</button></div>
      <div class="vc-howto"><h3>So geht's am ${esc(p.maker==='Analog'?'Analogpult':p.maker+' '+p.model)}</h3>${state.hint?`<ol>${st.slice(0,state.hint).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:'<p class="muted small">Versuch es erst selbst. Mit „Nächster Schritt“ siehst du den Arbeitsweg am echten Pult.</p>'}</div>
      <div class="vc-task-feedback" id="vc-task-feedback" aria-live="polite"></div>${pathView()}`;
  }
  function pathView(){const t=T(),ch=mix.channels[state.selected];return `<h3 class="vc-path-title">Signalweg · ${esc(ch.name)}</h3><div class="vc-signal-path"><span>Quelle</span><b>→</b><span>${esc(t.gain)}</span><b>→</b><span>${esc(t.hpf)} · EQ · Comp</span><b>→</b><span>Pre-Sends</span><b>→</b><span>Fader${dcaAvailable()&&ch.dca.some(Boolean)?' + '+esc(t.dca):''}</span><b>→</b><span>Post-Sends · FX</span><b>→</b><span class="${ch.main?'':'off'}">${esc(t.main)} ${ch.main?'':'(aus)'}</span></div>`;}

  /* ---------- Seite ---------- */
  function profilePicker(){
    const fams=[...new Set(ORDER.map(id=>PROFILES[id].family))];
    return `<section class="vc-profile panel"><div class="section-head"><div><p class="eyebrow">01 · Mischpult wählen</p><h2>An welchem Pult möchtest du üben?</h2></div><span class="chip">${ORDER.length} Pulte</span></div>
      <div class="vc-family-grid">${fams.map(f=>`<div class="vc-family"><h3>${esc(f)}</h3><div class="vc-family-cards">${ORDER.filter(id=>PROFILES[id].family===f).map(id=>{const d=PROFILES[id];return `<button type="button" data-profile="${id}" aria-pressed="${profileId===id}" class="vc-profile-card ${profileId===id?'current':''}" style="--accent:${d.accent}"><span class="vc-card-maker">${esc(d.maker)}</span><strong>${esc(d.model)}</strong><small>${esc(d.short)}</small></button>`;}).join('')}</div></div>`).join('')}</div>
      <div class="vc-profile-info" style="--accent:${P().accent}"><div><h3>${esc(P().maker==='Analog'?'Analoges Pult':P().maker+' '+P().model)} – so denkt dieses Pult</h3><p>${esc(P().concept)}</p><p class="vc-tip"><b>Praxis-Tipp:</b> ${esc(P().tip)}</p></div><dl class="vc-facts">${P().facts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
    </section>`;
  }
  function transport(){
    return `<section class="vc-playback panel"><div class="vc-play-title"><div><p class="eyebrow">02 · Audio</p><h2>Achtkanal-Übungsmix</h2></div><div class="vc-status" id="console-notice" role="status">Erzeuge die Demo oder lade eigene Spuren. Starte mit niedriger Systemlautstärke.</div></div>
      <div class="vc-play-controls"><button class="button" data-action="demo">Demo erzeugen</button><button class="button" data-action="play">${mix.playing?'Ⅱ Pause':'▶ Play'}</button><button class="button-outline" data-action="stop">■ Stop</button><label class="vc-check"><input type="checkbox" data-action="loop" ${mix.loop?'checked':''}> Loop</label><button class="button-outline" data-action="ab" aria-pressed="${mix.ab}">A/B: ${mix.ab?'Original':'Bearbeitet'}</button><button class="button-outline vc-stop" data-action="emergency">${mix.emergencyMuted?'Ton bewusst freigeben':'Sofort stumm'}</button></div>
      <div class="vc-transport"><span id="vc-time">0:00 / 0:00</span><input type="range" id="vc-seek" min="0" max="1000" value="0" aria-label="Wiedergabeposition"><span id="vc-master-peak">Peak: −∞ dBFS</span><span id="vc-listen">Abhören: ${esc(mix.output==='main'?T().main:'Monitor '+(Number(mix.output.slice(3))+1))}</span><span id="vc-warning" aria-live="polite"></span></div></section>`;
  }
  function render(){
    const root=$('#console-root');if(!root)return;
    document.body.dataset.consoleProfile=profileId;
    const p=P();
    root.innerHTML=`<section class="vc-hero panel"><div><p class="eyebrow">LiveEQ Academy · Pult-Simulator</p><h1>Sehen. Hören. <span class="accent">Mischen.</span></h1><p class="lead">Zehn echte Pult-Bedienkonzepte mit ihren Ebenen, Tasten und Arbeitswegen – und ein echter lokaler Audioweg. Unabhängige Lernsimulation, keine Hersteller-Software.</p></div><div class="vc-modes"><button data-mode="guided" class="${state.mode==='guided'?'chosen':''}">Geführte Übungen</button><button data-mode="free" class="${state.mode==='free'?'chosen':''}">Freies Üben</button></div></section>
      ${profilePicker()}${transport()}${surface()}
      <div class="vc-lower"><section class="vc-detail panel" id="vc-selected">${detail()}</section><section class="vc-learning panel">${learning()}</section></div>
      <section class="vc-scene panel"><div><p class="eyebrow">Szenen</p><h2>Deinen Mix speichern</h2><p class="small muted">Speichert Pult, Regler, Routing und ${esc(p.terms.dca)}-Gruppen im Browser. Audiodateien werden nicht gespeichert.</p></div><div class="vc-scene-controls"><input type="text" maxlength="60" id="vc-scene-name" placeholder="z. B. Gottesdienst Soundcheck" aria-label="Szenenname"><button data-action="save-scene" class="button">Szene speichern</button><select id="vc-scenes" aria-label="Gespeicherte Szenen"><option value="">Gespeicherte Szene wählen</option>${scenes.map((s,k)=>`<option value="${k}">${esc(s.name)}</option>`).join('')}</select><button class="button-outline" data-action="load-scene">Laden</button><button class="button-outline" data-action="delete-scene">Löschen</button><button class="button-outline" data-action="reset">Zurücksetzen</button><button class="button-outline" data-action="export">JSON-Export</button><label class="vc-import">JSON-Import<input id="vc-import" type="file" accept="application/json,.json"></label></div></section>
      <section class="notice">Unabhängige Lernsimulation. Behringer, Midas, Yamaha, Allen & Heath und Soundcraft sind Marken ihrer Inhaber; dieses Projekt steht in keiner Verbindung zu ihnen. Bedienwege sind vereinfacht nachgebildet, Kennzahlen stammen aus öffentlichen Datenblättern. Der Ausgang ist durch Kompressor und Begrenzer auf ca. −1 dBFS abgesichert, das ersetzt aber <strong>keinen Gehörschutz</strong> – Lautstärke am Gerät niedrig halten.</section>`;
    bind();
  }

  /* ---------- Aktionen ---------- */
  function chooseTask(k){const list=tasks();state.task=(k+list.length)%list.length;state.hint=0;state.selected=6;state.used={sends:false,banks:new Set([state.bank])};mix.reset();currentTask().init(mix);render();}
  function setProfile(id){profileId=id;store(PROFILE_KEY,id);state.sof=false;state.target=null;state.bank=P().banks[0].id;if(state.mode==='guided')chooseTask(Math.min(state.task,tasks().length-1));else render();}
  function help(k){const t=tool(k);if(!t)return;const e=$('#vc-help');if(e)e.innerHTML=`<strong>${esc(t[0])}</strong><p>${esc(t[1])}</p><p><b>Wann?</b> ${esc(t[2])}</p><p><b>Wie?</b> ${esc(t[3])}</p><p><b>Achtung:</b> ${esc(t[4])}</p>`;}
  function setOut(el,text){const o=el.parentElement.querySelector('output');if(o)o.textContent=text;}
  function changeChannel(i,k,v){
    if(k.startsWith('mon')){mix.setMonitor(i,Number(k.slice(-1)),Number(v)/100);state.used.sends=state.used.sends||P().sendsMethod==='pots';}
    else mix.setChannel(i,k,v);
    const o=$(`#vc-${i}-${k}-out`);if(o)o.textContent=fmt(k,v);help(k);
  }
  function bind(){
    $$('[data-profile]').forEach(b=>b.onclick=()=>setProfile(b.dataset.profile));
    $$('[data-mode]').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;if(state.mode==='guided')chooseTask(state.task);else render();});
    $$('[data-bank]').forEach(b=>b.onclick=()=>{state.bank=b.dataset.bank;state.used.banks.add(state.bank);render();});
    $$('[data-select]').forEach(b=>b.onclick=()=>{state.selected=Number(b.dataset.select);render();});
    $$('[data-toggle]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.i),k=b.dataset.toggle;mix.setChannel(i,k,!mix.channels[i][k]);help(k==='mute'?'mute':'');render();});
    $$('[data-listen]').forEach(b=>b.onclick=()=>{mix.setListen(b.dataset.listen);render();});
    $$('[data-target]').forEach(b=>b.onclick=()=>{const v=b.dataset.target;if(P().sendsMethod==='sof'&&!state.sof){say(`Erst ${T().sendKey} drücken, dann den ${T().bus} wählen.`);return;}state.target=v==='main'?null:Number(v);if(state.target!==null&&state.bank!=='in'){state.bank='in';}render();});
    $$('[data-channel][data-key]').forEach(el=>{el.addEventListener('input',()=>changeChannel(Number(el.dataset.channel),el.dataset.key,el.value));el.addEventListener('focus',()=>help(el.dataset.key));});
    $$('[data-fader]').forEach(el=>el.addEventListener('input',()=>{const i=Number(el.dataset.fader),v=Number(el.value);if(sendsOnFaders()){mix.setMonitor(i,state.target,v/100);state.used.sends=true;setOut(el,v+' %');help('mon'+state.target);}else{mix.setChannel(i,'faderDb',v);setOut(el,fmt('faderDb',v));help('faderDb');}}));
    $$('[data-busmaster]').forEach(el=>el.addEventListener('input',()=>{mix.monMaster[Number(el.dataset.busmaster)]=Number(el.value);mix.sync();setOut(el,fmt('monMaster',el.value));}));
    $$('[data-fxreturn]').forEach(el=>el.addEventListener('input',()=>{mix.fxReturn[Number(el.dataset.fxreturn)]=Number(el.value)/100;mix.sync();setOut(el,el.value+' %');help('reverb');}));
    $$('[data-dcafader]').forEach(el=>el.addEventListener('input',()=>{mix.setDca(Number(el.dataset.dcafader),'db',Number(el.value));setOut(el,fmt('dcaDb',el.value));help('dca');}));
    $$('[data-dcamute]').forEach(b=>b.onclick=()=>{const j=Number(b.dataset.dcamute);mix.setDca(j,'mute',!mix.dca[j].mute);render();});
    $$('[data-master]').forEach(el=>el.addEventListener('input',()=>{mix.masterDb=Number(el.value);mix.sync();setOut(el,fmt('masterDb',el.value));}));
    $$('[data-dcaassign]').forEach(el=>el.onchange=()=>{mix.assignDca(state.selected,Number(el.dataset.dcaassign),el.checked);help('dca');});
    $$('[data-file]').forEach(el=>el.addEventListener('change',async()=>{const i=Number(el.dataset.file),file=el.files[0];if(!file)return;try{say('Dekodiere '+file.name+' …');await mix.loadFile(i,file);render();say('Spur geladen. Stems sollten zum gleichen Zeitpunkt beginnen.');}catch(e){say(e.message);}finally{el.value='';}}));
    $$('[data-pre]').forEach(el=>el.onchange=()=>{const b=Number(el.dataset.pre);mix.setMonitor(state.selected,b,mix.channels[state.selected].mon[b],el.checked);say(`Monitor ${b+1}: ${el.checked?'Pre-Fader – unabhängig vom Kanalfader.':'Post-Fader – folgt dem Kanalfader.'}`);});
    $$('[data-bool]').forEach(el=>el.onchange=()=>{mix.setChannel(state.selected,el.dataset.bool,el.checked);help('main');render();});
    $$('[data-action]').forEach(b=>{const a=b.dataset.action;const run=async()=>{try{await action(a,b);}catch(e){say(e.message);}};if(b.type==='checkbox')b.onchange=run;else b.onclick=run;});
    const imp=$('#vc-import');if(imp)imp.onchange=importScene;
    const seek=$('#vc-seek');if(seek)seek.onchange=async e=>{try{await mix.seek(mix.duration()*Number(e.target.value)/1000);}catch(err){say(err.message);}};
  }
  async function action(a,b){
    switch(a){
      case 'demo':say('Erzeuge acht eigene Übungsspuren …');await mix.setDemo();if(state.mode==='guided')currentTask().init(mix);render();say('Demo bereit. Klicke auf Play.');break;
      case 'play':if(mix.playing)mix.pause();else await mix.play();b.textContent=mix.playing?'Ⅱ Pause':'▶ Play';break;
      case 'stop':mix.stop();{const p=$('[data-action="play"]');if(p)p.textContent='▶ Play';}break;
      case 'loop':await mix.setLoop(b.checked);break;
      case 'ab':if(mix.output!=='main'){say(`A/B vergleicht nur den Hauptmix. Hör zuerst ${T().main} ab.`);break;}mix.setAB(!mix.ab);b.textContent='A/B: '+(mix.ab?'Original':'Bearbeitet');b.setAttribute('aria-pressed',String(mix.ab));break;
      case 'emergency':mix.setEmergency(!mix.emergencyMuted);b.textContent=mix.emergencyMuted?'Ton bewusst freigeben':'Sofort stumm';say(mix.emergencyMuted?'Ausgang stummgeschaltet.':'Ausgang mit vorsichtigem Pegel freigegeben.');break;
      case 'sof':state.sof=!state.sof;if(!state.sof)state.target=null;else{state.bank='in';say(`${T().sendKey} an. Wähle jetzt den ${T().bus} des Monitors.`);}render();break;
      case 'hint':state.hint=Math.min(state.hint+1,steps(currentTask()).length);render();break;
      case 'evaluate':{const t=currentTask(),r=t.evaluate(mix,state),fb=$('#vc-task-feedback');if(r.ok){complete.add(profileId+':'+t.id);store(PROGRESS_KEY,[...complete]);}
        fb.innerHTML=`<strong>${r.ok?'✓ Geschafft':'Noch nicht ganz'}</strong><p>${esc(r.why)}</p>`;fb.className='vc-task-feedback '+(r.ok?'ok':'no');
        if(r.ok){const dots=$$('.vc-progress-dots span');if(dots[state.task])dots[state.task].classList.add('done');const d=$('.vc-task-done');if(d)d.textContent=`${tasks().filter(x=>complete.has(profileId+':'+x.id)).length}/${tasks().length} am ${P().model} geschafft`;}break;}
      case 'next-task':chooseTask(state.task+1);break;
      case 'prev-task':chooseTask(state.task-1);break;
      case 'save-scene':saveScene();break;
      case 'load-scene':{const k=Number($('#vc-scenes').value);if(!$('#vc-scenes').value||!scenes[k])throw Error('Bitte eine Szene auswählen.');mix.restore(scenes[k].data);if(PROFILES[scenes[k].profile]){profileId=scenes[k].profile;store(PROFILE_KEY,profileId);state.bank=P().banks[0].id;}render();say('Szene geladen. Audiospuren gehören nicht zur Szene.');break;}
      case 'delete-scene':{const k=Number($('#vc-scenes').value);if(!$('#vc-scenes').value||!scenes[k])throw Error('Bitte eine Szene auswählen.');if(!confirm('Szene wirklich löschen?'))return;scenes.splice(k,1);store(SCENE_KEY,scenes);render();break;}
      case 'reset':mix.reset();render();say('Auf sichere Standardwerte zurückgesetzt.');break;
      case 'export':downloadScene();break;
    }
  }
  function saveScene(){const name=$('#vc-scene-name').value.trim();if(!name){say('Bitte zuerst einen Szenennamen eingeben.');return;}const entry={name:name.slice(0,60),profile:profileId,data:mix.scene()};const k=scenes.findIndex(s=>s.name===entry.name);if(k>=0)scenes[k]=entry;else if(scenes.length<20)scenes.push(entry);else throw Error('Maximal 20 Szenen.');store(SCENE_KEY,scenes);render();say(`Szene „${entry.name}“ gespeichert.`);}
  function downloadScene(){const name=$('#vc-scene-name').value.trim()||'LiveEQ-Szene',payload={version:1,name,profile:profileId,data:mix.scene()},blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='LiveEQ-Szene.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  async function importScene(e){const file=e.target.files[0];if(!file)return;try{if(file.size>220000)throw Error('JSON-Datei zu groß.');const parsed=JSON.parse(await file.text());if(!parsed||parsed.version!==1||typeof parsed.name!=='string'||!parsed.data||!Array.isArray(parsed.data.channels)||parsed.data.channels.length!==8)throw Error('Keine gültige LiveEQ-Szene.');if(scenes.length>=20)throw Error('Bitte zuerst Szenen löschen (maximal 20).');const prof=LEGACY[parsed.profile]||parsed.profile;scenes.push({name:parsed.name.slice(0,60),profile:PROFILES[prof]?prof:'analog',data:parsed.data});store(SCENE_KEY,scenes);render();say('Szene importiert.');}catch(err){say('Importfehler: '+err.message);}finally{e.target.value='';}}

  /* ---------- Anzeige-Schleife ---------- */
  function time(s){const n=Math.max(0,Math.floor(s||0));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
  function refresh(){
    const te=$('#vc-time');if(te){te.textContent=time(mix.position)+' / '+time(mix.duration());const sl=$('#vc-seek');if(sl&&document.activeElement!==sl)sl.value=mix.duration()?Math.floor(1000*mix.position/mix.duration()):0;}
    if(mix.playing&&mix.graph){
      const info=mix.peakInfo();
      for(let i=0;i<8;i++){const el=$(`[data-meter="${i}"]`);if(el){el.style.height=clamp(info.inputs[i]*100,0,100)+'%';el.classList.toggle('clip',info.inputs[i]>=.98);}}
      for(let b=0;b<2;b++){const el=$(`[data-busmeter="${b}"]`);if(el)el.style.height=clamp(info.mon[b]*100,0,100)+'%';}
      const mm=$('#vc-main-meter');if(mm)mm.style.height=clamp(info.program*100,0,100)+'%';
      const gr=$('#vc-gr');if(gr)gr.textContent='GR '+info.gr[state.selected].toFixed(1)+' dB';
      const pk=$('#vc-master-peak');if(pk)pk.textContent='Peak: '+(info.program>0?(20*Math.log10(info.program)).toFixed(1)+' dBFS':'−∞ dBFS');
      const w=$('#vc-warning');if(w)w.textContent=info.clip?'⚠️ Hoher Pegel!':'';
      if(mix.ab&&performance.now()-lastMatch>180){mix.autoMatch();lastMatch=performance.now();}
    }
    frame=requestAnimationFrame(refresh);
  }
  function launch(){
    if(!$('#console-root'))return;
    mix.onended=()=>{const b=$('[data-action="play"]');if(b)b.textContent='▶ Play';};
    state.bank=P().banks[0].id;
    chooseTask(0);refresh();
    window.addEventListener('beforeunload',()=>{cancelAnimationFrame(frame);mix.stop();});
  }
  document.addEventListener('DOMContentLoaded',launch);
  window.LiveEQVisualConsole={mix,PROFILES,TASKS,state,setProfile};
})();
