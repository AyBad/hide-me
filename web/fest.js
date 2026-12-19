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
function eggs(){return Math.floor(rescued()/15)+(profile.giftEggs||0)-profile.hatched}
function dialog(title,content,back=closePanel){
 panel('<h2>'+title+'</h2>'+content+'<button id="return" aria-label="Fermer">×</button>');
 $('panel').classList.add('collection','festival');
 $('return').onclick=back
}
function stockPanel(valid={},used={},consume){
 if(!Object.values(valid).some(Boolean)){info('Mes objets','Aucun objet utile ici.');return}
 dialog('Mes objets','<p>Coups bonus ×'+profile.bonuses+'　·　Indices '+profile.hints+'/3</p>'+
  Object.entries(toolsList).filter(([k])=>valid[k]).map(([k,[name,desc,icon]])=>{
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
 '<div class="loot">'+(showRare?(premium()?'+3 éclairs':'15 min de vies infinies'):'<strong>+1</strong> coup bonus')+'</div>'+
 '<div class="diff">'+(showRare?rare?'En réserve ×'+profile.rare:premium()?'Premium':'Activé · '+timer(profile.until):ready||opened==='daily'?'Stock　'+before+'　➜　'+(before+1):'Dans ton coffre ×'+profile.bonuses)+'</div>'+
 '<button class="main claim" id="daily" '+(ready?'':'disabled')+'>'+(ready?rare?'Activer':'Récupérer':'✓ Reçu !')+'</button>'+
 '<div class="tomorrow">'+(wasRare?'<button id="again">Voir mes cadeaux ›</button>':rare?'<button id="later">Garder pour plus tard ›</button>':available?'Un coup de plus quand tu en as besoin.':'<span id="tomorrow">Dans '+timer(midnight())+'</span>')+'</div>'+
 '<div class="tray"><button id="wheel"><i></i>Roue'+(profile.spin!==today()?'<b>1</b>':'')+'</button><button id="packs"><i>ϟ</i>Lots</button><button id="premium"><img src="art/crown.svg" alt="">Sans pub</button></div>'+
 '<button class="series" id="calendar">Calendrier · 7 jours '+(profile.daily!==today()?'✦':'')+'</button>');
 if($('again'))$('again').onclick=()=>chest();
 if($('later'))$('later').onclick=()=>chest('later');
 $('daily').onclick=()=>{
  if(rare&&profile.rare){profile.rare--;if(premium())profile.items.bolt+=3;else profile.until=Math.max(profile.until||0,Date.now())+900000}
  else if(profile.daily!==today()){takeDay()}
  else return;
  persist();refresh();chest(rare?'rare':'daily');sound(392,494,587,784,988,1175);burst($('panel'),177,164)
 };
 $('premium').onclick=()=>storePanel(true);$('packs').onclick=()=>storePanel(false);$('wheel').onclick=()=>wheel();$('calendar').onclick=calendar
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
