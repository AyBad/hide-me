"""Vérifie les indices, les vies, la sauvegarde et la publicité locale."""
import os,sys
from playwright.sync_api import sync_playwright
os.environ['PLAYWRIGHT_BROWSERS_PATH']=os.path.abspath("work/pw")
os.environ['PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS']='1'
with sync_playwright() as pw:
 for engine in sys.argv[1:] or ['chromium','webkit']:
  b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {}))
  page=b.new_page(viewport={'width':375,'height':667},has_touch=True,is_mobile=True,reduced_motion='reduce')
  page.set_default_timeout(12000)
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.add_init_script("localStorage.setItem('aybad.welcome','true')")
  page.goto('http://127.0.0.1:3000/')
  tap=page.tap
  check=page.evaluate
  def go(key):
   page.locator('.cube').first.press('Arrow'+key)
  if engine=='chromium':
   session=page.context.new_cdp_session(page)

   for event,y in [('Start',180),('Move',250),('Move',340),('Move',450),('End',0)]:
    session.send('Input.dispatchTouchEvent',{'type':'touch'+event,'touchPoints':[] if event=='End' else [{'x':175,'y':y}]})
   page.wait_for_timeout(500)
   assert page.locator('.mystery').count()==1
   tap('#return')
  tap('#play')
  go('Right')
  page.wait_for_selector('#retry')
  assert check("profile.hints===3")
  tap('#retry')
  tap('#clue');tap('#clue')
  assert check("profile.hints===2")
  tap('.guided');page.wait_for_selector('#next')
  assert check("profile.hints===2")
  tap('#next');tap('#clue')
  assert check('profile.hints===1&&profile.run.guide.length===2')
  tap('.guided');page.reload()
  assert check('profile.run.moves===1&&profile.run.guide.length===1')
  tap('#clue');assert check('profile.hints===1')
  tap('.guided');page.wait_for_selector('#next')
  assert check('profile.hints===2')
  assert page.inner_text('.stars')=='★☆☆'
  tap('#all');tap('[data-index="0"]')
  go('Up');go('Down');tap('#clue')
  assert 'conservé' in page.inner_text('#mission') and check('profile.hints===2')
  tap('#restart');tap('#resume')
  assert check('profile.lives===5&&profile.run.moves===2')
  tap('#levels');tap('#leave')
  assert check('profile.lives===4&&profile.run===null')
  tap('#play');tap('#clue');tap('#levels')
  tap('#play');tap('#clue');tap('#levels')
  tap('#play');tap('#clue')
  assert page.inner_text('h2')=='Plus d’indices' and check('profile.hints===0')
  tap('#ok');tap('#levels')
  check('profile.lives=0;persist()')
  tap('#play')
  page.wait_for_selector('#watch')
  tap('#watch');tap('#skip')
  assert check('profile.lives===0')
  tap('#watch')
  check("""Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))""")
  before=check("$('timebar').value")
  page.wait_for_timeout(600)
  assert check("$('timebar').value") == before
  check("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
  page.wait_for_selector('#ok',timeout=25000)
  assert check('profile.lives===1')
  tap('#ok')
  check('profile.nextAt=Date.now()-rechargeTime;persist()');page.reload()
  assert check('profile.lives===3')
  check('profile.nextAt=Date.now()-rechargeTime*5;profile.hints=99;persist()');page.reload()
  assert check('profile.lives===5&&profile.nextAt===0&&profile.hints===3')
  assert not errors,errors
  print(engine,'lives & hints OK',flush=True)
  b.close()
