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
def eyes(x,y,d,z=1):
 for a in [-1,1]:
  group(x+a*d,y,z);e(0,0,6.6,8.5,'362237');e(-2,-3,2.4,2.8,'ffffff');e(1.7,3,1.1,1.1,'a26775');close()
def face(x,y,d):
 eyes(x,y,d)
 for i in [-1,1]:e(x+i*(d+8),y+11,8,4.7,'ff9795')
 group(x,y+6);p('M-7 1Q-5 8 0 2Q5 8 7 1','none','482937',2.4);close()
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
outline='205638'
start(152,121)
grad('rock','dad5f7','9099c9','6570a4')
p('M5 84L17 39Q19 27 37 19L85 6Q102 4 116 17L139 43L148 93Q148 110 128 112L36 117Q-2 119 5 84','url(#rock)','3d4369',4)
p('M10 100L41 95L65 105L116 91L128 39L138 46L146 95L138 106L34 115Z','5f6599')
p('M20 39L35 25L97 9L111 21L57 38L39 66L25 76','eff4ff')
p('M40 23Q32 5 63 10Q75 -1 94 6Q118 -1 127 21Q132 38 116 34Q107 55 95 35Q82 22 63 31Q43 45 40 23','95da45',outline,3)
flower(83,18,.84)
end('rock')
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
