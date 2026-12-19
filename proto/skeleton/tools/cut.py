import json, numpy as np, cv2
from PIL import Image, ImageDraw
src=np.array(Image.open('/mnt/project-files/zutto/shiba2_right.png').convert('RGBA'))
H,W=src.shape[:2]
# remove ground shadow: low saturation brownish pixels near bottom outside legs handled later
def mask(poly):
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(poly,fill=255);return np.array(m)>0
P={
 'head':[(127,32),(150,18),(185,10),(205,2),(228,0),(248,22),(258,60),(262,100),(252,120),(226,130),(192,130),(160,121),(140,110),(134,80)],
 'tail':[(20,70),(40,54),(72,56),(102,60),(118,80),(116,112),(104,130),(76,138),(44,138),(26,128),(18,100)],
 'bnu':[(16,150),(70,150),(58,216),(17,216)],
 'bnl':[(18,208),(56,208),(51,245),(50,267),(15,267),(17,240)],
 'bfu':[(76,178),(118,178),(109,219),(80,219)],
 'bfl':[(78,211),(111,211),(106,240),(108,254),(77,254),(79,236)],
 'fnu':[(166,178),(214,178),(211,229),(169,229)],
 'fnl':[(169,221),(211,221),(212,269),(176,269),(171,246)],
 'ffu':[(208,166),(252,166),(249,223),(211,223)],
 'ffl':[(210,215),(249,215),(252,263),(212,263),(211,240)],
}
torso=[(30,128),(100,116),(150,108),(205,122),(248,128),(258,170),(252,198),(214,206),(168,206),(150,203),(115,205),(78,206),(55,206),(28,192),(20,150)]
alpha=src[:,:,3]>8
# drop shadow: bottom area pixels that are not inside leg lower polys and below y 238
legl=np.zeros((H,W),bool)
for k in ['fnl','ffl','bnl','bfl','fnu','ffu','bnu','bfu']: legl|=mask(P[k])
yy=np.arange(H)[:,None]*np.ones((1,W))
hsv=cv2.cvtColor(src[:,:,:3],cv2.COLOR_RGB2HSV)
shadow=(yy>200)&~legl&~mask(torso)
alpha&=~shadow
out={}
def save(name,m,img=None):
    a=src.copy() if img is None else img.copy()
    a[:,:,3]=np.where(m,a[:,:,3],0)
    ys,xs=np.where(a[:,:,3]>0)
    x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    Image.fromarray(a[y0:y1,x0:x1]).save(f'parts/{name}.png')
    out[name]=[int(x0),int(y0)]
tm=mask(torso)
order=['fnu','fnl','ffu','ffl','bnu','bnl','bfu','bfl','tail','head']
pm={k:mask(P[k])&alpha for k in order}
cover=np.zeros((H,W),bool)
for k in order: cover|=pm[k]
left=alpha&~cover&~tm&(yy<200)
# assign leftover to nearest part
dist={k:cv2.distanceTransform((~pm[k]).astype(np.uint8),cv2.DIST_L2,3) for k in order}
D=np.stack([dist[k] for k in order]);near=D.argmin(0)
for i,k in enumerate(order):
    pm[k]|=left&(near==i)&(D[i]<14)
used=np.zeros((H,W),bool)
for k in order:
    save(k,pm[k]); used|= pm[k] if (k in('tail','head') or k.endswith('l')) else (pm[k]&~tm)
bodym=tm
# inpaint: holes = torso hull pixels that were transparent or taken by parts
rgb=src[:,:,:3].copy()
hole=(tm&(~alpha|used)).astype(np.uint8)*255
# also neck area under head inside torso already covered by used(head)
bg=rgb.copy()
inp=cv2.inpaint(bg,hole,6,cv2.INPAINT_TELEA)
body=src.copy(); body[:,:,:3]=inp; body[:,:,3]=np.where(bodym,np.where(hole>0,255,src[:,:,3]),0)
save('body',bodym,body)
json.dump({'size':[W,H],'off':out},open('parts/layout.json','w'))
print(out)
