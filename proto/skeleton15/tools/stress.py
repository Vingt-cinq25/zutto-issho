import sys, render_static as R
from PIL import Image, ImageDraw
R.D=sys.argv[1]; R.HS=float(sys.argv[2]); import json; R.R=json.load(open(R.D+'/rig4.json'))
out=sys.argv[3]; k=float(sys.argv[4])
Af,Ah,B=20,18,28
def trot(s,c): return {'fleg_front_up':[-Af*s,0,0],'fleg_front_low':[B*c if c>0 else 0,0,0],'hleg_back_up':[-Ah*s,0,0],'hleg_back_low':[B*c if c>0 else 0,0,0],'fleg_back_up':[Af*s,0,0],'fleg_back_low':[-B*c if c<0 else 0,0,0],'hleg_front_up':[Ah*s,0,0],'hleg_front_low':[-B*c if c<0 else 0,0,0],'body':[0,0,-abs(s)*5]}
F=[('trot s+1','stand',trot(1,0),{}),('trot s-1','stand',trot(-1,0),{}),('trot c+1','stand',trot(0,1),{}),('trot c-1','stand',trot(0,-1),{}),
('wag +','stand',{'tail_base':[7,0,0],'tail_tip':[12,0,0]},{}),('wag -','stand',{'tail_base':[-7,0,0],'tail_tip':[-12,0,0]},{}),
('ears +','stand',{'ear_front':[-7,0,0],'ear_back':[6,0,0],'head':[2,0,0]},{}),('ears -','stand',{'ear_front':[7,0,0],'ear_back':[-6,0,0],'head':[-2,0,0]},{}),
('blink/mouth','stand',{},{'eyes':'eye_close','mouth':'mouth_close'}),
('pawUp','sit',{'fleg_front_up':[-85,0,0],'fleg_front_low':[-35,0,0],'fleg_front_paw':[95,0,0],'head':[-4,0,0]},{}),
('paw','sit',{'fleg_front_up':[-67,0,0],'fleg_front_low':[-20,0,0],'fleg_front_paw':[87,0,0],'head':[2,0,0]},{}),
('eat2','eat',{'head':[2.5,0,3]},{}),('eat close','eat',{},{'eyes':'eye_close','mouth':'mouth_close'}),
('beg sway','beg',{'body':[1.2,0,0],'fleg_front_low':[4,0,0],'fleg_back_low':[-4,0,0]},{}),
('down','down',{'ear_front':[-3.5,0,0],'ear_back':[3,0,0]},{}),
('sleep','sleep',{'body':[0,0,-6],'fleg_front_low':[5,0,0]},{}),('sleep head+4','sleep',{'head':[4,0,0]},{}),('sleep head-4','sleep',{'head':[-4,0,0]},{})]
ims=[]
for lab,pose,A,o in F:
  im=R.render(pose,A=A,**o); im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS); ims.append((lab,im))
cols=6; rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
W=max(sum(i.width for _,i in r)+15*(cols+1) for r in rows); H=sum(max(i.height for _,i in r)+30 for r in rows)
c=Image.new('RGBA',(W,H),(255,251,245,255)); d=ImageDraw.Draw(c); y=0
for r in rows:
  h=max(i.height for _,i in r)+30; x=15
  for lab,i in r: c.alpha_composite(i,(x,y+h-8-i.height)); d.text((x,y+4),lab,fill=(120,90,60)); x+=i.width+15
  y+=h
c.convert('RGB').save(out); print(out,c.size)
