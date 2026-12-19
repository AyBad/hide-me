'use strict';
let requestingGuest=false;
function guestName(){
 const value=read('guestName','');
 if(/^joueur_[0-9]{5,19}$/.test(value))return value;
 const temp='joueur_'+(1000000000+crypto.getRandomValues(new Uint32Array(1))[0]);
 save('guestName',temp);save('reserved',false);return temp
}
async function reserveGuest(){
 if(requestingGuest||read('reserved',false)||!api||!navigator.onLine||read('player',null))return;
 requestingGuest=true;
 try{
  const {data,error}=await api.rpc('hm_guest');
  if(error||!/^joueur_[0-9]{5,19}$/.test(data))return;
  save('guestName',data);save('reserved',true);
  document.querySelectorAll('.guestID').forEach(el=>el.textContent=data)
 }catch{}finally{requestingGuest=false}
}
function startGuest(){
 save('welcome',true);guestName();reserveGuest();
 if(!firstGuide())closePanel()
}
function firstGuide(){
 if(read('guideSeen',false))return false;
 save('guideSeen',true);playGuide();return true
}
function returningGuest(){
 if(read('player',null))return;
 guestName();reserveGuest();
 const reminder=read('reminder',{}),wins=rescued();
 if(mode!=='map'||reminder.off||wins<(reminder.next||5)||Date.now()<(reminder.after||0))return;
 save('reminder',{next:wins+10,after:Date.now()+7*86400000});
 const box=document.createElement('div');box.id='reminder';
 box.innerHTML='<button id="keepStars">★　Garde tes étoiles !</button><button id="hideReminder" aria-label="Plus tard">×</button>';
 $('world').append(box);
 const hide=()=>box.remove(),timer=setTimeout(hide,12000);
 $('hideReminder').onclick=hide;
 $('keepStars').onclick=()=>{
  clearTimeout(timer);hide();
  dialog('Garde tes étoiles !','<div class="hero"></div><div class="loot guestID">'+guestName()+'</div><p>Un compte te permet de reprendre ta partie sur un autre téléphone.</p><button class="main claim" id="keep">Créer un compte</button><button class="sub" id="later">Plus tard</button><button class="sub" id="never">Ne plus me le rappeler</button>');
  $('keep').onclick=()=>authForm('signup');$('later').onclick=closePanel;
  $('never').onclick=()=>{save('reminder',{off:true});closePanel()}
 }
}
function playGuide(page=0,back=closePanel){
 const pages=[
 ['Cache le lapin','Fais glisser le glaçon vers la droite. Il file jusqu’au bord et recouvre le lapin.','Tu peux aussi toucher le glaçon puis la flèche.'],
 ['Vise le bon arrêt','Un rocher ou un autre glaçon bloque la glissade. Le bloc s’arrête juste avant.','Ici, le rocher place le glaçon sur le renard.'],
 ['Surveille les coups','Chaque glissade coûte un coup. Cache tous les animaux avant que Gloups ne les croque !','Une défaite ou un abandon après un coup coûte une vie.'],
 ['Besoin d’aide ?','Touche Indice pour voir jusqu’à deux mouvements. Suis les flèches colorées.','Chaque nouveau niveau réussi rend un indice. Tu peux en garder trois.'],
 ['Utilise ta réserve','Le bouton +1 ajoute un coup par essai. Le petit nombre indique ta réserve.','Dès le niveau 3, ouvre Objets pour utiliser un éclair. Il ajoute deux coups.'],
 ['À toi de jouer !','Décroche trois étoiles en gagnant avec le minimum de coups sans aide.','Retrouve ce guide dans Paramètres et les règles de chaque obstacle avec le bouton ? du niveau.']
 ];
 const [title,first,second]=pages[page],end=page===pages.length-1;
 const art=(name,cls='')=>'<img alt="" class="'+cls+'" src="art/'+name+'.svg">';
 const demo=page<2?'<div class="lane '+(page?'stop':'')+'">'+art(page?'fox':'rabbit','targetPet')+(page?art('rock','brake'):'')+'<i class="pathArrow">➜</i>'+art('ice','slider')+'</div>':
 [null,null,art('gloups')+'<b>1 → 0</b><strong>−1 ♥</strong>',
 '<svg viewBox="0 0 32 32"><use href="#bulb"/></svg><b>➜　↓</b>'+art('penguin'),
 '<div class="sample">+1<small>×70</small></div>'+art('ice')+'<div class="sample">ϟ<small>+2</small></div>',
 '<div class="stars">★ <big>★</big> ★</div>'+art('rabbit','happy')][page];
 dialog('Comment jouer','<div class="lesson">'+(page===0&&!connected?'<span class="guestID">'+guestName()+'</span>':'')+
 '<div class="demo step'+page+'">'+demo+'</div><h3>'+title+'</h3><p>'+first+'</p><p class="tip">'+second+'</p></div>'+
 '<div class="steps">'+pages.map((_,n)=>n===page?'●':'○').join(' ')+'</div>'+
 '<button id="forward" class="main claim">'+(end?(back===closePanel?'Jouer':'Fermer'):'Suivant')+'</button>'+
 (page?'<button id="previous" class="sub">Précédent</button>':'<button id="skipGuide" class="sub">Passer</button>'),back);
 $('forward').onclick=end?back:()=>playGuide(page+1,back);
 if(page)$('previous').onclick=()=>playGuide(page-1,back);
 else $('skipGuide').onclick=back
}
