'use strict';
// Letzte Schutzstufe vor dem Ausgang: weiche Begrenzung auf ca. -1 dBFS.
function liveeqSafeOutput(ctx,node){if(typeof ctx.createWaveShaper!=='function'){node.connect(ctx.destination);return null;}const n=2048,curve=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;curve[i]=.89*Math.tanh(x*1.6)/Math.tanh(1.6);}const ws=ctx.createWaveShaper();ws.curve=curve;ws.oversample='4x';node.connect(ws);ws.connect(ctx.destination);return ws;}
// Browser-Audio-Engine. AudioContext wird erst durch eine Benutzeraktion erstellt.
const audioDecibelsToGain = db => db <= -60 ? 0 : Math.pow(10, db / 20);
const audioClamp = (value,min,max) => Math.min(max,Math.max(min,value));
const audioLogHz = fraction => 20 * Math.pow(1000, fraction);
const audioHzToFraction = hz => Math.log(audioClamp(hz,20,20000) / 20) / Math.log(1000);
// Sample peak in dBFS: not a true-peak measurement, and not a hearing-safety guarantee.
function audioSamplePeak(node) {
  if (!node || !node.context) return {peak: 0, dbfs: -Infinity, clipping: false};
  const size = node.fftSize || 2048;
  let peak = 0;
  if (typeof node.getFloatTimeDomainData === 'function') {
    const data = new Float32Array(size);
    node.getFloatTimeDomainData(data);
    for (let i=0;i<data.length;i++) peak = Math.max(peak, Math.abs(data[i]));
  } else if (typeof node.getByteTimeDomainData === 'function') {
    const data = new Uint8Array(size);
    node.getByteTimeDomainData(data);
    for (let i=0;i<data.length;i++) peak = Math.max(peak, Math.abs(data[i]-128)/128);
  }
  return {peak, dbfs:peak?20*Math.log10(peak):-Infinity, clipping:peak>=0.988};
}

class AudioLab {
  constructor(){this.ctx=null;this.buffer=null;this.src=null;this.startTime=0;this.offset=0;this.playing=false;this.loop=false;this.bypass=false;this.volume=.22;this.muted=false;this.loadToken=0;this.playRequest=0;this.starting=false;this.onStop=()=>{};this.defs=[{f:100,g:0,q:1,type:'peaking'},{f:350,g:0,q:1,type:'peaking'},{f:2500,g:0,q:1,type:'peaking'},{f:9000,g:0,q:1,type:'peaking'}];this.hpf=35;this.lpf=12000;this.lpfEnabled=false;this.filters=[];}
  async init(){
    if(!this.ctx){
      this.ctx=new (window.AudioContext||window.webkitAudioContext)();
      this.input=this.ctx.createGain();this.hpfNode=this.ctx.createBiquadFilter();this.hpfNode.type='highpass';this.filters=this.defs.map(()=>{const f=this.ctx.createBiquadFilter();f.type='peaking';return f;});
      this.lpfNode=this.ctx.createBiquadFilter();this.lpfNode.type='allpass';this.dry=this.ctx.createGain();this.wet=this.ctx.createGain();this.output=this.ctx.createGain();this.peakReducer=this.ctx.createDynamicsCompressor();this.peakReducer.threshold.value=-9;this.peakReducer.knee.value=0;this.peakReducer.ratio.value=16;this.peakReducer.attack.value=.003;this.peakReducer.release.value=.15;this.analyser=this.ctx.createAnalyser();this.analyser.fftSize=2048;
      this.input.connect(this.dry);this.dry.connect(this.output);this.input.connect(this.hpfNode);
      let last=this.hpfNode;for(const filter of this.filters){last.connect(filter);last=filter;}last.connect(this.lpfNode);this.lpfNode.connect(this.wet);this.wet.connect(this.output);this.output.connect(this.peakReducer);this.peakReducer.connect(this.analyser);liveeqSafeOutput(this.ctx,this.analyser);
    }
    await this.ctx.resume();this.sync();
  }
  sync(){if(!this.ctx)return;const t=this.ctx.currentTime;this.hpfNode.frequency.setTargetAtTime(this.hpf,t,.015);this.hpfNode.Q.setTargetAtTime(.707,t,.015);this.filters.forEach((node,i)=>{const cfg=this.defs[i];node.type=['peaking','lowshelf','highshelf'].includes(cfg.type)?cfg.type:'peaking';node.frequency.setTargetAtTime(cfg.f,t,.015);node.gain.setTargetAtTime(cfg.g,t,.015);node.Q.setTargetAtTime(cfg.q,t,.015);});this.lpfNode.type=this.lpfEnabled?'lowpass':'allpass';this.lpfNode.frequency.setTargetAtTime(this.lpf,t,.015);this.lpfNode.Q.setTargetAtTime(.707,t,.015);this.dry.gain.setTargetAtTime(this.bypass?1:0,t,.012);this.wet.gain.setTargetAtTime(this.bypass?0:1,t,.012);this.output.gain.setTargetAtTime(this.muted?0:audioClamp(this.volume,0,.55),t,.012);}
  async load(file){
    if(!file || !Number.isFinite(file.size) || file.size < 1)throw Error('Die Audiodatei ist leer oder ungültig.');
    if(file.size > 110 * 1024 * 1024)throw Error('Die Datei ist größer als 110 MB. Bitte eine kürzere Audioaufnahme wählen.');
    if(!(/\.(wav|wave|mp3|ogg|flac|m4a|aac|aif|aiff)$/i.test(file.name)||file.type?.startsWith('audio/')))throw Error('Unbekanntes Format. Bitte eine Audio-Datei wie WAV oder MP3 auswählen.');
    const token=++this.loadToken;
    this.stop();this.buffer=null;
    try{
      await this.init();
      const next=await this.ctx.decodeAudioData(await file.arrayBuffer());
      if(token!==this.loadToken)throw Error('Ein neuerer Audioimport ist bereits gestartet.');
      if(!next.duration || next.duration>1800 || next.length*next.numberOfChannels*4>350*1024*1024)throw Error('Audio zu lang oder zu groß im Arbeitsspeicher (max. 30 Min./350 MB dekodiert).');
      this.buffer=next;this.offset=0;return next;
    }catch(e){if(token===this.loadToken)this.buffer=null;if(e.message?.startsWith('Audio zu lang')||e.message?.startsWith('Ein neuerer'))throw e;throw Error('Diese Audiodatei konnte nicht dekodiert werden. Bitte WAV oder MP3 versuchen.');}
  }
  async play(){
    if(!this.buffer)throw Error('Bitte zuerst eine Audiodatei laden.');
    if(this.playing||this.starting)return;
    const request=++this.playRequest;this.starting=true;
    try {
      await this.init();
      if(request!==this.playRequest||this.playing||!this.buffer)return;
      if(this.offset>=this.buffer.duration-.005)this.offset=0;
      const src=this.ctx.createBufferSource();src.buffer=this.buffer;src.loop=this.loop;src.connect(this.input);
      this.src=src;this.startTime=this.ctx.currentTime;this.playing=true;
      src.onended=()=>{try{src.disconnect();}catch(e){}if(this.src===src){this.src=null;if(this.playing){this.playing=false;this.offset=0;this.onStop();}}};
      src.start(0,this.offset);
    }finally{this.starting=false;}
  }
  pause(){
    ++this.playRequest;
    if(!this.playing)return;
    this.offset=this.position;
    this.playing=false;const current=this.src;this.src=null;
    if(current){current.onended=null;try{current.stop();}catch(e){}current.disconnect();}
  }
  setLoop(enabled){
    const next=Boolean(enabled);
    if(this.loop===next)return;
    // On exit from a native buffer loop, continue from the current cycle's offset.
    const position=this.position;
    this.loop=next;
    if(this.playing&&this.src){
      if(!next){this.offset=position;this.startTime=this.ctx.currentTime;}
      this.src.loop=next;
    }
  }
  stop(){this.pause();this.offset=0;this.onStop();}
  seek(seconds){const was=this.playing;this.pause();this.offset=audioClamp(seconds,0,this.buffer?.duration||0);if(was)this.play().catch(console.error);}
  getPeak(){return audioSamplePeak(this.analyser);}
  get position(){if(!this.buffer)return 0;if(!this.playing)return this.offset;const elapsed=Math.max(0,this.ctx.currentTime-this.startTime);const absolute=this.offset+elapsed;return this.loop?absolute%this.buffer.duration:Math.min(this.buffer.duration,absolute);}
  getResponse(){const result=new Float32Array(240).fill(1);if(!this.ctx||this.bypass)return result;const hz=new Float32Array(240),mag=new Float32Array(240),phase=new Float32Array(240);for(let i=0;i<240;i++)hz[i]=audioLogHz(i/239);for(const node of [this.hpfNode,...this.filters,...(this.lpfEnabled?[this.lpfNode]:[])]){node.getFrequencyResponse(hz,mag,phase);for(let i=0;i<240;i++)result[i]*=mag[i];}return result;}
}
class EarPlayer{
  constructor(){this.ctx=null;this.buffer=null;this.current=null;this.chain=[];this.frequency=1000;this.level='easy';}
  async init(){if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();const length=Math.round(this.ctx.sampleRate*1.7);const buffer=this.ctx.createBuffer(1,length,this.ctx.sampleRate);const data=buffer.getChannelData(0);let state=7876;for(let i=0;i<length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;let env=Math.min(1,i/(.03*this.ctx.sampleRate),(length-i)/(.05*this.ctx.sampleRate));data[i]=(state/2147483648-1)*audioClamp(env,0,1)*.33;}this.buffer=buffer;}await this.ctx.resume();}
  async play(modified){
    await this.init();this.stop();const src=this.ctx.createBufferSource();src.buffer=this.buffer;
    let last=src;const nodes=[src];
    if(modified){const f=this.ctx.createBiquadFilter();f.type='peaking';f.frequency.value=this.frequency;f.Q.value=this.level==='advanced'?1.5:2.5;f.gain.value=this.level==='advanced'?5:10;src.connect(f);last=f;nodes.push(f);}
    const gain=this.ctx.createGain();gain.gain.value=.35;last.connect(gain);liveeqSafeOutput(this.ctx,gain);nodes.push(gain);
    this.current=src;this.chain=nodes;
    src.onended=()=>{nodes.forEach(node=>node.disconnect());if(this.current===src){this.current=null;this.chain=[];}};
    src.start();
  }
  stop(){const old=this.current,nodes=this.chain;this.current=null;this.chain=[];if(old){try{old.stop();}catch(e){}}nodes.forEach(node=>node.disconnect());}
}
class MultiTrackMixer{
  constructor(){this.ctx=null;this.tracks=[];this.masterDb=-12;this.muted=false;this.importToken=0;this.playRequest=0;this.starting=false;this.playing=false;this.loop=false;this.offset=0;this.startTime=0;this.onStop=()=>{};}
  async init(){if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.limiter=this.ctx.createDynamicsCompressor();this.limiter.threshold.value=-9;this.limiter.knee.value=1;this.limiter.ratio.value=12;this.limiter.attack.value=.003;this.limiter.release.value=.12;this.masterMeter=this.ctx.createAnalyser();this.masterMeter.fftSize=2048;this.master.connect(this.limiter);this.limiter.connect(this.masterMeter);liveeqSafeOutput(this.ctx,this.masterMeter);}await this.ctx.resume();this.master.gain.setTargetAtTime(this.muted?0:audioDecibelsToGain(this.masterDb),this.ctx.currentTime,.01);}
  newTrack(name,buffer){const input=this.ctx.createGain(),low=this.ctx.createBiquadFilter(),mid=this.ctx.createBiquadFilter(),high=this.ctx.createBiquadFilter(),pan=this.ctx.createStereoPanner(),gain=this.ctx.createGain(),analyser=this.ctx.createAnalyser();low.type='lowshelf';low.frequency.value=120;mid.type='peaking';mid.frequency.value=1000;mid.Q.value=1;high.type='highshelf';high.frequency.value=6500;analyser.fftSize=256;input.connect(low);low.connect(mid);mid.connect(high);high.connect(pan);pan.connect(gain);gain.connect(analyser);analyser.connect(this.master);return {name,buffer,input,low,mid,high,pan,gain,analyser,db:-6,panValue:0,eq:[0,0,0],mute:false,solo:false,src:null};}
  async setFiles(files){
    if(!files?.length)throw Error('Bitte mindestens eine Audiospur auswählen.');
    if(files.length>12)throw Error('Maximal 12 Spuren laden.');
    if([...files].some(f=>!Number.isFinite(f.size)||f.size<1||f.size>60*1024*1024))throw Error('Jede Spur muss zwischen 1 Byte und 60 MB groß sein.');
    if([...files].reduce((sum,f)=>sum+f.size,0)>180*1024*1024)throw Error('Alle Spuren zusammen dürfen maximal 180 MB groß sein.');
    const token=++this.importToken;this.stop();await this.init();
    const buffers=[];let decodedBytes=0;
    for(const file of files){
      if(!(/\.(wav|wave|mp3|ogg|flac|m4a|aac|aif|aiff)$/i.test(file.name)||file.type?.startsWith('audio/')))throw Error(`${file.name}: Unbekanntes Audioformat.`);
      let buffer;
      try{buffer=await this.ctx.decodeAudioData(await file.arrayBuffer());}catch(e){throw Error(`${file.name} konnte nicht geöffnet werden (WAV/MP3 empfohlen).`);}
      if(token!==this.importToken)throw Error('Ein neuerer Import wurde gestartet.');
      decodedBytes+=buffer.length*buffer.numberOfChannels*4;
      if(!buffer.duration||buffer.duration>600||decodedBytes>320*1024*1024)throw Error('Das Multitrack-Projekt ist zu lang oder braucht mehr als 320 MB dekodierten Speicher.');
      buffers.push({name:file.name.replace(/\.[^.]+$/,''),buffer});
    }
    if(token!==this.importToken)throw Error('Ein neuerer Import wurde gestartet.');
    this.replace(buffers);
  }
  replace(items){this.stop();this.tracks.forEach(t=>{[t.input,t.low,t.mid,t.high,t.pan,t.gain,t.analyser].forEach(n=>n.disconnect());});this.tracks=items.map(({name,buffer})=>this.newTrack(name,buffer));this.offset=0;this.sync();}
  duration(){return this.tracks.reduce((max,t)=>Math.max(max,t.buffer.duration),0);}
  // Native AudioBuffer looping stays in sample sync when all exported stems have
  // the same length. Different lengths repeat as a complete session instead.
  seamlessLoop(){
    if(!this.tracks.length)return false;
    const samples=this.tracks[0].buffer.length;
    return this.tracks.every(t=>t.buffer.length===samples && t.buffer.duration===this.tracks[0].buffer.duration);
  }
  setLoop(enabled){
    const next=Boolean(enabled);
    if(this.loop===next)return;
    const position=this.position;
    const seamless=this.seamlessLoop();
    this.loop=next;
    if(this.playing){
      if(!next && seamless){this.offset=position;this.startTime=this.ctx.currentTime;}
      for(const t of this.tracks){if(t.src)t.src.loop=next&&seamless;}
    }
  }
  sync(){if(!this.ctx)return;let anySolo=this.tracks.some(t=>t.solo);this.tracks.forEach(t=>{t.gain.gain.setTargetAtTime(t.mute||(anySolo&&!t.solo)?0:audioDecibelsToGain(t.db),this.ctx.currentTime,.015);t.pan.pan.setTargetAtTime(t.panValue,this.ctx.currentTime,.015);[t.low,t.mid,t.high].forEach((n,i)=>n.gain.setTargetAtTime(t.eq[i],this.ctx.currentTime,.015));});this.master.gain.setTargetAtTime(this.muted?0:audioDecibelsToGain(this.masterDb),this.ctx.currentTime,.015);}
  async play(){
    if(!this.tracks.length)throw Error('Bitte zuerst Demo oder eigene Audiospuren laden.');
    if(this.playing||this.starting)return;
    const request=++this.playRequest;this.starting=true;
    try{
      await this.init();
      if(request!==this.playRequest||this.playing)return;
      if(this.offset>=this.duration()-.005)this.offset=0;
      this.playing=true;
      const when=this.ctx.currentTime+.04;this.startTime=when;
      for(const t of this.tracks){
        const offset=Math.min(this.offset,t.buffer.duration);
        if(offset>=t.buffer.duration){t.src=null;continue;}
        const src=this.ctx.createBufferSource();src.buffer=t.buffer;src.loop=this.loop&&this.seamlessLoop();src.connect(t.input);t.src=src;
        src.onended=()=>{
          try{src.disconnect();}catch(e){}
          if(t.src===src){
            t.src=null;
            if(this.playing&&this.tracks.every(x=>!x.src)){
              this.playing=false;this.offset=0;
              if(this.loop){
                // Fallback for stems of different duration: repeat the whole
                // timeline without independently looping short stems.
                this.play().catch(()=>{this.playing=false;this.onStop();});
              }else this.onStop();
            }
          }
        };
        src.start(when,offset);
      }
    }finally{this.starting=false;}
  }
  pause(){
    ++this.playRequest;
    if(!this.playing)return;
    this.offset=this.position;
    this.playing=false;
    this.tracks.forEach(t=>{const src=t.src;t.src=null;if(src){src.onended=null;try{src.stop();}catch(e){}src.disconnect();}});
  }
  stop(){this.pause();this.offset=0;this.onStop();}
  seek(s){const active=this.playing;this.pause();this.offset=audioClamp(s,0,this.duration());if(active)this.play().catch(console.error);}
  getPeak(){return audioSamplePeak(this.masterMeter);}
  get position(){if(!this.playing)return this.offset;const duration=this.duration();const elapsed=Math.max(0,this.ctx.currentTime-this.startTime);const position=this.offset+elapsed;return this.loop&&this.seamlessLoop()&&duration>0?position%duration:Math.min(duration,position);}
  async demo(){const token=++this.importToken;this.stop();await this.init();if(token!==this.importToken)return;const sampleRate=this.ctx.sampleRate,seconds=8,length=Math.round(seconds*sampleRate);const names=['Kick','Snare','Hi-Hat','Bass','Keys','Melody'];const buffers=names.map(()=>this.ctx.createBuffer(1,length,sampleRate));const audio=buffers.map(b=>b.getChannelData(0));let seed=1611;const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};const notes=[110,110,146.83,110,98,98,130.81,146.83];for(let i=0;i<length;i++){const time=i/sampleRate,beat=time*2,beatIndex=Math.floor(beat),beatPhase=beat-beatIndex;const step=Math.floor(time*4),half=time*4-step;const kickEnv=Math.exp(-beatPhase*24);if(beatIndex%4===0||beatIndex%4===2)audio[0][i]=.65*kickEnv*Math.sin(2*Math.PI*(65*time+18*beatPhase*beatPhase));if(beatIndex%4===1||beatIndex%4===3)audio[1][i]=.28*Math.exp(-beatPhase*23)*noise();audio[2][i]=.07*Math.exp(-half*32)*noise();let bassFreq=notes[Math.floor(time)%notes.length];audio[3][i]=.27*Math.exp(-beatPhase*3)*Math.sin(2*Math.PI*bassFreq*time);let chordTime=Math.floor(time/2);const chord=[220,261.63,329.63].map(h=>h*(chordTime%2===0?1:Math.pow(2,-2/12)));audio[4][i]=.06*chord.reduce((sum,h)=>sum+Math.sin(2*Math.PI*h*time),0);const melodyFreq=[440,493.88,523.25,587.33,659.25,587.33,493.88,440][Math.floor(time*2)%8];audio[5][i]=.09*Math.exp(-beatPhase*6)*Math.sin(2*Math.PI*melodyFreq*time);}
    if(token===this.importToken)this.replace(names.map((name,i)=>({name,buffer:buffers[i]})));}
  levels(){return this.tracks.map(t=>{if(!this.playing)return 0;const values=new Uint8Array(t.analyser.frequencyBinCount);t.analyser.getByteTimeDomainData(values);let squared=0;for(let i=0;i<values.length;i++)squared+=((values[i]-128)/128)**2;return Math.min(100,Math.sqrt(squared/values.length)*230);});}
}
window.LiveEQAudio={AudioLab,EarPlayer,MultiTrackMixer,audioDbToGain:audioDecibelsToGain,audioLogHz,audioHzToFraction,audioClamp,audioSamplePeak};
