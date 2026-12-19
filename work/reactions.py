"""Contrôle des réactions après le dernier coup, avec les animations activées."""
from playwright.sync_api import sync_playwright
import os,sys
os.environ['PLAYWRIGHT_BROWSERS_PATH']=os.path.abspath("work/pw")
os.environ['PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS']='1'
with sync_playwright() as pw:
 for engine in sys.argv[1:] or ['chromium','webkit']:
  b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {}))
  page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
  page.set_default_timeout(30000)
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.add_init_script("""localStorage.setItem('aybad.mode','"classic"');localStorage.setItem('aybad.challenges','{"0":2,"1":1}')""")
  page.add_init_script("localStorage.setItem('aybad.welcome','true')")
  page.goto('http://127.0.0.1:3000/')
  assert page.evaluate("profile.records[10]===2&&profile.records[12]===1")
  page.evaluate("profile.records[4]=3;profile.bonuses=2;expert.start(10);document.getElementById('bonus').click()")
  assert page.inner_text('#title')=='Niveau 11'
  page.evaluate("""()=>{
    window.go=(k,key)=>document.querySelector('[data-cube="'+k+'"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Arrow'+key}));
    for(let i=0;i<6;i++)go(2,i%2?'Left':'Right')
  }""")
  page.wait_for_timeout(300)
  assert page.locator('.eaten').count()==0
  assert '1 coup' in page.inner_text('#remaining')
  page.evaluate("go(0,'Down')")
  page.wait_for_selector('#monster.hunting')
  page.wait_for_selector('#next')
  page.wait_for_timeout(350)
  page.screenshot(path='work/lose-'+engine+'.png')
  assert page.locator('#monster.full').count()==1
  assert page.locator('.eaten').count()==2
  assert page.locator('.covered.eaten').count()==0
  assert page.locator('.covered').count()==1
  assert '2 animaux' in page.inner_text('#panel')
  page.tap('#next')
  assert page.locator('.eaten').count()==0
  assert page.locator('#monster.full').count()==0
  assert page.evaluate('profile.lives')==4
  page.tap('#bonus')
  page.evaluate("go(2,'Right');go(2,'Left')")
  page.evaluate("""()=>{

    const c=challenges[10],state=[...c.start];
    for(const {from,to,dir} of slideRules.route(c,c.start,c.par)){
     const j=state.indexOf(from);go(j,['Up','Right','Down','Left'][dir]);state[j]=to
    }
  }""")
  assert page.inner_text('#remaining').startswith('0 ')
  page.wait_for_selector('#monster.disappointed')
  page.wait_for_selector('#next')
  page.wait_for_timeout(380)
  page.screenshot(path='work/win-'+engine+'.png')
  assert page.locator('.eaten').count()==0 and page.locator('.covered').count()==3
  assert page.locator('#monster.disappointed .tear').first.is_visible()
  assert page.inner_text('.stars')=='★★☆'
  assert page.evaluate("read('journeyV1',{}).records[12]") == 1
  page.tap('#next')
  page.wait_for_selector('#flight',state='detached')
  assert page.locator('#monster.disappointed').count()==0
  assert not errors,errors
  print(engine,'all reactions OK',flush=True)
  b.close()
