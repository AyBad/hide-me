"""Generate both launcher icons from the inline vector character."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re
page=Path('web/index.html').read_text()
face=re.search(r'<svg viewBox="0 0 200 162".*?</svg>',page,re.S)[0]
face=face.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ',1)
face=face.replace('<defs>', '<style>.hungry,.content,.sad{display:none}</style><defs>')
Path('web/art/gloups.svg').write_text(face)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':512,'height':512})
 p.set_content('<style>body{margin:0;display:grid;place-items:center;background:radial-gradient(#fffac4,#84e9ed,#45b3e4);height:100vh}svg{width:93%;filter:drop-shadow(0 13px #1f528f44)}</style>'+face)
 p.screenshot(path='android/res/drawable-nodpi/icon.png')
 b.close()
