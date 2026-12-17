from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport={'width':512,'height':512})
 p.goto('http://127.0.0.1:3000/')
 p.set_content('<style>body{margin:0;display:grid;place-items:center;background:radial-gradient(#fffac4,#84e9ed,#45b3e4);height:100vh}img{width:88%;filter:drop-shadow(0 13px #1f528f44)}</style><img src="http://127.0.0.1:3000/art/snap.svg">')
 p.screenshot(path='android/res/drawable-nodpi/icon.png')
 b.close()
