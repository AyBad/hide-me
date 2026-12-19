"""Simulate email delivery and the Supabase API locally. Never contact an inbox."""
import os,sys
from playwright.sync_api import sync_playwright
os.environ['PLAYWRIGHT_BROWSERS_PATH']=os.path.abspath("work/pw")
os.environ['PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS']='1'
with sync_playwright() as pw:
 for engine in sys.argv[1:] or ['chromium','webkit']:
  b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {}))
  p=b.new_page(viewport={'width':375,'height':667},has_touch=True,is_mobile=True,reduced_motion='reduce')
  p.set_default_timeout(7000)
  p.route('https://*.supabase.co/**',lambda r:r.fulfill(json='joueur_70000',headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}))
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto('http://127.0.0.1:3000/')
  t,e=p.tap,p.evaluate
  def fresh():
   e("localStorage.clear()");p.reload()
  def mock():
   e("""() => {
    window.testTokens=[];window.savedPwd=false;window.sent=false;
    const user={id:'mock-id',user_metadata:{nickname:'Village'}};
    api={auth:{signUp:async()=>({data:{session:null}}),resend:async()=>{sent=true;return {}},
     resetPasswordForEmail:async()=>({}),getUser:async()=>({data:{user}}),
     verifyOtp:async payload=>{testTokens.push(payload);return payload.token==='00012345'||payload.token_hash==='test-token'?{data:{session:{user},user}}:{error:{code:'otp_expired'}}},
     updateUser:async()=>{savedPwd=true;return {data:{user}}}},
     rpc:async name=>({data:name==='hm_profile'?{rev:0,name:'Village'}:name==='hm_guest'?'joueur_70000':1})}
   }""")
  mock()
  t('#startLang');t('#lang1');assert p.inner_text('#guest')=='Play as guest'
  t('#create')
  p.fill('#alias','Village');p.fill('#email','user@example.invalid');p.fill('#password','mock-password')
  t('#submitAuth')
  assert p.input_value('#email')=='user@example.invalid'
  assert p.get_attribute('#verify','autocomplete')=='one-time-code'
  p.fill('#verify','123456');t('#submitAuth');assert not e('connected')
  e('resendAt=0');t('#resend');assert e('sent')
  p.fill('#verify','0001 2345');t('#submitAuth');p.wait_for_selector('#forward')
  assert e("testTokens[1].type==='email'&&testTokens[1].token==='00012345'&&connected.name==='Village'")
  t('#skipGuide');e('account()')
  assert p.inner_text('.nickname')=='Village'
  t('#reloadSave');assert p.is_visible('#logout')
  fresh();mock();t('#login');t('#forgot');p.fill('#email','user@example.invalid');t('#submitAuth')
  p.fill('#password','mock-password');p.fill('#verify','000000');t('#submitAuth');assert not e('savedPwd')
  p.fill('#verify','00012345');t('#submitAuth');assert e("savedPwd&&testTokens[1].type==='recovery'")
  fresh();mock();t('#login');t('#received');t('#switchCode')
  p.fill('#verify','https://example.invalid/auth/v1/verify?token=bad&type=signup');t('#submitAuth');assert e('testTokens.length===0')
  p.fill('#verify',e("serviceURL+'/auth/v1/verify?token=test-token&type=signup'"));t('#submitAuth');p.wait_for_selector('#forward')
  assert e("connected&&testTokens[0].token_hash==='test-token'")
  fresh();mock();t('#guest');assert p.inner_text('.guestID')=='joueur_70000'
  t('#skipGuide');e("for(let i=0;i<5;i++)profile.records[i]=2;persist()")
  p.reload();assert p.is_visible('#keepStars')
  t('#keepStars');t('#later');p.reload()
  assert not p.is_visible('#reminder') and e("guestName()==='joueur_70000'")
  e("for(let i=5;i<15;i++)profile.records[i]=2;persist()")
  p.reload();assert not p.is_visible('#reminder')
  e("save('reminder',{after:Date.now()-1,next:15})")
  p.reload();t('#keepStars');t('#never');assert e("read('reminder',{}).off")
  e("""() => {
   for(const pass of [false,true])for(const hints of [0,3])for(const index of [0,1,2,3,5,50,90,100,999]){
    profile.records=Object.fromEntries(Array.from({length:index},(_,i)=>[i,2]));
    profile.testPass=pass;profile.hints=hints;
    const keys=wedges();
    if(new Set(keys).size!==7||keys.some(k=>!itemTitle(k)||!itemIcon(k))||pass&&keys.includes('time')||hints===3&&keys.includes('hint'))throw Error('wheel')
   }
   profile.testPass=false;profile.hints=3;
   deliver('egg');deliver('flower');deliver('rare');deliver('hint');
   if(profile.hints!==3||safeGame(snapshot()).giftEggs!==1||eggs()!==67)throw Error('items');
   showMap(false,true)
  }""")
  t('#treasure');t('#packs');t('[data-offer="3"]');t('#simulate')
  assert e("profile.items.bolt===25&&profile.items.shield===24&&profile.items.hammer===24")
  assert not errors,errors
  print(engine,'simulated email, activation, guest, reminders, rewards, late pack OK',flush=True)
  b.close()
