from playwright.sync_api import sync_playwright
import os,sys
os.environ['PLAYWRIGHT_BROWSERS_PATH']=os.path.abspath("work/pw")
os.environ['PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS']='1'
with sync_playwright() as pw:
 for engine in sys.argv[1:] or ['chromium','webkit']:
  b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {}))
  page=b.new_page(viewport={'width':390,'height':732},has_touch=True,is_mobile=True,reduced_motion='reduce')
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.set_default_timeout(15000)
  page.add_init_script("""if(!localStorage.getItem("aybad.mode"))localStorage.setItem("aybad.mode",'"classic"')""")
  page.goto('http://127.0.0.1:3000/')
  page.wait_for_function("mode==='play'")
  page.tap('#levels')
  page.wait_for_timeout(300)
  page.screenshot(path='work/menu.png')
  assert page.locator('.tile:disabled').count()==9
  page.tap('#zen')
  page.tap('#close')
  assert page.evaluate('zen')
  page.tap('#photo')
  page.wait_for_selector('#next')
  assert page.inner_text('h2')=='Repéré !'
  page.tap('#next')
  bb=page.locator('#board').bounding_box()
  def point(x,y):return (bb['x']+x*bb['width']/420,bb['y']+y*bb['height']/360)
  if engine=='chromium':
   session=page.context.new_cdp_session(page)
   def touch(t,pt):
    session.send('Input.dispatchTouchEvent',{'type':'touch'+t,'touchPoints':[] if t=='End' else [{'x':pt[0],'y':pt[1]}]})
  for n in range(20):
   assert page.evaluate('current')==n
   for name,x,y,w,a,c,*rot in page.evaluate('levels[current][2]'):
    start=point(x,y);end=point(a,c)
    if rot and rot[0]:
     page.touchscreen.tap(*start)
     page.wait_for_timeout(130)
    if engine=='chromium':
     touch('Start',start)
     for i in range(1,6):touch('Move',point(x+(a-x)*i/5,y+(c-y)*i/5))
     touch('End',end)
    else:
     page.mouse.move(*start);page.mouse.down();page.mouse.move(*end,steps=4);page.mouse.up()
   out=page.evaluate('[spotted().length,moves,pieces.map(p=>[p.x,p.y,p.turn])]')
   print(n+1,engine,out,flush=True)
   if out[0]:page.screenshot(path='work/fail.png')
   assert not out[0]
   page.wait_for_timeout(170)
   page.tap('#photo')
   print(errors,page.evaluate('[mode,!!drag]'),flush=True)
   page.wait_for_selector('#next')
   if n==0:
    page.wait_for_timeout(300)
    page.screenshot(path='work/win.png')
   assert page.evaluate('scores[current]')==3
   page.tap('#next')
  assert not errors,errors
  page.reload()
  page.wait_for_function("mode==='play'")
  assert page.evaluate('scores.length===20 && current===19 && zen')
  page.tap('#levels')
  page.tap('#zen')
  page.tap('[data-world="0"]')
  page.tap('[data-n="0"]')
  page.evaluate('remaining=0.1;started=true')
  page.wait_for_selector('#next')
  assert 'Temps écoulé' in page.inner_text('#panel')
  print(engine,'all OK')
  b.close()
