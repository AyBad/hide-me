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
 ['Cache toute la bande !',[chick(69,70,56),chick(69,138,56),fox(343,86,74),rabbit(202,249,85),chick(347,229,55)],[rock(71,263,116,347,228),bush(194,88,143,202,249),log(280,164,168,69,104,1),rock(346,300,135,343,84)]]
];
let current,animals,pieces,drag,mode='loading',time,started,moves,used,clock,remaining;
function piece([name,x,y,w,a,b,t=0]){
 const img=art[name],h=Math.round(w*img.height/img.width);
 return {name,x,y,w,h,img,a,b,t,turn:0};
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
 animals.forEach(p=>drawPiece(ctx,p));
 pieces.forEach(p=>drawPiece(ctx,p));
}
// Check the silhouettes separately from ground shadows, allowing subpixel antialiasing.
const mask=document.createElement('canvas');mask.width=W;mask.height=H;
const mc=mask.getContext('2d',{willReadFrequently:true});
function spotted(){
 return animals.filter(a=>{
  mc.clearRect(0,0,W,H);drawPiece(mc,a,false);
  mc.globalCompositeOperation='destination-out';pieces.forEach(p=>drawPiece(mc,p,false));mc.globalCompositeOperation='source-over';
  const data=mc.getImageData(0,0,W,H).data;
  for(let i=3;i<data.length;i+=4)if(data[i]>128)return true;
  return false
 });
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
 current=n;mode='play';drag=null;started=used=false;moves=0;
 animals=levels[n][1].map(piece);pieces=levels[n][2].map(piece);
 remaining=time=n<4?20:30;updateClock();
 $('title').textContent='Niveau '+(n+1);tip(levels[n][0]);
 $('overlay').hidden=true;$('guide').style.display='none';
 render();if(n===0)arrow(pieces[0])
}
function arrow(p){
 const dx=p.a-p.x,dy=p.b-p.y,d=Math.hypot(dx,dy);
 if(d<30)return;
 const x=p.x+dx*.17,y=p.y+dy*.17,ax=p.a-dx*.15,ay=p.b-dy*.15;
 const cx=(x+ax)/2,cy=Math.max(16,(y+ay)/2-128);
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
 p.x=Math.round(Math.max(a,Math.min(W-a,p.x)));p.y=Math.round(Math.max(b,Math.min(H-b,p.y)))
}
board.onpointerdown=e=>{
 if(mode!=='play'||drag||!e.isPrimary)return;
 const q=here(e);
 const p=pieces.slice().reverse().find(p=>Math.abs(p.x-q.x)<(p.turn?p.h:p.w)/2+4&&Math.abs(p.y-q.y)<(p.turn?p.w:p.h)/2+4);
 if(!p){tip('Déplace une cachette sur les amis');return}
 board.setPointerCapture(e.pointerId);pieces.splice(pieces.indexOf(p),1);pieces.push(p);
 drag={p,q,x:p.x,y:p.y,id:e.pointerId};started=true;$('guide').style.display='none';sound(330);render()
};
board.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const {p,q,x,y}=drag,u=here(e);
 p.x=x+u.x-q.x;p.y=y+u.y-q.y;clamp(p);render()
};
board.onpointerup=board.onpointercancel=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const {p,x,y}=drag;drag=null;
 const click=Math.hypot(p.x-x,p.y-y)<7;
 if(click&&p.name==='log'){p.turn=1-p.turn;clamp(p)}
 if(!click||p.name==='log')moves++;
 if(Math.hypot(p.x-p.a,p.y-p.b)<20&&p.t===p.turn){p.x=p.a;p.y=p.b}
 clamp(p);render();const left=spotted().length;
 if(!left){tip('Bien caché ! Prends la photo');sound(620,880)}
 else{tip(p.name==='log'?'Touche la bûche pour la tourner':left===1?'Un ami est encore visible !':left+' amis encore visibles');sound(400)}
};
$('help').onclick=()=>{
 if(mode!=='play'||drag)return;
 if(!spotted().length){tip('Tout est prêt pour la photo !');return}
 used=true;const p=pieces.find(p=>p.turn!==p.t||Math.hypot(p.x-p.a,p.y-p.b)>4);
 if(!p)return;
 if(p.turn!==p.t){tip('Touche la bûche pour la tourner')}
 else {tip('Suis la flèche');arrow(p)}
 sound(750,900)
};
function panel(html){
 $('panel').innerHTML=html;$('overlay').hidden=false
}
function snapshot(missed){
 const pic=document.createElement('canvas');pic.width=840;pic.height=720;
 const c=pic.getContext('2d');c.scale(2,2);
 c.drawImage(art.garden,220,464,W,H,0,0,W,H);
 c.drawImage(board,0,0,W,H);
 for(const a of missed){c.strokeStyle='#ff4941';c.lineWidth=5;c.setLineDash([12,5]);c.beginPath();c.ellipse(a.x,a.y,a.w*.56,a.h*.56,0,0,7);c.stroke()}
 return pic.toDataURL()
}
function shoot(){
 if(mode!=='play')return;
 mode='photo';drag=null;$('guide').style.display='none';
 const missed=spotted(),win=!missed.length,last=current===levels.length-1;
 const par=pieces.reduce((s,p)=>s+1+p.t,0),stars=used?1:moves<=par?3:2;
 if(win){scores[current]=Math.max(scores[current]||0,stars);save('stars',scores)}
 $('flash').animate([{opacity:1},{opacity:0}],{duration:420});sound(1400,175);
 const url=snapshot(missed);
 setTimeout(()=>{
 sound(...(win?[523,659,784,1047]:[349,247,165]));
 const text=win?last?'Bravo, les 10 niveaux sont réussis !':'Niveau '+(current+2)+' débloqué !':remaining<=0?'Temps écoulé !':missed.length===1?'Un ami dépasse encore.':missed.length+' amis sont visibles.';
 panel('<h2>'+(win?'Ni vu, ni connu !':'Repéré !')+'</h2><img alt="Photo du monstre" src="'+url+'">'+
 (win?'<div class="stars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div>':'')+'<p>'+text+'</p>'+
 '<button id="back" aria-label="Niveaux"><svg><use href="#grid"/></svg></button><button class="main" id="next">'+(win?last?'Mes étoiles':'Niveau suivant':'Réessayer')+'</button>');
 $('back').onclick=()=>menu(false);
 $('next').onclick=()=>win&&last?menu(false):load(current+(win?1:0))
 },420)
}
function menu(resume=true){
 if(drag||mode==='loading')return;mode='menu';
 panel('<h2>Hide Me !</h2><p>La clairière • '+scores.reduce((a,b)=>a+b,0)+' / 30 ★</p><div>'+levels.map((_,n)=>'<button data-n="'+n+'" '+(n>scores.length?'disabled':'')+' class="tile '+(n===current?'current':'')+'">'+(n>scores.length?'<svg viewBox="0 0 32 32"><rect x="6" y="14" width="20" height="15" rx="4"/><path d="M10 15V10A6 6 0 0 1 22 10V15" fill="none" stroke="currentColor" stroke-width="4"/></svg>':(n+1)+'<small>'+'★'.repeat(scores[n]||0)+'</small>')+'</button>').join('')+'</div><p>Cache tous les amis avant le flash. Pour 3 étoiles, joue sans indice en un geste par objet et par rotation.</p><button class="wide" id="zen">Chrono '+(zen?'désactivé':'activé')+'</button><button class="main" id="close">'+(resume?'Reprendre':'Jouer')+'</button>');
 document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>load(+b.dataset.n));
 $('zen').onclick=()=>{zen=!zen;save('zen',zen);updateClock();menu(resume)};
 $('close').onclick=()=>{if(!resume)return load(Math.min(scores.length,levels.length-1));mode='play';$('overlay').hidden=true}
}
$('photo').onpointerup=e=>{if(e.pointerType==='touch'&&e.isPrimary&&!drag&&document.elementFromPoint(e.clientX,e.clientY)===$('photo'))shoot()};
$('photo').onclick=()=>{if(!drag)shoot()};
$('levels').onclick=()=>{if(mode==='play')menu()};
$('again').onclick=()=>{if(mode==='play'&&!drag)load(current)};
Promise.all(['garden','snap','rabbit','fox','chick','rock','log','bush'].map(name=>new Promise((resolve,reject)=>{
 const img=new Image();art[name]=img;img.onload=resolve;img.onerror=reject;img.src='art/'+name+'.svg'
}))).then(()=>{load(Math.min(scores.length,levels.length-1));tick(performance.now())}).catch(()=>tip('Chargement impossible. Actualise la page.'));
