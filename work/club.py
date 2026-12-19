"""Android asset regression including the tutorial, inventory, test checkout, locales and refuge."""
import os,sys
from playwright.sync_api import sync_playwright
os.environ['PLAYWRIGHT_BROWSERS_PATH']=os.path.abspath("work/pw")
os.environ['PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS']='1'
with sync_playwright() as pw:
 for engine in sys.argv[1:] or ['chromium','webkit']:
  b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {}))
  p=b.new_page(viewport={'width':375,'height':667},has_touch=True,is_mobile=True,reduced_motion='reduce')
  p.set_default_timeout(16000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto('http://127.0.0.1:3000/')
  t,e=p.tap,p.evaluate
  def shot(name):
   p.wait_for_timeout(170)
   p.screenshot(path='work/club10-'+name+'-'+engine+'.png')
  shot('first');t('#create');shot('signup')
  assert e('!!api')
  t('#visitor')
  for i in range(6):
   shot('guide'+str(i));t('#forward')
  p.reload();assert p.is_hidden('#overlay')
  t('#score');assert p.inner_text('.guestID').startswith('joueur_');shot('rank');t('#return')
  t('#volume');shot('settings');t('#how');shot('how');t('#return');t('#return')
  t('#play');assert p.is_hidden('#bag')
  t('#levels');t('#treasure');shot('gift');t('#calendar');shot('days');t('#receive')
  assert e('profile.bonuses===1')
  t('#wheel');shot('wheel')
  assert e("new Set(wedges()).size===7&&wedges().includes('egg')")
  t('#return');t('#packs');shot('packs');t('[data-offer="1"]');t('#simulate')
  assert e('profile.bonuses===11')
  t('#return');t('#packs');t('[data-offer="3"]');shot('order');t('#simulate');shot('mega')
  assert e('profile.bonuses===81')
  p.reload();t('#volume');t('#reserve');shot('inventory');assert '81' in p.inner_text('.stockRows')
  t('#return');t('#return');t('#play');t('#bonus');assert e('profile.bonuses===80')
  t('#levels');t('#treasure');t('#premium');shot('premium');t('[data-offer="0"]');t('#simulate')
  assert e('premium()&&freeLife()')
  t('#return');t('#wheel');t('#spin');assert p.is_disabled('#spin') and e("!wedges().includes('shield')&&!wedges().includes('time')")
  t('#return');t('#return');t('#home');shot('nest');t('#return')
  e('for(let i=0;i<320;i++)profile.records[i]=3;profile.hatched=5;profile.flowers=2;profile.garden=1;persist();showMap()')
  t('#home');t('#hatch');shot('haven');p.locator('.pet').first.tap();assert p.inner_text('#petName')
  t('#return')
  for i,lang,heading in [(1,'en','Settings'),(2,'es','Ajustes'),(3,'ar','الإعدادات'),(0,'fr','Paramètres')]:
   t('#volume');t('#language');t('#lang'+str(i))
   assert e("document.documentElement.lang")==lang
   assert p.inner_text('h2')==heading
   shot('settings'+lang);t('#how');shot('lesson'+lang);t('#return');t('#return')
   t('#play');shot('level'+lang);t('#mute');t('#language');t('#lang'+str((i+1)%4));t('#return')
   assert e("mode==='expert'")
   t('#levels')
  p.reload();assert e("document.documentElement.lang")== 'en'
  assert not errors,errors
  print(engine,'new features, test shop, premium, refuge and translations OK',flush=True)
  b.close()
