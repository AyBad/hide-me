from playwright.sync_api import sync_playwright
import os
os.environ['PLAYWRIGHT_BROWSERS_PATH']=os.path.abspath("work/pw")
os.environ['PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS']='1'
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {}))
  page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
  page.on('pageerror',lambda e: print(e))
  page.add_init_script("""if(!localStorage.getItem("aybad.mode"))localStorage.setItem("aybad.mode",'"classic"')""")
  page.goto('http://127.0.0.1:3000/')
  page.wait_for_function("mode==='play'",timeout=5000)
  page.wait_for_timeout(400)
  for n in range(20):
   page.evaluate('load('+str(n)+')')
   if n in [0,10,13,16,17,18,19]:page.screenshot(path='work/'+engine+str(n)+'.png')
   print(engine,n+1,page.evaluate('''()=>{let start=spotted().length;for(let p of pieces){p.x=p.a;p.y=p.b;p.turn=p.t;clamp(p)} render(); return [start,spotted().map(a=>a.name)]}'''))
   if n in [13,18,19]:page.screenshot(path='work/solved'+engine+str(n)+'.png')
  b.close()
