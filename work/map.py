"""Vérifie la navigation et la cohérence entre les trois cartes et le plateau."""
from playwright.sync_api import sync_playwright
import os,sys
os.environ['PLAYWRIGHT_BROWSERS_PATH']=os.path.abspath("work/pw")
os.environ['PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS']='1'
with sync_playwright() as pw:
 for engine in sys.argv[1:] or ['chromium','webkit']:
  b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {}))
  page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
  page.set_default_timeout(12000)
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.add_init_script("localStorage.setItem('aybad.welcome','true')")
  page.goto('http://127.0.0.1:3000/')
  tap=page.tap
  check=page.evaluate
  def shot(name):
   page.wait_for_timeout(470)
   page.screenshot(path='work/'+name+'-'+engine+'.png')
  def unlock(n):
   check("""n=>{profile.records={};for(let k=0;k<n;k++)profile.records[k]=3;persist();showMap(false,true)}""",n)
  def solve(n):
   check("""n=>{
    const puzzle=challenges[n],state=puzzle.start.slice();
    for(const {from,to,dir} of slideRules.route(puzzle,state,puzzle.par)){
     const j=state.indexOf(from);
     document.querySelector('[data-cube="'+j+'"]').dispatchEvent(new KeyboardEvent('keydown',{key:['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][dir]}));state[j]=to
    }
   }""",n)
   page.wait_for_selector('#next')
   assert page.inner_text('.stars')=='★★★'
  assert check("challenges.length===1000&&zones.length===100")
  assert page.locator('.scene').count()==1
  assert not page.locator('#road img,.guard,.traveler').count()
  shot('first')
  tap('#center')
  assert page.locator('.chapter').count()==1 and page.locator('.pick').count()==1
  assert 'Sources' not in page.inner_text('#panel') and page.locator('.mystery').count()==1
  shot('secret')
  tap('#return');tap('#treasure')
  shot('treasury')
  tap('#daily')
  assert page.is_disabled('#daily') and check('profile.bonuses===1')
  tap('#return');page.reload();tap('#treasure')
  assert page.is_disabled('#daily') and check('profile.bonuses===1')
  tap('#return');tap('#play');tap('#bonus')
  assert check('profile.bonuses===0')
  page.reload()
  assert page.is_disabled('#bonus') and check('profile.bonuses===0')
  tap('#levels')
  unlock(9);tap('#play');solve(9)
  assert page.inner_text('#next')=='Nouveau monde'
  tap('#next')
  page.wait_for_selector('.welcome')
  page.wait_for_selector('#flight',state='detached')
  assert check('seenZone===1&&profile.bonuses===1')
  tap('#center')
  assert page.locator('.chapter').count()==2
  tap('[data-zone="0"]')
  page.wait_for_selector('#flight',state='detached')
  assert check("seenZone===0")
  tap('.visible .pass');page.wait_for_selector('#flight',state='detached')
  assert check("seenZone===1")
  for n in [30,40,50,60]:
   unlock(n)
   assert check('seenZone')==n//10
   tap('#play')
   shot('level'+str(n+1))
   tap('#clue');tap('.guided')
   assert check('profile.run.moves===1&&profile.run.guide.length===1')
   if n==30:
    assert page.locator('.crate:visible').count()==0
    page.reload()
    assert page.locator('.crate:visible').count()==0
   if n==50:assert page.locator('.gate:visible').count()==0
   tap('.guided');page.wait_for_selector('#all')
   assert page.inner_text('.stars')=='★☆☆'
   tap('#all')
  unlock(66)
  tap('#volume');tap('#costumes');tap('[data-gift="60"]');tap('#return');tap('#return')
  assert check('profile.hat===60')
  tap('#center');shot('atlas')
  assert check("$('atlas').scrollTop>0&&$('atlas').scrollHeight>$('atlas').clientHeight")
  assert page.locator('.chapter').count()==7 and page.locator('.pick').count()==67
  tap('[data-level="66"]')
  assert check("document.getElementById('stage').dataset.hat==='wizard'")
  solve(66);tap('#all')
  unlock(999);shot('last')
  tap('#center')
  assert page.locator('.pick').count()==1000 and not page.locator('.mystery').count()
  tap('[data-level="999"]')
  shot('final')
  solve(999)
  assert page.inner_text('#next')=='Carte'
  tap('#next')
  assert check('worldStars(99)===30')
  assert not errors,errors
  print(engine,'unlocks, map, daily gift, costumes, props, guide and final level OK',flush=True)
  b.close()
