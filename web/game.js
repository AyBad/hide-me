"use strict";
const $=id=>document.getElementById(id);
let mode='loading';
function resize(){
 const w=innerWidth,h=innerHeight, scale=Math.min(w/410,h/790);
 $('stage').style.setProperty('--mapH',h/scale+'px');
 $('stage').style.transform='translate('+((w-420*scale)/2)+'px,'+((h-800*scale)/2)+'px) scale('+scale+')';
}
window.addEventListener('resize',resize);resize();
function read(k,d){try{return JSON.parse(localStorage.getItem('aybad.'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('aybad.'+k,JSON.stringify(v))}catch{}}
let quiet=read('quiet',false),audio,mixer,noise;
function unlockSound(){
 if(quiet||document.hidden)return false;
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();
   mixer=audio.createGain();mixer.gain.value=.72;mixer.connect(audio.destination);
   noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
   const data=noise.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
  return true
 }catch{return false}
}
function tone(hz,t,length,level,attack=.007){
 const osc=audio.createOscillator(),amp=audio.createGain();
 osc.frequency.value=hz;
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(level,t+attack);
 amp.gain.exponentialRampToValueAtTime(.0001,t+length);
 osc.connect(amp);amp.connect(mixer);osc.start(t);osc.stop(t+length+.02)
}
function pluck(hz,t,len,level){
 // Short attack, warm body and a rapidly fading inharmonic overtone.
 tone(hz,t,len,level);tone(hz*2.005,t,len*.55,level*.29);
 tone(hz*4.08,t,len*.28,level*.10,.002)
}
function brush(t,len,level,from,to){
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),amp=audio.createGain();
 src.buffer=noise;filter.type='bandpass';filter.Q.value=.85;
 filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+len);
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(level,t+len*.28);
 amp.gain.exponentialRampToValueAtTime(.0001,t+len);
 src.connect(filter);filter.connect(amp);amp.connect(mixer);src.start(t);src.stop(t+len)
}
function sound(...notes){
 if(!unlockSound())return;
 const t=audio.currentTime+.006,f=notes[0];
 if(notes.length===1){
  if(f===380||f===720){
   brush(t,.21,.23,3800,1100);pluck(f===720?659:294,t+.083,.31,.095);
   if(f===720)pluck(988,t+.15,.4,.06)
  }else pluck(f===180?131:523,t,.19,.085);
  return
 }
 if(f<300&&notes.length===2){brush(t,.23,.31,710,150);pluck(131,t+.02,.25,.13);return}
 const flight=notes.length===7,rare=notes.length>4;
 if(flight)brush(t,1.8,.22,350,2400);
 const pace=flight ? .145 : rare ? .082 : .112;
 notes.forEach((v,i)=>{
  const at=t+i*pace,hz=v*(rare?1:.75);
  pluck(hz,at,rare?1.12:.64,.103);
  if(notes.length>2)tone(hz/2,at,1.08,.054,.033);
  if(rare)tone(hz*1.5,at+.18,.79,.023,.023)
 })
}
for(const type of ['pointerdown','touchend','keydown'])document.addEventListener(type,unlockSound,{capture:true,passive:true});
document.addEventListener('click',e=>{
 if(e.target.closest('button:not(#daily,#mute,#volume,#spin,#hatch)')&&unlockSound())pluck(392,audio.currentTime,.11,.056)
},true);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&audio)audio.suspend().catch(()=>{});
 else if(audio)unlockSound()
});
function volume(){ if(mixer)mixer.gain.setTargetAtTime(quiet?0:.72,audio.currentTime,.012);for(const id of ['mute','volume']){ $(id).classList.toggle('off',quiet);$(id).setAttribute('aria-pressed',String(!quiet)) } }
$('volume').onclick=$('mute').onclick=()=>{quiet=!quiet;save('quiet',quiet);volume();sound(600)};volume();

function panel(html){
 $('panel').className='';$('panel').innerHTML=html;
 $('world').inert=$('challenge').inert=true;
 $('overlay').hidden=false
}
function closePanel(){
 $('overlay').hidden=true;
 $('world').inert=$('challenge').inert=false
}
const profile=loadProfile();
setupMap();
$('levels').onclick=()=>expert.leave(false);
if(profile.run)expert.start(profile.run.index,profile.run);
else showMap();
