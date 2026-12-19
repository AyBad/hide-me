"""Play every level through its selection and arrow controls, accelerating only animation delays."""
import os,sys
from playwright.sync_api import sync_playwright
os.environ['PLAYWRIGHT_BROWSERS_PATH']=os.path.abspath("work/pw")
os.environ['PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS']='1'
with sync_playwright() as pw:
 for engine in sys.argv[1:] or ['chromium']:
  browser=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if engine=='chromium' else {}))
  page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.add_init_script("localStorage.setItem('aybad.welcome','true')")
  page.goto('http://127.0.0.1:3000/')
  assert not errors,errors
  page.evaluate("""() => {
    quiet=true;window.setTimeout=fn=>queueMicrotask(fn);
    $('play').click()
  }""")
  for start in range(0,1000,25):
   page.evaluate("""async start=>{
    for(let n=start;n<start+25;n++){
     if(mode!=='expert'||$('title').textContent!=='Niveau '+(n+1))throw Error('wrong board '+n);
     const p=challenges[n],state=p.start.slice();
     const path=slideRules.route(p,p.start,p.par);
     for(const m of path){
      const k=state.indexOf(m.from);
      document.querySelector('[data-cube="'+k+'"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
      const mark=document.querySelector('.mark[data-dir="'+m.dir+'"]');
      if(!mark||mark.hidden)throw Error('missing arrow '+n);
      for(const el of [mark,document.querySelector('[data-cube="'+k+'"]')]){
       const box=el.getBoundingClientRect();
       if(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)!==el)throw Error('obscured control on '+n)
      }
      mark.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true}));
      state[k]=m.to
     }
     for(let i=0;i<8;i++)await Promise.resolve();
     if(profile.records[n]!==3||!$('next')||$('overlay').hidden)throw Error('failed '+n);
     $('next').click();
     if((n+1)%10===0){
      if(mode!=='map'||seenZone!==Math.min(99,(n+1)/10))throw Error('wrong world '+n);
      if(n!==999)$('play').click()
     }
    }
   }""",start)
   assert not errors,errors
   if (start+25)%100==0:print(engine,start+25,'OK',flush=True)
  page.reload()
  assert page.evaluate('profile.bonuses===200&&profile.hints===3&&profile.lives===6&&Object.values(profile.records).reduce((a,b)=>a+b,0)===3000')
  print(engine,'all scores and inventory OK',flush=True)
  browser.close()
