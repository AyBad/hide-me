"use strict";
const expert=(()=>{
 // A swipe on the board can suppress the following synthetic mouse click in Chromium.
 document.addEventListener('touchend',e=>{
  if(e.touches.length||!e.cancelable)return;
  const control=e.target.closest('button');
  if(!control||control.closest('#rink,#road,.shelf')||control.disabled)return;
  const touch=e.changedTouches[0];
  if(!control.contains(document.elementFromPoint(touch.clientX,touch.clientY)))return;
  e.preventDefault();
  control.click()
 },{passive:false});
 const step=72, arrows=['↑','→','↓','←'], keyDir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];

 const place=(node,i)=>{node.style.transform='translate('+(i%5*step)+'px,'+Math.floor(i/5)*step+'px)'};
 let terrain,flags,features,used,classic,prior,aimHammer,safe;
 let puzzle,index,blocks,moves,limit,selected,gesture,usedHint,tiles,targets,bonus,guide;
 function start(n,run=null){
  if(!unlocked(n))return;
  refresh();
  if(!profile.lives&&!freeLife()&&!run){showMap(false,true);livesPanel();return}
  index=n;used=run?.used||{};aimHammer=false;safe=run?.safe??freeLife();
  classic=!!(run&&!run.modern&&originals.has(n));
  prior=!!(run&&!run.v9&&priorBoards.has(n));
  const base=prior?priorBoards.get(n):classic?originals.get(n):challenges[n];
  puzzle={...base,walls:base.walls.filter(i=>i!==used.hammer),fixed:used.freeze};
  bonus=run?.bonus||false;
  terrain=slideRules.terrain(puzzle);flags=run?.flags||0;
  limit=moveLimit(n,puzzle)+Number(bonus)+(used.bolt?2:0);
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
   box.dataset.rock=i;place(box,i);rink.appendChild(box)
  }
  features=[];
  rink.classList.remove('breaking');
  function item(i,type,bit=0){
   if(i==null)return;
   const el=document.createElement('div');el.className='feature '+type;
   el.setAttribute('aria-label',({crate:'Caisse',gum:'Miel',key:'Clé',gate:'Porte',port:'Portail'})[type]||lessons[type]?.[0]||type);
   el.dataset.cell=i;place(el,i);rink.append(el);
   features.push({el,bit})
  }
  puzzle.crates?.forEach((i,j)=>item(i,'crate',1<<j));
  puzzle.gum?.forEach(i=>item(i,'gum'));
  puzzle.port?.forEach(i=>item(i,'port'));
  item(puzzle.key,'key',8);item(puzzle.gate,'gate',8);
  if(puzzle.kind){
   const {cell,kind}=puzzle;
   item(cell,kind);
   if(cell!=null)features.at(-1).el.textContent=({arrow:arrows[puzzle.turn],bomb:'✹',magnet:'∪',thin:'ϟ',runner:'↔'})[kind]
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
  $('bag').onclick=inventory;
  $('restart').onclick=()=>leave(true);
  $('clue').onclick=hint;
  $('help').onclick=rules;
  $('bonus').onclick=()=>{
   if(!playing())return;
   if(!profile.bonuses){info('Coup bonus','Récupère un coup bonus dans le coffre chaque jour ou réussis un nouveau niveau qui se termine par 0 ou 5.');return}
   if(bonus)return;
   profile.bonuses--;bonus=true;limit++;paint();checkpoint();sound(630,780);say('Un coup en plus !','Deux étoiles maximum avec le bonus.')
  };
  paint();
  if(guide.length)showStep();
  else if(run)say('Partie reprise.',moves+' coups déjà joués.');
  else if(features.length||puzzle.kind)say(...lesson());
  else if(!n)say('Cache le manchot !','Glisse le glaçon vers la droite sur le manchot.');
  else if(n===1)say('Rejoins le renard !','La glace s’arrête au bord de la grille.');
  else say('Cache les animaux avant le festin !', 'Les rochers et les autres blocs freinent la glace.')
 }
 const lessons={
  thin:['Glace fragile','Après ton passage, la glace devient un trou.'],
  bomb:['Fais exploser la bombe !','Elle détruit les rochers qui la touchent.'],
  arrow:['Suis la flèche','Elle dévie le glaçon dans sa direction.'],
  magnet:['L’aimant attire la glace','Passe juste à côté pour y être attiré.'],
  runner:['Il change de place !','À chaque coup, il saute entre les deux cases.'],
  frozen:['Deux fois sur le même animal','Couvre la cible gelée, libère-la et reviens.'],
  mist:['Dans la brume','Au premier coup, le brouillard se lève.']
 };
 function lesson(){
  if(puzzle.kind)return lessons[puzzle.kind];
  const notes=[];
  if(puzzle.crates)notes.push('Percute les caisses pour les casser.');
  if(puzzle.gum)notes.push('Le miel arrête les glaçons.');
  if(puzzle.key!=null)notes.push('Attrape la clé pour ouvrir la porte.');
  if(puzzle.port)notes.push('Le vortex mène à l’autre portail.');
  return [notes[0],notes[1]||'Puis cache tous les animaux.']
 }
 function playing(){return mode==='expert'&&!gesture&&$('overlay').hidden}
 function checkpoint(){
  profile.run={v9:!prior,modern:!classic,used,safe,index,blocks,moves,bonus,usedHint,guide,flags};
  persist()
 }
 function say(title,detail=''){
  $('mission').replaceChildren(document.createTextNode(title));
  if(detail){
   const line=document.createElement('small');line.textContent=detail;$('mission').appendChild(line)
  }
 }
 function covered(k){
  return (k!==0||slideRules.ready(puzzle,flags))&&blocks.includes(slideRules.goals(puzzle,flags)[k])
 }
 function paint(){
  const goals=slideRules.goals(puzzle,flags),hidden=targets.filter((_,k)=>covered(k)).length,left=limit-moves;
  const {kind,cell}=puzzle;
  if(kind==='mist')targets.forEach(el=>el.classList.toggle('foggy',!(flags&1)));
  if(kind==='runner'){
   const marker=features[0].el;
   place(marker,flags&1?puzzle.goals[0]:cell);
   marker.hidden=!!used.freeze;place(targets[0],goals[0]);targets[0].dataset.cell=goals[0]
  }
  if(kind==='frozen')targets[0].classList.toggle('iced',!(flags&1));
  if(kind==='thin')features[0].el.classList.toggle('hole',!!(flags&1));
  if(kind==='bomb'&&(flags&1)){
   features[0].el.hidden=true;
   for(const i of puzzle.walls)if(terrain.near[i])$('rink').children[i].classList.remove('wall')
  }
  $('bag').hidden=!Object.values(availableTools()).some(Boolean);
  $('bag').classList.toggle('guarded',!!used.shield||safe);
  gloups.expect(left);
  $('rink').classList.toggle('danger',left>0&&left<=2);
  $('remaining').textContent=left+' coup'+(left>1?'s':'')+' restant'+(left>1?'s':'');
  $('remaining').classList.toggle('danger',left<=2);
  $('hiddenCount').textContent=hidden+' / '+blocks.length+(blocks.length===1?' caché':' cachés');
  for(const {el,bit} of features)if(bit)el.hidden=!!(flags&bit);
  $('bonus').classList.toggle('sealed',!profile.bonuses);
  $('bonus').disabled=bonus;
  $('bonus').textContent=bonus?'✓':'+1';
  $('bonus').dataset.qty='×'+profile.bonuses;
  $('bonus').setAttribute('aria-label','Coup bonus, stock '+profile.bonuses);
  targets.forEach((el,k)=>el.classList.toggle('covered',covered(k)));
  tiles.forEach((el,k)=>{
   const i=blocks[k];
   place(el,i);el.classList.toggle('occupied',goals.includes(i)&&covered(goals.indexOf(i)));
   el.setAttribute('aria-label','Glace '+(k+1)+', ligne '+(1+Math.floor(i/5))+', colonne '+(1+i%5))
  });
  return hidden===blocks.length
 }
 function clearMarks(){
  $('rink').querySelectorAll('.mark,.trail').forEach(el=>el.remove());
  $('rink').querySelector('.landing')?.classList.remove('landing');
  tiles.forEach(t=>t.classList.remove('selected'));selected=-1
 }
 function slide(k,d){
  return slideRules.step(terrain,slideRules.mask(blocks),flags,blocks[k],d)
 }
 function select(k,only=-1){
  clearMarks();gloups.watch(blocks[k]);selected=k;tiles[k].classList.add('selected');
  let possible=0;
  for(let d=0;d<4;d++){
   if(only>=0&&d!==only)continue;
   const result=slide(k,d),dest=result.entry;if(result.to===blocks[k])continue;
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
  if(aimHammer){
   const i=+e.target.dataset.rock;
   if(!e.target.classList.contains('wall')){cancelHammer();say('Marteau rangé.');return}
   const trial={...puzzle,walls:puzzle.walls.filter(q=>q!==i)};
   if(!slideRules.route(trial,blocks,limit-moves,flags)){
    say('Ce rocher sert de frein !','Essaie un autre rocher. Marteau conservé.');return
   }
   puzzle=trial;terrain=slideRules.terrain(puzzle);used.hammer=i;
   e.target.classList.remove('wall');burst($('rink'),42+i%5*step,42+Math.floor(i/5)*step);
   cancelHammer();consume('hammer');return
  }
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
  const result=slide(k,d),dest=result.to;
  if(dest===blocks[k]){say('Passage bloqué !','Aucun coup perdu.');sound(180);return}
  if(guide.length&&guide[0].from===blocks[k]&&guide[0].dir===d)guide.shift();
  else guide=[];
  clearMarks();moves++;flags=result.flags;vibrate(14);
  if(['arrow','magnet'].includes(result.event)&&!lessMotion.matches){
   const xy=i=>'translate('+(i%5*step)+'px,'+Math.floor(i/5)*step+'px)';
   tiles[k].animate([blocks[k],result.entry,dest].map(i=>({transform:xy(i)})),{duration:285})
  }
  if(result.event==='port'&&!lessMotion.matches){
   const xy=i=>'translate('+(i%5*step)+'px,'+Math.floor(i/5)*step+'px)';
   tiles[k].animate([{transform:xy(blocks[k])},{transform:xy(result.entry)+' scale(.28)',opacity:.5,offset:.46},{transform:xy(dest)+' scale(.15)',opacity:.1,offset:.55},{transform:xy(dest),opacity:1}],{duration:285})
  }
  if(['crate','key','bomb','frozen'].includes(result.event)){
   burst($('rink'),42+dest%5*step,42+Math.floor(dest/5)*step);
   sound(...(result.event==='key'?[659,831,987]:[195,120]))
  }
  blocks[k]=dest;gloups.watch(dest);
  const won=paint();
  sound(slideRules.goals(puzzle,flags).includes(dest)?720:380);
  if(won||moves===limit){
   mode='result';
   const stars=usedHint?1:moves===puzzle.par&&!bonus&&!used.bolt&&used.hammer==null&&!used.freeze?3:2;
   const perfect=won&&stars===3&&worldStars(Math.floor(index/10))-(profile.records[index]||0)===27&&profile.records[index]!==3;
   let note='';
   if(won)note=award(index,stars);
   else note=loseLife(safe||used.shield);
   say(won?'Tous cachés !':'Gloups passe à table !');
   setTimeout(()=>finish(won,stars,note,perfect),220)
  }else{
   checkpoint();
   if(guide.length){showStep();return}
   if(puzzle.kind==='frozen'&&flags===1){say('La glace est brisée !','Retire le bloc, puis recouvre l’animal.');return}
   say(limit-moves===1?'Dernier coup avant le festin !':'Cache tous les animaux.',
    usedHint?'Indice utilisé · 1 étoile maximum':bonus||used.bolt||used.freeze||used.hammer!=null?'Bonus utilisé · 2 étoiles maximum':'★★★ en '+puzzle.par+' coups sans indice')
  }
 }
 function showStep(){
  const {from,entry,to:exit,dir}=guide[0],to=entry??exit;
  select(blocks.indexOf(from),dir);
  const mark=$('rink').querySelector('.mark');mark.classList.add('guided');
  const trail=document.createElement('div');trail.className='trail';
  trail.style.left=42+from%5*step+'px';trail.style.top=42+Math.floor(from/5)*step+'px';
  trail.style.width=step*Math.abs(to-from)/(dir%2?1:5)+'px';
  trail.style.transform='rotate('+(dir-1)*90+'deg)';$('rink').append(trail);
  if(exit!==to)$('rink').querySelector('.port[data-cell="'+exit+'"]')?.classList.add('landing');
  say('Glisse '+['vers le haut','à droite','vers le bas','à gauche'][dir]+' '+arrows[dir],
   guide.length>1?'Touche la flèche pour voir le coup suivant.':'Touche la flèche ou glisse le bloc éclairé.')
 }
 function cancelHammer(){aimHammer=false;$('rink').classList.remove('breaking')}
 function consume(key){
  profile.items[key]--;guide=[];clearMarks();paint();checkpoint();closePanel();
  sound(440,660);say(toolsList[key][0]+' utilisé',key==='shield'?'Ta vie est protégée.':'Deux étoiles maximum avec cette aide.')
 }
 function availableTools(){
  const allowed=eligible(index);
  return {hammer:allowed.hammer&&!!$('rink').querySelector('.wall'),bolt:allowed.bolt,
   shield:allowed.shield&&!safe&&!freeLife(),freeze:allowed.freeze&&puzzle.kind==='runner'}
 }
 function inventory(){
  if(!playing())return;
  cancelHammer();clearMarks();
  const valid=availableTools();
  if(valid.freeze)valid.freeze=!!slideRules.route({...puzzle,fixed:true},blocks,limit-moves,flags);
  if(valid.hammer)valid.hammer=puzzle.walls.some(i=>$('rink').children[i].classList.contains('wall')&&
   slideRules.route({...puzzle,walls:puzzle.walls.filter(q=>q!==i)},blocks,limit-moves,flags));
  stockPanel(valid,used,key=>{
   if(key==='hammer'){
    closePanel();aimHammer=true;$('rink').classList.add('breaking');
    say('Choisis un rocher à briser.','Touche ailleurs sur la grille pour annuler.');return
   }
   used[key]=true;
   if(key==='bolt')limit+=2;
   if(key==='freeze'){puzzle.fixed=true;terrain.fixed=true}
   consume(key)
  })
 }
 function hint(){
  cancelHammer();
  if(!playing())return;
  if(guide.length){showStep();return}
  if(!profile.hints){info('Plus d’indices','Réussis un nouveau niveau pour gagner un indice. Tu peux en garder trois.');return}
  const path=slideRules.route(puzzle,blocks,limit-moves,flags);
  if(!path?.length){say('Plus assez de coups pour gagner.','Ton indice est conservé.');return}
  guide=path.slice(0,2);profile.hints--;usedHint=true;
  checkpoint();refresh();showStep();sound(550,830)
 }
 function leave(restart){
  if(!playing())return;
  const exit=()=>{
   if(moves)loseLife(safe||used.shield);
   else{profile.run=null;persist()}
   if(restart)start(index);else showMap()
  };
  if(!moves){exit();return}
  const protectedRun=safe||freeLife()||used.shield;
  panel('<h2>'+(restart?'Recommencer ?':'Retour à la carte ?')+'</h2><p>'+(protectedRun?'Ta vie est protégée.':'Tu perdras une vie en quittant ce niveau.')+'</p><button class="main" id="resume">Continuer</button><button class="wide" id="leave">'+(restart?'Recommencer':'Quitter')+(protectedRun?'':' · −1 vie')+'</button>');
  $('resume').onclick=closePanel;$('leave').onclick=exit
 }
 async function finish(won,stars,note,perfect){
  const exposed=targets.filter((el,i)=>!covered(i));
  try{
   if(won){
    if(!lessMotion.matches)targets.forEach((el,k)=>{
     el.classList.add('dance');
     el.firstChild.animate([{transform:'scale(.25)',opacity:0},{transform:'translateY(-13px) rotate(-13deg)',opacity:1,offset:.25},{transform:'translateY(-4px) rotate(12deg)',opacity:1,offset:.51},{transform:'translateY(-16px) rotate(-6deg)',opacity:1,offset:.78},{transform:'scale(.25)',opacity:0}],{duration:680,delay:k*65,fill:'both'}).onfinish=()=>el.classList.remove('dance')
    });
    await gloups.sad()
   }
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
  const travel=next&&(index+1)%10===0&&lastStop===index;
  panel('<h2>'+(perfect?'Monde parfait !':won?'Tous cachés !':'Gloups a gagné !')+'</h2>'+
   (won?'<div class="stars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div><p>'+moves+' coup'+(moves>1?'s':'')+' · minimum '+puzzle.par+'</p>'+ (note?'<p class="prize">'+note+'</p>':''):
    '<p>'+report+'</p><p class="prize">'+note+'</p>')+
   '<button class="main" id="next">'+(won?(next?(travel?'Nouveau monde':'Niveau suivant'):'Carte'):profile.lives||freeLife()?'Réessayer':'Vies')+'</button>'+
   (won?'<button class="wide" id="retry">Rejouer</button>':'')+
   (!won||next?'<button class="wide" id="all">Carte</button>':''));
  if(won)burst($('panel'),172,78);
  if(perfect){
   burst($('panel'),27,125);burst($('panel'),318,125)
  }
  $('next').onclick=()=>{if(!won)start(index);else if(travel)showMap(true);else if(next)openNode(index+1);else showMap()};
  if($('retry'))$('retry').onclick=()=>start(index);
  if($('all'))$('all').onclick=()=>showMap(travel)
 }
 function rules(){
  if(!playing())return;
  info('Sur la glace',(features.length||puzzle.kind?lesson().join(' ')+'<br><br>':'')+'Glisse les glaçons pour couvrir tous les animaux. Un bloc s’arrête au bord, devant un rocher ou un autre bloc.<br><br>Une défaite ou un abandon après un coup coûte une vie.<br><br>★★★ en '+puzzle.par+' coup'+(puzzle.par>1?'s':'')+' sans aide. Un bonus limite le score à deux étoiles. Un indice montre jusqu’à deux coups et limite le score à une étoile.')
 }
 return {start,leave,checkpoint}
})();
