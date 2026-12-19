'use strict';
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
let lastStop=null,seenZone=0;
const routes=[
 [[249,729],[141,704],[83,616],[181,566],[292,581],[341,490],[248,445],[138,466],[92,378],[197,350]],
 [[144,729],[249,707],[326,640],[248,570],[146,592],[78,522],[163,463],[268,481],[327,396],[230,348]],
 [[254,732],[148,705],[88,625],[179,568],[280,593],[327,500],[237,456],[126,459],[102,368],[205,346]],
 [[186,734],[294,709],[331,616],[226,578],[119,586],[67,496],[166,464],[271,476],[324,383],[218,350]],
 [[286,725],[169,718],[78,659],[129,569],[240,584],[337,526],[272,442],[160,466],[84,390],[188,347]]
];
const lands=['bay','springs','palace','mill','grove','village'];
const names=['Baie des flocons','Sources fleuries','Palais des aurores','Moulin ambré','Forêt lumière','Village étoilé'];
const endings=['du levant','des vents','du couchant','des lucioles','de cristal','du solstice','des songes','de brume','des étoiles','des glaces','de nacre','des neiges','des merveilles','de jade','du soleil','de lune'];
const zones=Array.from({length:challenges.length/10},(_,i)=>{
 const l=i%6,cycle=Math.floor(i/6);
 const points=routes[(i+cycle)%5].map(([x,y],k)=>[
  (cycle%2?420-x:x)+Math.round(Math.sin(cycle*1.7+k)*Math.min(11,cycle*5)),
  y+Math.round(Math.sin(k*1.3+cycle)*Math.min(9,cycle*4))
 ]);
 return {id:lands[l],points,name:cycle?names[l].split(' ')[0]+' '+endings[cycle-1]:names[l],hue:cycle?((cycle*29)%80)-40:0}
});
function currentWorld(){return Math.floor(currentLevel()/10)}
function accessible(z){return !!zones[z]&&(z<=currentWorld()||worldStars(z)>0)}
function availableWorlds(){return zones.map((_,z)=>z).filter(accessible)}
function worldStars(z){
 let sum=0;
 for(let i=z*10;i<z*10+10;i++)sum+=profile.records[i]||0;
 return sum
}
function mapTrail(z,done){
 const points=zones[z].points;
 let line='M'+points[0].join(' '),traveled='',leg='';
 for(let i=1;i<10;i++){
  const a=points[Math.max(0,i-2)],b=points[i-1],c=points[i],d=points[Math.min(i+1,9)];
  const arc=' C'+[b[0]+(c[0]-a[0])*.23,b[1]+(c[1]-a[1])*.23,c[0]-(d[0]-b[0])*.23,c[1]-(d[1]-b[1])*.23,...c].join(' ');
  line+=arc;
  if(i<=done){traveled=line;leg='M'+b.join(' ')+arc}
 }
 const [x,y]=points[9],end=points[8][0]<210?329:90;
 line+=' C'+[x+(end-x)*.35,y-30,end+(x-end)*.24,377,end,351].join(' ');
 if(profile.records[z*10+9])traveled=line;
 const path=(d,c,w,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
 const flow=(d,i,duration,repeat='indefinite')=>'<g><animateMotion path="'+d+'" dur="'+duration+'s" begin="'+i+'s" repeatCount="'+repeat+'"/><circle r="14" fill="#ffffbf" opacity=".26"/><circle r="7" fill="#ffef80"/><path d="M0 -15L3 -3L13 0L3 3L0 15L-3 3L-13 0L-3 -3Z" fill="white"/></g>';
 return '<svg class="trailMap" viewBox="0 0 420 900" preserveAspectRatio="none" stroke-linecap="round" aria-hidden="true">'+
  '<defs><linearGradient id="rainbow'+z+'" x2="0" y2="100%"><stop stop-color="#f6adff"/><stop offset=".25" stop-color="#ad79ff"/><stop offset=".54" stop-color="#4f99fc"/><stop offset=".75" stop-color="#36e3ed"/><stop offset="1" stop-color="#549aff"/></linearGradient></defs>'+
  path(line,'#4457b048',30,'transform="translate(0 5)"')+path(line,'#fff',30)+
  path(line,'url(#rainbow'+z+')',25)+path(line,'#ffffff8e',9,'transform="translate(0 -3)"')+
  (traveled?path(traveled,'#db7c21',25)+path(traveled,'#ffb932',21)+path(traveled,'#ffe97c',13):'')+
  path(line,'#fff',8,'stroke-dasharray="1 19" class="flow"')+
  (lessMotion.matches?'':flow(line,0,6)+flow(line,-3,6)+(leg&&lastStop===z*10+done-1?flow(leg,0,.7,1):''))+'</svg>'
}
function decorations(month=new Date().getMonth()){
 const theme=month===9?'spooky':month===11||month<2?'frost':month<5?'bloom':month<8?'sun':'leaves';
 return '<div class="season '+theme+'" aria-hidden="true">'+[0,1].map(side=>
  '<svg viewBox="0 0 120 62"><path d="M-5 7Q56 74 126 2" stroke="#674880" stroke-width="2.7" fill="none"/>'+
  Array.from({length:6},(_,k)=>{
   const x=k*20+9,y=11+30*Math.sin((x+4)*Math.PI/129);
   const c=['#ff4572','#ffca26','#59fff0'][k%3];
   const symbol={spooky:'✦',frost:'❄',bloom:'✿',sun:'☀',leaves:'◆'}[theme];
   return '<g style="animation-delay:-'+k*.31+'s">'+(k%2?'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+c+'" stroke="white"/>':'<text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" fill="'+(theme==='spooky'?'#ff8b21':theme==='frost'?'white':c)+'" stroke="#7b4c85" stroke-width="1.5" paint-order="stroke fill" font-size="17">'+symbol+'</text>')+'</g>'
  }).join('')+'</svg>').join('')+'</div>'
}
function weather(){
 let html='<div class="weather" aria-hidden="true">';
 for(let k=0;k<19;k++){
  html+='<i style="left:'+((k*47+7)%100)+'%;--drift:'+((k%5-2)*24)+'px;animation-duration:'+(7+k%6)+'s;animation-delay:-'+((k*.61+2)%(7+k%6))+'s"></i>'
 }
 for(let k=0;k<9;k++){
  html+='<b style="left:'+(6+((k*37+7)%88))+'%;top:'+(12+((k*17+2)%72))+'%;animation-delay:-'+(k*.77)+'s"></b>'
 }
 return html+'</div>'
}
function openNode(i){
 if(unlocked(i)){
  replenish();if(!profile.lives&&!freeLife()){livesPanel();return}
  const z=Math.floor(i/10);
  if(z!==seenZone)fly(z,false,()=>expert.start(i));
  else expert.start(i);
  return
 }
 info('Niveau '+(i+1),'Termine le niveau '+i+' pour ouvrir ce passage.'+
  (rewards[i+1]?'<br>Récompense · '+rewards[i+1][0]:hasPrize(i+1)?'<br>Récompense · +1 coup bonus':''))
}
function burst(parent,x,y){
 if(lessMotion.matches)return;
 for(let i=0;i<14;i++){
  const star=document.createElement('i');
  star.className='burst';star.style.left=x+'px';star.style.top=y+'px';
  star.textContent=i%2?'★':'✦';parent.append(star);
  const theta=i*Math.PI/7,distance=44+(i%3)*17;
  const dx=Math.cos(theta)*distance,dy=Math.sin(theta)*distance;
  const anim=star.animate([{transform:'scale(.3)',opacity:0},{opacity:1,offset:.12},
   {transform:'translate('+dx+'px,'+(dy-25)+'px) rotate(140deg)',opacity:1,offset:.58},
   {transform:'translate('+dx*1.1+'px,'+(dy+18)+'px) scale(.25) rotate(260deg)',opacity:0}],
   {duration:810,delay:i*16,fill:'both'});
  anim.onfinish=()=>star.remove()
 }
}
function zonePanel(){
 const current=currentLevel(),active=currentWorld();
 const list=availableWorlds().map(z=>{
  const {name,id}=zones[z];
  let cells='';
  for(let i=z*10;i<z*10+10;i++){
   if(!unlocked(i))continue;
   cells+='<button data-level="'+i+'" class="pick '+(i===current?'here':'')+'">'+(i+1)+'<small>'+(i===current&&!profile.records[i]?'Ici':'★'.repeat(profile.records[i]||0))+'</small></button>'
  }
  return '<section class="chapter '+id+'" data-chapter="'+z+'"><button class="panorama" data-zone="'+z+'"><span>MONDE '+(z+1)+'　·　★ '+worldStars(z)+'/30</span>'+name+'<b>›</b></button><div class="picks">'+cells+'</div></section>'
 }).join('');
 const secret=availableWorlds().length<zones.length?
  '<div class="mystery"><b>✦　?　✦</b>D’autres mondes t’attendent…<small>Termine le niveau '+(active+1)*10+' pour ouvrir le passage.</small></div>':'';
 panel('<h2>Mondes</h2><button class="locate" id="locate">◎　Mon niveau · '+(current+1)+'</button><div class="shelf" id="atlas">'+list+secret+'</div><button class="main" id="return">Retour</button>');
 $('panel').classList.add('collection');
 $('return').onclick=closePanel;
 $('atlas').querySelectorAll('[data-level]').forEach(el=>el.onclick=()=>openNode(+el.dataset.level));
 $('atlas').querySelectorAll('[data-zone]').forEach(el=>el.onclick=()=>goZone(+el.dataset.zone,true));
 const locate=z=>{
  const chapter=$('atlas').querySelector('[data-chapter="'+z+'"]');
  $('atlas').scrollTop=chapter.offsetTop-8
 };
 $('locate').onclick=()=>locate(active);
 locate(seenZone)
}
function sceneNode(z,n){
 const {name,id,points,hue}=zones[z],stars=worldStars(z);
 const scene=document.createElement('section');scene.dataset.z=z;scene.className='scene visible '+id;
 scene.style.setProperty('--shift',hue+'deg');
 const distance=Math.min(9,n-z*10);
 const perfect=stars===30;
 const current=z===currentWorld();
 const frontier=current&&z<zones.length-1;
 scene.innerHTML='<div class="land"></div><div class="light"></div>'+weather()+decorations()+mapTrail(z,distance)+
 '<button class="banner '+(perfect?'perfect':'')+'"><small>MONDE '+(z+1)+'　▾</small>'+name+'</button>'+
 '<button class="pass '+(frontier?'mystic':'')+'" aria-label="Mondes"><span class="arch"><i></i></span><b>'+
 (frontier?'À venir':z===zones.length-1?'Sommet':'Monde '+(z+2))+'</b></button>';
 scene.querySelector('.banner').onclick=zonePanel;
 scene.querySelector('.pass').onclick=()=>!frontier&&accessible(z+1)?goZone(z+1,true):zonePanel();
 points.forEach(([x,y],k)=>{
  const i=z*10+k;
  const btn=document.createElement('button'),locked=!unlocked(i),count=profile.records[i]||0;
  btn.className='node '+(locked?'locked':i===n?'current':'done')+(i>98?' large':'');
  btn.style.left=x+'px';btn.style.top=y/9+'%';btn.dataset.index=i;
  btn.setAttribute('aria-label','Niveau '+(i+1)+(locked?', verrouillé':count?', '+count+' étoiles':''));
  btn.innerHTML=(i+1)+(locked?'<span class="lock"></span>':'')+
    (count?'<small>'+'★'.repeat(count)+'</small>':'')+
    (i===n&&!count?'<i class="pointer"></i>':'')+
    (hasPrize(i+1)&&!count?'<b class="parcel"></b>':'');
  btn.onclick=()=>openNode(i);scene.append(btn)
 });
 scene.querySelector('.pass').style.left=(points[8][0]<210?329:90)+'px';
 return scene
}
let passage=0;
function preload(url){
 const img=new Image();img.src=url;
 return img.decode?img.decode().catch(()=>{}):Promise.resolve()
}
preload('art/flight.svg');
async function fly(z,discovery,arrive){
 if($('flight'))return;
 if(lessMotion.matches){
  arrive();
  const destination=mode==='map'?$('road'):$('challenge');
  destination.animate([{opacity:.32},{opacity:1}],{duration:320,easing:'ease-out'});
  return
 }
 const {name,id}=zones[z],sign=z>=seenZone?1:-1;
 const layer=document.createElement('div');layer.id='flight';layer.className=id;
 const clouds=Array.from({length:9},(_,i)=>'<i class="cloud" style="top:'+((i*37)%95)+'%;left:'+(-39+i%4*32)+'%;--size:'+(0.6+(i%3)*.33)+'"></i>').join('');
 layer.innerHTML='<div class="blue"></div>'+clouds+weather()+
  '<img src="art/flight.svg" alt=""><div class="welcome"><small>'+(discovery?'NOUVEAU MONDE':'MONDE')+'　'+(z+1)+'</small>'+name+'</div>';
 $('stage').append(layer);
 const wait=t=>new Promise(resolve=>setTimeout(resolve,t));
 const ready=Promise.race([preload('art/'+id+'.webp'),wait(2400)]);
 const run=(el,frames,duration,delay=0,easing='ease-in-out')=>el.animate(frames,{duration,delay,easing,fill:'both'});
 const cloudsIn=layer.querySelectorAll('.cloud'),balloon=layer.querySelector('img'),label=layer.querySelector('.welcome');
 const previous=$('road').lastElementChild;
 if(previous&&mode==='map')run(previous,[{transform:'none'},{transform:'translateY('+sign*90+'px) scale(1.23)'}],740);
 run(layer.querySelector('.blue'),[{opacity:0},{opacity:1}],640);
 cloudsIn.forEach((c,i)=>run(c,[{transform:'translateX('+(i%2?175:-175)+'%)'},{transform:'translateX(0)'}],680,i*38));
 run(balloon,[{transform:'translate(-230px,480px) rotate(-23deg) scale(.5)'},{transform:'translate(18px,-16px) rotate(9deg)',offset:.78},{transform:'none'}],980,0,'cubic-bezier(.15,.55,.3,1)');
 run(label,[{opacity:0,transform:'scale(.42) translateY(60px)'},{opacity:1,transform:'scale(1.08)',offset:.7},{opacity:1,transform:'none'}],470,410);
 sound(262,330,392,523,659,784,1047);
 await Promise.all([wait(885),ready]);
 arrive();
 const scene=$('road').lastElementChild;
 if(mode==='map'){
  run(scene,[{transform:'translateY('+(-90*sign)+'px) scale(1.18)'},{transform:'none'}],1040,480);
  scene.querySelectorAll('.node').forEach((el,k)=>run(el,[{opacity:0,scale:'.45'},{opacity:1,scale:'1.1',offset:.65},{opacity:1,scale:'1'}],355,780+39*(sign>0?k:9-k)));
 }
 burst(layer,210,layer.clientHeight*.39);
 await wait(495);
 run(balloon,[{transform:'none'},{transform:'translate(226px,-660px) rotate(19deg) scale(.45)'}],880,0,'ease-in');
 run(label,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-65px) scale(.87)'}],440,85);
 cloudsIn.forEach((c,i)=>run(c,[{transform:'none'},{transform:'translateX('+(i%2?-160:160)+'%)'}],730,i*22));
 run(layer,[{opacity:1},{opacity:0}],610,195);
 await wait(850);layer.remove()
}
function goZone(z,smooth=false,discovery=false){
 if(!accessible(z))return;
 if(smooth&&seenZone!==z){fly(z,discovery,()=>goZone(z));return}
 closePanel();
 const n=currentLevel(),scene=sceneNode(z,n);
 seenZone=z;
 const token=++passage;
 const target=z===currentWorld()?n:Array.from({length:10},(_,i)=>z*10+i).find(unlocked);
 $('play').textContent='Jouer · '+(target+1);
 $('play').onclick=()=>openNode(target);
 document.body.className=zones[z].id;
 $('world').dataset.zone=z;
 $('road').replaceChildren(scene);
 if(!lessMotion.matches&&lastStop===n-1&&z===currentWorld()){
  if(n%10){
   const paths=scene.querySelectorAll('.trailMap path[stroke="#db7c21"],.trailMap path[stroke="#ffb932"],.trailMap path[stroke="#ffe97c"]');
   paths.forEach(p=>{
    const distance=p.getTotalLength();
    p.style.strokeDasharray=distance+' '+distance;
    p.animate([{strokeDashoffset:Math.min(115,distance)},{strokeDashoffset:0}],{duration:700})
   })
  }
  const [x,y]=zones[z].points[n%10];
  setTimeout(()=>{if(token===passage&&mode==='map')burst(scene,x,y*scene.clientHeight/900)},700)
 }
 lastStop=null
}
function showMap(discovery=false,arrived=false){
 if(!arrived&&mode!=='loading'&&seenZone!==currentWorld()){
  fly(currentWorld(),discovery,()=>showMap(false,true));return
 }
 gloups.reset();closePanel();mode='map';
 $('stage').classList.remove('ended');$('stage').classList.add('mapping');
 $('challenge').hidden=true;$('world').hidden=false;
 $('score').innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#ffcf34" fill-rule="evenodd" d="M6 3H26V5H31Q31 16 23 16Q21 20 18 20V24L24 26V29H8V26L14 24V20Q11 20 9 16Q1 16 1 5H6ZM5 8Q5 12 8 13L7 8ZM27 8H25L24 13Q27 12 27 8Z"/><path fill="white" d="M16 5L18 9L22 9L19 12L20 16L16 14L12 16L13 12L10 9L14 9Z"/></svg>'+Object.values(profile.records).reduce((a,b)=>a+b,0);
 refresh();goZone(currentWorld())
}
function enterZone(n){
 const z=Math.floor(n/10);seenZone=z;
 document.body.className=zones[z].id;
 $('stage').classList.remove(...lands);$('stage').classList.add(zones[z].id);
 $('sky').style.setProperty('--shift',zones[z].hue+'deg');
 $('sky').innerHTML=weather();
 if(!lessMotion.matches)$('challenge').animate([{opacity:0},{opacity:1}],{duration:285,easing:'ease-out'})
}
function mapGestures(){
 const view=$('journey');
 let start=null,last=0;
 function travel(direction){
  const open=availableWorlds(),next=open[open.indexOf(seenZone)+direction];
  if(next!==undefined)goZone(next,true);
  else if(direction>0)zonePanel()
 }
 view.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0].clientY:null},{passive:true});
 view.addEventListener('touchend',e=>{
  if(start===null)return;
  const diff=e.changedTouches[0].clientY-start;start=null;
  if(Math.abs(diff)<36)return;
  if(e.cancelable)e.preventDefault();
  travel(Math.sign(diff))
 },{passive:false});
 view.ontouchcancel=()=>{start=null};
 view.onwheel=e=>{
  if(Math.abs(e.deltaY)<6||Date.now()-last<850)return;
  last=Date.now();travel(-Math.sign(e.deltaY))
 }
}
