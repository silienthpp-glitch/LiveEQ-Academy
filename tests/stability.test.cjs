'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
class P {constructor(v=0){this.value=v;}setTargetAtTime(v){this.value=v;}}
class N {
  constructor(){this.context={};this.gain=new P;this.frequency=new P;this.Q=new P;this.pan=new P;this.threshold=new P;this.knee=new P;this.ratio=new P;this.attack=new P;this.release=new P;this.connections=[];this.fftSize=64;this.frequencyBinCount=32;}
  connect(n){this.connections.push(n);return n;}disconnect(){this.connections=[];}
  getFrequencyResponse(_hz,mag){mag.fill(1);}getFloatTimeDomainData(out){out.fill(.25);}
  start(){this.started=true;}stop(){this.onended?.();}
}
class AC {
  constructor(){this.currentTime=0;this.sampleRate=44100;this.destination=new N();this.sources=[];}
  createGain(){return new N();}createBiquadFilter(){return new N();}createAnalyser(){return new N();}createStereoPanner(){return new N();}createDynamicsCompressor(){return new N();}
  createBufferSource(){const n=new N();this.sources.push(n);return n;}
  decodeAudioData(){return Promise.resolve({duration:2,length:44100,numberOfChannels:1});}
  resume(){return Promise.resolve();}
}
function audio(){const context=vm.createContext({window:{AudioContext:AC},console,Float32Array,Uint8Array,Math,Number,Error,Promise});vm.runInContext(fs.readFileSync(path.join(root,'audio-engine.js'),'utf8'),context);return context.window.LiveEQAudio;}
function store(){
  const map=new Map();const localStorage={getItem:key=>map.get(key)||null,setItem:(key,val)=>map.set(key,val)};
  const context=vm.createContext({window:{localStorage},console,Math,Number,Date,JSON,Error,Array,String});
  vm.runInContext(fs.readFileSync(path.join(root,'session-store.js'),'utf8'),context);return {api:context.window.LiveEQSessions,map};
}
const wav=(name)=>({name,type:'audio/wav',size:256,arrayBuffer:async()=>new ArrayBuffer(256)});
const buffer={duration:2,length:44100,numberOfChannels:1};

test('EQ Master-Mute, Headroom, LPF und Shelf-Type wirken auf AudioNodes',async()=>{
  const {AudioLab}=audio();const lab=new AudioLab();await lab.init();
  assert.equal(lab.volume,.22);assert.equal(lab.peakReducer.ratio.value,16);
  lab.muted=true;lab.sync();assert.equal(lab.output.gain.value,0);
  lab.muted=false;lab.volume=2;lab.lpfEnabled=true;lab.lpf=6000;lab.defs[0].type='lowshelf';lab.sync();
  assert.equal(lab.output.gain.value,.55);assert.equal(lab.lpfNode.type,'lowpass');assert.equal(lab.lpfNode.frequency.value,6000);assert.equal(lab.filters[0].type,'lowshelf');
  lab.lpfEnabled=false;lab.sync();assert.equal(lab.lpfNode.type,'allpass');
  assert.ok(lab.getPeak().dbfs<0);
});

test('Wiedergabe nach Pausieren während asynchronem Init beginnt nicht verspätet',async()=>{
  const {AudioLab}=audio();const lab=new AudioLab();await lab.init();lab.buffer=buffer;
  let resolve;lab.init=()=>new Promise(r=>resolve=r);
  const pending=lab.play();lab.pause();resolve();await pending;
  assert.equal(lab.playing,false);assert.equal(lab.ctx.sources.length,0);
});

test('EQ Audioimport: ältere Dekodierung überschreibt neuesten Import nicht',async()=>{
  const {AudioLab}=audio();const lab=new AudioLab();await lab.init();
  const queue=[];lab.ctx.decodeAudioData=()=>new Promise(resolve=>queue.push(resolve));
  const old=lab.load(wav('alt.wav'));
  const recent=lab.load(wav('neu.wav'));
  while(queue.length<2)await Promise.resolve();
  const newer={duration:7,length:300000,numberOfChannels:1};queue[1](newer);assert.equal(await recent,newer);
  queue[0](buffer);await assert.rejects(old,/neuerer Audioimport/);
  assert.equal(lab.buffer,newer);
});

test('Mixer importiert ebenfalls nur die neueste Auswahl',async()=>{
  const {MultiTrackMixer}=audio();const m=new MultiTrackMixer();await m.init();
  const queue=[];m.ctx.decodeAudioData=()=>new Promise(resolve=>queue.push(resolve));
  const old=m.setFiles([wav('alt.wav')]);const recent=m.setFiles([wav('neu.wav')]);
  while(queue.length<2)await Promise.resolve();
  queue[1](buffer);await recent;queue[0](buffer);await assert.rejects(old,/neuerer Import/);
  assert.equal(m.tracks.length,1);assert.equal(m.tracks[0].name,'neu');
});

test('Mixer erkennt Dateiende selbst und gibt Wiedergabestatus frei',async()=>{
  const {MultiTrackMixer}=audio();const m=new MultiTrackMixer();await m.init();m.replace([{name:'A',buffer},{name:'B',buffer}]);
  let stopped=0;m.onStop=()=>stopped++;
  await m.play();assert.equal(m.playing,true);
  const [a,b]=m.tracks.map(t=>t.src);a.onended();assert.equal(m.playing,true);b.onended();
  assert.equal(m.playing,false);assert.equal(m.offset,0);assert.equal(stopped,1);
});

test('Mixer Muting and peak warning data reflect real nodes, not implied hearing protection',async()=>{
  const {MultiTrackMixer}=audio();const m=new MultiTrackMixer();await m.init();m.muted=true;m.sync();assert.equal(m.master.gain.value,0);
  m.muted=false;m.sync();assert.ok(m.master.gain.value<.3);
  const p=m.getPeak();assert.ok(p.dbfs<-10 && p.dbfs>-14 && !p.clipping);
  m.masterMeter.getFloatTimeDomainData=data=>data.fill(.999);assert.equal(m.getPeak().clipping,true);
});

test('Session: EQ speichern, einlesen, Export / Import ohne Audio und korrekt clamped',()=>{
  const {api}=store();const settings={bands:Array.from({length:4},()=>({f:500,g:999,q:1,type:'lowshelf'})),hpf:30,lpf:7000,lpfEnabled:true,bypass:false,rawAudio:'PRIVATE'};
  api.save('eq',' Gesang ',settings);
  const doc=api.read('eq');assert.equal(doc.entries.length,1);assert.equal(doc.entries[0].name,'Gesang');assert.equal(doc.entries[0].settings.bands[0].g,15);
  assert.equal(doc.entries[0].settings.bands[0].type,'lowshelf');assert.equal(doc.entries[0].settings.lpfEnabled,true);
  assert.ok(!JSON.stringify(doc).includes('PRIVATE'));
  const target=store();assert.equal(target.api.importJSON('eq',JSON.stringify(doc)),1);
  assert.equal(target.api.read('eq').entries.length,1);
  const id=target.api.read('eq').entries[0].id;target.api.remove('eq',id);assert.equal(target.api.read('eq').entries.length,0);
});

test('Session: ungültiges Import-JSON, falscher Typ und zu viele Kanäle werden abgewiesen',()=>{
  const {api}=store();assert.throws(()=>api.importJSON('eq','{'),/gültiges JSON/);
  assert.throws(()=>api.importJSON('mixer',JSON.stringify({version:1,kind:'eq',entries:[]})),/falschen Typ/);
  assert.throws(()=>api.save('mixer','x',{tracks:Array(13).fill({name:'A'}),masterDb:0}),/maximal zwölf/);
  assert.throws(()=>api.save('eq',' ',{bands:Array(4).fill({f:100})}),/Projektnamen/);
});

test('Mixer-Sessions speichern nur Zustände und niemals Audio-Payloads',()=>{
  const {api}=store();api.save('mixer','Live', {masterDb:4, tracks:[{name:'Kick',db:-6,panValue:-.5,eq:[-2,0,2],mute:false,solo:false,buffer:{secret:'SAMPLES'}}]});
  const item=api.read('mixer').entries[0];assert.equal(item.settings.masterDb,0);assert.equal(item.settings.tracks[0].panValue,-.5);
  assert.ok(!JSON.stringify(item).includes('SAMPLES'));
});
