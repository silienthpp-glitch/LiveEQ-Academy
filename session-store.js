'use strict';
// Local-only session presets. Audio samples are intentionally NOT stored in JSON.
// Versioned schemas allow future migration without silently corrupting projects.
(function (root) {
  const PREFIX='liveeq-session-v1-';
  const MAX=24;
  const num=(v,min,max,def)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):def;
  const string=(v,max=60)=>String(v||'').trim().slice(0,max);
  const bandsDefault=[100,350,2500,9000];
  function normalise(kind,settings){
    if(!settings||typeof settings!=='object'||Array.isArray(settings))throw Error('Ungültige Projekteinstellungen.');
    if(kind==='eq'){
      if(!Array.isArray(settings.bands)||settings.bands.length!==4)throw Error('Ein EQ-Projekt muss vier EQ-Bänder enthalten.');
      return {
        bands:settings.bands.map((b,i)=>({f:num(b?.f,20,20000,bandsDefault[i]),g:num(b?.g,-15,15,0),q:num(b?.q,.3,10,1),type:['peaking','lowshelf','highshelf'].includes(b?.type)?b.type:'peaking'})),
        hpf:num(settings.hpf,20,20000,35),lpf:num(settings.lpf,20,20000,12000),lpfEnabled:Boolean(settings.lpfEnabled),
        bypass:Boolean(settings.bypass)
      };
    }
    if(kind==='mixer'){
      if(!Array.isArray(settings.tracks)||settings.tracks.length>12)throw Error('Ein Mixer-Projekt darf maximal zwölf Kanäle enthalten.');
      return {
        masterDb:num(settings.masterDb,-30,0,-12),
        tracks:settings.tracks.map(t=>({name:string(t?.name,90),db:num(t?.db,-48,6,-6),panValue:num(t?.panValue,-1,1,0),eq:[0,1,2].map(i=>num(t?.eq?.[i],-12,12,0)),mute:Boolean(t?.mute),solo:Boolean(t?.solo)}))
      };
    }
    throw Error('Unbekannter Projekttyp.');
  }
  function validate(kind,input){
    if(!input||input.version!==1||input.kind!==kind||!Array.isArray(input.entries)||input.entries.length>MAX)throw Error('Projektdatei hat eine ungültige Version oder einen falschen Typ.');
    const entries=input.entries.map((e,i)=>({id:string(e.id,80)||`import-${i}`,name:string(e.name)||`Session ${i+1}`,updated:num(e.updated,0,Number.MAX_SAFE_INTEGER,Date.now()),settings:normalise(kind,e.settings)}));
    const ids=new Set(entries.map(e=>e.id));if(ids.size!==entries.length)throw Error('Mehrdeutige Projekt-IDs gefunden.');
    return {version:1,kind,entries};
  }
  function read(kind,storage=root.localStorage){
    if(!['eq','mixer'].includes(kind))throw Error('Ungültiger Projekttyp.');
    try{
      const raw=storage.getItem(PREFIX+kind);
      return raw?validate(kind,JSON.parse(raw)):{version:1,kind,entries:[]};
    }catch(e){throw Error('Gespeicherte Projekte konnten nicht gelesen werden. Exportiere wichtige Daten, bevor du sie zurücksetzt.');}
  }
  function write(kind,payload,storage=root.localStorage){
    const valid=validate(kind,payload);
    const json=JSON.stringify(valid);
    if(json.length>180000)throw Error('Projektliste zu groß. Bitte alte Projekte exportieren und entfernen.');
    try{storage.setItem(PREFIX+kind,json);}catch(e){throw Error('Projekte konnten nicht dauerhaft gespeichert werden. Prüfe den Speicherplatz bzw. die Browserberechtigungen.');}
    return valid;
  }
  function save(kind,name,settings,storage=root.localStorage){
    const title=string(name);
    if(!title)throw Error('Bitte einen Projektnamen eingeben.');
    const data=read(kind,storage);
    const existing=data.entries.find(e=>e.name===title);
    if(!existing&&data.entries.length>=MAX)throw Error('Maximal 24 Projekte. Exportiere oder entferne ein altes Projekt.');
    const item={id:existing?.id||`s-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,name:title,updated:Date.now(),settings:normalise(kind,settings)};
    data.entries=existing?data.entries.map(e=>e.id===existing.id?item:e):[item,...data.entries];
    write(kind,data,storage);return item;
  }
  function remove(kind,id,storage=root.localStorage){
    const data=read(kind,storage),count=data.entries.length;
    data.entries=data.entries.filter(e=>e.id!==id);
    if(data.entries.length===count)throw Error('Projekt wurde nicht gefunden.');
    write(kind,data,storage);
  }
  function importJSON(kind,text,storage=root.localStorage){
    if(typeof text!=='string'||text.length>250000)throw Error('Importdatei ist zu groß oder ungültig.');
    let imported;try{imported=JSON.parse(text);}catch(e){throw Error('Die Datei enthält kein gültiges JSON.');}
    const valid=validate(kind,imported);
    // A merge prevents accidentally deleting previous work.
    const existing=read(kind,storage);
    for(const entry of valid.entries){
      const i=existing.entries.findIndex(e=>e.name===entry.name);
      if(i>=0)existing.entries[i]={...entry,id:existing.entries[i].id};
      else existing.entries.push(entry);
    }
    if(existing.entries.length>MAX)throw Error('Zu viele Projekte. Maximal 24 Sessions erlaubt.');
    write(kind,existing,storage);return valid.entries.length;
  }
  root.LiveEQSessions={normalise,validate,read,write,save,remove,importJSON};
})(window);
