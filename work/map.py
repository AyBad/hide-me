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
  page.goto('http://127.0.0.1:3000/')
  page.wait_for_selector('.bay.visible')
  tap=page.tap
  check=page.evaluate
  def view(z):
   page.wait_for_function('z=>seenZone===z&&Math.abs(document.getElementById("journey").scrollTop-(2-z)*document.getElementById("journey").clientHeight)<3',arg=z)
   page.wait_for_timeout(300)
  view(0)
  tap('.visible .guard')
  assert page.inner_text('.bubble')=='J’ai faim !'
  tap('.visible .banner')
  page.screenshot(path='work/worlds-'+engine+'.png')
  tap('[data-zone="2"]')
  view(2)
  tap('#play')
  assert page.inner_text('h2')=='Niveau 21'
  tap('#ok');tap('#center');view(0)
  tap('#play')
  page.locator('.cube').first.press('ArrowRight')
  page.wait_for_selector('#all')
  tap('#all');view(0)
  assert check("document.querySelector('.current').dataset.index")=='1'
  assert check("document.querySelector('.traveler img').src.endsWith('penguin.svg')")
  check("for(let i=0;i<30;i++)profile.records[i]=3;profile.records[0]=1;showMap()")
  view(2)
  tap('.visible .guard')
  assert page.inner_text('.bubble')=='Merci !'
  tap('.visible .banner');tap('[data-zone="0"]');view(0)
  tap('[data-index="0"]')
  page.locator('.cube').first.press('ArrowRight')
  page.wait_for_selector('#all')
  assert page.inner_text('h2')=='Monde parfait !'
  tap('#all')
  assert page.locator('.banner.perfect').count()==3
  for z,id in enumerate(['bay','springs','palace']):
   check("z=>goZone(z)",z)
   view(z)
   tap('[data-index="'+str(10*z)+'"]')
   assert check('id=>document.getElementById("stage").classList.contains(id)&&getComputedStyle(document.getElementById("sky")).backgroundImage.includes(id+".webp")',id)
   page.wait_for_timeout(350)
   page.screenshot(path='work/game-'+id+'-'+engine+'.png')
   tap('#levels')
  page.wait_for_timeout(1100);page.emulate_media(reduced_motion='reduce')
  assert check("!document.getAnimations().length")
  assert not errors,errors
  print(engine,'three worlds OK',flush=True)
  b.close()
