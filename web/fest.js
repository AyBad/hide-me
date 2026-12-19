'use strict';
const toolsList={
 hammer:['Marteau','Brise un rocher sans jouer de coup.','⚒'],
 shield:['Bouclier','Protège ta vie pour cet essai.','♥'],
 bolt:['Éclair','Ajoute deux coups à cet essai.','ϟ'],
 freeze:['Gel','Immobilise un animal mobile.','❄']
};
function midnight(){return new Date().setHours(24,0,0,0)}
function timer(end){
 const s=Math.max(0,Math.ceil((end-Date.now())/1000));
 return [s>=3600?Math.floor(s/3600):null,Math.floor(s/60)%60,s%60].filter(v=>v!=null).map(v=>String(v).padStart(2,'0')).join('∶')
}
function rescued(){return Object.keys(profile.records).length}
function eggs(){return Math.floor(rescued()/15)-profile.hatched}
function dialog(title,content,back=closePanel){
 panel('<h2>'+title+'</h2>'+content+'<button id="return" aria-label="Fermer">×</button>');
 $('panel').classList.add('collection','festival');
 $('return').onclick=back
}
function stockPanel(valid={},used={},consume){
 dialog('Mes objets','<p>Coups bonus ×'+profile.bonuses+'　·　Indices '+profile.hints+'/3</p>'+
  Object.entries(toolsList).map(([k,[name,desc,icon]])=>{
   const spent=used[k]!=null,active=consume&&valid[k]&&!spent&&profile.items[k]>0;
   return '<button class="tool '+k+'" data-tool="'+k+'" '+(active?'':'disabled')+'><i>'+icon+'</i><span>'+name+' ×'+profile.items[k]+'<small>'+desc+'</small></span><b>'+(spent?'✓':active?'›':'')+'</b></button>'
  }).join('')+'<p>'+(consume?'Touche un objet disponible pour l’utiliser une fois. Seul le bouclier préserve les trois étoiles.':'Utilise tes objets avec le bouton Objets du niveau.')+'</p><p>Gagne un bouclier à 3 victoires et un coffre rare à 5. Seuls les nouveaux niveaux comptent.</p>',consume?closePanel:()=>chest());
 document.querySelectorAll('.tool:enabled').forEach(el=>el.onclick=()=>consume(el.dataset.tool))
}
function chest(opened=''){
 const available=profile.daily!==today(),rare=profile.rare>0&&!opened;
 const wasRare=opened==='rare',showRare=rare||wasRare,ready=rare||available&&!wasRare;
 const title=showRare?'Coffre rare':'Cadeau du jour';
 const before=profile.bonuses-Number(opened==='daily');
 dialog(title,'<div class="sunburst '+(ready?'':'opened')+'"><i></i><img alt="" src="art/'+(ready?'chest':'reward')+'.webp"></div>'+
 '<div class="loot">'+(showRare?'15 min de vies infinies':'<strong>+1</strong> coup bonus')+'</div>'+
 '<div class="diff">'+(showRare?rare?'En réserve ×'+profile.rare:'Activé · '+timer(profile.until):ready||opened==='daily'?'Stock　'+before+'　➜　'+(before+1):'Dans ton coffre ×'+profile.bonuses)+'</div>'+
 '<button class="main claim" id="daily" '+(ready?'':'disabled')+'>'+(ready?rare?'Activer':'Récupérer':'✓ Reçu !')+'</button>'+
 '<div class="tomorrow">'+(wasRare?'<button id="again">Voir mes cadeaux ›</button>':rare?'<button id="later">Garder pour plus tard ›</button>':available?'Un coup de plus quand tu en as besoin.':'<span id="tomorrow">Dans '+timer(midnight())+'</span>')+'</div>'+
 '<div class="tray"><button id="wheel"><i></i>Roue'+(profile.spin!==today()?'<b>1</b>':'')+'</button><button id="items"><i>ϟ</i>Objets</button><button id="costumes"><img src="art/crown.svg" alt="">Styles</button></div>'+
 '<div class="series">Série　'+[1,2,3,4,5].map(i=>'<b class="'+(profile.streak>=i?'lit':'')+'">'+(i===3?'♥':i===5?'★':i)+'</b>').join('')+'</div>');
 if($('again'))$('again').onclick=()=>chest();
 if($('later'))$('later').onclick=()=>chest('later');
 $('daily').onclick=()=>{
  if(rare&&profile.rare){profile.rare--;profile.until=Math.max(profile.until||0,Date.now())+900000}
  else if(profile.daily!==today()){profile.daily=today();profile.bonuses++}
  else return;
  persist();refresh();chest(rare?'rare':'daily');sound(392,494,587,784,988,1175);burst($('panel'),177,164)
 };
 $('costumes').onclick=looks;$('items').onclick=()=>stockPanel();$('wheel').onclick=wheel
}
function wheel(){
 const keys=[...Object.keys(toolsList),'bonus','time'],labels=['Marteau','Bouclier','Éclair','Gel','Coup bonus','Vies ∞ · 15 min'];
 const done=profile.spin===today(),angle=done?-60*profile.wedge:0;
 dialog('Roue du jour','<div class="dial"><div id="disc" style="transform:rotate('+angle+'deg)">'+
  ['⚒','♥','ϟ','❄','+1','∞'].map((v,i)=>'<b style="transform:rotate('+i*60+'deg)">'+v+'</b>').join('')+'</div></div>'+
  '<div class="loot" id="gain">'+(done?labels[profile.wedge]+' ✓':'Un tour gratuit !')+'</div>'+
  '<button class="main claim" id="spin" '+(done?'disabled':'')+'>'+(done?'À demain !':'Tourner')+'</button><p>Chaque jour, gagne un objet, un coup bonus ou 15 minutes de vies infinies.</p>',()=>chest());
 $('spin').onclick=async()=>{
  if(profile.spin===today())return;
  const i=Math.floor(Math.random()*6),key=keys[i];
  profile.spin=today();profile.wedge=i;
  if(key==='bonus')profile.bonuses++;
  else if(key==='time')profile.until=Math.max(profile.until||0,Date.now())+900000;
  else profile.items[key]++;
  persist();$('spin').disabled=true;$('return').disabled=true;
  const disc=$('disc');
  sound(330,392,494);
  if(!lessMotion.matches)await disc.animate([{transform:'rotate(0deg)'},{transform:'rotate('+(1800-i*60)+'deg)'}],{duration:2450,easing:'cubic-bezier(.14,.66,.17,1)',fill:'forwards'}).finished.catch(()=>{});
  if(!disc.isConnected)return;
  wheel();refresh();sound(392,494,587,784,988);burst($('panel'),178,238)
 }
}
function quest(){
 if(profile.quest?.day!==today()){
  const cleared=Object.keys(profile.records);
  profile.quest={day:today(),index:+cleared[Math.floor(Math.random()*cleared.length)]||0};
  persist()
 }
 const {index,done}=profile.quest,p=challenges[index];
 dialog('Défi du jour','<div class="medal">★</div><div class="loot">Niveau '+(index+1)+'</div><p>Gagne trois étoiles en '+p.par+' coup'+(p.par>1?'s':'')+', sans indice ni coup supplémentaire.</p><div class="garden">✿</div><p>Une fleur exclusive pour ton refuge</p><button class="main claim" id="try">'+(done?'Voir ma fleur':'Jouer')+'</button>');
 $('try').onclick=done?()=>refuge():()=>openNode(index)
}
function refuge(page=Math.max(0,Math.floor((profile.hatched-1)/6)),hatch=false){
 const n=profile.hatched,start=page*6,theme=profile.garden||0;
 let family='';
 for(let i=start;i<Math.min(n,start+6);i++){
  const name=['rabbit','fox','chick','penguin'][i%4];
  family+='<div class="friend '+(hatch&&i===n-1?'born':'')+'"><img alt="" style="filter:hue-rotate('+Math.floor(i/4)*21+'deg)" src="art/'+name+'.svg"><small>'+['Mochi','Pico','Lili','Flocon','Pom','Prune','Bulle','Kiki','Tiko','Lune','Milo'][i%11]+'</small></div>'
 }
 dialog('Mon refuge','<div id="meadow" class="garden'+theme+'"><div class="family">'+family+'</div>'+
 '<div class="petals">'+'✿'.repeat(Math.min(9,profile.flowers))+'</div></div>'+
 '<div class="paging"><button id="prev" '+(!page?'disabled':'')+'>‹</button><span>'+n+' ami'+(n>1?'s':'')+'　·　✿ '+profile.flowers+'</span><button id="more" '+(start+6>=n?'disabled':'')+'>›</button></div>'+
 '<button class="main claim" id="hatch" '+(eggs()?'':'disabled')+'>'+(eggs()?'Faire éclore · '+eggs():'Œuf · '+rescued()%15+' / 15')+'</button>'+
 '<p>Un œuf tous les 15 nouveaux niveaux.</p><button class="wide" id="garden">Décor · '+['Prairie','Sakura','Crépuscule'][theme]+'　›</button>');
 $('prev').onclick=()=>refuge(page-1);$('more').onclick=()=>refuge(page+1);
 $('hatch').onclick=()=>{
  if(!eggs())return;
  profile.hatched++;persist();refresh();refuge(undefined,true);sound(392,494,587,784,988);burst($('panel'),170,305)
 };
 $('garden').onclick=()=>{profile.garden=(theme+1)%3;persist();refuge(page)}
}
