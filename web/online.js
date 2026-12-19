'use strict';
// The client holds only an unprivileged Supabase key. Passwords never enter game saves.
let api,connected=null,onlineReady=false,syncTimer,syncing=false,dirty=false,blocked=false;
const validName=s=>typeof s==='string'&&!/^joueur_[0-9]+$/i.test(s)&&/^[a-zA-Z0-9_]{3,18}$/.test(s);
const cloudFields=['records','lives','nextAt','hints','ice','fur','hat','bonuses','streak','rare','hatched','giftEggs','flowers','items','until','daily','dayCount','spin','wheelKeys','wedge','garden','quest'];
function snapshot(){
 return JSON.parse(JSON.stringify(Object.fromEntries(cloudFields.map(k=>[k,profile[k]]))))
}
function safeGame(game){
 if(!game?.records||Array.isArray(game.records)||typeof game.records!=='object')throw Error('save');
 for(const [k,v] of Object.entries(game.records))if(!/^(0|[1-9][0-9]{0,2})$/.test(k)||![1,2,3].includes(v))throw Error('save');
 const out={records:game.records,items:{}};
 for(const k of ['lives','nextAt','hints','ice','fur','hat','bonuses','streak','rare','hatched','giftEggs','flowers','until','dayCount','wedge','garden']){
  out[k]=Number.isSafeInteger(game[k])&&game[k]>=0?game[k]:0
 }
 out.lives=Math.min(out.lives,game.records[9]?6:5);out.hints=Math.min(out.hints,3);
 out.hatched=Math.min(out.hatched,Math.floor(Object.keys(game.records).length/15)+out.giftEggs);out.garden%=3;out.wedge%=7;
 for(const k of Object.keys(toolsList))out.items[k]=Number.isSafeInteger(game.items?.[k])&&game.items[k]>=0?game.items[k]:0;
 for(const k of ['daily','spin'])if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(game[k]))out[k]=game[k];
 if(Array.isArray(game.wheelKeys)&&game.wheelKeys.length===7&&game.wheelKeys.every(k=>[...Object.keys(toolsList),'time','bonus','jackpot','egg','flower','bouquet','rare','hint','triple'].includes(k)))out.wheelKeys=game.wheelKeys;
 if(game.quest?.day===today()&&Number.isInteger(game.quest.index)&&challenges[game.quest.index])out.quest={day:today(),index:game.quest.index,done:!!game.quest.done};
 return out
}
function welcome(){
 dialog('Bienvenue !','<div class="hero"></div>'+(read('welcome',false)?'<div class="loot guestID">'+guestName()+'</div>':'')+'<p>Sauvegarde tes étoiles et retrouve tes animaux sur un autre téléphone.</p><button class="main claim" id="create">Créer un compte</button><button class="wide" id="login">Se connecter</button><button class="sub" id="guest">Jouer en invité</button><p>En invité, la partie reste sur cet appareil.</p><button class="sub" id="startLang">文　Langue · '+language.toUpperCase()+'</button>',startGuest);
 $('startLang').onclick=()=>chooseLanguage(welcome);
 $('guest').onclick=startGuest;
 $('create').onclick=()=>authForm('signup');$('login').onclick=()=>authForm('login')
}
function initOnline(){
 try{
  api=supabase.createClient(serviceURL,publicKey,{auth:{detectSessionInUrl:false,storageKey:'aybad.session'}});
  api.auth.getSession().then(({data})=>{
   const linked=read('player',null);
   if(!data.session||linked?.id!==data.session.user.id||!validName(linked.name))return;
   connected=linked;onlineReady=true;scheduleSync()
  }).catch(()=>{})
 }catch{}
 addEventListener('online',scheduleSync);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleSync()})
}
function scheduleSync(){
 if(!onlineReady||blocked||!connected)return;
 dirty=true;clearTimeout(syncTimer);syncTimer=setTimeout(flush,650)
}
async function flush(){
 if(!connected||syncing||!dirty||blocked||!onlineReady)return;
 const user=connected,copy=snapshot(),content=JSON.stringify(copy);
 if(read('synced',null)===content){dirty=false;return}
 syncing=true;dirty=false;
 try{
  const {data,error}=await api.rpc('hm_sync',{p_game:copy,p_rev:user.rev});
  if(connected!==user)return;
  if(error){
   if(/stale_save|score_regression|calendar_regression/.test(error.message))blocked=true;
   throw error
  }
  user.rev=data;save('player',user);save('synced',content)
 }catch{dirty=true}
 finally{
  syncing=false;
  if(dirty&&!blocked&&connected===user)syncTimer=setTimeout(flush,8000)
 }
}
function account(){
 if(!connected){welcome();return}
 dialog('Mon compte','<div class="hero"></div><div class="loot nickname">'+connected.name+'</div><p>'+(blocked?'Autre sauvegarde détectée.':syncing||dirty?'Synchronisation en attente.':'Sauvegarde synchronisée.')+'</p>'+
 '<button id="reloadSave" class="main claim">Synchroniser</button><button class="wide" id="logout">Se déconnecter</button><p>Tu retrouveras ta partie d’invité.</p>',preferences);
 $('reloadSave').onclick=async()=>{await flush();if(!syncing)await linkPlayer(null)};
 $('logout').onclick=async()=>{
  if(dirty)await flush();
  if(dirty||syncing||blocked){warn('Synchronise tes scores avant de te déconnecter.');return}
  await api.auth.signOut({scope:'local'});
  onlineReady=false;connected=null;save('player',null);save('synced',null);
  save('journeyV1',read('guestCopy',null));save('guestCopy',null);location.reload()
 }
}
function warn(msg){if($('authStatus'))$('authStatus').textContent=msg;else info('Mon compte',msg)}
let resendAt=0;
function authForm(action,address='',legacy=false){
 const signup=action==='signup',choose=action==='choose',send=action==='send',code=action==='verify'||action==='reset',reset=action==='reset';
 const field=(id,type,placeholder,autocomplete)=>'<input id="'+id+'" aria-label="'+placeholder+'" type="'+type+'" placeholder="'+placeholder+'" autocomplete="'+autocomplete+'" required>';
 const title=choose?'Pseudo':signup?'Créer un compte':send||reset?'Mot de passe oublié':code?'Confirmer':'Se connecter';
 dialog(title,'<form id="auth" class="shelf" autocomplete="on">'+
  (choose||signup?field('alias','text','Pseudo','nickname')+'<small>3–18 · A–Z, a–z, 0–9, _</small>':'')+
  (choose||legacy?'':field('email','email','E-mail','email'))+
  (code?legacy?field('verify','text','Lien reçu par e-mail','off'):field('verify','text','Code reçu par e-mail','one-time-code'):'')+
  (choose||send||action==='verify'?'':field('password','password',signup||reset?'Mot de passe · 10 caractères min.':'Mot de passe',signup||reset?'new-password':'current-password'))+
  '<p id="authStatus" class="notice">'+(code?legacy?'Copie le lien de confirmation du message et colle-le ici.':'Saisis le code du message sans quitter le jeu.':signup?'Test · E-mails réservés à l’équipe Supabase. Seul ton pseudo sera visible avec tes scores.':'')+'</p>'+
  '<button class="main claim" id="submitAuth" type="submit">'+(send?'Envoyer':choose||code?'Confirmer':signup?'Créer':'Se connecter')+'</button></form>'+
  (action==='login'?'<button class="sub" id="forgot">Mot de passe oublié</button>':'')+
  (action==='login'||signup||send?'<button class="sub" id="received">J’ai déjà un code ou un lien</button>':'')+
  (code?'<button class="sub" id="switchCode">'+(legacy?'Utiliser un code':'J’ai reçu un lien')+'</button>'+(legacy?'':'<button class="sub" id="resend">Renvoyer le message</button>'):'')+
  '<button class="sub" id="visitor">Jouer en invité</button>',welcome);
 if($('email'))$('email').value=address;
 if(code&&!legacy)$('verify').inputMode='numeric';
 const mail=()=>$('email')?.value.trim()||address;
 $('visitor').onclick=startGuest;
 if($('received'))$('received').onclick=()=>authForm(send?'reset':'verify',mail());
 if($('forgot'))$('forgot').onclick=()=>authForm('send',mail());
 if(code)$('switchCode').onclick=()=>authForm(action,mail(),!legacy);
 if($('resend'))$('resend').onclick=async()=>{
  if(!$('email').reportValidity())return;
  const btn=$('resend'),email=mail();
  if(Date.now()<resendAt){warn('Réessaie dans une minute.');return}
  btn.disabled=true;
  try{
   const {error}=reset?await api.auth.resetPasswordForEmail(email):await api.auth.resend({type:'signup',email});
   if(error)throw error;
   resendAt=Date.now()+60000;if(btn.isConnected)warn('Consulte ta boîte de réception.')
  }catch{if(btn.isConnected)warn('Envoi impossible. Réessaie plus tard.')}
  finally{btn.disabled=false}
 };
 $('auth').onsubmit=async e=>{
  e.preventDefault();
  const submit=$('submitAuth');if(submit.disabled)return;
  const name=$('alias')?.value.trim(),email=$('email')?.value.trim(),password=$('password')?.value;
  if((signup||choose)&&!validName(name)){warn(/^joueur_[0-9]+$/i.test(name)?'Ce pseudo est réservé aux invités.':'Pseudo invalide.');return}
  if((signup||reset)&&password.length<10){warn('10 caractères minimum.');return}
  if(!api){warn('Connexion indisponible.');return}
  submit.disabled=true;
  try{
   if(choose){await linkPlayer(name);return}
   let response;
   if(code){
    const value=$('verify').value.trim();
    if(legacy){
     const link=new URL(value),type=reset?'recovery':'signup';
     if(link.origin!==serviceURL||link.pathname!=='/auth/v1/verify'||link.searchParams.get('type')!==type||!link.searchParams.get('token'))throw Error('link');
     response=await api.auth.verifyOtp({token_hash:link.searchParams.get('token'),type})
    }else{
     const token=value.replace(/\s/g,'');
     if(!/^\d{6,10}$/.test(token))throw Error('token');
     response=await api.auth.verifyOtp({email,token,type:reset?'recovery':'email'})
    }
    if(!submit.isConnected)return;
    if(!response.error&&!response.data?.session)throw Error('session');
    if(!response.error&&reset){
     response=await api.auth.updateUser({password});
     if(response.error){
      if(submit.isConnected)warn('Mot de passe non modifié. Demande un nouveau code et choisis un autre mot de passe.');
      return
     }
    }
   }else if(send)response=await api.auth.resetPasswordForEmail(email);
   else response=signup?await api.auth.signUp({email,password,options:{data:{nickname:name}}}):await api.auth.signInWithPassword({email,password});
   if(!submit.isConnected)return;
   if(response.error)throw response.error;
   if(send||signup&&!response.data.session){resendAt=Date.now()+60000;authForm(send?'reset':'verify',email);return}
   await linkPlayer(name||response.data.user?.user_metadata?.nickname||null)
  }catch(err){
   if(!submit.isConnected)return;
   if(err.code==='email_not_confirmed'){authForm('verify',email);return}
   if(code){warn('Code ou lien invalide ou expiré. Demande un nouveau message.');return}
   warn(err.code==='invalid_credentials'?'E-mail ou mot de passe incorrect.':err.code==='email_not_confirmed'?'Confirme ton e-mail.':signup||send?'Envoi indisponible. En test, seules les adresses autorisées par Supabase peuvent recevoir un e-mail.':'Connexion impossible. Vérifie tes informations et le réseau.')
  }finally{submit.disabled=false}
 }
}
async function linkPlayer(name){
 try{
  const {data:{user}}=await api.auth.getUser();if(!user)throw Error('auth');
  const {data,error}=await api.rpc('hm_profile',{p_name:validName(name)?name:null});
  if(error?.code==='23505'){authForm('choose');warn('Ce pseudo est déjà pris.');return}
  if(error)throw error;
  if(!data||!validName(data.name)){authForm('choose');return}
  const attach=async restore=>{
   if(!connected)save('guestCopy',profile);
   onlineReady=false;blocked=false;dirty=false;
   if(restore){
    const remote=safeGame(data.game),local=snapshot();

    for(const k of cloudFields)delete profile[k];
    Object.assign(profile,remote);profile.run=null;
    for(const [k,n] of Object.entries(local.records))profile.records[k]=Math.max(n,profile.records[k]||0);
    if(local.spin===today()){profile.spin=today();profile.wedge=local.wedge;profile.wheelKeys=local.wheelKeys}
    if(local.daily===today())profile.daily=today();
   }
   connected={name:data.name,id:user.id,rev:data.rev};save('player',connected);save('synced',null);save('welcome',true);
   onlineReady=true;persist();applyStyle();showMap(false,true);if(data.rev>0)save('guideSeen',true);
   if(!firstGuide())account();
   await flush()
  };
  if(data.rev>0){
   dialog('Synchroniser','<div class="hero"></div><div class="loot nickname">'+data.name+'</div><p>★ '+Object.values(data.game.records).reduce((a,b)=>a+b,0)+'</p><p>Conserver les meilleures étoiles de chaque niveau et reprendre le stock du compte ?</p><button class="main claim" id="merge">Réunir les scores</button>',()=>{if(!connected)api.auth.signOut({scope:'local'});closePanel()});
   $('merge').onclick=()=>attach(true)
  }else await attach(false)
 }catch{warn('Synchronisation indisponible. Tes scores restent sur cet appareil.')}
}
function badge(level){
 return level>=1000?'Légende':level>=300?'Gardien des glaces':level>=15?'Sauveteur':'Explorateur'
}
async function ranking(weekly){
 const local={cleared:currentLevel()+(profile.records[999]?1:0),stars:Object.values(profile.records).reduce((a,b)=>a+b,0),pos:'–',nick:connected?.name||guestName(),delta:'–'};
 const row=(r,me=false)=>'<div class="rankrow '+(me?'me':'')+'"><b>#'+r.pos+'</b><span>'+(!connected&&me?'<bdi class="guestID">'+r.nick+'</bdi>':r.nick)+'<small>'+badge(r.cleared)+'</small></span><small>Niv. '+r.cleared+'</small><b>★ '+(weekly?r.delta:r.stars)+'</b></div>';
 dialog('Classement','<div class="tabs"><button class="'+(!weekly?'active':'')+'" id="global">Mondial</button><button class="'+(weekly?'active':'')+'" id="week">Semaine</button></div><p>'+(weekly?'Étoiles gagnées depuis lundi · UTC':'Top 100 · Niveaux puis étoiles')+'</p>'+
  '<div class="shelf ranklist" id="leaders">'+(connected?'…':'<div class="hero"></div><p>Connecte-toi pour rejoindre le classement mondial.</p><button class="wide" id="join">Mon compte</button>')+'</div><div id="mine">'+row(local,true)+'</div>');
 $('global').onclick=()=>ranking(false);$('week').onclick=()=>ranking(true);
 if(!connected){$('join').onclick=account;return}
 const list=$('leaders');
 try{
  await flush();const {data,error}=await api.rpc('hm_board',{p_weekly:weekly});
  if(!list.isConnected)return;
  if(error||!data?.mine)throw Error('rank');
  list.innerHTML=data.leaders.filter(r=>validName(r.nick)).map(r=>row(r,r.mine)).join('');
  $('mine').innerHTML=row(data.mine,true)
 }catch{list.textContent='Classement indisponible.'}
}
