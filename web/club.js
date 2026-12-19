'use strict';
let musicOn=false,haptics=true,songBus,beat=0,nextNote=0;
const offers=[['Premium','6,99 €',0],['Mini','1,99 €',10],['Maxi','4,99 €',30],['Méga','7,99 €',70]];
const premium=()=>!!profile.testPass;
function vibrate(ms){if(haptics&&navigator.vibrate)navigator.vibrate(ms)}
function scoreMusic(){
 if(!musicOn||!audio||audio.state!=='running'||document.hidden)return;
 if(!songBus){songBus=audio.createGain();songBus.connect(audio.destination)}
 songBus.gain.setTargetAtTime(.32,audio.currentTime,.08);
 if(nextNote<audio.currentTime)nextNote=audio.currentTime+.05;
 const chords=[[196,247,294,370],[165,196,247,294],[131,196,262,330],[147,220,294,370]];
 const order=[0,2,3,1,2,-1,3,-1,1,2,0,-1,2,1,-1,-1];
 while(nextNote<audio.currentTime+.35){
  const chord=chords[Math.floor(beat/8)%4],part=order[beat%16];
  if(part!==-1){
   const note=audio.createOscillator(),gain=audio.createGain();
   note.frequency.value=chord[part]*(beat%4?2:1);
   gain.gain.setValueAtTime(0,nextNote);gain.gain.linearRampToValueAtTime(.115,nextNote+.05);
   gain.gain.exponentialRampToValueAtTime(.0001,nextNote+1.65);
   note.connect(gain);gain.connect(songBus);note.start(nextNote);note.stop(nextNote+1.7)
  }
  beat++;nextNote+=.39
 }
}
function initClub(returning){
 musicOn=read('music',false);haptics=read('haptics',true);
 $('score').onclick=()=>ranking(false);
 initLocale();initOnline();
 if(returning&&(profile.run||rescued()))save('welcome',true);
 if(!read('welcome',false))welcome();
 else{save('guideSeen',true);returningGuest()}
 addEventListener('online',()=>{if(read('welcome',false))reserveGuest()});
 setInterval(scoreMusic,200)
}
function moveLimit(n,p){
 return p.par+(n<10?2:n<20?1:n<30?0:n%10<3?2:n%10<7?1:0)
}
function eligible(index=currentLevel()){
 return {bolt:index>=2,hammer:index>=3,shield:index>=5&&!premium(),freeze:index>=90}
}
function checkBag(valid){
 const goods=Object.keys(valid).filter(k=>valid[k]);
 return goods.length?goods:['bonus']
}
function deliver(key,qty=1){
 if(key==='bonus')profile.bonuses+=qty;
 else if(key==='time')profile.until=Math.max(profile.until||0,Date.now())+900000;
 else if(key==='egg')profile.giftEggs=(profile.giftEggs||0)+qty;
 else if(key==='flower')profile.flowers+=qty;
 else if(key==='rare')profile.rare+=qty;
 else if(key==='hint')profile.hints=Math.min(maxHints,profile.hints+qty);
 else if(key==='triple')profile.bonuses+=3*qty;
 else if(key==='bouquet')profile.flowers+=3*qty;
 else profile.items[key]+=qty
}
const itemCount=k=>k==='bonus'?profile.bonuses:profile.items[k];
const itemTitle=k=>toolsList[k]?.[0]||({time:'Vies ∞ · 15 min',bonus:'Coup bonus',egg:'Œuf du refuge',flower:'Fleur du refuge',bouquet:'Bouquet',rare:'Coffre rare',triple:'Trois coups',hint:'Indice',jackpot:'Jackpot ×5'})[k];
function stockRows(keys,changes){
 return '<div class="stockRows">'+keys.map((k,i)=>'<div><i>'+itemIcon(k)+'</i><span>'+itemTitle(k)+'</span><b>'+(changes?itemCount(k)-changes[i]+' + '+changes[i]+' = ':'')+itemCount(k)+'</b></div>').join('')+'</div>'
}
function stockHelp(bonus){
 return '<p>'+(bonus?'En partie, touche +1 pour ajouter un coup. Une fois par essai.':'En partie, ouvre Objets pour utiliser une aide compatible avec le niveau.')+'</p>'
}
function reservePanel(){
 const keys=Object.keys(eligible()).filter(k=>eligible()[k]||k==='shield'&&currentLevel()>=5);
 dialog('Ma réserve',stockRows(['bonus',...keys])+stockHelp(true)+(keys.length?stockHelp(false):'')+
 '<div class="loot">✿ '+profile.flowers+'　'+itemIcon('egg')+' '+eggs()+'　'+itemIcon('rare')+' '+profile.rare+'</div><p>Fleurs et œufs au refuge, coffres rares dans le coffre.</p>',preferences)
}
function storePanel(pass){
 const has=premium();
 const ids=pass?[0]:[1,2,3],goods=checkBag(eligible()).filter(k=>k!=='freeze');
 const portions=size=>goods.map((_,i)=>Math.floor((size+goods.length-1-i)/goods.length));
 dialog(pass?'Premium':'Lots d’objets','<div class="storepic '+(pass?'passpic':'')+'"></div>'+
 '<div class="testflag">MODE TEST · AUCUN DÉBIT</div><p>'+(pass?'Vies illimitées, aucune publicité et un tour de roue par jour.':'Les lots contiennent seulement des aides débloquées. Le gel reste réservé aux défis.')+'</p>'+
 ids.map(id=>{
  const [name,price,size]=offers[id];
  const detail=goods.map((key,i)=>itemIcon(key)+' ×'+portions(size)[i]).join('　');
  return '<button class="buy" data-offer="'+id+'"><span>'+name+(size?' · '+size:'')+'<small>'+(size?detail:has?'Premium activé':'Sans pub à vie')+'</small></span><b>'+(pass&&has?'✓':price)+'</b></button>'
 }).join('')+'<p>Prix indicatifs. Essai gratuit sur cet appareil.</p>',()=>chest());
 document.querySelectorAll('.buy').forEach(button=>button.onclick=()=>{
  const [name,price,size]=offers[button.dataset.offer];
  const counts=portions(size);
  dialog(name+(size?' · '+size:''),'<div class="storepic '+(pass?'passpic':'')+'"></div><p>'+(pass&&has?'Désactiver le Premium de test ?':'Simuler cet achat sans paiement ?')+'</p>'+
   (pass?'':'<div class="contents">'+goods.map((k,i)=>itemIcon(k)+' '+itemTitle(k)+' ×'+counts[i]).join('<br>')+'</div>')+
   '<button id="simulate" class="main claim">'+(pass&&has?'Désactiver':'Essayer')+'</button><p>Aucun prélèvement.</p>',()=>storePanel(pass));
  $('simulate').onclick=()=>{
   if($('simulate').disabled)return;$('simulate').disabled=true;
   if(pass){profile.testPass=!has;save('testPass',!has)}
   else goods.forEach((k,i)=>deliver(k,counts[i]));
   persist();refresh();sound(523,659,784,1047);
   if(pass)storePanel(pass);
   else{
    dialog(name+' · '+size+' ✓','<div class="storepic"></div><div class="loot">Lot ajouté !</div>'+stockRows(goods,counts)+stockHelp(goods.includes('bonus'))+'<p>Paramètres → Ma réserve</p><button class="main claim" id="receivedPack">OK</button><p class="testflag">MODE TEST · AUCUN DÉBIT</p>',()=>chest());
    $('receivedPack').onclick=()=>chest()
   }
   burst($('panel'),172,142)
  }
 })
}
function itemIcon(k){return toolsList[k]?.[2]||({time:'∞',bonus:'+1',jackpot:'★',egg:'<i class="prizeEgg"></i>',flower:'✿',bouquet:'❀',rare:'<img class="prizeChest" alt="" src="art/reward.webp">',triple:'+3',hint:'?'})[k]}
function nextDayNumber(){return (profile.dayCount||0)%7+1}
function takeDay(){
 profile.daily=today();profile.dayCount=(profile.dayCount||0)+1;profile.bonuses++;
 if(profile.dayCount%7===0)profile.rare++
}
function calendar(){
 const done=profile.daily===today(),n=done?((profile.dayCount||1)-1)%7+1:nextDayNumber();
 dialog('Mes 7 cadeaux','<div class="week">'+Array.from({length:7},(_,i)=>
  '<div class="'+(i+1===n?'today':'')+'"><small>Jour '+(i+1)+'</small><img alt="" src="art/'+(i===6?'reward':'chest')+'.webp"><b>'+(i<n-1||i===n-1&&done?'✓':i===6?'+1 ★':'+1')+'</b></div>').join('')+'</div><p>Un coup bonus par jour. Le 7ᵉ jour, tu gagnes aussi un coffre rare. Aucun jour perdu en cas d’absence.</p><button id="receive" class="main claim" '+(done?'disabled':'')+'>'+(done?'À demain !':'Récupérer')+'</button>',()=>chest());
 $('receive').onclick=()=>{if(profile.daily===today())return;takeDay();persist();refresh();sound(392,494,587,784,988);chest('daily')}
}
function wedges(){
 const n=currentLevel(),can=eligible(n),level=challenges[n],max=moveLimit(n,level);
 if(can.hammer)can.hammer=level.walls.some(rock=>slideRules.route({...level,walls:level.walls.filter(q=>q!==rock)},level.start,max));
 if(level.kind!=='runner'||!slideRules.route({...level,fixed:true},level.start,max))can.freeze=false;
 if(freeLife())can.shield=false;
 const goods=['bonus',...Object.keys(can).filter(k=>can[k])];
 if(profile.hints<maxHints)goods.push('hint');
 goods.push('egg','flower','rare','triple','bouquet');
 return [...goods.slice(0,premium()?6:5),...(premium()?[]:['time']),'jackpot']
}
function pickWedge(draw){
 return [30,50,65,80,90,98,100].findIndex(x=>draw<x)
}
function wheel(earned=false){
 const done=profile.spin===today(),saved=done&&profile.wheelKeys;
 const keys=saved&&new Set(saved).size===7?saved:wedges();
 const won=saved&&saved[profile.wedge],old=done&&!won,i=won?Math.max(0,keys.indexOf(won)):0;
 const name=itemTitle;
 const colors=['#5c39c7','#fa4074','#ff9812','#1fbf99','#168ed1','#973aca','#ffb611'],step=360/7;
 const bg='conic-gradient(from -'+step/2+'deg,'+colors.map((c,j)=>c+' '+step*j+'deg '+step*(j+1)+'deg').join(',')+')';
 dialog('Roue du jour','<div class="dial"><div id="disc" style="background:'+bg+';transform:rotate('+(-i*step)+'deg)">'+
  keys.map((k,j)=>'<b style="transform:rotate('+j*step+'deg)">'+itemIcon(k)+'</b>').join('')+'</div></div>'+
  '<div class="loot" id="gain">'+(done?old?'À demain !':name(won)+' ✓':earned?'Bonne chance !':'Un tour par jour')+'</div>'+
  '<button class="main claim" id="spin" '+(done?'disabled':'')+'>'+(done?'<span id="wheelClock">'+timer(midnight())+'</span>':premium()?'Tourner':'▶ Pub · 10 s')+'</button>'+
  '<p>'+(premium()?'Premium · sans pub':'Regarde la pub en entier pour tourner.')+'</p><div class="odds">'+[...new Set(keys)].map(k=>itemIcon(k)+' '+name(k)+' '+keys.reduce((a,x,j)=>a+(k===x?[30,20,15,15,10,8,2][j]:0),0)+' %').join('　')+'</div>',()=>chest());
 const spin=async()=>{
  if(profile.spin===today())return;
  const j=pickWedge(Math.random()*100),key=keys[j];
  profile.spin=today();profile.wedge=j;profile.wheelKeys=keys;
  if(key==='jackpot'){
   const goods=keys.filter(k=>['bonus',...Object.keys(toolsList)].includes(k));
   for(let n=0;n<5;n++)deliver(goods[n%goods.length])
  }else deliver(key);
  persist();refresh();$('spin').disabled=true;$('return').disabled=true;
  const disc=$('disc');sound(330,392,494);
  if(!lessMotion.matches)await disc.animate([{transform:'rotate(0deg)'},{transform:'rotate('+(1800-j*step)+'deg)'}],{duration:2450,easing:'cubic-bezier(.14,.66,.17,1)',fill:'forwards'}).finished.catch(()=>{});
  if(!disc.isConnected)return;
  wheel();sound(392,494,587,784,988);burst($('panel'),178,238);vibrate(50)
 };
 $('spin').onclick=()=>premium()?spin():advert(true);
 if(earned&&!done)spin()
}
const menu=(id,label,icon,value='')=>'<button class="option" id="'+id+'"><i>'+icon+'</i><span>'+label+'</span><b>'+value+'</b></button>';
function preferences(){
 const playing=mode==='expert';
 const toggle=v=>'<em class="'+(v?'enabled':'')+'">'+(v?'✓':'×')+'</em>';
 dialog('Paramètres','<div class="shelf settings">'+menu('soundFX','Effets sonores','♫',toggle(!quiet))+menu('music','Musique','♪',toggle(musicOn))+
 menu('vibe','Vibrations','≋',toggle(haptics))+menu('language','Langue','文',language.toUpperCase())+
 menu('costumes','Styles','♛')+menu('how','Comment jouer','?')+menu('reserve','Ma réserve','▦')+(playing?'':menu('account','Mon compte','☻')+menu('restore','Restaurer mes achats','⟳'))+
 menu('privacy','Confidentialité','◈')+menu('support','Assistance','✉')+'</div>',()=>{closePanel();if(!playing)showMap(false,true)});
 $('soundFX').onclick=()=>{quiet=!quiet;save('quiet',quiet);volume();sound(600);preferences()};
 $('music').onclick=()=>{musicOn=!musicOn;save('music',musicOn);if(musicOn){unlockSound();scoreMusic()}else if(songBus)songBus.gain.setTargetAtTime(0,audio.currentTime,.025);preferences()};
 $('vibe').onclick=()=>{haptics=!haptics;save('haptics',haptics);vibrate(45);preferences()};
 $('language').onclick=()=>chooseLanguage();
 $('costumes').onclick=looks;
 $('how').onclick=()=>playGuide(0,preferences);
 $('reserve').onclick=reservePanel;
 $('privacy').onclick=()=>dialog('Confidentialité','<p>En invité, la partie reste sur ton appareil. Avec un compte, seuls le pseudo, le titre et les scores apparaissent au classement.</p><p>La publicité de test fonctionne hors ligne. Aucun suivi publicitaire.</p>',preferences);
 $('support').onclick=()=>dialog('Assistance','<p>Hide Me ! · AyBad · 0.10.0</p><p>Signale un problème sur GitHub en précisant le niveau et ton modèle de téléphone. Ne publie aucune donnée privée.</p><p class="copy">github.com/AyBad/hide-me/issues</p>',preferences);
 if(!playing){
  $('account').onclick=account;
  $('restore').onclick=()=>{profile.testPass=read('testPass',false);persist();refresh();dialog('Mes achats','<p>'+(premium()?'Premium de test restauré.':'Aucun achat de test à restaurer.')+'</p><p>Les lots consommables ne sont pas restaurés.</p>',preferences)}
 }
}
function chooseLanguage(back=preferences){
 dialog('Langue',['Français','English','Español','العربية'].map((name,i)=>menu('lang'+i,name,'文',language===['fr','en','es','ar'][i]?'✓':'')).join(''),back);
 ['fr','en','es','ar'].forEach((lang,i)=>$('lang'+i).onclick=()=>{save('lang',lang);initLocale();back()})
}
const milestones=[[15,'Premier ami'],[30,'Jardin fleuri'],[50,'Cabane'],[100,'Étang'],[200,'Moulin'],[300,'Cascade'],[500,'Village'],[1000,'Royaume']];
function landscape(count){
 const house=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 0H43V34H0Z" fill="#ffe2a5" stroke="#925531" stroke-width="2"/><path d="M-5 3L8 -18H33L49 3Z" fill="#f35a52" stroke="#9c4445" stroke-width="3"/><path d="M8 34V22Q15 11 22 22V34" fill="#884735"/><circle cx="32" cy="16" r="6" fill="#fffdb1" stroke="#b15933" stroke-width="2"/></g>';
 return '<svg class="scenery" viewBox="0 0 320 360" aria-hidden="true">'+
 (count>=100?'<ellipse cx="76" cy="139" rx="57" ry="15" fill="#68edea" stroke="#b3d553" stroke-width="5"/><path class="ripples" d="M34 140h16m19 4h27m-4 -9h18" stroke="white" stroke-width="2"/>':'')+
 (count>=300?'<path class="falls" d="M33 53Q38 104 24 122L53 125Q41 114 44 53Z" fill="#bffbff"/><path d="M39 64L38 120" stroke="white" stroke-width="6" stroke-dasharray="9 3" class="flow"/>':'')+
 (count>=50?house(246,108,.88):'')+
 (count>=500?house(116,102,.72)+house(152,97,.58)+house(181,104,.65):'')+
 (count>=200?'<path d="M76 120L83 75H98L104 120Z" fill="#ffe7bd" stroke="#995338" stroke-width="2"/><g transform="translate(90,79)"><g class="windmill">'+[0,90,180,270].map(a=>'<path transform="rotate('+a+')" d="M0 0V-33H8L9 -10H0" fill="#fff5ce" stroke="#ac622d" stroke-width="2"/>').join('')+'<circle r="5" fill="#e14a47"/></g></g>':'')+
 (count>=1000?'<path d="M105 74L90 27L124 48L156 15L186 48L220 27L205 74Z" fill="#ffc632" stroke="#fffacc" stroke-width="5"/><circle cx="156" cy="51" r="12" fill="#fa4e7a"/>':'')+'</svg>'
}
function refuge(page=Math.max(0,Math.floor((profile.hatched-1)/6)),hatch=false){
 const n=profile.hatched,start=page*6,theme=profile.garden||0,won=rescued(),hour=new Date().getHours();
 const night=theme===2||theme===0&&(hour<7||hour>18),next=milestones.find(([level])=>level>won);
 const names=['Mochi','Pico','Lili','Flocon','Pom','Prune','Bulle','Kiki','Tiko','Lune','Milo'];
 let family='';
 const total=Math.min(6,n-start),positions=total<3?(total===1?[[50,68]]:[[32,62],[68,70]]):[[20,51],[51,50],[81,52],[18,75],[50,76],[80,74]];
 for(let i=0;i<total;i++){
  const j=start+i,[x,y]=positions[i];
  family+='<button class="pet '+(hatch&&j===n-1?'born':'')+'" style="left:'+x+'%;top:'+y+'%;--size:'+(total===1?132:total===2?111:i<3?74:94)+'px;--off:-'+(j%7)*1.3+'s" aria-label="'+names[j%11]+'"><i style="background-position:'+(j%2*100)+'% '+(Math.floor(j%4/2)*100)+'%;filter:hue-rotate('+((Math.floor(j/4)*9)%48)+'deg)"></i></button>'
 }
 const flowers=Array.from({length:Math.min(18,profile.flowers+(won>=30?10:0))},(_,j)=>'<i class="bloom" style="left:'+(2+j*47%93)+'%;bottom:'+(1+j*11%9)+'%;color:'+['#ff6c91','#fffa87','#fff'][j%3]+'">✿</i>').join('');
 dialog('Mon refuge','<div id="meadow" class="'+(night?'night':theme===1?'spring':'')+'">'+landscape(won)+
 (n?'':'<div class="nest"></div>')+family+flowers+'<i class="butterfly"></i><i class="butterfly late"></i><output id="petName"></output></div>'+
 '<div class="paging"><button id="prev" '+(!page?'disabled':'')+'>‹</button><span>'+n+' ami'+(n>1?'s':'')+'　·　✿ '+profile.flowers+'</span><button id="more" '+(start+6>=n?'disabled':'')+'>›</button></div>'+
 '<button class="main claim" id="hatch" '+(eggs()?'':'disabled')+'>'+(eggs()?'Faire éclore · '+eggs():'Œuf · '+won%15+' / 15')+'</button>'+
 '<p>'+(next?next[1]+' · Niveau '+next[0]:'Royaume')+'</p><button class="wide" id="garden">Décor · '+['Jour et nuit','Sakura','Crépuscule'][theme]+'</button>');
 $('prev').onclick=()=>refuge(page-1);$('more').onclick=()=>refuge(page+1);
 $('hatch').onclick=()=>{
  if(!eggs())return;
  profile.hatched++;persist();refresh();refuge(undefined,true);sound(392,494,587,784,988);burst($('panel'),170,305)
 };
 $('garden').onclick=()=>{profile.garden=(theme+1)%3;persist();refuge(page)};
 const pets=[...document.querySelectorAll('.pet')];
 pets.forEach((pet,j)=>{
  pet.onclick=()=>{
   $('petName').textContent=pet.getAttribute('aria-label')+' ♥';vibrate(28);sound(523,659,784);
   burst($('meadow'),pet.offsetLeft,pet.offsetTop-20);
   if(!lessMotion.matches)[pet,pets[(j+1)%pets.length]].forEach((el,k)=>el.querySelector('i').animate([{transform:'none'},{transform:'translateY(-28px) rotate(9deg)'},{transform:'none'}],{duration:480,delay:k*280}))
  }
 })
}
