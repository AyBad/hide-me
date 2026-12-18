"use strict";
const expert=(()=>{
 // A swipe on the board can suppress the following synthetic mouse click in Chromium.
 document.addEventListener('touchend',e=>{
  if(e.touches.length||!e.cancelable)return;
  const control=e.target.closest('button');
  if(!control||control.closest('#rink,#road')||control.disabled)return;
  const touch=e.changedTouches[0];
  if(!control.contains(document.elementFromPoint(touch.clientX,touch.clientY)))return;
  e.preventDefault();
  control.click()
 },{passive:false});
 const step=72, arrows=['↑','→','↓','←'], keyDir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];

 const place=(node,i)=>{node.style.transform='translate('+(i%5*step)+'px,'+Math.floor(i/5)*step+'px)'};
 let puzzle,index,blocks,moves,limit,selected,gesture,usedHint,tiles,targets,bonus,guide;
 function start(n,run=null){
  if(!unlocked(n))return;
  refresh();
  if(!profile.lives){showMap();livesPanel();return}
  index=n;puzzle=challenges[n];bonus=run?.bonus||false;
  limit=puzzle.par+(n<10?2:n<20?1:0)+Number(bonus);
  mode='expert';gesture=null;selected=-1;usedHint=run?.usedHint||false;
  moves=run?.moves||0;guide=run?.guide||[];
  gloups.reset();closePanel();$('stage').classList.remove('ended','mapping');
  $('title').textContent='Niveau '+(n+1);
  $('world').hidden=true;$('challenge').hidden=false;enterZone(n);
  const rink=$('rink');rink.replaceChildren();
  blocks=[...(run?.blocks||puzzle.start)];
  for(let i=0;i<25;i++){
   const box=document.createElement('div');
   box.className='square'+(puzzle.walls.includes(i)?' wall':'');
   place(box,i);rink.appendChild(box)
  }
  targets=puzzle.goals.map((i,j)=>{
   const animal=document.createElement('div');
   const name=['penguin','fox','chick','rabbit','penguin'][(j+n)%5];
   animal.className='animal';
   animal.dataset.cell=i;
   const sprite=document.createElement('img');
   sprite.alt='';sprite.src='art/'+name+'.svg';
   animal.appendChild(sprite);
   place(animal,i);rink.appendChild(animal);
   return animal
  });
  tiles=blocks.map((i,j)=>{
   const block=document.createElement('button');
   block.className='cube';block.dataset.cube=j;
   block.onkeydown=e=>{
    if(!playing())return;
    const d=keyDir.indexOf(e.key);
    if(d>=0){e.preventDefault();move(j,d)}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();select(j)}
   };
   place(block,i);rink.appendChild(block);
   return block
  });
  rink.onpointerdown=down;rink.onpointermove=track;
  rink.onpointerup=release;rink.onpointercancel=()=>{gesture=null};
  $('restart').onclick=()=>leave(true);
  $('clue').onclick=hint;
  $('help').onclick=rules;
  $('bonus').onclick=()=>{
   if(!playing())return;
   if(!earned(5)){info('Coup bonus','Termine le niveau 5 pour gagner un coup supplémentaire par partie.');return}
   if(bonus)return;
   bonus=true;limit++;paint();checkpoint();sound(630,780);say('Un coup en plus !','Deux étoiles maximum avec le bonus.')
  };
  paint();
  if(guide.length)showStep();
  else if(run)say('Partie reprise.',moves+' coups déjà joués.');
  else if(!n)say('Cache le manchot !','Glisse le glaçon vers la droite sur le manchot.');
  else if(n===1)say('Rejoins le renard !','La glace s’arrête au bord de la grille.');
  else say('Cache les animaux avant le festin !', 'Les rochers et les autres blocs freinent la glace.')
 }
 function playing(){return mode==='expert'&&!gesture&&$('overlay').hidden}
 function checkpoint(){
  profile.run={index,blocks,moves,bonus,usedHint,guide};
  persist()
 }
 function say(title,detail=''){
  $('mission').replaceChildren(document.createTextNode(title));
  if(detail){
   const line=document.createElement('small');line.textContent=detail;$('mission').appendChild(line)
  }
 }
 function paint(){
  const hidden=blocks.filter(i=>puzzle.goals.includes(i)).length,left=limit-moves;
  gloups.expect(left);
  $('rink').classList.toggle('danger',left>0&&left<=2);
  $('remaining').textContent=left+' coup'+(left>1?'s':'')+' restant'+(left>1?'s':'');
  $('remaining').classList.toggle('danger',left<=2);
  $('hiddenCount').textContent=hidden+' / '+blocks.length+(blocks.length===1?' caché':' cachés');
  $('bonus').classList.toggle('sealed',!earned(5));
  $('bonus').disabled=bonus;
  $('bonus').textContent=bonus?'✓':'+1';
  targets.forEach((el,k)=>el.classList.toggle('covered',blocks.includes(puzzle.goals[k])));
  tiles.forEach((el,k)=>{
   const i=blocks[k];
   place(el,i);el.classList.toggle('occupied',puzzle.goals.includes(i));
   el.setAttribute('aria-label','Glace '+(k+1)+', ligne '+(1+Math.floor(i/5))+', colonne '+(1+i%5))
  });
  return hidden===blocks.length
 }
 function clearMarks(){
  $('rink').querySelectorAll('.mark,.trail').forEach(el=>el.remove());
  tiles.forEach(t=>t.classList.remove('selected'));selected=-1
 }
 function endCell(k,d){
  return slideRules.stop(slideRules.mask(blocks)|slideRules.mask(puzzle.walls),blocks[k],d)
 }
 function select(k,only=-1){
  clearMarks();gloups.watch(blocks[k]);selected=k;tiles[k].classList.add('selected');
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
  if(!playing()||!e.isPrimary)return;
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
  if(guide.length&&guide[0].from===blocks[k]&&guide[0].dir===d)guide.shift();
  else guide=[];
  clearMarks();moves++;blocks[k]=dest;gloups.watch(dest);
  const won=paint();
  sound(puzzle.goals.includes(dest)?720:380);
  if(won||moves===limit){
   mode='result';
   const stars=usedHint?1:moves===puzzle.par&&!bonus?3:2;
   const perfect=won&&stars===3&&worldStars(Math.floor(index/10))-(profile.records[index]||0)===27&&profile.records[index]!==3;
   let note='';
   if(won)note=award(index,stars);
   else loseLife();
   say(won?'Tous cachés !':'Gloups passe à table !');
   setTimeout(()=>finish(won,stars,note,perfect),220)
  }else{
   checkpoint();
   if(guide.length){showStep();return}
   say(limit-moves===1?'Dernier coup avant le festin !':'Cache tous les animaux.',
    usedHint?'Indice utilisé · 1 étoile maximum':bonus?'Bonus utilisé · 2 étoiles maximum':'★★★ en '+puzzle.par+' coups sans indice')
  }
 }
 function showStep(){
  const {from,to,dir}=guide[0];
  select(blocks.indexOf(from),dir);
  const mark=$('rink').querySelector('.mark');mark.classList.add('guided');
  const trail=document.createElement('div');trail.className='trail';
  trail.style.left=42+from%5*step+'px';trail.style.top=42+Math.floor(from/5)*step+'px';
  trail.style.width=step*Math.abs(to-from)/(dir%2?1:5)+'px';
  trail.style.transform='rotate('+(dir-1)*90+'deg)';$('rink').append(trail);
  say('Glisse '+['vers le haut','à droite','vers le bas','à gauche'][dir]+' '+arrows[dir],
   guide.length>1?'Touche la flèche pour voir le coup suivant.':'Touche la flèche ou glisse le bloc éclairé.')
 }
 function hint(){
  if(!playing())return;
  if(guide.length){showStep();return}
  if(!profile.hints){info('Plus d’indices','Réussis un nouveau niveau pour gagner un indice. Tu peux en garder trois.');return}
  const path=slideRules.route(puzzle,blocks,limit-moves);
  if(!path?.length){say('Plus assez de coups pour gagner.','Ton indice est conservé.');return}
  guide=path.slice(0,2);profile.hints--;usedHint=true;
  checkpoint();refresh();showStep();sound(550,830)
 }
 function leave(restart){
  if(!playing())return;
  const exit=()=>{
   if(moves)loseLife();
   else{profile.run=null;persist()}
   if(restart)start(index);else showMap()
  };
  if(!moves){exit();return}
  panel('<h2>'+(restart?'Recommencer ?':'Retour à la carte ?')+'</h2><p>Tu perdras une vie en quittant ce niveau.</p><button class="main" id="resume">Continuer</button><button class="wide" id="leave">'+(restart?'Recommencer':'Quitter')+' · −1 vie</button>');
  $('resume').onclick=closePanel;$('leave').onclick=exit
 }
 async function finish(won,stars,note,perfect){
  const exposed=targets.filter((el,i)=>!blocks.includes(puzzle.goals[i]));
  try{
   if(won)await gloups.sad();
   else await gloups.feast(exposed)
  }catch{
   // A cancelled animation must never leave the game locked.
   gloups.reset();
   if(!won)exposed.forEach(el=>el.classList.add('eaten'))
  }
  $('stage').classList.add('ended');
  sound(...(won?[523,659,784,1047]:[349,247,165]));
  const report=exposed.length===1?'Gloups a avalé le dernier animal visible.':'Gloups a avalé les '+exposed.length+' animaux restés visibles.';
  const next=won&&index<challenges.length-1&&unlocked(index+1);
  panel('<h2>'+(perfect?'Monde parfait !':won?'Tous cachés !':'Gloups a gagné !')+'</h2>'+
   (won?'<div class="stars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div><p>'+moves+' coup'+(moves>1?'s':'')+' · minimum '+puzzle.par+'</p>'+ (note?'<p class="prize">'+note+'</p>':''):
    '<p>'+report+'</p><p class="prize">−1 vie · '+profile.lives+(profile.lives>1?' restantes':' restante')+'</p>')+
   '<button class="main" id="next">'+(won?(next?'Niveau suivant':'Carte'):profile.lives?'Réessayer':'Vies')+'</button>'+
   (won?'<button class="wide" id="retry">Rejouer</button>':'')+
   (!won||next?'<button class="wide" id="all">Carte</button>':''));
  if(won)burst($('panel'),172,78);
  if(perfect){
   burst($('panel'),27,125);burst($('panel'),318,125)
  }
  $('next').onclick=()=>{if(!won)start(index);else if(next)start(index+1);else showMap()};
  if($('retry'))$('retry').onclick=()=>start(index);
  if($('all'))$('all').onclick=showMap
 }
 function rules(){
  if(!playing())return;
  info('Sur la glace','Glisse les glaçons pour couvrir tous les animaux. Un bloc s’arrête au bord, devant un rocher ou un autre bloc.<br><br>Une défaite ou un abandon après un coup coûte une vie.<br><br>★★★ en '+puzzle.par+' coup'+(puzzle.par>1?'s':'')+' sans aide. Un bonus limite le score à deux étoiles. Un indice montre jusqu’à deux coups et limite le score à une étoile.')
 }
 return {start,leave}
})();
