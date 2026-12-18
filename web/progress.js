'use strict';
const maxHints=3, rechargeTime=20*60*1000;
const rewards={
 3:['Glace émeraude','ice',-46],5:['Coup bonus'],8:['Gloups corail','fur',['#ffceb1','#ff8165','#c33559']],
 10:['Sixième vie'],15:['Glace fraise','ice',130],20:['Gloups menthe','fur',['#bfffea','#54dbba','#219685']],
 25:['Glace dorée','ice',215],30:['Couronne de Gloups','crown',true]
};
function loadProfile(){
 const data=read('journeyV1',null);
 if(data){
  data.hints=Math.max(0,Math.min(maxHints,Math.floor(data.hints)||0));
  return data
 }
 const old=read('challenges',{}),records={};
 legacyOrder.forEach((n,i)=>{if(old[i]>0)records[n]=old[i]});
 return {records,lives:5,nextAt:0,hints:maxHints,run:null,ice:0,fur:0,crown:0}
}
function persist(){save('journeyV1',profile)}
function currentLevel(){
 const i=challenges.findIndex((_,n)=>!profile.records[n]);
 return i===-1?challenges.length-1:i
}
function unlocked(n){return n===currentLevel()||!!profile.records[n]}
function earned(level){return !!profile.records[level-1]}
function capacity(){return earned(10)?6:5}
function replenish(){
 const now=Date.now();
 if(profile.lives>=capacity()){profile.nextAt=0;return}
 if(!profile.nextAt){profile.nextAt=now+rechargeTime;persist()}
 if(now>=profile.nextAt){
  const count=1+Math.floor((now-profile.nextAt)/rechargeTime);
  profile.lives=Math.min(capacity(),profile.lives+count);
  profile.nextAt=profile.lives===capacity()?0:profile.nextAt+count*rechargeTime;
  persist()
 }
}
function loseLife(){
 replenish();
 profile.run=null;
 profile.lives=Math.max(0,profile.lives-1);
 if(!profile.nextAt)profile.nextAt=Date.now()+rechargeTime;
 persist();refresh()
}
function award(index,stars){
 const first=!profile.records[index],level=index+1;
 let note='';
 if(first){
  if(profile.hints<maxHints){profile.hints++;note='+1 indice'}
  else note='Réserve pleine';
  note+=' · '+profile.hints+'/'+maxHints;
  if(level===10)profile.lives++;
  if(rewards[level])note+='<br>Débloqué · '+rewards[level][0]
 }
 profile.records[index]=Math.max(stars,profile.records[index]||0);
 profile.run=null;persist();refresh();
 return note
}
function refresh(){
 replenish();
 const seconds=Math.max(0,Math.ceil((profile.nextAt-Date.now())/1000));
 const time=Math.floor(seconds/60)+'∶'+String(seconds%60).padStart(2,'0');
 $('stock').textContent=profile.lives+'/'+capacity();
 $('hearts').textContent='♥ '+profile.lives;
 $('clock').textContent=profile.nextAt?time:'Plein';
 $('balance').textContent=$('available').textContent=profile.hints+'/'+maxHints;
 if($('lifeStatus')){
  $('lifeStatus').textContent=profile.nextAt?'Prochaine vie dans '+time:'Toutes tes vies sont disponibles !';
  $('watch').hidden=!profile.nextAt;
  $('lifeCount').textContent='♥ '+$('stock').textContent
 }
}
function showMap(){
 gloups.reset();closePanel();mode='map';
 $('stage').classList.remove('ended');$('stage').classList.add('mapping');
 $('challenge').hidden=true;$('world').hidden=false;
 const n=currentLevel();
 $('play').textContent='Jouer · '+(n+1);
 $('score').innerHTML='<i>★</i>'+Object.values(profile.records).reduce((a,b)=>a+b,0);
 $('road').replaceChildren();
 const titles=['Prairie sucrée','Vallée framboise','Sommets givrés'];
 titles.forEach((t,i)=>{
  const label=document.createElement('div');label.className='ribbon';
  label.textContent=t;label.style.top=(1550-i*673)+'px';$('road').append(label);
  const friend=document.createElement('img');friend.className='mascot';friend.alt='';
  friend.src='art/'+['fox','chick','rabbit'][i]+'.svg';friend.style.top=(1610-i*673)+'px';
  friend.style.left=(i===1?73:263)+'px';$('road').append(friend)
 });
 routePoints.forEach(([x,y],i)=>{
  const btn=document.createElement('button'),locked=!unlocked(i),stars=profile.records[i]||0;
  btn.className='node '+(locked?'locked':i===n?'current':'done');
  btn.style.left=x+'px';btn.style.top=y+'px';btn.dataset.index=i;
  btn.setAttribute('aria-label','Niveau '+(i+1)+(locked?', verrouillé':stars?', '+stars+' étoiles':''));
  btn.innerHTML=(i+1)+(locked?'<span class="lock"></span>':'')+
   (i===n?'<img src="art/penguin.svg" alt="">':'')+
   (stars?'<small>'+'★'.repeat(stars)+'</small>':'')+
   (rewards[i+1]&&!stars?'<b class="parcel"></b>':'');
  btn.onclick=()=>{
   if(!locked){expert.start(i);return}
   info('Niveau '+(i+1),'Termine le niveau '+i+' pour ouvrir ce passage.'+
    (rewards[i+1]?'<br>Récompense · '+rewards[i+1][0]:''))
  };
  $('road').append(btn)
 });
 refresh();centerLevel()
}
function centerLevel(){
 $('journey').scrollTop=routePoints[currentLevel()][1]-$('journey').clientHeight*.66
}
function info(title,body){
 panel('<h2>'+title+'</h2><p>'+body+'</p><button class="main" id="ok">Compris</button>');
 $('ok').onclick=closePanel
}
function applyStyle(){
 $('stage').style.setProperty('--ice',(rewards[profile.ice]?.[2]||0)+'deg');
 const fur=rewards[profile.fur]?.[2]||['#dda3ff','#b967fd','#7438c9'];
 document.querySelectorAll('#fur stop').forEach((el,i)=>el.setAttribute('stop-color',fur[i]));
 $('stage').classList.toggle('royal',!!profile.crown)
}
function chest(){
 panel('<h2>Mon coffre</h2><p>Choisis tes couleurs en touchant une récompense débloquée.</p>'+
  Object.entries(rewards).map(([level,[name,key]])=>{
   const active=earned(level),on=active&&(!key||profile[key]==level);
   return '<button class="gift '+(on?'on':'')+'" data-gift="'+level+'" '+(!key||!active?'disabled':'')+'><span>'+name+'</span><small>'+(on?'✓':active?'Porter':'Niv. '+level)+'</small></button>'
  }).join('')+'<button class="main" id="return">Retour</button>');
 document.querySelectorAll('.gift:enabled').forEach(el=>el.onclick=()=>{
  const level=+el.dataset.gift,key=rewards[level][1];
  profile[key]=profile[key]===level?0:level;applyStyle();persist();sound(659,784);chest()
 });
 $('return').onclick=closePanel
}
function livesPanel(){
 panel('<h2>Tes vies</h2><div id="lifeCount"></div><p id="lifeStatus"></p><p>Une vie revient toutes les 20 minutes. Tu en perds une en cas de défaite ou si tu quittes après un coup.</p>'+
 '<button id="watch" class="wide">▶ Pub maison · +1 vie</button><button class="main" id="return">Retour</button>');
 refresh();$('watch').onclick=advert;$('return').onclick=closePanel
}
function advert(){
 refresh();if(!profile.nextAt)return;
 panel('<small>PUBLICITÉ · AYBAD</small><div class="ad"><h2>Lost &amp; Rich</h2><div class="case">?</div><strong id="pitch">Une valise mystérieuse…</strong></div>'+
 '<p id="adTime">+1 vie dans 10 s</p><progress id="timebar" value="0" max="10000"></progress><button id="skip" class="wide">Quitter sans récompense</button>');
 let watched=0,previous=performance.now(),frame;
 function pause(){previous=null}
 function stop(){
  document.removeEventListener('visibilitychange',pause);
  cancelAnimationFrame(frame)
 }
 function tick(now){
  if(!document.hidden&&previous!==null)watched+=Math.max(0,Math.min(now-previous,250));
  previous=now;
  if(watched>=10000){
   stop();replenish();
   const added=profile.lives<capacity();
   if(added)profile.lives++;
   refresh();persist();sound(523,659,784);
   info(added?'+1 vie !':'Vies pleines','Tu as '+$('stock').textContent+' vies.');return
  }
  $('timebar').value=watched;
  $('adTime').textContent='+1 vie dans '+Math.ceil((10000-watched)/1000)+' s';
  if(watched>=3300)$('pitch').textContent=watched<6600?'Fais monter les enchères !':'Découvre ton trésor !';
  if(watched>=6600)document.querySelector('.case').textContent='★';
  frame=requestAnimationFrame(tick)
 }
 document.addEventListener('visibilitychange',pause);
 $('skip').onclick=()=>{stop();livesPanel()};
 frame=requestAnimationFrame(tick)
}
function setupMap(){
 $('center').onclick=centerLevel;
 $('play').onclick=()=>expert.start(currentLevel());
 $('treasure').onclick=chest;
 $('lives').onclick=livesPanel;
 $('hints').onclick=()=>info('Tes indices','Un indice montre jusqu’à deux mouvements, l’un après l’autre. Touche les flèches pour les jouer.<br><br>La première victoire de chaque niveau rapporte un indice. Tu peux en garder 3 au maximum.');
 applyStyle();refresh();persist();
 setInterval(refresh,1000);document.addEventListener('visibilitychange',refresh)
}
