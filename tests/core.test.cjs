'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');

class Parameter {
  constructor(value = 0) { this.value = value; }
  setTargetAtTime(value) { this.value = value; }
}
class Node {
  constructor() {
    this.connections = [];
    this.gain = new Parameter(); this.frequency = new Parameter(); this.Q = new Parameter();
    this.pan = new Parameter(); this.threshold = new Parameter(); this.knee = new Parameter();
    this.ratio = new Parameter(); this.attack = new Parameter(); this.release = new Parameter();
  }
  connect(node) { this.connections.push(node); return node; }
  disconnect() { this.connections.length = 0; }
  getFrequencyResponse(_hz, mag) { mag.fill(1); }
  getByteTimeDomainData(a) { a.fill(128); }
  start(_when, _offset) { this.started = true; }
  stop() { if (this.onended) this.onended(); }
}
class AudioContextMock {
  static created = 0;
  constructor() { AudioContextMock.created++; this.currentTime = 10; this.sampleRate = 8000; this.destination = new Node(); }
  createGain() { return new Node(); }
  createBiquadFilter() { return new Node(); }
  createAnalyser() { const node = new Node(); node.frequencyBinCount = 32; return node; }
  createBufferSource() { return new Node(); }
  createStereoPanner() { return new Node(); }
  createDynamicsCompressor() { return new Node(); }
  createBuffer(channels, length, sr) { return { duration: length / sr, numberOfChannels: channels, length, getChannelData: () => new Float32Array(length) }; }
  decodeAudioData(bytes) { if (bytes.byteLength === 2) throw new Error('wrong format'); return Promise.resolve({duration: 3, numberOfChannels: 2, length: 8000}); }
  resume() { return Promise.resolve(); }
}
function contextOf(source) {
  const ctx = vm.createContext({window: {AudioContext: AudioContextMock}, console, Float32Array, Uint8Array, Math, JSON, Error, Number, String, Object, Array, Promise});
  vm.runInContext(fs.readFileSync(path.join(ROOT,source),'utf8'),ctx);
  return ctx;
}
const mockFile = (name='tone.wav', size=1000, contents=8) => ({ name,size,type:'audio/wav',arrayBuffer:async()=>new Uint8Array(contents).buffer });

 test('dB in Gain: unity, -6 dB und Stummschaltung', () => {
  const ctx = contextOf('audio-engine.js');
  assert.equal(vm.runInContext('audioDecibelsToGain(0)',ctx),1);
  assert.ok(Math.abs(vm.runInContext('audioDecibelsToGain(-6)',ctx)-0.501187)<1e-5);
  assert.equal(vm.runInContext('audioDecibelsToGain(-60)',ctx),0);
 });
 test('Logarithmische EQ-Frequenzachse hat 20 Hz bis 20 kHz', () => {
  const ctx=contextOf('audio-engine.js');
  assert.equal(vm.runInContext('audioLogHz(0)',ctx),20);
  assert.equal(Math.round(vm.runInContext('audioLogHz(1)',ctx)),20000);
 });
 test('EQ erzeugt genau einen AudioContext und verbindet Filter und Ausgänge', async () => {
  AudioContextMock.created=0;
  const { AudioLab } = contextOf('audio-engine.js').window.LiveEQAudio;
  const lab=new AudioLab(); await lab.init(); await lab.init();
  assert.equal(AudioContextMock.created,1);
  assert.equal(lab.filters.length,4);
  assert.ok(lab.analyser.connections.includes(lab.ctx.destination));
  lab.defs[2].g=-6; lab.sync(); assert.equal(lab.filters[2].gain.value,-6);
  lab.bypass=true;lab.sync();assert.equal(lab.dry.gain.value,1);assert.equal(lab.wet.gain.value,0);
 });
 test('EQ Datei-Ladeprüfung: leer, zu groß, unpassendes Format, dekodierbar', async () => {
  const { AudioLab } = contextOf('audio-engine.js').window.LiveEQAudio;
  const lab=new AudioLab();
  await assert.rejects(lab.load(mockFile('empty.wav',0)),/leer/);
  await assert.rejects(lab.load(mockFile('huge.wav',111*1024*1024)),/110 MB/);
  await assert.rejects(lab.load({ ...mockFile('x.txt'), type:'' }),/Unbekanntes/);
  const buffer=await lab.load(mockFile());assert.equal(buffer.duration,3);
  await assert.rejects(lab.load(mockFile('broken.wav',100,2)),/nicht dekodiert/);
  assert.equal(lab.buffer,null);
 });
 test('EQ Wiedergabe, Pause, Seek und Neustart kontrollieren Quellen', async () => {
  const { AudioLab } = contextOf('audio-engine.js').window.LiveEQAudio;
  const lab=new AudioLab(); await lab.load(mockFile());
  await lab.play();assert.equal(lab.playing,true);
  lab.ctx.currentTime+=1.2;lab.pause();assert.equal(lab.playing,false);assert.ok(Math.abs(lab.offset-1.2)<1e-8);
  lab.seek(2.9); await lab.play(); assert.equal(lab.src.started,true);
  lab.stop();assert.equal(lab.offset,0); assert.equal(lab.playing,false);
 });
 test('Mixer synchronisiert Pegel, Mute, Solo, Pan und EQ', async () => {
  const { MultiTrackMixer } = contextOf('audio-engine.js').window.LiveEQAudio;
  const m=new MultiTrackMixer();await m.init();
  m.replace([{name:'Kick',buffer:{duration:3,length:8000,numberOfChannels:1}},{name:'Vocal',buffer:{duration:3,length:8000,numberOfChannels:1}}]);
  const [a,b]=m.tracks;assert.equal(m.tracks.length,2);
  a.db=-6;a.panValue=-.5;a.eq=[-2,4,1];m.sync();assert.ok(a.gain.gain.value>.49&&a.gain.gain.value<.51);assert.equal(a.pan.pan.value,-.5);assert.equal(a.mid.gain.value,4);
  a.solo=true;m.sync();assert.equal(b.gain.gain.value,0);
  a.solo=false;b.mute=true;m.sync();assert.equal(b.gain.gain.value,0);
  b.mute=false;m.sync();assert.ok(b.gain.gain.value>0);
 });
 test('Mixer: invalides Format, zu viele Stems, Gesamtdatenmenge, Speichergrenze', async () => {
  const { MultiTrackMixer } = contextOf('audio-engine.js').window.LiveEQAudio;
  const m=new MultiTrackMixer();
  await assert.rejects(m.setFiles([]),/mindestens eine/);
  await assert.rejects(m.setFiles(Array.from({length:13},()=>mockFile())),/Maximal 12/);
  await assert.rejects(m.setFiles([mockFile('huge.wav',70*1024*1024)]),/60 MB/);
  await assert.rejects(m.setFiles([{...mockFile('unknown.txt',100), type:''}]),/Unbekanntes/);
  await m.setFiles([mockFile('kick.wav'),mockFile('bass.wav')]);assert.equal(m.tracks.length,2);
 });
 test('Mixer: Play/Pause/Seek, Reset der Wiedergabe am Ende', async () => {
  const { MultiTrackMixer } = contextOf('audio-engine.js').window.LiveEQAudio;
  const m=new MultiTrackMixer();await m.init();m.replace([{name:'Kick',buffer:{duration:3,length:8000,numberOfChannels:1}}]);
  await m.play();assert.equal(m.playing,true);m.ctx.currentTime+=1;m.pause();assert.equal(m.playing,false);assert.ok(m.offset>0);
  m.seek(3);await m.play();assert.equal(m.offset,0);m.stop();assert.equal(m.offset,0);
 });
 test('Gehörtraining unterbricht vorigen Ton sicher', async () => {
  const { EarPlayer } = contextOf('audio-engine.js').window.LiveEQAudio;
  const ear=new EarPlayer();await ear.play(false);assert.ok(ear.current);
  const first=ear.current;await ear.play(true);assert.notEqual(ear.current,first);ear.stop();assert.equal(ear.current,null);
 });
 test('Lernstand: zwölf Module mit Fragen und Antworten und sichere Fehlerwerte', () => {
  const state = new Map();
  const ctx=vm.createContext({
    window:{},document:{addEventListener(){}},location:{},
    localStorage:{getItem:k=>state.get(k)||null,setItem:(k,v)=>state.set(k,v)},
    console,URLSearchParams,Math,JSON,Number,String,Array,Object,setTimeout,clearTimeout
  });
  vm.runInContext(fs.readFileSync(path.join(ROOT,'script.js'),'utf8'),ctx);
  assert.equal(vm.runInContext('LESSONS.length',ctx),12);
  assert.equal(vm.runInContext('LESSONS.every(l=>l.q.length>=2&&l.q.every(q=>q[1].length===3))',ctx),true);
  assert.equal(vm.runInContext('getProgress().completed.length',ctx),0);
  vm.runInContext("let p=getProgress();p.completed=['signal'];saveProgress(p)",ctx);
  assert.equal(vm.runInContext('getProgress().completed[0]',ctx),'signal');
  state.set('liveeq-academy-v1','not json');
  assert.equal(vm.runInContext('getProgress().completed.length',ctx),1); // Speicher-Fallback
 });
