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
  page.goto('http://127.0.0.1:3000/')
  page.wait_for_function("mode==='expert'")
  page.tap('#levels')
  assert page.locator('.levelKey:disabled').count()==12
  page.tap('[data-index="10"]')
  assert page.inner_text('#title')=='Défi 11'
  page.tap('#levels')
  page.tap('[data-index="0"]')
  page.tap('#clue')
  page.tap('#hint')
  assert page.locator('.mark').count()==1
  page.tap('.mark')
  assert page.inner_text('#remaining').startswith('6 ')
  page.tap('#undo')
  assert page.inner_text('#remaining').startswith('7 ')
  page.tap('#restart')
  # A non-winning cycle must exhaust the move budget.
  page.evaluate("""()=>{
    for(let i=0;i<7;i++){
      const c=document.querySelector('[data-cube="2"]');
      c.dispatchEvent(new KeyboardEvent('keydown',{key:i%2?'ArrowLeft':'ArrowRight'}))
    }
  }""")
  page.wait_for_selector('#retry')
  assert page.inner_text('h2')=='Gloups a gagné !'
  assert page.locator('.eaten').count()==3
  page.tap('#next')
  assert page.inner_text('#remaining').startswith('1 ')
  page.tap('#restart')
  if engine=='chromium':
   session=page.context.new_cdp_session(page)
   def touch(t,x,y):
    session.send('Input.dispatchTouchEvent',{'type':'touch'+t,'touchPoints':[] if t=='End' else [{'x':x,'y':y}]})
  for n in range(15):
   assert page.inner_text('#title')=='Défi '+str(n+1)
   level=page.evaluate('challenges['+str(n)+']')
   sol=page.evaluate('''n=>{const c=challenges[n];return slideRules.route(c,c.start,c.par+2)}''',n)
   assert len(sol)==level['par']
   state=level['start'].copy()
   for move in sol:
    j=state.index(move['from'])
    el=page.locator('[data-cube="'+str(j)+'"]')
    d=move['dir']
    if n in [0,10,14]:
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
   page.wait_for_timeout(300)
   page.tap('#next')
   page.wait_for_timeout(80)
   print('after',page.evaluate('mode'),page.inner_text('#title'),flush=True)
  assert page.locator('.levelKey:disabled').count()==0
  page.reload()
  page.wait_for_function("mode==='expert'")
  assert page.inner_text('#title')=='Défi 15'
  page.tap('#levels')
  assert '45 / 45' in page.inner_text('.summary')
  assert page.locator('#classic').count()==0
  page.tap('#resume')
  assert page.inner_text('#title')=='Défi 15'
  assert not errors,errors
  print(engine,'all OK')
  b.close()
