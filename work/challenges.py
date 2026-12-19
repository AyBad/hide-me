"""Contrôles des glissades, de la difficulté et de la sauvegarde."""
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
  assert page.locator('.locked').count()==9
  assert page.inner_text('#available')=='3/3'
  assert not page.locator('#undo').count()
  page.tap('[data-index="1"]')
  assert page.inner_text('h2')=='Niveau 2'
  page.tap('#ok')
  page.tap('[data-index="0"]')
  if engine=='chromium':
   session=page.context.new_cdp_session(page)
   def touch(t,x,y):
    session.send('Input.dispatchTouchEvent',{'type':'touch'+t,'touchPoints':[] if t=='End' else [{'x':x,'y':y}]})
  for n in range(30):
   assert page.inner_text('#title')=='Niveau '+str(n+1)
   level=page.evaluate('challenges['+str(n)+']')
   sol=page.evaluate('''n=>{const c=challenges[n];return slideRules.route(c,c.start,c.par+2)}''',n)
   assert len(sol)==level['par']
   state=level['start'].copy()
   for move in sol:
    j=state.index(move['from'])
    el=page.locator('[data-cube="'+str(j)+'"]')
    d=move['dir']
    if n in [0,10,29]:
     rect=el.bounding_box()
     x,y=rect['x']+rect['width']/2,rect['y']+rect['height']/2
     dx,dy=[(0,-29),(29,0),(0,29),(-29,0)][d]
     if engine=='chromium':
      touch('Start',x,y)
      touch('Move',x+dx,y+dy)
      touch('End',0,0)
     else:
      page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y+dy);page.mouse.up()
    else:
     el.evaluate("""(el,d)=>el.dispatchEvent(new KeyboardEvent('keydown',{key:['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][d]}))""",d)
    state[j]=move['to']
    assert el.get_attribute('aria-label').endswith('ligne '+str(state[j]//5+1)+', colonne '+str(state[j]%5+1)), (n,move)
   page.wait_for_selector('#next')
   assert page.inner_text('.stars')=='★★★'
   assert page.locator('#monster.disappointed').count()==1
   print(engine,n+1,'optimal',len(sol),flush=True)
   assert 'Réserve pleine' in page.inner_text('.prize')
   assert page.evaluate('profile.hints')==3
   page.tap('#next')
   if n in [9,19]:page.tap('#play')
  assert page.locator('.locked').count()==9
  page.reload()
  assert page.inner_text('#stock')=='6/6'
  assert '90' in page.inner_text('#score')
  page.tap('#volume');page.tap('#costumes')
  page.tap('[data-gift="3"]');page.tap('[data-gift="20"]');page.tap('[data-gift="30"]')
  page.tap('#return');page.tap('#return');page.tap('#play')
  assert page.inner_text('#title')=='Niveau 31'
  assert page.evaluate('profile.ice===3&&profile.fur===20&&profile.hat===30')
  page.tap('#bonus')
  assert page.inner_text('#remaining').startswith('5 ')
  assert page.is_disabled('#bonus')
  assert not errors,errors
  print(engine,'all OK')
  b.close()
