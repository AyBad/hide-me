"""Generate the three illustrated districts and their shared route geometry."""
from math import sin,cos,pi
from random import Random
from pathlib import Path
import json
rng=Random(87)
parts=[]
out=parts.append
H=2290
out(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="420" height="{H}" viewBox="0 0 420 {H}"><defs>')
def grad(n,colors,x=0):
 out(f'<linearGradient id="{n}" x2="{x}%" y2="100%">')
 for j,c in enumerate(colors.split()):out(f'<stop offset="{j/(len(colors.split())-1):.3f}" stop-color="#{c}"/>')
 out('</linearGradient>')
def begin(n):out('<g id="'+n+'">')
def end():out('</g>')
def put(n,x,y,z=1,t=0):
 out(f'<use xlink:href="#{n}" transform="translate({x} {y}) rotate({t}) scale({z})"/>')
def fill(c):return 'url(#'+c[1:]+')' if c.startswith('@') else '#'+c
def ellipse(x,y,a,b,c):out(f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{fill(c)}"/>')
def d(shape,c,edge='',w=2):
 border=f' stroke="#{edge}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' if edge else ''
 out(f'<path d="{shape}" fill="{fill(c)}"{border}/>')
grad('land','82caff c6f7ff 87ddeb 89c9fa ecbaff ffaac8 ffd5b9 faba99 e5f785 bfe85d 8bd84e 65c963')
for i,c in enumerate(['fff8ad ffc950 fc7a34','ffc7e9 ff80b6 e84982','e3fff8 5aead6 12aaa9','f0d7ff bc8fff 8454cd','fff7a4 bce95a 69bf43','ffffff f5ffff 91d3f6']):
 grad('color'+str(i),c,22)
grad('leaf','dbff65 8ade2c 4aa534')
grad('bark','ffd794 e79054 9c4a4b',90)
grad('cream','ffffff fff4c7 ffbc7d')
grad('pond','2688c7 49dff1 9df6f2')
begin('grass')
d('M-12 0Q-12 -9 -2 -5Q-4 -14 3 -12Q10 -10 6 -4Q16 -9 14 0Z','ffffff50')
end()
for i,c in enumerate(['fffdf9','ff6ea0','fff072','b9a2ff']):
 begin('fl'+str(i));ellipse(0,3,7,3,'457c552b')
 for a in range(0,360,72):
  out(f'<ellipse cy="-4" rx="3.1" ry="4.3" transform="rotate({a})" fill="#{c}"/>')
 ellipse(0,0,3,3,'ff9a17');ellipse(-.6,-.7,1.8,1.8,'ffe246');end()
for i in range(6):
 color='@color'+str(i)
 begin('pop'+str(i))
 d('M-3 0L-3 -50H3V0Z','fff8dc','cf864e')
 ellipse(1,-50,20,20,'84426f44');ellipse(0,-52,20,20,'fff9da')
 ellipse(0,-52,18,18,color)
 out('<path d="M1 -52C5 -57 -6 -59 -6 -51C-6 -40 11 -43 11 -54C11 -68 -12 -70 -15 -52C-17 -41 -5 -33 4 -35" fill="none" stroke="#fff9dc" stroke-linecap="round" stroke-width="4"/>')
 ellipse(-7,-63,4,2,'ffffffbc');end()
 begin('tree'+str(i))
 ellipse(0,0,49,10,'5b4b6333')
 d('M-18 2Q-4 -13 -14 -31L-33 -54L-23 -61L-3 -40L-5 -66L7 -64L8 -42L28 -58L34 -52Q0 -29 17 2Z','@bark','fff8d5',3)
 for x,y,a in [(0,-65,41),(-27,-58,28),(29,-57,29),(-15,-84,30),(18,-86,28),(-1,-60,33)]:
  ellipse(x,y,a,a*.91,color)
  ellipse(x-a*.35,y-a*.62,a*.25,a*.11,'ffffff72')
 out('<path d="M-17 -58C-10 -81 18 -77 16 -59C14 -42 -10 -46 -4 -57Q0 -65 5 -59" stroke="#ffffff55" fill="none" stroke-width="5" stroke-linecap="round"/>')
 for x,y in [(-37,-60),(19,-92),(13,-39),(30,-54),(-15,-85)]:put('fl0',x,y,.54)
 end()
 begin('hill'+str(i))
 d('M-104 0Q-92 -28 -60 -26Q-49 -76 19 -53Q36 -47 43 -28Q83 -31 101 0Z',color,'fff7db',2)
 ellipse(0,0,103,4,'fff9e086');ellipse(-22,-45,15,4,'ffffff6e');end()
 begin('fly'+str(i))
 d('M0 0Q-15 -18 -14 -4Q-14 3 -7 2Q-9 12 0 6Q10 11 8 2Q16 2 14 -6Q12 -17 0 0Z',color,'ffffff',1)
 ellipse(0,2,1.5,5,'804278');end()
 begin('cake'+str(i));ellipse(0,0,48,9,'733c6838')
 d('M-40 -46L-33 0Q0 8 32 0L41 -46Z','@cream','b16a4e',3)
 for j in range(-2,3):d(f'M{j*15} -38l{-j*2} 34','ffffff','f19465',3)
 d('M-43 -38Q-55 -51 -35 -63Q-37 -86 0 -89Q37 -86 36 -65Q59 -54 43 -38Q31 -25 19 -40Q10 -22 -5 -37Q-22 -26 -28 -39Q-36 -30 -43 -38Z',color,'fff4d8',4)
 ellipse(0,-91,12,12,'ea3861');ellipse(-4,-95,4,3,'ffffffcc')
 d('M1 -98Q0 -110 15 -116','ffffff','608935',4)
 d('M-11 0V-16Q-11 -31 0 -31Q11 -31 11 -16V0Z','ad6457','ffefe0',3)
 ellipse(5,-11,2,2,'ffce52')
 for k in range(8):
  x=rng.randint(-31,30);y=rng.randint(-73,-46)
  d(f'M{x} {y}l4 -2','ffffff',rng.choice(['fff3aa','fffdea','ff6ca5','6ef6ec']),3)
 end()
begin('cloud')
d('M-82 0Q-86 -32 -51 -27Q-42 -68 -5 -51Q24 -74 40 -32Q72 -44 84 0Q48 20 12 13Q-32 31 -82 0Z','ffffff99')
end()
begin('water')
d('M-85 0C-72 -33 -32 -18 -26 -33C-8 -60 119 -27 74 7C61 17 89 21 55 33C20 58 -87 32 -85 0Z','@pond','fff6d6',5)
for x,y in [(-16,-17),(47,-10),(2,25),(-52,6)]:ellipse(x,y,15,2,'ffffffac')
end()
out('</defs>')
out(f'<rect width="420" height="{H}" fill="url(#land)"/>')
coords=[]
for j in range(3):
 y=H-199-673*j
 for x,h in [(285,0),(194,34),(101,48),(61,129),(145,188),(245,194),(335,223),(345,314),(262,367),(163,391)]:
  coords.append([x if j%2==0 else 420-x,y-h])
for j in range(3):
 base=H-199-673*j
 def obj(n,x,dy,z=1,t=0):
  if j%2:x=420-x;t=-t
  put(n,x,base+dy,z,t)
 hue=[4,1,5][j];berry=[1,3,2][j]
 for x,y,size in [(14,-580,1.16),(386,-445,1.24),(2,-261,1.05),(424,-46,.85),(40,89,.73)]:
  obj('hill'+str(hue),x,y,size)
 obj('water',405,-107,.84)
 obj('water',16,-365,.86)
 for i in range(110):
  x=rng.randint(-10,428);dy=rng.randint(-650,13)
  if any((x-a)**2+(base+dy-b)**2<43**2 for a,b in coords):continue
  if -570<dy<-475 and 70<x<350:continue
  put('grass' if i%2 else 'fl'+str(rng.choice([0,0,0,1,2,3])),x,base+dy,round(rng.uniform(.36,1.02),2))
 for x,y,size,col in [(375,-410,.91,berry),(27,-210,.95,berry),(43,47,.87,hue),(389,35,.74,hue),(18,-537,.82,hue)]:
  obj('tree'+str(col),x,y,size)
 for x,y in [(19,-256),(355,-22),(91,58),(388,-547),(293,-463),(45,-416),(69,-571)]:
  obj('pop'+str(rng.randrange(4)),x,y,.65,-13);obj('pop'+str(rng.randrange(4)),x+18,y+3,.52,18)
 obj('cake'+str([1,0,3][j]),204,-244,.9)
 for x,y in [(172,-232),(231,-236),(61,-204),(30,-202),(349,-407),(377,-399),(75,57),(345,49),(295,-100),(134,-112),(128,-319),(36,-535),(327,-543)]:
  for i in range(3):obj('fl'+str([0,1,2][i]),x+10*i,y+(-5 if i==1 else 0),.9 if i==1 else .66)
 for x,y in [(111,-258),(229,-127),(304,-494),(29,-78),(389,-332),(171,23)]:
  obj('fly'+str(rng.randrange(4)),x,y,.75,rng.randint(-33,33))
for x,y,z in [(25,95,1.4),(356,58,1.44),(77,211,1.3),(412,370,1.1),(396,2263,1.6),(47,2280,1.8)]:put('cloud',x,y,z)
# Smooth curve through every level with a bridge between districts.
track=[(212,H+15),(309,H-105)]
for i,q in enumerate(coords):
 track.append(q)
 if i%10==9:
  x=q[0];y=q[1];left=i==9 or i==29
  track.extend([(79 if left else 341,y-60),(55 if left else 365,y-153)])
track.append((210,130))
line='M%d %d'%track[0]
for i in range(1,len(track)):
 a,b,c,f=track[max(0,i-2)],track[i-1],track[i],track[min(i+1,len(track)-1)]
 line+='C%d %d %d %d %d %d'%(b[0]+(c[0]-a[0])*.18,b[1]+(c[1]-a[1])*.18,c[0]-(f[0]-b[0])*.18,c[1]-(f[1]-b[1])*.18,*c)
out('<defs><path id="road" d="'+line+'"/></defs>')
for c,w,y,pat in [('78454b36',24,4,''),('fffde7',23,0,''),('ef8846',18,0,''),('ffbf78',14,0,''),('fff7cf',8,0,'10 9')]:
 out(f'<use xlink:href="#road" transform="translate(0 {y})" stroke="#{c}" stroke-width="{w}" fill="none" stroke-dasharray="{pat or "none"}"/>')
for x in [80,157,320,380]:put('tree'+str(rng.choice([2,5,3])),x,131,.58)
# Trophy at the end of the road.
out('<g transform="translate(210 132)">')
ellipse(0,27,42,8,'49377c40')
d('M-25 -22H-39Q-39 4 -14 5L-17 -2Q-30 -6 -31 -15H-25ZM25 -22H39Q39 4 14 5L17 -2Q30 -6 31 -15H25Z','ffcd39','aa5521',3)
d('M-6 2H6V14L21 19V26H-21V19L-6 14Z','@color0','994324',3)
d('M-27 -30H27Q27 8 0 11Q-27 8 -27 -30Z','@color0','a84c20',3)
d('M0 -24L4 -16L13 -15L7 -9L8 0L0 -4L-8 0L-7 -9L-13 -15L-4 -16Z','fffac9','ec8616')
end()
out('</svg>')
Path('web/art/journey.svg').write_text(''.join(parts))
Path('web/route.js').write_text('const routePoints='+json.dumps(coords)+';\n')
