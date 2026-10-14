'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..');
class Param {constructor(){this.value=0;}setTargetAtTime(v){this.value=v;}}
class AudioNodeMock {
  constructor(){this.connections=[];this.context={};this.gain=new Param();this.frequency=new Param();this.Q=new Param();this.pan=new Param();this.threshold=new Param();this.knee=new Param();this.ratio=new Param();this.attack=new Param();this.release=new Param();this.fftSize=2048;this.frequencyBinCount=1024;this.loop=false;this.stopped=false;}
  connect(node){this.connections.push(node);return node;}
  disconnect(){this.connections=[];}
  start(_time,_offset){this.started=true;}
  stop(){this.stopped=true;this.onended?.();}
  getFloatTimeDomainData(arr){arr.fill(0);}
  getFrequencyResponse(_hz,mag){mag.fill(1);}
}
class AudioContextMock {
  constructor(){this.currentTime=0;this.sampleRate=44100;this.destination=new AudioNodeMock();this.sources=[];}
  createGain(){return new AudioNodeMock();}
  createBiquadFilter(){return new AudioNodeMock();}
  createDynamicsCompressor(){return new AudioNodeMock();}
  createAnalyser(){return new AudioNodeMock();}
  createStereoPanner(){return new AudioNodeMock();}
  createBufferSource(){const node=new AudioNodeMock();this.sources.push(node);return node;}
  async resume(){}
  async decodeAudioData(){return {duration:4,length:176400,numberOfChannels:1};}
}
function classes(){
  const env=vm.createContext({window:{AudioContext:AudioContextMock},console,Float32Array,Uint8Array,Math,Number,Promise,Error});
  vm.runInContext(fs.readFileSync(path.join(ROOT,'audio-engine.js'),'utf8'),env);
  return env.window.LiveEQAudio;
}
const buffer=(seconds=4)=>({duration:seconds,length:seconds*44100,numberOfChannels:1});
const track=(name,seconds=4)=>({name,buffer:buffer(seconds)});
const file=name=>({name,size:2048,type:'audio/wav',arrayBuffer:async()=>new ArrayBuffer(2048)});

test('EQ Loop: Quelle nutzt nativen Buffer-Loop, Position wiederholt sich ohne onended',async()=>{
  const {AudioLab}=classes();const lab=new AudioLab();await lab.init();lab.buffer=buffer();lab.setLoop(true);
  await lab.play();assert.equal(lab.src.loop,true);
  lab.ctx.currentTime=12.5;assert.ok(Math.abs(lab.position-.5)<.0001);
  lab.pause();assert.equal(lab.playing,false);assert.ok(Math.abs(lab.offset-.5)<.0001);
  await lab.play();assert.equal(lab.src.loop,true);assert.equal(lab.ctx.sources.length,2);
  lab.stop();assert.equal(lab.position,0);assert.equal(lab.playing,false);
});

test('EQ Loop kann während Wiedergabe an/aus geschaltet werden und endet normal',async()=>{
  const {AudioLab}=classes();const lab=new AudioLab();await lab.init();lab.buffer=buffer();await lab.play();
  lab.ctx.currentTime=1;lab.setLoop(true);assert.equal(lab.src.loop,true);
  lab.ctx.currentTime=10.25;assert.ok(Math.abs(lab.position-2.25)<.0001);
  lab.setLoop(false);assert.equal(lab.src.loop,false);assert.ok(Math.abs(lab.offset-2.25)<.0001);
  assert.ok(Math.abs(lab.position-2.25)<.0001);
  lab.ctx.currentTime=11;assert.ok(Math.abs(lab.position-3)<.0001);
  let stops=0;lab.onStop=()=>++stops;const source=lab.src;source.onended();
  assert.equal(lab.playing,false);assert.equal(stops,1);assert.equal(lab.offset,0);
});

test('Mixer: gleich lange Spuren loopen synchron und bleiben beim Pause/Resume synchron',async()=>{
  const {MultiTrackMixer}=classes();const mix=new MultiTrackMixer();await mix.init();mix.replace([track('Kick'),track('Keys')]);
  mix.setLoop(true);assert.equal(mix.seamlessLoop(),true);await mix.play();
  assert.equal(mix.tracks[0].src.loop,true);assert.equal(mix.tracks[1].src.loop,true);
  const when=mix.startTime;assert.equal(mix.ctx.sources.length,2);
  mix.ctx.currentTime=when+16.4;assert.ok(Math.abs(mix.position-.4)<.0001);
  mix.pause();assert.ok(Math.abs(mix.offset-.4)<.0001);
  await mix.play();assert.equal(mix.ctx.sources.length,4);
  assert.equal(mix.tracks[0].src.loop,true);
  mix.stop();assert.equal(mix.playing,false);assert.equal(mix.position,0);
});

test('Mixer: Loop aus während nativer Wiederholung wechselt zum letzten Durchlauf',async()=>{
  const {MultiTrackMixer}=classes();const mix=new MultiTrackMixer();await mix.init();mix.replace([track('A')]);
  mix.setLoop(true);await mix.play();mix.ctx.currentTime=mix.startTime+18.5;
  mix.setLoop(false);assert.equal(mix.tracks[0].src.loop,false);assert.ok(Math.abs(mix.offset-2.5)<.0001);
  assert.equal(mix.position,2.5);
  mix.ctx.currentTime+=.3;assert.ok(Math.abs(mix.position-2.8)<.0001);
  const last=mix.tracks[0].src;last.onended();assert.equal(mix.playing,false);assert.equal(mix.position,0);
});

test('Mixer: ungleiche Stems werden als ganze Session wiederholt, nicht einzeln',async()=>{
  const {MultiTrackMixer}=classes();const mix=new MultiTrackMixer();await mix.init();mix.replace([track('Lead',4),track('Intro',2)]);
  assert.equal(mix.seamlessLoop(),false);mix.setLoop(true);await mix.play();
  const [long,short]=mix.tracks.map(x=>x.src);
  assert.equal(long.loop,false);assert.equal(short.loop,false);
  short.onended();assert.equal(mix.playing,true);
  long.onended();
  for(let i=0;i<6;i++)await Promise.resolve();
  assert.equal(mix.playing,true);
  assert.equal(mix.ctx.sources.length,4);
  assert.equal(mix.tracks[0].src.loop,false);
  mix.stop();assert.equal(mix.playing,false);
});

test('Mixer: Stop beim Trackwechsel unterbindet bisherige Wiedergabe/Loop',async()=>{
  const {MultiTrackMixer}=classes();const mix=new MultiTrackMixer();await mix.init();mix.replace([track('Alt')]);mix.setLoop(true);await mix.play();
  const original=mix.tracks[0].src;mix.replace([track('Neu')]);
  assert.equal(original.stopped,true);assert.equal(original.connections.length,0);
  assert.equal(mix.tracks.length,1);assert.equal(mix.playing,false);
  await mix.play();assert.equal(mix.tracks[0].src.loop,true);
});

test('Mixer Demo: veralteter Demo-Auftrag darf neuen Import nicht überschreiben',async()=>{
  const {MultiTrackMixer}=classes();const mix=new MultiTrackMixer();
  let resolve;mix.init=()=>new Promise(r=>{resolve=r;});
  const stale=mix.demo();
  ++mix.importToken;resolve();await stale;
  assert.equal(mix.tracks.length,0);
});

test('Loop-Einstellungen im LocalStorage bleiben erhalten und Speicher-Sperren stören nicht',()=>{
  const state=new Map();const context=vm.createContext({window:{},document:{addEventListener(){}},location:{},console,
    localStorage:{getItem:key=>state.get(key)||null,setItem:(key,val)=>state.set(key,val)},
    Math,Number,JSON,String,Array,Object,setTimeout,clearTimeout});
  vm.runInContext(fs.readFileSync(path.join(ROOT,'script.js'),'utf8'),context);
  assert.equal(vm.runInContext("readLoopPreference('eq')",context),false);
  vm.runInContext("saveLoopPreference('eq',true)",context);
  assert.equal(vm.runInContext("readLoopPreference('eq')",context),true);
  vm.runInContext("saveLoopPreference('eq',false)",context);
  assert.equal(vm.runInContext("readLoopPreference('eq')",context),false);
});

test('EQ: 30 Minuten Zeitsprung und häufiges Loop-Umschalten erzeugen keine neuen Audioquellen',async()=>{
  const {AudioLab}=classes();const lab=new AudioLab();await lab.init();lab.buffer=buffer(60);await lab.play();
  const initial=lab.src;
  for(let i=0;i<100;i++)lab.setLoop(i%2===0);
  assert.equal(lab.ctx.sources.length,1);
  assert.equal(lab.src,initial);
  lab.setLoop(true);lab.ctx.currentTime=1800.75;
  assert.ok(Math.abs(lab.position-.75)<.0001);
  lab.stop();assert.equal(lab.ctx.sources.length,1);
});

test('Mixer: Stop nach Loop-Ende startet keine zusätzliche Quelle',async()=>{
  const {MultiTrackMixer}=classes();const mix=new MultiTrackMixer();await mix.init();mix.replace([track('A',4),track('B',2)]);mix.setLoop(true);
  await mix.play();mix.stop();assert.equal(mix.ctx.sources.length,2);
  assert.equal(mix.tracks[0].src,null);
  assert.equal(mix.tracks[1].src,null);
});
