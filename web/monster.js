"use strict";
const gloups=(()=>{
 const body=document.getElementById('monster');
 const face=document.getElementById('face');
 const eyes=document.getElementById('look');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function watch(cell){
  const shift=cell==null?0:(cell%5-2)*3.2;
  eyes.style.transform='translate('+shift+'px,5px)'
 }
 function reset(){
  body.className='';body.style.transform='';
  body.setAttribute('aria-label','Gloups, le monstre');
  watch(null)
 }
 function expect(left){
  body.classList.toggle('eager',left>0&&left<=2)
 }
 async function sad(){
  body.classList.add('reacting');
  if(!reduce.matches){
   watch(0);await pause(195);
   watch(4);await pause(200)
  }
  body.className='reacting disappointed';
  body.setAttribute('aria-label','Gloups est triste, tous les animaux sont cachés.');
  eyes.style.transform='translate(0,8px)';
  sound(350,294,220);
  await pause(reduce.matches?300:840)
 }
 function translate(x,y,angle=0){
  return 'translate('+x+'px,'+y+'px) rotate('+angle+'deg)'
 }
 // Use stage coordinates so the jump stays aligned even when the viewport is resized.
 async function jump(from,to,ms){
  const dx=to.x-from.x,dy=to.y-from.y;
  const peak=Math.min(105,35+Math.abs(dx)*.24+Math.abs(dy)*.10);
  const path=Array.from({length:17},(_,i)=>{
   const t=i/16;
   return {transform:translate(from.x+dx*t,from.y+dy*t-4*peak*t*(1-t),Math.sin(t*Math.PI)*Math.sign(dx)*12)}
  });
  const a=body.animate(path,{duration:ms,easing:'linear'});
  body.style.transform=translate(to.x,to.y);
  await a.finished
 }
 async function feast(victims){
  body.className='reacting hunting';
  body.setAttribute('aria-label','Gloups avale les animaux restés visibles.');
  if(reduce.matches){
   body.classList.add('open');
   await pause(230);
   victims.forEach(el=>el.classList.add('eaten'));
   sound(240,150)
  }else{
   const home={x:0,y:0};
   let previous=home;
   for(const tile of victims){
    const scale=$('stage').getBoundingClientRect().width/420;
    const rect=tile.getBoundingClientRect(),stage=$('stage').getBoundingClientRect();
    const x=(rect.left+rect.width/2-stage.left)/scale;
    const y=(rect.top+rect.height/2-stage.top)/scale;
    const landing={x:x-210,y:y-200-36};
    watch(Number(tile.dataset.cell));
    body.classList.add('open');
    await jump(previous,landing,previous===home?360:245);
    const snack=tile.querySelector('img');
    tile.classList.add('lifting');
    await snack.animate([
     {transform:'translateY(0) scale(1)'},
     {transform:'translateY(-19px) rotate(-12deg) scale(.9)',offset:.44},
     {transform:'translateY(-36px) rotate(12deg) scale(.12)'}
    ],{duration:195,easing:'ease-in'}).finished;
    tile.classList.remove('lifting');tile.classList.add('eaten');
    body.classList.remove('open');
    sound(255,156);
    await face.animate([{transform:'scale(1.12,.84)'},{transform:'scale(.96,1.08)'},{transform:'scale(1)'}],{duration:155}).finished;
    previous=landing
   }
   await jump(previous,home,300)
  }
  body.className='reacting full';
  await pause(210)
 }
 return {reset,watch,expect,sad,feast}
})();
