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
   p.screenshot(path='work/club9-'+name+'-'+engine+'.png')
  shot('first');t('#create');shot('signup')
  assert e('!!api')
  t('#visitor');t('#score');shot('rank');t('#return')
  t('#volume');shot('settings');t('#how');shot('how');t('#return');t('#return')
  t('#play');assert p.is_hidden('#bag')
  t('#levels');t('#treasure');shot('gift');t('#calendar');shot('days');t('#receive')
  assert e('profile.bonuses===1')
  t('#wheel');shot('wheel')
  assert e("wedges().every(k=>['bonus','time','jackpot'].includes(k))")
  t('#return');t('#packs');shot('packs');t('[data-offer="1"]');t('#simulate')
  assert e('profile.bonuses===11')
  t('#return');t('#premium');shot('premium');t('[data-offer="0"]');t('#simulate')
  assert e('premium()&&freeLife()')
  t('#return');t('#wheel');t('#spin');assert p.is_disabled('#spin') and e("!wedges().includes('shield')&&!wedges().includes('time')")
  t('#return');t('#return');t('#home');shot('nest');t('#return')
  e('for(let i=0;i<320;i++)profile.records[i]=3;profile.hatched=5;profile.flowers=2;profile.garden=1;persist();showMap()')
  t('#home');t('#hatch');shot('haven');p.locator('.pet').first.tap();assert p.inner_text('#petName')
  t('#return')
  for lang in ['en','es','ar']:
   e("lang=>save('lang',lang)",lang);p.reload();assert e("document.documentElement.lang")==lang
   t('#volume');shot('settings'+lang);t('#return');t('#play');shot('level'+lang);t('#levels')
  assert not errors,errors
  print(engine,'new features, test shop, premium, refuge and translations OK',flush=True)
  b.close()
