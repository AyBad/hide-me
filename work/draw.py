from random import Random
r=Random(45)
def start(w,h,box=None):
 global s
 s=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{box or f"0 0 {w} {h}"}">'
def end(name):
 open('web/art/'+name+'.svg','w').write(s+'</svg>')
def add(a):
 global s
 s+=a
def grad(id,*colors,x=0):
 add(f'<linearGradient id="{id}" x2="{x}%" y2="100%">'+''.join(f'<stop offset="{i/(len(colors)-1)}" stop-color="#{v}"/>' for i,v in enumerate(colors))+'</linearGradient>')
def paint(c,l,b):
 return f'fill="{c if c.startswith("url") or c=="none" else "#"+c}"'+(f' stroke="#{l}" stroke-width="{b}" stroke-linejoin="round" stroke-linecap="round"' if l else '')
def p(d,c,l='',b=3): add(f'<path d="{d}" {paint(c,l,b)}/>')
def e(x,y,a,b,c,l='',w=3,t=0):add(f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" {paint(c,l,w)} transform="rotate({t} {x} {y})"/>')
def rect(x,y,w,h,rr,c,l='',b=3):add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rr}" {paint(c,l,b)}/>')
def group(x=0,y=0,z=1,t=0):add(f'<g transform="translate({x} {y}) rotate({t}) scale({z})">')
def close():add('</g>')
def flower(x,y,z,c='fffbea'):
 group(x,y,z,r.randrange(90))
 for i in range(5):
  group(t=72*i);e(0,-5,3.8,5,c);close()
 e(0,0,3.9,3.9,'ffb220');close()
def leaf(x,y,t,z,c,d):
 group(x,y,z,t);p('M0 0 Q-27 -20 -6 -56 Q27 -30 0 0',c);p('M0 0 Q-6 -19 -5 -40 Q1 -20 2 -2',d);close()
start(860,1200,'-220 -200 860 1200')
grad('sky','42baf7','80e5ff','fff8ba')
grad('ground','cef66d','a2e658','76ce52','49b462')
grad('tree','a06547','6e4040',80)
grad('b','7acc47','228646','12644a')
rect(-220,-200,860,530,0,'url(#sky)')
for x,y,z in [(42,138,.92),(365,107,.8),(293,166,.55),(123,85,.27),(-90,94,.85),(512,162,1)]:
 group(x,y,z);p('M-80 0Q-88 -22 -60 -21Q-60 -49 -30 -42C-16 -84 47 -73 46 -32Q72 -34 75 -13Q100 -11 92 0Q88 8 0 9T-80 0','fffef0');close()
for y,c,q in [(275,'71d4be',105),(286,'4aba98',78),(300,'49af6d',52)]:
 for x in range(-220,720,54):
  h=r.randrange(30,q);group(x,y);p(f'M-85 0Q-18 -{h*2} 30 -{h*.76}L90 0',c);close()
for x in range(-220,690,18):
 group(x,r.randrange(231,255),r.uniform(.42,1));p('M0 -63L-17 -23L-9 -24L-26 8H-16L-32 34H32L16 8H26L9 -24L17 -23Z','2c9b73');close()
for x in range(-220,700,25):
 e(x,r.randrange(247,273),r.randrange(18,43),28,r.choice(['83cb45','6abe46','a4db4b']))
p('M-220 256 Q-50 237 89 265 Q193 279 339 260T640 263V990H-220Z','url(#ground)')
for i in range(165):
 x=r.randrange(-160,620);y=r.randrange(277,761)
 e(x,y,r.randrange(3,27),r.randrange(1,5),r.choice(['ffff982f','36853819','ffffff25']))
for i in range(85):
 x=r.randrange(-100,560);y=r.randrange(274,710)
 group(x,y,r.uniform(.45,1.2));p('M0 0L-6 -8Q0 -7 2 -2Q4 -12 8 -11L6 -3L13 -6L8 0Z',r.choice(['5bbd47a8','eef68a94']));close()
for side in [0,1]:
 if side:add('<g transform="translate(420 0) scale(-1 1)">')
 p('M-195 -60H-2Q-22 105 85 61Q68 101 14 106Q-20 240 44 260L11 256L16 269L-88 279L-194 220','url(#tree)','633f3a',5)
 p('M-5 112Q-5 229 22 249Q-18 223 -5 112','c57b43')
 for x in range(-190,160,29):
  y=84-max(0,x+5)*.81+r.randrange(-20,17)
  e(x,y,48,42,'16634a')
  e(x-3,y-14,50,45,'268746')
  e(x,y-29,45,46,'51af3b')
  e(x,y-46,41,38,'7dce3c')
 for x in range(-210,60,21):
  y=r.randrange(243,280)
  e(x,y,30,26,'268b4b');e(x-3,y-8,26,23,'63bb35')
 for x,y in [(22,291),(5,345),(13,537),(44,598),(71,298),(139,615),(52,481)]:
  flower(x+r.randrange(-10,10),y+r.randrange(-11,11),r.uniform(.46,.93),r.choice(['ffee63','fffcea','ff9c86']))
 for x in range(-180,240,26):
  y=710-max(0,102-x)*.91+r.randrange(-18,20)
  e(x,y+100,68,124,'url(#b)')
  for n in range(3):leaf(x,y+35,r.randrange(-64,69),r.uniform(.72,1.6),r.choice(['278753','45ab3f','65be37','a0d938']),'1b794360')
 for x,y in [(9,622),(26,638),(67,723),(114,765),(31,714)]:
  flower(x,y,r.uniform(.62,1.28),r.choice(['ff9b79','ffffeb','ffcf43']))
 for x in range(-190,226,28):
  e(x,r.randrange(810,865),77,117,'12644a')
  leaf(x,809,r.randrange(-60,66),r.uniform(.7,1.4),'227f50','116744')
 if side:close()
rect(-220,895,860,120,0,'12644a')
end('garden')
def eyes(x,y,d,z=1):
 for a in [-1,1]:
  group(x+a*d,y,z);e(0,0,6.6,8.5,'362237');e(-2,-3,2.4,2.8,'ffffff');e(1.7,3,1.1,1.1,'a26775');close()
def face(x,y,d):
 eyes(x,y,d)
 for i in [-1,1]:e(x+i*(d+8),y+11,8,4.7,'ff9795')
 group(x,y+6);p('M-7 1Q-5 8 0 2Q5 8 7 1','none','482937',2.4);close()
ink='4d2a50'
start(200,158)
grad('fur','d198ff','a65cef','6b35af')
grad('horn','fffa9d','ffad32')
grad('glass','49defa','3963b4','292044',60)
for i in [0,1]:
 if i:add('<g transform="translate(200 0) scale(-1 1)">')
 p('M56 40Q29 38 25 14Q23 3 17 12Q-2 57 41 66Z','url(#horn)',ink,4)
 p('M16 33L29 26M20 48L37 36','none','ed8c32',4)
 if i:close()
p('M30 142Q10 116 21 80Q10 83 11 76L22 61Q24 29 75 21Q65 10 69 8Q79 5 88 12Q98 -2 111 5L108 14Q137 4 130 21Q175 28 178 64L190 77L179 78Q191 112 172 142Q111 163 30 142','url(#fur)',ink,4)
p('M36 49Q45 33 67 31M81 25L92 24','none','e9b4ff',6)
for x in [65,135]:
 e(x,64,28,30,'fffbee',ink,3.6)
 e(x+(4 if x<100 else -4),70,15,19,'3b244e')
 e(x-1,62,6,6,'ffffff');e(x+7,74,3,3,'ab8aff')
for x in [33,167]:e(x,90,10,5,'ff95bf')
rect(56,83,20,12,4,'ff6246',ink,3)
rect(81,78,38,19,6,'ffe384',ink,4)
rect(40,90,120,59,12,'ffad30',ink,4)
rect(43,94,114,15,6,'ffde61')
rect(42,112,116,25,4,'784031')
rect(128,97,18,10,3,'fff8d5',ink,2)
e(100,120,34,34,'fff0b5',ink,4);e(100,120,27,27,'url(#glass)',ink,4);e(100,120,17,17,'23204a')
e(92,111,8,6,'e0ffff',t=-36);e(107,128,4,4,'75deff')
for i in [0,1]:
 if i:add('<g transform="translate(200 0) scale(-1 1)">')
 p('M32 137Q11 132 18 115Q16 101 39 99Q63 98 54 110Q65 117 54 122Q60 139 32 137','url(#fur)',ink,3.5)
 p('M54 110H42M54 122H44','none','7b3db3',3)
 if i:close()
end('snap')
start(108,136)
grad('milk','ffffff','fff6e6','ffd9bd')
ink='693d36'
for x,t in [(34,-11),(74,11)]:
 e(x,40,15,36,'url(#milk)',ink,3.6,t);e(x,41,8,27,'ffabb0',t=t)
e(54,104,34,26,'url(#milk)',ink,3.6)
for i in [-1,1]:
 e(54+i*22,124,14,9,'fff6e6',ink,3.6)
 e(54+i*15,108,8,10,'fff6e6',ink,3,t=i*34)
p('M5 77Q8 40 54 41Q100 40 103 77Q107 102 54 103Q1 102 5 77','url(#milk)',ink,3.6)
face(54,74,21)
p('M50 78Q54 76 58 78L54 82Z','e17a7b')
end('rabbit')
start(104,104)
grad('rust','ffb239','ff762a')
e(52,80,31,20,'ff8c35',ink,3.5)
for x in [32,72]:e(x,95,11,6,'fff5da',ink,3)
p('M5 59L9 8Q11 -2 22 7L37 21Q52 17 67 21L82 7Q94 -2 95 8L99 59Q101 87 52 87Q3 87 5 59','url(#rust)',ink,3.6)
for i in [0,1]:
 if i:add('<g transform="translate(104 0) scale(-1 1)">')
 p('M14 32L17 13L30 26','944338');p('M7 56Q23 53 53 69V85Q5 84 7 56','fff5da')
 if i:close()
face(52,53,21);e(52,59,6,4,'492a36')
end('fox')
start(82,80)
grad('egg','fffa76','ffbd25')
for x in [27,55]:e(x,72,11,5,'ff9132',ink,3)
p('M4 49Q6 21 33 15Q19 2 38 7Q58 -4 52 15Q77 22 78 49Q80 73 41 73Q2 73 4 49','url(#egg)',ink,3)
eyes(41,42,16,.78)
p('M32 49Q41 40 50 49Q41 62 32 49','ff8a2a','964628',2)
for x in [17,65]:e(x,51,6,3,'ff9872')
end('chick')
start(176,172)
grad('bush','cdf45b','84db39','49b63f','208350')
outline='205638'
p('M23 148Q-10 123 12 95Q1 56 41 50Q47 15 73 18Q95 -7 123 22Q157 28 153 65Q181 82 169 111Q179 150 142 158Q127 171 103 163Q88 173 62 163Q30 168 23 148','url(#bush)',outline,4)
p('M8 113Q27 143 48 128Q70 153 90 132Q122 154 143 122Q150 134 169 110Q178 144 142 156Q134 167 104 161Q90 171 64 161Q33 167 25 145Q9 136 8 113','167d4866')
for x,y,t in [(34,109,24),(59,72,8),(121,89,-10),(118,135,0),(85,40,0),(80,117,6),(137,62,12),(64,145,12),(23,83,12)]:
 group(x,y,1,t);p('M-10 -4Q-4 3 2 -3Q7 -10 12 -9Q8 5 2 4Q-6 7 -10 -4','208b4688');close()
for x,y,t in [(104,21,15),(60,35,-40),(29,65,-40),(138,39,42),(79,59,-42),(96,92,-20),(35,121,40),(52,93,-10)]:
 e(x,y,9,4,'ecff7c',t=t)
for x,y,z,c in [(42,81,1.3,'fff9da'),(124,48,1.12,'ff9c8b'),(63,128,.9,'fff6dd'),(141,115,1.15,'fffedd')]:flower(x,y,z,c)
for x,y in [(97,69),(90,76),(105,80),(131,139),(143,137),(36,99)]:
 e(x,y,5,5,'ed4e54','942e36',1.4);e(x-1,y-2,1.7,1.5,'ffcd88')
end('bush')
start(152,121)
grad('rock','dad5f7','9099c9','6570a4')
p('M5 84L17 39Q19 27 37 19L85 6Q102 4 116 17L139 43L148 93Q148 110 128 112L36 117Q-2 119 5 84','url(#rock)','3d4369',4)
p('M10 100L41 95L65 105L116 91L128 39L138 46L146 95L138 106L34 115Z','5f6599')
p('M20 39L35 25L97 9L111 21L57 38L39 66L25 76','eff4ff')
p('M40 23Q32 5 63 10Q75 -1 94 6Q118 -1 127 21Q132 38 116 34Q107 55 95 35Q82 22 63 31Q43 45 40 23','95da45',outline,3)
flower(83,18,.84)
end('rock')
start(214,112)
grad('wood','ffcc66','d47a31','984329')
p('M21 5H184Q210 6 210 56T184 107H21Q3 104 3 56T21 5','url(#wood)','673328',4)
for y in [25,48,73,91]:
 p(f'M15 {y} Q30 {y-6} 69 {y}T133 {y}M147 {y}h9','none','a44824',3)
e(184,56,26,51,'ffda85','673328',4);e(184,56,17,38,'ffbe58','c96e31',3);e(184,56,8,21,'ffb452','c96e31',3)
e(85,57,20,12,'b75627','8b3e21',3);e(85,57,9,5,'763c29')
p('M27 5H128Q146 22 116 25Q114 44 92 27Q78 16 65 29Q39 42 39 22Q12 26 27 5','9fdd45',outline,3)
flower(62,17,.92)
end('log')

# La Banquise
r=Random(72)
start(860,1200,'-220 -200 860 1200')
grad('midnight','1c1753','33297c','4264c3','91e8ff')
grad('frost','e7fcff','bcf2ff','92d7ff','8db6ff')
grad('pine','2b8aaf','285594','27356c')
grad('cap','ffffff','e1fbff','9dd9ff')
grad('bank','d2f6ff','699eea','3955a3','202459')
rect(-220,-200,860,550,0,'url(#midnight)')
for i in range(3):
 add(f'<linearGradient id="aurora{i}" x2="0" y2="100%"><stop stop-color="#84ffba" stop-opacity="0"/><stop offset="1" stop-color="#68fff1" stop-opacity=".38"/></linearGradient>')
 group(i*47,-i*18)
 p('M-300 -125H700V10C300 30 130 260 -220 80L-300 30Z',f'url(#aurora{i})')
 close()
for _ in range(180):
 x,y=r.randrange(-200,636),r.randrange(-88,223)
 e(x,y,1,1,'daffff')
 if _%9==0:
  group(x,y,r.uniform(.5,1.3));p('M0 -7L2 -1L6 0L2 1L0 7L-2 1L-6 0L-2 -1Z','fffde1');close()
for rad in [45,37,32]:e(318,122,rad,rad,'fff7bd30')
e(318,122,26,26,'fff8be')
for x,y,k in [(305,125,5),(315,138,3),(329,109,4)]:e(x,y,k,k,'f7dc9b')
for x,y,z in [(-110,110,1.3),(110,161,1),(336,168,1),(406,141,1.1),(8,138,1.3),(558,131,1.4)]:
 group(x,y,z)
 p('M-118 150L-5 5Q0 -3 5 5L122 150Z','6488d1')
 p('M0 5L119 150H30Z','415eaf')
 p('M-53 67L-5 4Q0 -4 5 4L54 68L29 55L18 60L0 36L-22 60L-30 52Z','f2faff')
 close()
def fir(x,y,z):
 group(x,y,z)
 rect(-6,-43,12,48,3,'35417a')
 for a,top in [(44,-85),(36,-116),(25,-144)]:
  group(0,top,a/44)
  p('M-45 66L-7 6Q0 -6 7 6L45 66Q52 78 0 81Q-50 79 -45 66','url(#pine)')
  p('M-44 56L-7 5Q0 -7 7 5L43 56Q50 71 24 61Q17 74 5 59Q-4 74 -14 58Q-25 64 -26 58Q-53 73 -44 56','url(#cap)')
  close()
 close()
for x in range(-200,650,23):fir(x,267,r.uniform(.25,.55))
p('M-220 249Q-55 208 90 253T336 249T640 222V1000H-220Z','url(#frost)')
for x,z in [(-63,2.4),(483,2.4),(-1,1.5),(417,1.3),(51,.72),(362,.66),(-160,2),(532,1.8)]:fir(x,277,z)
for i in range(80):
 x,y=r.randrange(-120,558),r.randrange(285,683)
 e(x,y,r.randrange(4,24),r.uniform(1,3),'ffffff56' if i%2 else '2c83f71c',t=-9)
for i in range(36):
 group(r.randrange(20,399),r.randrange(300,660),r.uniform(.35,.8))
 p('M0 -9L2 -2L7 0L2 2L0 9L-2 2L-7 0L-2 -2Z','ffffffbf');close()
p('M-220 451Q-58 418 72 646Q204 717 354 642Q484 429 640 451V1000H-220Z','url(#bank)')
for side in range(2):
 if side:add('<g transform="translate(420 0) scale(-1 1)">')
 for x,y,z in [(-20,646,1.35),(26,680,.7),(-75,590,1.3),(-140,571,1.6),(58,698,.44)]:fir(x,y,z)
 for x,y in [(8,722),(59,792),(132,808),(200,850),(-90,652)]:
  e(x,y+15,74,57,'375baa');e(x,y,70,43,'url(#cap)')
 if side:close()
end('snow')
start(120,126)
edge='252345'
grad('down','5166b2','273267')
grad('feet','ffe474','ff9233')
for i in [-1,1]:
 e(60+i*43,80,11,26,'354481',edge,3.8,-i*34)
 e(60+i*22,114,17,8,'url(#feet)',edge,3.6)
p('M13 68Q15 19 51 18Q38 4 54 7Q63 -2 69 16Q104 19 107 68Q118 114 60 115Q2 114 13 68','url(#down)',edge,4)
p('M60 49C45 19 7 54 30 77Q12 111 60 111Q108 111 90 77C113 54 75 19 60 49','fffdf4')
eyes(60,63,21,1)
p('M49 70Q60 60 71 70Q60 86 49 70','ffab38','943d27',2.5)
for x in [30,90]:e(x,72,7,4,'ffaab0')
p('M77 91L89 111L99 103L90 82Z','ff5259','7e2940',3)
p('M19 77Q55 92 101 77Q110 81 102 91Q60 105 18 91Q10 80 19 77Z','ff5259','7e2940',3)
p('M37 85L36 91M72 86L73 93','none','ffe4b2',6)
end('penguin')
start(152,150)
grad('ice','ccffff','59ddff','1997ea','4373db',28)
p('M7 39L32 8L107 4L146 33L148 111L122 144L32 146L4 118Z','url(#ice)','244a90',5)
p('M8 40L33 10L106 6L142 33L110 42L43 45Z','bdfbff')
p('M8 41L41 46L29 115L7 118Z','68cfff')
p('M145 36L111 43L121 115L146 109Z','3183df')
p('M10 119L30 116L120 115L143 111L121 142L33 144Z','2e66cc')
p('M33 109L43 46L109 43L87 67L53 110ZM69 111L110 60L113 70L82 110Z','ffffff54')
p('M14 54L14 38L35 15L62 13M74 13L87 12M131 118L116 135H97','none','f6ffff',6)
group(77,80)
for a in range(0,360,60):
 group(t=a);p('M0 0V-24M-7 -18L0 -12L7 -18','none','f1ffff',4);close()
close()
end('ice')
start(60,60)
grad('gold','fff685','ffd329','ff910a')
p('M30 4L39 19L56 23L44 36L46 54L30 46L14 54L16 36L4 23L21 19Z','url(#gold)','aa5119',5)
p('M14 25L24 23L29 14','none','fffdda',4)
for x in [24,36]:e(x,31,2,3.5,'863924')
end('star')
