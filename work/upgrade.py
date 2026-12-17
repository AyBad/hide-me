from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
os.environ['PLAYWRIGHT_BROWSERS_PATH']=os.path.abspath("work/pw")
os.environ['PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS']='1'
with sync_playwright() as pw:
 for engine in ['chromium','webkit']:
  b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {}))
  page=b.new_page(viewport={'width':375,'height':667},has_touch=True,is_mobile=True)
  page.set_default_timeout(16000)
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.add_init_script("""if(!localStorage.getItem("aybad.mode"))localStorage.setItem("aybad.mode",'"classic"')""")
  page.goto('http://127.0.0.1:3000/')
  page.wait_for_function("mode==='play'")
  page.evaluate("""()=>{localStorage.setItem('aybad.stars','[3,2,3,1,1,2,2,1,3,3]');localStorage.setItem('aybad.zen','true');localStorage.setItem('aybad.quiet','true')}""")
  page.reload()
  page.wait_for_function("mode==='play'")
  assert page.evaluate('current===10 && scores[3]===1 && zen && quiet')
  page.evaluate("menu()")
  page.wait_for_timeout(350)
  page.screenshot(path='work/map2-'+engine+'.png')
  assert page.locator('.tile:disabled').count()==9
  assert page.evaluate("""()=>{const r=$('panel').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}""")
  page.evaluate("load(10);$('help').click()")
  assert page.evaluate('rating()===1&&hint.axis==="x"')
  page.screenshot(path='work/hint-'+engine+'.png')
  assert page.evaluate('''()=>{let p=pieces[0];p.y+=58;p.x=p.a;clamp(p);return p.y===185&&!spotted().length}''')
  assert page.evaluate('''()=>{load(11);let p=pieces[0];p.x-=60;clamp(p);return p.x===316}''')
  assert page.evaluate('''()=>{load(13);pieces[0].x=141;render();return spotted().length===1 && spotted()[0]===star}''')
  page.evaluate("shoot()")
  page.wait_for_selector('#next')
  assert 'Étoile cachée' in page.inner_text('h2')
  assert page.evaluate("scores.length===10")
  for n in range(10,20):
   result=page.evaluate('''n=>{load(n);let start=spotted();for(let p of pieces){p.x=p.a;p.y=p.b;p.turn=p.t;clamp(p)} render(); return [!start.includes(star),spotted().length]}''',n)
   assert result==[True,0],(engine,n+1,result)
  assert not errors,errors
  print(engine,'migration, rails, aide, étoile et placements validés',flush=True)
  b.close()
