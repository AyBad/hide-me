"use strict";
const $=id=>document.getElementById(id);
let mode='loading';
function resize(){
 const w=innerWidth,h=innerHeight, scale=Math.min(w/410,h/790);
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
function volume(){ $('mute').classList.toggle('off',quiet);$('mute').setAttribute('aria-pressed',String(!quiet)) }
$('mute').onclick=()=>{quiet=!quiet;save('quiet',quiet);volume();sound(600)};volume();

function panel(html){
 $('panel').innerHTML=html;
 $('overlay').hidden=false
}
$('levels').onclick=()=>{if(mode==='expert')expert.menu()};
expert.start();
