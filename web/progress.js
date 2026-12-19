'use strict';
const maxHints=3, rechargeTime=20*60*1000;
const rewards={
 3:['Glace émeraude','ice',-46],5:['Coup bonus'],8:['Gloups corail','fur',['#ffceb1','#ff8165','#c33559']],
 10:['Sixième vie'],15:['Glace fraise','ice',130],20:['Gloups menthe','fur',['#bfffea','#54dbba','#219685']],
 25:['Glace dorée','ice',215],30:['Couronne','hat','crown'],40:['Pirate','hat','pirate'],60:['Magicien','hat','wizard'],100:['Bonnet','hat','winter']
};
function loadProfile(){
 const data=read('journeyV1',null);
 if(data){
  data.hints=Math.max(0,Math.min(maxHints,Math.floor(data.hints)||0));
  data.bonuses??=data.records[4]?1:0;
  data.hat??=data.crown?30:0;
  return data
 }
 const old=read('challenges',{}),records={};
 legacyOrder.forEach((n,i)=>{if(old[i]>0)records[n]=old[i]});
 return {records,lives:5,nextAt:0,hints:maxHints,run:null,ice:0,fur:0,hat:0,bonuses:0}
}
function persist(){save('journeyV1',profile);scheduleSync()}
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
function freeLife(){return premium()||profile.until>Date.now()}
function loseLife(protectedRun=false){
 profile.streak=0;
 if(protectedRun||freeLife()){
  profile.run=null;persist();refresh();return 'Vie conservée'
 }
 replenish();
 profile.run=null;
 profile.lives=Math.max(0,profile.lives-1);
 if(!profile.nextAt)profile.nextAt=Date.now()+rechargeTime;
 persist();refresh();
 return '−1 vie · '+profile.lives+(profile.lives>1?' restantes':' restante')
}
function hasPrize(level){return !!rewards[level]||level%5===0}
function today(){const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
function award(index,stars){
 const first=!profile.records[index],level=index+1;
 let note='';
 if(first){
  lastStop=index;
  if(profile.hints<maxHints){profile.hints++;note='+1 indice'}
  else note='Réserve pleine';
  note+=' · '+profile.hints+'/'+maxHints;
  if(level===10)profile.lives++;
  if(level%5===0){profile.bonuses++;note+=' · +1 coup bonus'}
  if(rewards[level]&&level!==5)note+='<br>Débloqué · '+rewards[level][0]
 }
 if(first){
  profile.streak=(profile.streak+1)%5;
  if(profile.streak===3){if(premium()){profile.items.bolt++;note+='<br>+1 éclair'}else{profile.items.shield++;note+='<br>Série de 3 · +1 bouclier'}}
  if(!profile.streak){profile.rare++;note+='<br>Série de 5 · coffre rare !'}
  if((rescued()+1)%15===0)note+='<br>Un œuf t’attend au refuge !'
 }
 if(profile.quest?.day===today()&&profile.quest.index===index&&stars===3&&!profile.quest.done){
  profile.quest.done=true;profile.flowers++;note+='<br>Défi réussi · +1 fleur au refuge'
 }
 profile.records[index]=Math.max(stars,profile.records[index]||0);
 profile.run=null;persist();refresh();
 return note
}
function refresh(){
 replenish();
 const seconds=Math.max(0,Math.ceil((profile.nextAt-Date.now())/1000));
 const time=Math.floor(seconds/60)+'∶'+String(seconds%60).padStart(2,'0');
 $('treasure').classList.toggle('ready',profile.daily!==today()||profile.spin!==today()||profile.rare>0);
 $('stock').textContent=profile.lives+'/'+capacity();
 $('hearts').textContent='♥ '+profile.lives;
 $('clock').textContent=profile.nextAt?time:'Plein';
 if(freeLife()){
  $('hearts').textContent='♥ ∞';$('stock').textContent='∞';$('clock').textContent=premium()?'Premium':timer(profile.until)
 }
 if($('tomorrow'))$('tomorrow').textContent='Dans '+timer(midnight());
 if($('wheelClock'))$('wheelClock').textContent=timer(midnight());
 $('home').classList.toggle('ready',eggs()>0);
 $('balance').textContent=$('available').textContent=profile.hints+'/'+maxHints;
 if($('lifeStatus')){
  $('lifeStatus').textContent=profile.nextAt?'Prochaine vie dans '+time:'Toutes tes vies sont disponibles !';
  $('watch').hidden=!profile.nextAt;
  $('lifeCount').textContent='♥ '+$('stock').textContent
 }
}
function info(title,body){
 panel('<h2>'+title+'</h2><p>'+body+'</p><button class="main" id="ok">Compris</button>');
 $('ok').onclick=closePanel
}
function applyStyle(){
 $('stage').style.setProperty('--ice',(rewards[profile.ice]?.[2]||0)+'deg');
 const fur=rewards[profile.fur]?.[2]||['#dda3ff','#b967fd','#7438c9'];
 document.querySelectorAll('#fur stop').forEach((el,i)=>el.setAttribute('stop-color',fur[i]));
 $('stage').dataset.hat=rewards[profile.hat]?.[2]||''
}
function looks(){
 panel('<h2>Costumes</h2><div id="looks" class="shelf">'+
 Object.entries(rewards).filter(([,r])=>r[1]).map(([level,[name,key,val]])=>{
  const active=earned(level),on=active&&profile[key]==level;
  const icon=key==='ice'?'<img style="filter:hue-rotate('+val+'deg)" src="art/ice.svg" alt="">':key==='fur'?'<i style="background:'+val[1]+'"></i>':'<i class="hat '+val+'"></i>';
  return '<button class="gift '+(on?'on':'')+'" data-gift="'+level+'" '+(!active?'disabled':'')+'>'+icon+'<span>'+name+'</span><small>'+(on?'Porté ✓':active?'Porter':'Niv. '+level)+'</small></button>'
 }).join('')+'</div><button class="main" id="return">Retour</button>');
 $('panel').classList.add('collection');
 document.querySelectorAll('.gift:enabled').forEach(el=>el.onclick=()=>{
  const level=+el.dataset.gift,key=rewards[level][1],scroll=$('looks').scrollTop;
  profile[key]=profile[key]===level?0:level;applyStyle();persist();sound(659,784);looks();$('looks').scrollTop=scroll
 });
 $('return').onclick=preferences
}
function livesPanel(){
 if(premium()){info('Premium','Vies illimitées · Sans pub');return}
 panel('<h2>Tes vies</h2><div id="lifeCount"></div><p id="lifeStatus"></p><p>Une vie revient toutes les 20 minutes. Tu en perds une en cas de défaite ou si tu quittes après un coup.</p>'+
 '<button id="watch" class="wide">▶ Pub maison · +1 vie</button><button class="main" id="return">Retour</button>');
 refresh();$('watch').onclick=()=>advert();$('return').onclick=closePanel
}
function advert(spinning=false){
 refresh();if(premium()||(!spinning&&!profile.nextAt))return;
 const label=spinning?'Tour de roue':' +1 vie';
 panel('<small>PUBLICITÉ · AYBAD</small><div class="ad"><h2>Lost &amp; Rich</h2><div class="case">?</div><strong id="pitch">Une valise mystérieuse…</strong></div>'+
 '<p id="adTime">'+label+' dans 10 s</p><progress id="timebar" value="0" max="10000"></progress><button id="skip" class="wide">Quitter sans récompense</button>');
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
   stop();if(spinning){wheel(true);return}replenish();
   const added=profile.lives<capacity();
   if(added)profile.lives++;
   refresh();persist();sound(523,659,784);
   info(added?'+1 vie !':'Vies pleines','Tu as '+$('stock').textContent+' vies.');return
  }
  $('timebar').value=watched;
  $('adTime').textContent=label+' dans '+Math.ceil((10000-watched)/1000)+' s';
  if(watched>=3300)$('pitch').textContent=watched<6600?'Fais monter les enchères !':'Découvre ton trésor !';
  if(watched>=6600)document.querySelector('.case').textContent='★';
  frame=requestAnimationFrame(tick)
 }
 document.addEventListener('visibilitychange',pause);
 $('skip').onclick=()=>{stop();spinning?wheel():livesPanel()};
 frame=requestAnimationFrame(tick)
}
function setupMap(){
 for(const [key,value] of Object.entries({streak:0,rare:0,hatched:0,flowers:0,items:{hammer:1,shield:1,bolt:1,freeze:1}}))profile[key]??=value;
 $('home').onclick=()=>refuge();$('events').onclick=quest;
 mapGestures();
 $('center').onclick=zonePanel;
 $('treasure').onclick=()=>chest();
 $('lives').onclick=livesPanel;
 $('hints').onclick=()=>info('Tes indices','Un indice montre jusqu’à deux mouvements, l’un après l’autre. Touche les flèches pour les jouer.<br><br>La première victoire de chaque niveau rapporte un indice. Tu peux en garder 3 au maximum.');
 applyStyle();refresh();persist();
 setInterval(refresh,1000);document.addEventListener('visibilitychange',refresh)
}
