"use strict";
const $=id=>document.getElementById(id), board=$('board'), ctx=board.getContext('2d');
const art={}, W=420,H=360;
function resize(){
 const w=innerWidth,h=innerHeight, scale=Math.min(w/410,h/790);
 $('stage').style.transform='translate('+((w-W*scale)/2)+'px,'+((h-800*scale)/2)+'px) scale('+scale+')';
}
window.addEventListener('resize',resize);resize();
function read(k,d){try{return JSON.parse(localStorage.getItem('aybad.'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('aybad.'+k,JSON.stringify(v))}catch{}}
let scores=read('stars',[]),quiet=read('quiet',false),zen=read('zen',false),audio;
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
// Coordinates are centers. Each movable piece also carries a suggested placement.
const rabbit=(x,y,w=90)=>['rabbit',x,y,w],fox=(x,y,w=86)=>['fox',x,y,w],chick=(x,y,w=65)=>['chick',x,y,w];
const bush=(x,y,w,a,b)=>['bush',x,y,w,a,b],rock=(x,y,w,a,b)=>['rock',x,y,w,a,b],log=(x,y,w,a,b,t=0)=>['log',x,y,w,a,b,t];
const penguin=(x,y,w=78)=>['penguin',x,y,w];
// A block can move along the X or Y axis. The other coordinate stays fixed.
const slide=(x,y,w,goal)=>['ice',x,y,w,goal,y,0,'x'];
const lift=(x,y,w,goal)=>['ice',x,y,w,x,goal,0,'y'];
const worlds=['La Clairière','La Banquise'];
const levels=[
 ['Glisse le buisson sur le lapin',[rabbit(106,202,105)],[bush(309,191,172,106,202)]],
 ['Cache les deux amis',[chick(312,88,75),fox(102,253,94)],[rock(105,92,138,312,87),bush(304,251,154,102,253)]],
 ['Attention aux longues oreilles !',[rabbit(308,251,93),fox(103,95,79)],[rock(110,256,156,103,92),bush(309,97,163,308,251)]],
 ['Une bûche pour deux poussins',[chick(165,87,74),chick(255,87,74)],[log(210,257,220,210,87)]],
 ['Touche la bûche pour la tourner',[chick(112,132,72),chick(112,220,72)],[log(288,173,201,112,176,1)]],
 ['Trois amis, deux cachettes',[chick(284,75),chick(284,151),rabbit(93,250,87)],[bush(102,91,152,93,250),log(287,265,190,284,113,1)]],
 ['À chacun sa cachette',[chick(64,96,59),rabbit(210,248,81),fox(352,97,70)],[rock(75,255,109,64,96),bush(210,91,142,210,248),rock(348,257,130,352,95)]],
 ['Regroupe les poussins',[chick(154,71,61),chick(224,71,61),chick(340,200,64),chick(340,274,64)],[log(126,268,187,189,71),log(248,145,192,340,237,1)]],
 ['Combine les deux bûches',[rabbit(210,163,120)],[log(89,80,150,210,120),log(319,277,187,210,191)]],
 ['Cache toute la bande !',[chick(69,70,56),chick(69,138,56),fox(343,86,74),rabbit(202,249,85),chick(347,229,55)],[rock(71,263,116,347,228),bush(194,88,143,202,249),log(280,164,168,69,104,1),rock(346,300,135,343,84)]],
 // La Banquise. Optional fourth field gives the golden star's center.
 ['Glisse la glace le long du rail',[penguin(100,185,97)],[slide(312,185,157,100)]],
 ['Chaque bloc suit son rail',[penguin(316,85),chick(98,268,69)],[lift(316,262,132,85),lift(98,90,116,268)]],
 ['Ne laisse dépasser aucune oreille',[rabbit(310,250,81),penguin(206,78,79)],[slide(98,250,147,310),slide(339,78,128,206)]],
 ['Laisse l’étoile visible !',[penguin(149,173,68)],[slide(325,173,146,168)],[74,173]],
 ['Prends l’étoile en photo',[chick(113,260,54),chick(183,260,54),penguin(317,96,79)],[log(143,102,188,148,260),lift(317,253,137,96)],[248,175]],
 ['Fais pivoter la bûche',[chick(98,120,56),chick(98,194,56),fox(296,253,80)],[lift(296,94,137,253),log(202,160,184,98,157,1)],[194,247]],
 ['Cache les trois amis',[penguin(70,254,64),penguin(348,82,66),rabbit(210,81,75)],[lift(70,92,114,254),lift(348,255,116,82),bush(212,258,134,210,81)],[209,170]],
 ['Deux bûches, quatre poussins',[chick(76,80,54),chick(143,80,54),chick(320,204,52),chick(320,268,52),penguin(172,259,71)],[slide(72,259,117,172),log(294,89,177,106,80),log(210,173,168,320,236,1)],[253,248]],
 ['Une grande cachette à assembler',[penguin(207,187,125),chick(65,276,51),chick(65,211,51)],[slide(82,105,137,207),slide(328,229,170,207),log(320,57,170,65,244,1)],[318,125]],
 ['Le grand cliché polaire',[penguin(71,79,63),rabbit(206,249,75),penguin(347,245,65),chick(274,78,57),chick(351,78,57)],[lift(71,262,115,79),lift(347,154,111,245),bush(201,82,138,206,249),log(145,167,196,309,78)],[268,179]]
];
let current,animals,pieces,drag,mode='loading',started,moves,used,clock,remaining,star,hint,par;
function piece([name,x,y,w,a,b,t=0,axis]){
 const img=art[name],h=Math.round(w*img.height/img.width);
 return {name,x,y,w,h,img,a,b,t,axis,turn:0};
}
function rail(p){
 ctx.save();
 ctx.translate(p.x,p.y);
 if(p.axis==='y')ctx.rotate(Math.PI/2);
 const start=p.axis==='x'?22-p.x:22-p.y;
 const end=start+(p.axis==='x'?W:H)-44;
 ctx.lineCap='round';
 for(const [color,size] of [['#5775b8',13],['#e1faff',9],['#67c6eb',4]]){
  ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();ctx.moveTo(start,0);ctx.lineTo(end,0);ctx.stroke()
 }
 for(const x of [start,end]){
  ctx.beginPath();ctx.arc(x,0,9,0,Math.PI*2);ctx.fillStyle='#3867af';ctx.fill();
  ctx.beginPath();ctx.arc(x,0,5,0,Math.PI*2);ctx.fillStyle='#a8ffff';ctx.fill()
 }
 ctx.restore()
}
function drawPiece(c,p,shadow=true){
 c.save();c.translate(p.x,p.y);if(p.turn)c.rotate(Math.PI/2);
 if(shadow){
 const w=p.turn?p.h:p.w,h=p.turn?p.w:p.h;
 c.save(); if(p.turn)c.rotate(-Math.PI/2);
 c.fillStyle='#2e572e49';c.beginPath();c.ellipse(0,h*.45,w*.44,9,0,0,7);c.fill();c.restore();
 }
 c.drawImage(p.img,-p.w/2,-p.h/2,p.w,p.h);
 c.restore();
}
function render(){
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,W,H);
 pieces.filter(p=>p.axis).forEach(rail);
 if(star)drawPiece(ctx,star,false);
 animals.forEach(p=>drawPiece(ctx,p));
 pieces.forEach(p=>drawPiece(ctx,p));
 if(hint){
  ctx.save();
  ctx.lineWidth=4;ctx.strokeStyle='#ff8927';ctx.setLineDash([9,6]);
  const rotate=hint.turn!==hint.t;
  const ghost=rotate?hint:{...hint,x:hint.a,y:hint.b};
  if(!rotate){
   ctx.globalAlpha=.48;drawPiece(ctx,ghost,false);ctx.globalAlpha=1;
  }
  ctx.beginPath();ctx.ellipse(ghost.x,ghost.y,(ghost.turn?ghost.h:ghost.w)*.56,(ghost.turn?ghost.w:ghost.h)*.56,0,0,Math.PI*2);
  ctx.stroke();
  if(rotate){
   ctx.fillStyle='#813b18';ctx.beginPath();ctx.arc(hint.x,hint.y,24,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#fffdd9';ctx.font='bold 34px sans-serif';ctx.textAlign='center';ctx.fillText('↻',hint.x,hint.y+12)
  }
  ctx.restore()
 }
}
// Check the silhouettes separately from ground shadows, allowing subpixel antialiasing.
const mask=document.createElement('canvas');mask.width=W;mask.height=H;
const mc=mask.getContext('2d',{willReadFrequently:true});
function exposed(a){
 const x=Math.floor(a.x-a.w/2)-1,y=Math.floor(a.y-a.h/2)-1,w=a.w+3,h=a.h+3;
 mc.clearRect(0,0,W,H);drawPiece(mc,a,false);
 mc.globalCompositeOperation='destination-out';
 pieces.forEach(p=>drawPiece(mc,p,false));
 mc.globalCompositeOperation='source-over';
 const data=mc.getImageData(x,y,w,h).data;
 for(let i=3;i<data.length;i+=4)if(data[i]>128)return true;
 return false
}
function spotted(){
 const visible=animals.filter(exposed);
 if(star){
  // Union of all masks first, then test whether it hides part of the star.
  mc.clearRect(0,0,W,H);pieces.forEach(p=>drawPiece(mc,p,false));
  mc.globalCompositeOperation='destination-in';drawPiece(mc,star,false);mc.globalCompositeOperation='source-over';
  const data=mc.getImageData(star.x-22,star.y-22,44,44).data;
  for(let i=3;i<data.length;i+=4)if(data[i]>128){visible.push(star);break}
 }
 return visible
}
function rating(){return used?1:moves<=par?3:2}
function progress(){
 $('budget').innerHTML='<b>'+('★'.repeat(rating()))+('☆'.repeat(3-rating()))+'</b> '+moves+' / '+par;
 $('budget').setAttribute('aria-label',moves+' gestes sur '+par+', '+rating()+' étoiles possibles')
}
function tip(t){$('tip').textContent=t}
function updateClock(){
 const value=zen?'∞':Math.max(0,Math.ceil(remaining))+' s';
 if($('timer').lastElementChild.textContent!==value)$('timer').lastElementChild.textContent=value;
 $('timer').classList.toggle('low',!zen&&remaining<=5)
}
function tick(now){
 const delta=(now-clock)/1000;clock=now;
 if(mode==='play'&&started&&!zen&&!document.hidden){
  remaining-=delta;updateClock();
  if(remaining<=0)shoot()
 }
 requestAnimationFrame(tick)
}
document.addEventListener('visibilitychange',()=>{clock=performance.now()});
function load(n){
 $('stage').classList.remove('expert');$('challenge').hidden=true;save('mode','classic');
 current=n;mode='play';drag=null;started=used=false;moves=0;
 animals=levels[n][1].map(piece);pieces=levels[n][2].map(piece);
 star=levels[n][3]?piece(['star',...levels[n][3],44]):null;
 hint=null;par=pieces.reduce((s,p)=>s+1+p.t,0);
 $('stage').classList.toggle('polar',n>=10);
 $('photo').classList.remove('ready');
 remaining=n<4?20:n<16?30:40;updateClock();progress();
 $('title').textContent='Niveau '+(n+1);tip(levels[n][0]);
 $('overlay').hidden=true;$('guide').style.display='none';
 render();if(n===0)arrow(pieces[0])
}
function arrow(p){
 const dx=p.a-p.x,dy=p.b-p.y,d=Math.hypot(dx,dy);
 if(d<30)return;
 const x=p.x+dx*.17,y=p.y+dy*.17,ax=p.a-dx*.15,ay=p.b-dy*.15;
 const cx=(x+ax)/2,cy=p.axis?(y+ay)/2:Math.max(16,(y+ay)/2-128);
 $('trail').setAttribute('d','M'+x+' '+y+'Q'+cx+' '+cy+' '+ax+' '+ay);
 $('head').setAttribute('d','M-16 -13L0 0L-16 13');
 $('head').setAttribute('transform','translate('+ax+' '+ay+') rotate('+Math.atan2(ay-cy,ax-cx)*180/Math.PI+')');
 $('guide').style.display='block';
}
function here(e){
 const b=board.getBoundingClientRect();
 return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}
}
function clamp(p){
 const a=(p.turn?p.h:p.w)/2+7,b=(p.turn?p.w:p.h)/2+4;
 p.x=p.axis==='y'?p.a:Math.round(Math.max(a,Math.min(W-a,p.x)));
 p.y=p.axis==='x'?p.b:Math.round(Math.max(b,Math.min(H-b,p.y)))
}
board.onpointerdown=e=>{
 if(mode!=='play'||drag||!e.isPrimary)return;
 const q=here(e);
 const p=pieces.slice().reverse().find(p=>Math.abs(p.x-q.x)<(p.turn?p.h:p.w)/2+4&&Math.abs(p.y-q.y)<(p.turn?p.w:p.h)/2+4);
 if(!p){tip('Déplace une cachette sur les amis');return}
 board.setPointerCapture(e.pointerId);pieces.splice(pieces.indexOf(p),1);pieces.push(p);
 hint=null;$('photo').classList.remove('ready');drag={p,q,x:p.x,y:p.y,id:e.pointerId};started=true;$('guide').style.display='none';sound(330);render()
};
board.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const {p,q,x,y}=drag,u=here(e);
 p.x=x+u.x-q.x;p.y=y+u.y-q.y;clamp(p);render()
};
board.onpointercancel=e=>{
 if(drag&&drag.id===e.pointerId){
  drag.p.x=drag.x;drag.p.y=drag.y;drag=null;render()
 }
};
board.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const {p,x,y}=drag;drag=null;
 const click=Math.hypot(p.x-x,p.y-y)<7;
 if(click&&p.name==='log'){p.turn=1-p.turn;clamp(p)}
 if(!click||p.name==='log')moves++;
 if(Math.hypot(p.x-p.a,p.y-p.b)<20&&p.t===p.turn){p.x=p.a;p.y=p.b}
 clamp(p);render();progress();
 const errors=spotted(),left=errors.length;
 if(!left){tip('Bien caché ! Prends la photo');$('photo').classList.add('ready');sound(620,880)}
 else{
  tip(errors.includes(star)?'Dégage l’étoile dorée !':p.name==='log'&&p.turn!==p.t?'Touche la bûche pour la tourner':left===1?'Un ami est encore visible !':left+' amis encore visibles');sound(400)
 }
};
$('help').onclick=()=>{
 if(mode!=='play'||drag)return;
 if(!spotted().length){tip('Tout est prêt pour la photo !');return}
 hint=pieces.find(p=>p.turn!==p.t||p.x!==p.a||p.y!==p.b);
 if(!hint)return;
 used=true;progress();render();$('guide').style.display='none';
 if(hint.turn!==hint.t)tip('Touche la bûche entourée');
 else {tip('Vise le cercle orange');arrow(hint)}
 sound(750,900)
};
function panel(html){
 $('panel').innerHTML=html;$('overlay').hidden=false
}
function snapshot(missed){
 const pic=document.createElement('canvas');pic.width=840;pic.height=720;
 const c=pic.getContext('2d');c.scale(2,2);
 c.drawImage(current>=10?art.snow:art.garden,220,464,W,H,0,0,W,H);
 c.drawImage(board,0,0,W,H);
 for(const a of missed){c.strokeStyle='#ff4941';c.lineWidth=5;c.setLineDash([12,5]);c.beginPath();c.ellipse(a.x,a.y,a.w*.56,a.h*.56,0,0,7);c.stroke()}
 return pic.toDataURL()
}
function shoot(){
 if(mode!=='play')return;
 if(drag&&Math.hypot(drag.p.x-drag.x,drag.p.y-drag.y)>=7)moves++;
 mode='photo';drag=null;hint=null;render();progress();$('guide').style.display='none';
 const missed=spotted(),win=!missed.length,last=current===levels.length-1;
 const stars=rating(),first=current===scores.length;
 if(win){scores[current]=Math.max(scores[current]||0,stars);save('stars',scores)}
 $('flash').animate([{opacity:matchMedia('(prefers-reduced-motion: reduce)').matches ? .2 : 1},{opacity:0}],{duration:420});sound(1400,175);
 const url=snapshot(missed);
 setTimeout(()=>{
 sound(...(win?[523,659,784,1047]:[349,247,165]));
 const text=win?(last?'Bravo, les 20 niveaux sont réussis !':!first?'Meilleur score • '+scores[current]+' / 3 ★':current===9?'La Banquise est débloquée !':'Niveau '+(current+2)+' débloqué !'):missed.includes(star)?'L’étoile doit rester visible !':remaining<=0?'Temps écoulé !':missed.length===1?'Un ami dépasse encore.':missed.length+' amis sont visibles.';
 panel('<h2>'+(win?'Ni vu, ni connu !':missed.includes(star)?'Étoile cachée !':'Repéré !')+'</h2><img alt="Photo du monstre" src="'+url+'">'+
 (win?'<div class="stars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div>':'')+'<p>'+text+'</p>'+
 '<button id="back" aria-label="Niveaux"><svg><use href="#grid"/></svg></button><button class="main" id="next">'+(win?last?'Mes étoiles':current===9?'La Banquise':'Niveau suivant':'Réessayer')+'</button>');
 if(win && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(let i=0;i<22;i++){
   const bit=document.createElement('span'),side=i%2?1:-1;
   bit.className='confetti';
   bit.style.backgroundColor=['#ff6c47','#ffd338','#84ed9a','#ae93ff','#57dafe'][i%5];
   $('panel').appendChild(bit);
   const rise=70+Math.random()*180,spread=side*(70+Math.random()*120);
   const animation=bit.animate([
    {transform:'translate(0,0)',opacity:0},
    {transform:'translate('+spread*.6+'px,-'+rise+'px) rotate(195deg)',opacity:1,offset:.36},
    {transform:'translate('+spread+'px,225px) rotate(570deg)',opacity:0}
   ],{duration:900+Math.random()*600,easing:'ease-out'});
   animation.onfinish=()=>bit.remove()
  }
 }
 $('back').onclick=()=>menu(false);
 $('next').onclick=()=>win&&last?menu(false):load(current+(win?1:0))
 },420)
}
function menu(resume=true,world=Math.floor(current/10)){
 if(drag||mode==='loading')return;
 mode='menu';
 const offset=world*10,locked=offset>scores.length;
 const total=scores.reduce((a,b)=>a+b,0);
 const points=[[43,275],[144,281],[253,265],[231,190],[126,204],[42,165],[65,87],[151,119],[252,95],[183,35]];
 const path='M'+points.map(pt=>pt.join(' ')).join(' L');
 const lock='<svg viewBox="0 0 32 32"><rect x="6" y="14" width="20" height="15" rx="4"/><path d="M10 15V10A6 6 0 0 1 22 10V15" fill="none" stroke="currentColor" stroke-width="4"/></svg>';
 const buttons=points.map(([x,y],i)=>{
  const n=offset+i,disabled=n>scores.length;
  const label=disabled?'verrouillé':(scores[n]||0)+' étoiles';
  const face=disabled?('<span class="locked">'+(n+1)+lock+'</span>'):(n+1)+'<small>'+'★'.repeat(scores[n]||0)+'</small>';
  return '<button aria-label="Niveau '+(n+1)+' • '+label+'" data-n="'+n+'" '+(disabled?'disabled':'')+' style="left:'+x+'px;top:'+y+'px" class="tile '+(n===current?'current':'')+'">'+face+'</button>'
 }).join('');
 const tabs=worlds.map((title,i)=>'<button data-world="'+i+'" aria-pressed="'+(i===world)+'">'+title+'</button>').join('');
 const legend=locked?'Termine le niveau 10 pour entrer.':world?'Sur la glace, suis les rails et laisse l’étoile dorée visible.':'Cache les amis avant le flash. Pour 3 étoiles, respecte le nombre de gestes sans indice.';
 panel('<button class="toExpert" id="toExpert">Jouer aux défis</button><div class="summary">'+scores.length+' / 20 niveaux réussis　'+total+' / 60 ★</div>'+
  '<div class="tabs">'+tabs+'</div><div class="map '+(world?'winter':'')+'">'+
  '<svg class="route" viewBox="0 0 296 320"><path d="'+path+'" stroke="#72493266" stroke-width="16"/><path d="'+path+'" stroke="#fff3ba" stroke-width="10"/><path d="'+path+'" stroke="#e5a152" stroke-dasharray="3 8" stroke-width="3"/></svg>'+
  '<div class="mascot"></div>'+buttons+'</div><div class="legend">'+legend+'</div>'+
  '<button class="wide" id="zen">Chrono '+(zen?'désactivé':'activé')+'</button><button class="main" id="close">'+(resume?'Reprendre':'Jouer')+'</button>');
 $('toExpert').onclick=()=>expert.start();
 document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>load(+b.dataset.n));
 document.querySelectorAll('[data-world]').forEach(b=>b.onclick=()=>menu(resume,+b.dataset.world));
 $('zen').onclick=()=>{zen=!zen;save('zen',zen);updateClock();menu(resume,world)};
 $('close').onclick=()=>{if(!resume)return load(Math.min(scores.length,levels.length-1));mode='play';$('overlay').hidden=true}
}
$('photo').onpointerup=e=>{if(e.pointerType==='touch'&&e.isPrimary&&!drag&&document.elementFromPoint(e.clientX,e.clientY)===$('photo'))shoot()};
$('photo').onclick=()=>{if(!drag)shoot()};
$('levels').onclick=()=>{if(mode==='play')menu();else if(mode==='expert')expert.menu()};
$('again').onclick=()=>{if(mode==='play'&&!drag)load(current)};
Promise.all(['garden','snow','penguin','ice','star','snap','rabbit','fox','chick','rock','log','bush'].map(name=>new Promise((resolve,reject)=>{
 const img=new Image();art[name]=img;img.onload=resolve;img.onerror=reject;img.src='art/'+name+'.svg'
}))).then(()=>{if(read('mode','expert')==='classic')load(Math.min(scores.length,levels.length-1));else expert.start();tick(performance.now())}).catch(()=>tip('Chargement impossible. Actualise la page.'));
