'use strict';
// Browser-Audio-Engine. AudioContext wird erst durch eine Benutzeraktion erstellt.
const audioDecibelsToGain = db => db <= -60 ? 0 : Math.pow(10, db / 20);
const audioClamp = (value,min,max) => Math.min(max,Math.max(min,value));
const audioLogHz = fraction => 20 * Math.pow(1000, fraction);
const audioHzToFraction = hz => Math.log(audioClamp(hz,20,20000) / 20) / Math.log(1000);
class AudioLab {
  constructor(){this.ctx=null;this.buffer=null;this.src=null;this.startTime=0;this.offset=0;this.playing=false;this.bypass=false;this.volume=.38;this.onStop=()=>{};this.defs=[{f:100,g:0,q:1},{f:350,g:0,q:1},{f:2500,g:0,q:1},{f:9000,g:0,q:1}];this.hpf=35;this.filters=[];}
  async init(){
    if(!this.ctx){
      this.ctx=new (window.AudioContext||window.webkitAudioContext)();
      this.input=this.ctx.createGain();this.hpfNode=this.ctx.createBiquadFilter();this.hpfNode.type='highpass';this.filters=this.defs.map(()=>{const f=this.ctx.createBiquadFilter();f.type='peaking';return f;});
      this.dry=this.ctx.createGain();this.wet=this.ctx.createGain();this.output=this.ctx.createGain();this.analyser=this.ctx.createAnalyser();this.analyser.fftSize=2048;
      this.input.connect(this.dry);this.dry.connect(this.output);this.input.connect(this.hpfNode);
      let last=this.hpfNode;for(const filter of this.filters){last.connect(filter);last=filter;}last.connect(this.wet);this.wet.connect(this.output);this.output.connect(this.analyser);this.analyser.connect(this.ctx.destination);
    }
    await this.ctx.resume();this.sync();
  }
  sync(){if(!this.ctx)return;const t=this.ctx.currentTime;this.hpfNode.frequency.setTargetAtTime(this.hpf,t,.015);this.hpfNode.Q.setTargetAtTime(.707,t,.015);this.filters.forEach((node,i)=>{const cfg=this.defs[i];node.frequency.setTargetAtTime(cfg.f,t,.015);node.gain.setTargetAtTime(cfg.g,t,.015);node.Q.setTargetAtTime(cfg.q,t,.015);});this.dry.gain.setTargetAtTime(this.bypass?1:0,t,.012);this.wet.gain.setTargetAtTime(this.bypass?0:1,t,.012);this.output.gain.setTargetAtTime(this.volume,t,.012);}
  async load(file){
    if(!file || !Number.isFinite(file.size) || file.size < 1)throw Error('Die Audiodatei ist leer oder ungültig.');
    if(file.size > 110 * 1024 * 1024)throw Error('Die Datei ist größer als 110 MB. Bitte eine kürzere Audioaufnahme wählen.');
    if(!(/\.(wav|wave|mp3|ogg|flac|m4a|aac|aif|aiff)$/i.test(file.name)||file.type?.startsWith('audio/')))throw Error('Unbekanntes Format. Bitte eine Audio-Datei wie WAV oder MP3 auswählen.');
    await this.init();this.stop();this.buffer=null;
    try{
      const next=await this.ctx.decodeAudioData(await file.arrayBuffer());
      if(!next.duration || next.duration>1800 || next.length*next.numberOfChannels*4>350*1024*1024)throw Error('Audio zu lang oder zu groß im Arbeitsspeicher (max. 30 Min./350 MB dekodiert).');
      this.buffer=next;this.offset=0;return this.buffer;
    }catch(e){if(e.message?.startsWith('Audio zu lang'))throw e;throw Error('Diese Audiodatei konnte nicht dekodiert werden. Bitte WAV oder MP3 versuchen.');}
  }
  async play(){if(!this.buffer)throw Error('Bitte zuerst eine Audiodatei laden.');await this.init();if(this.playing)return;let src=this.ctx.createBufferSource();src.buffer=this.buffer;src.connect(this.input);this.src=src;this.startTime=this.ctx.currentTime;this.playing=true;src.onended=()=>{src.disconnect();if(this.src===src){this.src=null;if(this.playing){this.playing=false;this.offset=0;this.onStop();}}};if(this.offset>=this.buffer.duration-.005)this.offset=0;src.start(0,this.offset);}
  pause(){if(!this.playing)return;this.offset=Math.min(this.buffer.duration,this.offset+this.ctx.currentTime-this.startTime);this.playing=false;const current=this.src;this.src=null;if(current){current.stop();current.disconnect();}}
  stop(){this.pause();this.offset=0;this.onStop();}
  seek(seconds){const was=this.playing;this.pause();this.offset=audioClamp(seconds,0,this.buffer?.duration||0);if(was)this.play().catch(console.error);}
  get position(){if(!this.buffer)return 0;return this.playing?Math.min(this.buffer.duration,this.offset+this.ctx.currentTime-this.startTime):this.offset;}
  getResponse(){const result=new Float32Array(240).fill(1);if(!this.ctx||this.bypass)return result;const hz=new Float32Array(240),mag=new Float32Array(240),phase=new Float32Array(240);for(let i=0;i<240;i++)hz[i]=audioLogHz(i/239);for(const node of [this.hpfNode,...this.filters]){node.getFrequencyResponse(hz,mag,phase);for(let i=0;i<240;i++)result[i]*=mag[i];}return result;}
}
class EarPlayer{
  constructor(){this.ctx=null;this.buffer=null;this.current=null;this.chain=[];this.frequency=1000;this.level='easy';}
  async init(){if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();const length=Math.round(this.ctx.sampleRate*1.7);const buffer=this.ctx.createBuffer(1,length,this.ctx.sampleRate);const data=buffer.getChannelData(0);let state=7876;for(let i=0;i<length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;let env=Math.min(1,i/(.03*this.ctx.sampleRate),(length-i)/(.05*this.ctx.sampleRate));data[i]=(state/2147483648-1)*audioClamp(env,0,1)*.33;}this.buffer=buffer;}await this.ctx.resume();}
  async play(modified){
    await this.init();this.stop();const src=this.ctx.createBufferSource();src.buffer=this.buffer;
    let last=src;const nodes=[src];
    if(modified){const f=this.ctx.createBiquadFilter();f.type='peaking';f.frequency.value=this.frequency;f.Q.value=this.level==='advanced'?1.5:2.5;f.gain.value=this.level==='advanced'?5:10;src.connect(f);last=f;nodes.push(f);}
    const gain=this.ctx.createGain();gain.gain.value=.35;last.connect(gain);gain.connect(this.ctx.destination);nodes.push(gain);
    this.current=src;this.chain=nodes;
    src.onended=()=>{nodes.forEach(node=>node.disconnect());if(this.current===src){this.current=null;this.chain=[];}};
    src.start();
  }
  stop(){const old=this.current,nodes=this.chain;this.current=null;this.chain=[];if(old){try{old.stop();}catch(e){}}nodes.forEach(node=>node.disconnect());}
}
class MultiTrackMixer{
  constructor(){this.ctx=null;this.tracks=[];this.masterDb=-8;this.playing=false;this.offset=0;this.startTime=0;this.onStop=()=>{};}
  async init(){if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.limiter=this.ctx.createDynamicsCompressor();this.limiter.threshold.value=-9;this.limiter.knee.value=1;this.limiter.ratio.value=12;this.limiter.attack.value=.003;this.limiter.release.value=.12;this.master.connect(this.limiter);this.limiter.connect(this.ctx.destination);}await this.ctx.resume();this.master.gain.setTargetAtTime(audioDecibelsToGain(this.masterDb),this.ctx.currentTime,.01);}
  newTrack(name,buffer){const input=this.ctx.createGain(),low=this.ctx.createBiquadFilter(),mid=this.ctx.createBiquadFilter(),high=this.ctx.createBiquadFilter(),pan=this.ctx.createStereoPanner(),gain=this.ctx.createGain(),analyser=this.ctx.createAnalyser();low.type='lowshelf';low.frequency.value=120;mid.type='peaking';mid.frequency.value=1000;mid.Q.value=1;high.type='highshelf';high.frequency.value=6500;analyser.fftSize=256;input.connect(low);low.connect(mid);mid.connect(high);high.connect(pan);pan.connect(gain);gain.connect(analyser);analyser.connect(this.master);return {name,buffer,input,low,mid,high,pan,gain,analyser,db:-6,panValue:0,eq:[0,0,0],mute:false,solo:false,src:null};}
  async setFiles(files){
    if(!files?.length)throw Error('Bitte mindestens eine Audiospur auswählen.');
    if(files.length>12)throw Error('Maximal 12 Spuren laden.');
    if([...files].some(f=>!Number.isFinite(f.size)||f.size<1||f.size>60*1024*1024))throw Error('Jede Spur muss zwischen 1 Byte und 60 MB groß sein.');
    if([...files].reduce((sum,f)=>sum+f.size,0)>180*1024*1024)throw Error('Alle Spuren zusammen dürfen maximal 180 MB groß sein.');
    await this.init();this.stop();
    const buffers=[];let decodedBytes=0;
    for(const file of files){
      if(!(/\.(wav|wave|mp3|ogg|flac|m4a|aac|aif|aiff)$/i.test(file.name)||file.type?.startsWith('audio/')))throw Error(`${file.name}: Unbekanntes Audioformat.`);
      let buffer;
      try{buffer=await this.ctx.decodeAudioData(await file.arrayBuffer());}catch(e){throw Error(`${file.name} konnte nicht geöffnet werden (WAV/MP3 empfohlen).`);}
      decodedBytes+=buffer.length*buffer.numberOfChannels*4;
      if(!buffer.duration||buffer.duration>600||decodedBytes>320*1024*1024)throw Error('Das Multitrack-Projekt ist zu lang oder braucht mehr als 320 MB dekodierten Speicher.');
      buffers.push({name:file.name.replace(/\.[^.]+$/,''),buffer});
    }
    this.replace(buffers);
  }
  replace(items){this.stop();this.tracks.forEach(t=>{[t.input,t.low,t.mid,t.high,t.pan,t.gain,t.analyser].forEach(n=>n.disconnect());});this.tracks=items.map(({name,buffer})=>this.newTrack(name,buffer));this.offset=0;this.sync();}
  duration(){return this.tracks.reduce((max,t)=>Math.max(max,t.buffer.duration),0);}
  sync(){if(!this.ctx)return;let anySolo=this.tracks.some(t=>t.solo);this.tracks.forEach(t=>{t.gain.gain.setTargetAtTime(t.mute||(anySolo&&!t.solo)?0:audioDecibelsToGain(t.db),this.ctx.currentTime,.015);t.pan.pan.setTargetAtTime(t.panValue,this.ctx.currentTime,.015);[t.low,t.mid,t.high].forEach((n,i)=>n.gain.setTargetAtTime(t.eq[i],this.ctx.currentTime,.015));});this.master.gain.setTargetAtTime(audioDecibelsToGain(this.masterDb),this.ctx.currentTime,.015);}
  async play(){if(!this.tracks.length)throw Error('Bitte zuerst Demo oder eigene Audiospuren laden.');await this.init();if(this.playing)return;if(this.offset>=this.duration()-.005)this.offset=0;this.playing=true;const when=this.ctx.currentTime+.04;this.startTime=when;for(const t of this.tracks){const src=this.ctx.createBufferSource();src.buffer=t.buffer;src.connect(t.input);t.src=src;const offset=Math.min(this.offset,t.buffer.duration);if(offset<t.buffer.duration){src.onended=()=>{src.disconnect();if(t.src===src)t.src=null;};src.start(when,offset);}else{src.disconnect();t.src=null;} } }
  pause(){if(!this.playing)return;this.offset=audioClamp(this.offset+Math.max(0,this.ctx.currentTime-this.startTime),0,this.duration());this.playing=false;this.tracks.forEach(t=>{const src=t.src;t.src=null;if(src){try{src.stop();}catch(e){}src.disconnect();}});}
  stop(){this.pause();this.offset=0;this.onStop();}
  seek(s){const active=this.playing;this.pause();this.offset=audioClamp(s,0,this.duration());if(active)this.play().catch(console.error);}
  get position(){return this.playing?Math.min(this.duration(),this.offset+Math.max(0,this.ctx.currentTime-this.startTime)):this.offset;}
  async demo(){await this.init();const sampleRate=this.ctx.sampleRate,seconds=8,length=Math.round(seconds*sampleRate);const names=['Kick','Snare','Hi-Hat','Bass','Keys','Melody'];const buffers=names.map(()=>this.ctx.createBuffer(1,length,sampleRate));const audio=buffers.map(b=>b.getChannelData(0));let seed=1611;const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};const notes=[110,110,146.83,110,98,98,130.81,146.83];for(let i=0;i<length;i++){const time=i/sampleRate,beat=time*2,beatIndex=Math.floor(beat),beatPhase=beat-beatIndex;const step=Math.floor(time*4),half=time*4-step;const kickEnv=Math.exp(-beatPhase*24);if(beatIndex%4===0||beatIndex%4===2)audio[0][i]=.65*kickEnv*Math.sin(2*Math.PI*(65*time+18*beatPhase*beatPhase));if(beatIndex%4===1||beatIndex%4===3)audio[1][i]=.28*Math.exp(-beatPhase*23)*noise();audio[2][i]=.07*Math.exp(-half*32)*noise();let bassFreq=notes[Math.floor(time)%notes.length];audio[3][i]=.27*Math.exp(-beatPhase*3)*Math.sin(2*Math.PI*bassFreq*time);let chordTime=Math.floor(time/2);const chord=[220,261.63,329.63].map(h=>h*(chordTime%2===0?1:Math.pow(2,-2/12)));audio[4][i]=.06*chord.reduce((sum,h)=>sum+Math.sin(2*Math.PI*h*time),0);const melodyFreq=[440,493.88,523.25,587.33,659.25,587.33,493.88,440][Math.floor(time*2)%8];audio[5][i]=.09*Math.exp(-beatPhase*6)*Math.sin(2*Math.PI*melodyFreq*time);}
    this.replace(names.map((name,i)=>({name,buffer:buffers[i]})));}
  levels(){return this.tracks.map(t=>{if(!this.playing)return 0;const values=new Uint8Array(t.analyser.frequencyBinCount);t.analyser.getByteTimeDomainData(values);let squared=0;for(let i=0;i<values.length;i++)squared+=((values[i]-128)/128)**2;return Math.min(100,Math.sqrt(squared/values.length)*230);});}
}
window.LiveEQAudio={AudioLab,EarPlayer,MultiTrackMixer,audioDbToGain:audioDecibelsToGain,audioLogHz,audioHzToFraction,audioClamp};
