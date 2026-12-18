'use strict';
// Each scene uses a 420 × 900 coordinate system. The SVG and the levels share the same anchors.
const zones=[
 {name:'Baie des flocons',id:'bay',friend:'penguin',guard:[314,353],
  points:[[239,726],[134,691],[92,603],[190,561],[286,574],[329,481],[235,446],[137,465],[93,377],[193,346]]},
 {name:'Sources fleuries',id:'springs',friend:'fox',guard:[106,350],
  points:[[144,729],[249,707],[326,640],[248,570],[146,592],[78,522],[163,463],[268,481],[327,396],[230,348]]},
 {name:'Palais des aurores',id:'palace',friend:'rabbit',guard:[314,349],
  points:[[254,732],[148,705],[88,625],[179,568],[280,593],[327,500],[237,456],[126,459],[102,368],[205,346]]}
];
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
let lastStop=null,seenZone=0;
function mapTrail(z,done){
 const points=zones[z].points;
 let line='M'+points[0].join(' '),traveled=line;
 for(let i=1;i<points.length;i++){
  const a=points[Math.max(0,i-2)],b=points[i-1],c=points[i],d=points[Math.min(i+1,9)];
  line+=' C'+[b[0]+(c[0]-a[0])*.21,b[1]+(c[1]-a[1])*.21,c[0]-(d[0]-b[0])*.21,c[1]-(d[1]-b[1])*.21,...c].join(' ');
  if(i<=done)traveled=line
 }
 return '<svg class="trailMap" viewBox="0 0 420 900" preserveAspectRatio="none" aria-hidden="true">'+
  '<path d="'+line+'" stroke="#4360ab47" stroke-width="26" transform="translate(0 5)"/>'+
  '<path d="'+line+'" stroke="white" stroke-width="25"/>'+
  '<path d="'+line+'" stroke="var(--track)" stroke-width="18"/>'+
  '<path d="'+line+'" stroke="var(--glint)" stroke-width="13"/>'+
  '<path d="'+traveled+'" stroke="#ec8516" stroke-width="18"/>'+
  '<path d="'+traveled+'" stroke="#ffce39" stroke-width="13"/>'+
  '<path d="'+line+'" stroke="#fff" stroke-width="6" stroke-dasharray="3 15" stroke-linecap="round" class="flow"/></svg>'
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
function worldStars(z){
 let sum=0;
 for(let n=z*10;n<z*10+10;n++)sum+=profile.records[n]||0;
 return sum
}
function zonePanel(){
 panel('<h2>Les trois mondes</h2>'+zones.map(({name,id},i)=>{
  const sum=worldStars(i);
  return '<button class="destination '+id+'" data-zone="'+i+'">'+name+'<small>★ '+sum+' / 30</small></button>'
 }).join('')+'<button class="main" id="return">Retour</button>');
 $('return').onclick=closePanel;
 document.querySelectorAll('.destination').forEach(el=>el.onclick=()=>{
  closePanel();goZone(+el.dataset.zone,true)
 })
}
function goZone(z,smooth=false){
 const scroll=$('journey');
 scroll.scrollTo({top:(2-z)*scroll.getBoundingClientRect().height/($('stage').getBoundingClientRect().width/420),behavior:smooth&&!lessMotion.matches?'smooth':'instant'});
 showZone(z)
}
function showZone(z){
 seenZone=z;
 document.body.className=zones[z].id;
 const n=currentLevel();
 const target=z===Math.floor(n/10)?n:z*10;
 $('play').textContent=unlocked(target)?'Jouer · '+(target+1):'Accès verrouillé';
 $('play').classList.toggle('notOpen',!unlocked(target));
 $('play').onclick=()=>openNode(target);
 $('world').dataset.zone=z;
 document.querySelectorAll('.scene').forEach(el=>el.classList.toggle('visible',el.dataset.z==z))
}
function centerLevel(){goZone(Math.floor(currentLevel()/10),true)}
function openNode(i){
 if(unlocked(i)){expert.start(i);return}
 info('Niveau '+(i+1),'Termine le niveau '+i+' pour ouvrir ce passage.'+
  (rewards[i+1]?'<br>Récompense · '+rewards[i+1][0]:''))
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
function guard(scene,z){
 const {guard:[x,y],friend}=zones[z],last=10*z+9;
 const saved=!!profile.records[last];
 const el=document.createElement('button');
 el.className='guard';el.style.left=x+'px';el.style.top=y/9+'%';
 el.setAttribute('aria-label',saved?'Animal sauvé':'Gloups');
 el.innerHTML='<img alt="" src="art/'+(saved?friend:'gloups')+'.svg">';
 el.onclick=()=>{
  sound(...(saved?[530,720,840]:[305,247,205]));
  if(!lessMotion.matches)el.animate([{transform:'translateY(0)'},{transform:'translateY(-21px) rotate(10deg)'},{transform:'translateY(0)'}],{duration:420});
  const old=scene.querySelector('.bubble');
  if(old)old.remove();
  const bubble=document.createElement('span');bubble.className='bubble';
  bubble.textContent=saved?'Merci !':['J’ai faim !','Miam !','À table !'][z];
  bubble.style.left=(x-56)+'px';bubble.style.top='calc('+y/9+'% - 81px)';
  scene.append(bubble);setTimeout(()=>bubble.remove(),1700)
 };
 scene.append(el)
}
function placeFriend(scene,z,n){
 const {points,friend}=zones[z];
 const k=n%10;
 const avatar=document.createElement('div');
 avatar.className=k?'traveler small':'traveler';
 avatar.innerHTML='<img src="art/'+friend+'.svg" alt="">';
 const [x,y]=points[k];
 // Leave room for the previous and next medals on the bends.
 const offsets=[
  [[0,-57],[34,-48],[-16,-56],[-2,-54],[-17,-54],[22,-53],[30,-51],[20,-55],[-60,-12],[-15,62]],
  [[-12,-55],[-26,-55],[20,-55],[50,-36],[-4,-53],[-16,-53],[1,-54],[-30,-50],[57,-16],[-12,65]],
  [[-4,-55],[10,-57],[-20,-55],[-5,-55],[-24,-48],[0,-55],[26,-51],[36,-50],[-60,-12],[-24,61]]
 ][z];
 const [ox,oy]=offsets[k];
 const scale=scene.clientHeight/900;
 avatar.style.left=x+ox+'px';avatar.style.top='calc('+y/9+'% + '+oy+'px)';
 scene.append(avatar);
 if(lastStop===n-1&&!lessMotion.matches){
  const [a,b]=k?points[k-1]:[x-100,y+72];
  const dx=a-x-ox,dy=(b-y)*scale-oy-44;
  const jump=avatar.animate([{transform:'translate('+dx+'px,'+dy+'px) rotate(-8deg)'},
    {transform:'translate('+dx*.46+'px,'+(dy*.5-44)+'px) rotate(8deg)',offset:.47},
    {transform:'translate(0,0)'}],{duration:630,easing:'ease-in-out'});
  jump.onfinish=()=>{if(scene.isConnected)burst(scene,x,y*scale)}
 }
}
function showMap(){
 gloups.reset();closePanel();mode='map';
 $('stage').classList.remove('ended');$('stage').classList.add('mapping');
 $('challenge').hidden=true;$('world').hidden=false;
 const n=currentLevel();
 $('score').innerHTML='<i>★</i>'+Object.values(profile.records).reduce((a,b)=>a+b,0);
 $('road').replaceChildren();
 for(let z=2;z>=0;z--){
  const {name,id,points}=zones[z];
  const scene=document.createElement('section');scene.dataset.z=z;scene.className='scene '+id;
  scene.setAttribute('aria-label',name);
  scene.innerHTML='<div class="light"></div>'+weather()+mapTrail(z,Math.min(9,n-z*10))+
   '<button class="banner" aria-label="'+name+' · Choisir un monde"><span>'+name+'</span><small>MONDE '+(z+1)+'　▾</small></button>';
  const banner=scene.querySelector('.banner');
  if(worldStars(z)===30){
   banner.classList.add('perfect');
   banner.querySelector('small').textContent='★ 30 / 30　▾'
  }
  banner.onclick=zonePanel;
  $('road').append(scene);
  points.forEach(([x,y],k)=>{
   const i=z*10+k;
   const btn=document.createElement('button'),locked=!unlocked(i),stars=profile.records[i]||0;
   btn.className='node '+(locked?'locked':i===n?'current':'done');
   btn.style.left=x+'px';btn.style.top=y/9+'%';btn.dataset.index=i;
   btn.setAttribute('aria-label','Niveau '+(i+1)+(locked?', verrouillé':stars?', '+stars+' étoiles':''));
   btn.innerHTML=(i+1)+(locked?'<span class="lock"></span>':'')+
    (stars?'<small>'+'★'.repeat(stars)+'</small>':'')+
    (rewards[i+1]&&!stars?'<b class="parcel"></b>':'');
   btn.onclick=()=>openNode(i);scene.append(btn)
  });
  guard(scene,z);
  if(z===Math.floor(n/10)&&!profile.records[n])placeFriend(scene,z,n)
 }
 refresh();goZone(Math.floor(n/10));lastStop=null
}
function enterZone(n){
 const z=Math.floor(n/10);
 document.body.className=zones[z].id;
 $('stage').classList.remove(...zones.map(z=>z.id));$('stage').classList.add(zones[z].id);
 $('sky').innerHTML=weather();
 if(!lessMotion.matches)$('challenge').animate([{opacity:0},{opacity:1}],{duration:285,easing:'ease-out'})
}
// Page by one world even on a short swipe. Keep native scrolling for the mouse and keyboard.
function mapGestures(){
 const view=$('journey');
 let pan=null,settle;
 view.addEventListener('touchstart',e=>{
  if(e.touches.length!==1)return;
  pan={zone:seenZone,top:view.scrollTop,y:e.touches[0].clientY,delta:0}
 },{passive:true});
 view.addEventListener('touchmove',e=>{
  if(!pan||e.touches.length!==1)return;
  pan.delta=e.touches[0].clientY-pan.y;
  if(Math.abs(pan.delta)<8&&!pan.active)return;
  pan.active=true;
  if(e.cancelable)e.preventDefault();
  clearTimeout(settle);
  view.classList.add('panning');
  view.scrollTop=pan.top-pan.delta*420/$('stage').getBoundingClientRect().width
 },{passive:false});
 function finish(e){
  if(pan?.active){
   if(e.cancelable)e.preventDefault();
   const step=e.type==='touchend'&&Math.abs(pan.delta)>45?Math.sign(pan.delta):0;
   goZone(Math.min(2,Math.max(0,pan.zone+step)),true);
   settle=setTimeout(()=>view.classList.remove('panning'),800)
  }
  pan=null
 }
 view.addEventListener('touchend',finish,{passive:false});
 view.addEventListener('touchcancel',finish,{passive:false})
}
