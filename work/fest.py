"""Rewards, power-ups, seven new lessons, restored games and direct world jumps."""
import os,sys
from playwright.sync_api import sync_playwright
os.environ['PLAYWRIGHT_BROWSERS_PATH']=os.path.abspath("work/pw")
os.environ['PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS']='1'
with sync_playwright() as pw:
 for engine in sys.argv[1:] or ['chromium','webkit']:
  b=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {}))
  p=b.new_page(viewport={'width':375,'height':667},has_touch=True,is_mobile=True,reduced_motion='reduce')
  p.set_default_timeout(12000)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.add_init_script("localStorage.setItem('aybad.welcome','true')")
  p.goto('http://127.0.0.1:3000/')
  t,e=p.tap,p.evaluate
  t('#events');t('#try');t('.cube');t('.mark[data-dir="1"]');t('#all')
  assert e('profile.flowers===1&&profile.quest.done')
  t('#treasure');t('#wheel');t('#spin')
  t('#skip');assert e('!profile.spin')
  t('#spin');p.wait_for_selector('#spin',timeout=30000)
  assert p.is_disabled('#spin')
  p.reload();t('#treasure');t('#wheel')
  assert p.is_disabled('#spin')
  t('#return');t('#return')
  rare,eggs=e('[profile.rare,eggs()]')
  e('for(let i=1;i<15;i++)award(i,3);showMap()')
  assert e('[profile.rare,profile.items.shield>=4,eggs()]')==[rare+3,True,eggs+1]
  t('#home');t('#hatch');t('#garden');p.reload()
  assert e('[profile.hatched,profile.garden,eggs()]')==[1,1,eggs]
  e('profile.until=0;profile.lives=0')
  t('#treasure');assert 'rare' in p.inner_text('h2')
  t('#daily');assert e('[freeLife(),profile.rare]')==[True,rare+2]
  t('#return');t('#play');t('#levels')
  e('profile.until=0;profile.lives=5;for(let i=15;i<101;i++)profile.records[i]=3;showMap()')
  for n in range(70,101,5):
   e('n=>{profile.hints=3;expert.start(n)}',n)
   t('#clue');t('.guided');p.reload()
   assert e('profile.run.moves===1&&profile.run.modern')
   t('.guided')
   if n==95:t('#clue');t('.guided')
   t('#all')
  e('expert.start(70)')
  t('#bag');t('[data-tool="hammer"]');t('.wall')
  assert e('profile.run.used.hammer===5')
  t('#bag');t('[data-tool="bolt"]')
  p.reload()
  assert e("!document.querySelector('.wall')&&$('remaining').textContent.startsWith('6 ')")
  t('#bag');t('[data-tool="shield"]');t('.cube');t('.mark[data-dir="2"]')
  t('#levels');t('#leave')
  assert e('profile.lives===5&&profile.streak===0')
  e('expert.start(90)')
  t('#bag');t('[data-tool="freeze"]');t('.cube');t('.mark[data-dir="0"]')
  assert e('profile.run.flags===0&&profile.run.used.freeze')
  e('profile.run={index:70,blocks:originals.get(70).start,moves:0,flags:0};persist()')
  p.reload()
  assert e("document.querySelectorAll('.cube').length===originals.get(70).start.length&&!document.querySelector('.thin')")
  t('#levels')
  p.emulate_media(reduced_motion='no-preference')
  t('#center');t('[data-level="0"]');p.wait_for_selector('#flight')
  p.wait_for_selector('#flight',state='detached')
  assert p.inner_text('#title')=='Niveau 1'
  assert e("audio.state==='running'&&!quiet")
  t('#mute');t('#soundFX');assert e('quiet')
  assert not errors,errors
  print(engine,'new lessons, rewards, objects, legacy save, direct travel and audio OK',flush=True)
  b.close()
