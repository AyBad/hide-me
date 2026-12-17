"use strict";
const expert=(()=>{
 // A swipe on the board can suppress the following synthetic mouse click in Chromium.
 document.addEventListener('touchend',e=>{
  if(!document.getElementById('stage').classList.contains('expert')||e.touches.length||!e.cancelable)return;
  const control=e.target.closest('button');
  if(!control||control.closest('#rink')||control.disabled)return;
  const touch=e.changedTouches[0];
  if(!control.contains(document.elementFromPoint(touch.clientX,touch.clientY)))return;
  e.preventDefault();
  control.click()
 },{passive:false});
 const step=72, arrows=['↑','→','↓','←'], keyDir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
 const groupNames=['Rusé','Difficile','Expert'];
 const place=(node,i)=>{node.style.transform='translate('+(i%5*step)+'px,'+Math.floor(i/5)*step+'px)'};
 let puzzle,index,blocks,records,stack,limit,selected,gesture,usedHint,tiles,targets;
 function unlocked(n){return n%5===0||records[n-1]>0}
 function start(n){
  records=read('challenges',{});
  if(n===undefined)n=read('latestChallenge',0);
  if(!challenges[n]||!unlocked(n))n=0;
  index=n;puzzle=challenges[n];limit=puzzle.par+(n<5?2:n<10?1:0);
  mode='expert';drag=null;started=false;gesture=null;selected=-1;usedHint=false;stack=[];
  save('mode','expert');save('latestChallenge',index);
  $('stage').classList.add('polar','expert');
  $('title').textContent='Défi '+(n+1);
  $('challenge').hidden=false;$('overlay').hidden=true;
  const rink=$('rink');rink.replaceChildren();
  blocks=[...puzzle.start];
  for(let i=0;i<25;i++){
   const box=document.createElement('div');
   box.className='square'+(puzzle.walls.includes(i)?' wall':'');
   place(box,i);rink.appendChild(box)
  }
  targets=puzzle.goals.map((i,j)=>{
   const animal=document.createElement('div');
   const name=['penguin','fox','chick','rabbit','penguin'][(j+n)%5];
   animal.className='animal';
   animal.style.backgroundImage='url(art/'+name+'.svg)';
   place(animal,i);rink.appendChild(animal);
   return animal
  });
  tiles=blocks.map((i,j)=>{
   const block=document.createElement('button');
   block.className='cube';block.dataset.cube=j;
   block.onkeydown=e=>{
    if(mode!=='expert'||gesture)return;
    const d=keyDir.indexOf(e.key);
    if(d>=0){e.preventDefault();move(j,d)}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();select(j)}
   };
   place(block,i);rink.appendChild(block);
   return block
  });
  rink.onpointerdown=down;rink.onpointermove=track;
  rink.onpointerup=release;rink.onpointercancel=()=>{gesture=null};
  $('restart').onclick=()=>{if(mode==='expert'&&!gesture)start(index)};
  $('clue').onclick=rules;
  $('undo').onclick=undo;
  paint();
  say('Couvre les animaux avec la glace.', 'Elle glisse jusqu’au prochain obstacle.')
 }
 function say(title,detail=''){
  $('mission').replaceChildren(document.createTextNode(title));
  if(detail){
   const line=document.createElement('small');line.textContent=detail;$('mission').appendChild(line)
  }
 }
 function paint(){
  const hidden=blocks.filter(i=>puzzle.goals.includes(i)).length,left=limit-stack.length;
  $('remaining').textContent=left+' coup'+(left>1?'s':'')+' restant'+(left>1?'s':'');
  $('remaining').classList.toggle('danger',left<=2);
  $('hiddenCount').textContent=hidden+' / '+blocks.length+' cachés';
  $('undo').disabled=!stack.length;
  targets.forEach((el,k)=>el.classList.toggle('covered',blocks.includes(puzzle.goals[k])));
  tiles.forEach((el,k)=>{
   const i=blocks[k];
   place(el,i);el.classList.toggle('occupied',puzzle.goals.includes(i));
   el.setAttribute('aria-label','Glace '+(k+1)+', ligne '+(1+Math.floor(i/5))+', colonne '+(1+i%5))
  });
  return hidden===blocks.length
 }
 function clearMarks(){
  $('rink').querySelectorAll('.mark').forEach(el=>el.remove());
  tiles.forEach(t=>t.classList.remove('selected'));selected=-1
 }
 function endCell(k,d){
  return slideRules.stop(slideRules.mask(blocks)|slideRules.mask(puzzle.walls),blocks[k],d)
 }
 function select(k,only=-1){
  clearMarks();selected=k;tiles[k].classList.add('selected');
  let possible=0;
  for(let d=0;d<4;d++){
   if(only>=0&&d!==only)continue;
   const dest=endCell(k,d);if(dest===blocks[k])continue;
   const mark=document.createElement('div');mark.className='mark';mark.dataset.dir=d;
   mark.textContent=arrows[d];place(mark,dest);$('rink').appendChild(mark);possible++
  }
  if(!possible)say('Ce bloc est coincé.','Déplace d’abord un bloc voisin.');
  else say(only>=0?'Voici un coup possible.':'Choisis une direction.', 'Glisse le bloc ou touche une flèche.')
 }
 function direction(e){
  const x=e.clientX-gesture.x,y=e.clientY-gesture.y;
  if(Math.hypot(x,y)<10)return -1;
  return Math.abs(x)>Math.abs(y)?(x>0?1:3):(y>0?2:0)
 }
 function down(e){
  if(mode!=='expert'||gesture||!e.isPrimary)return;
  const {cube,dir}=e.target.dataset;
  if(dir!==undefined&&selected!==-1){move(selected,+dir);return}
  if(cube===undefined){clearMarks();say('Choisis un bloc de glace.','Les rochers et les autres blocs le freinent.');return}
  $('rink').setPointerCapture(e.pointerId);
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,k:+cube,d:-1};
  select(+cube)
 }
 function track(e){
  if(!gesture||gesture.id!==e.pointerId)return;
  const d=direction(e);
  if(d===gesture.d)return;gesture.d=d;
  $('rink').querySelectorAll('.mark').forEach(m=>m.classList.toggle('aim',Number(m.dataset.dir)===d))
 }
 function release(e){
  if(!gesture||gesture.id!==e.pointerId)return;
  const {k}=gesture,d=direction(e);gesture=null;
  if(d!==-1)move(k,d)
 }
 function move(k,d){
  const dest=endCell(k,d);
  if(dest===blocks[k]){say('Passage bloqué !','Aucun coup perdu.');sound(180);return}
  clearMarks();stack.push([...blocks]);blocks[k]=dest;
  const won=paint();
  sound(puzzle.goals.includes(dest)?720:380);
  if(won||stack.length===limit){
   mode='result';
   say(won?'Tous cachés !':'Plus de coups !');
   setTimeout(()=>finish(won),280)
  }else{
   const next=limit-stack.length;
   say(next===1?'Dernier coup !':'Cache tous les animaux.',usedHint?'Indice utilisé • 1 étoile maximum':'★★★ en '+puzzle.par+' coups sans indice')
  }
 }
 function undo(){
  if(!stack.length||gesture||mode!=='expert')return;
  clearMarks();blocks=stack.pop();paint();sound(300);
  say('Coup annulé.','Essaie un autre chemin.')
 }
 function back(){
  $('overlay').hidden=true;mode='expert'
 }
 function finish(won){
  const stars=usedHint?1:stack.length===puzzle.par?3:2;
  const last=index===challenges.length-1;
  if(won){
   records[index]=Math.max(stars,records[index]||0);
   save('challenges',records);
   save('latestChallenge',last?index:index+1)
  }
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(motion)$('flash').animate([{opacity:.95},{opacity:0}],{duration:380});
  sound(...(won?[523,659,784,1047]:[349,247,165]));
  panel('<h2>'+(won?'Tous cachés !':'À découvert !')+'</h2>'+
   (won?'<div class="stars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div><p>'+stack.length+' coups • minimum '+puzzle.par+'</p>':
    '<p>Tu as utilisé tes '+limit+' coups.<br>Il reste des animaux visibles.</p>')+
   '<button class="main" id="next">'+(won?(last?'Mes défis':'Défi suivant'):'Annuler le coup')+'</button>'+
   '<button class="wide" id="retry">Recommencer</button><button class="wide" id="all">Tous les défis</button>');
  $('next').onclick=()=>{if(!won){back();undo()}else if(last)menu(false);else start(index+1)};
  $('retry').onclick=()=>start(index);$('all').onclick=()=>menu(false)
 }
 function rules(){
  if(mode!=='expert'||gesture)return;
  mode='rules';clearMarks();
  panel('<h2>Sur la glace</h2><p>Glisse chaque bloc en ligne droite. Il traverse les animaux et s’arrête devant un rocher, un bloc ou le bord.</p>'+
   '<p>Utilise un bloc comme frein pour en placer un autre. Cache tous les animaux en '+limit+' coups maximum.</p>'+
   '<p>★★★ en '+puzzle.par+' coups sans indice.</p>'+
   (usedHint?'<p>Indice déjà utilisé.</p>':'<button id="hint" class="wide">Un indice • score limité à 1 ★</button>')+
   '<button class="main" id="resume">Reprendre</button>');
  $('resume').onclick=back;
  if(!usedHint)$('hint').onclick=()=>{
   const path=slideRules.route(puzzle,blocks,limit-stack.length);
   back();
   if(!path){say('Plus de solution en si peu de coups.','Annule un coup. Ton indice reste disponible.');return}
   usedHint=true;select(blocks.indexOf(path[0].from),path[0].dir)
  }
 }
 function menu(resume=true){
  if(gesture)return;
  mode='challengeMenu';
  const total=Object.values(records).reduce((a,b)=>a+b,0);
  let rows='';
  for(let i=0;i<15;i++){
   if(i%5===0)rows+='<div class="tier">'+groupNames[i/5]+' · '+challenges[i].start.length+' blocs</div>';
   const locked=!unlocked(i);
   rows+='<button class="levelKey '+(i===index?'current':'')+'" data-index="'+i+'" '+(locked?'disabled':'')+'>'+(i+1)+'<small>'+(locked?'–':'★'.repeat(records[i]||0))+'</small></button>'
  }
  panel('<h2>Défis de glace</h2><div class="summary">'+Object.keys(records).length+' / 15 réussis　'+total+' / 45 ★</div>'+
   '<div class="challengeList">'+rows+'</div><p>Commence une série au choix.</p>'+
   '<button class="main" id="resume">'+(resume?'Reprendre':'Rejouer')+'</button>'+
   '<button class="wide" id="classic">Mode classique • 20 niveaux</button>');
  document.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>start(+b.dataset.index));
  $('classic').onclick=()=>load(Math.min(scores.length,levels.length-1));
  $('resume').onclick=()=>resume?back():start(index)
 }
 return {start,menu}
})();
