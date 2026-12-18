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
let quiet=read('quiet',false),audio;
function sound(...notes){
 if(quiet)return;
 try{
 audio??=new (window.AudioContext||window.webkitAudioContext)();
 if(audio.state==='suspended')audio.resume();
 notes.forEach((f,i)=>{
 const osc=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.095;
 osc.type='sine';osc.frequency.value=f;osc.frequency.exponentialRampToValueAtTime(f*1.14,t+.12);
 v.gain.setValueAtTime(.09,t);v.gain.exponentialRampToValueAtTime(.001,t+.18);
 osc.connect(v);v.connect(audio.destination);osc.start(t);osc.stop(t+.19)
 });
 }catch{}
}
function volume(){ for(const id of ['mute','volume']){ $(id).classList.toggle('off',quiet);$(id).setAttribute('aria-pressed',String(!quiet)) } }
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
