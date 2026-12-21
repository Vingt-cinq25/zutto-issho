import json,math,re,sys
from PIL import Image
D=sys.argv[1]; HS=float(sys.argv[2]) if len(sys.argv)>2 else 0.88
R=json.load(open(D+'/rig4.json'))
BONES={'body':(None,'body_c'),'head':('body','neck'),'ear_front':('head','ear_front_root'),'ear_back':('head','ear_back_root'),
'fleg_front_up':('body','fleg_front_shoulder'),'fleg_front_low':('fleg_front_up','fleg_front_elbow'),
'fleg_back_up':('body','fleg_back_shoulder'),'fleg_back_low':('fleg_back_up','fleg_back_elbow'),
'hleg_front_up':('body','hleg_front_hip'),'hleg_front_low':('hleg_front_up','hleg_front_knee'),
'hleg_back_up':('body','hleg_back_hip'),'hleg_back_low':('hleg_back_up','hleg_back_knee'),
'tail_base':('body','tail_root'),'tail_tip':('tail_base','tail_mid'),'fleg_front_paw':('fleg_front_low','fleg_front_wrist')}
I=[1,0,0,1,0,0]
def mul(a,b): return [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]]
def ap(m,x,y): return (m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5])
def boneOf(p):
  if p.startswith('body'): return 'body'
  if re.match(r'^(eye|mouth)_',p) or p=='neck_fill': return 'head'
  return re.sub(r'_(sit|down|beg|sleep|eat)$','',p)
def inv(m):
  a,b,c,d,e,f=m; det=a*d-b*c
  return [d/det,-b/det,-c/det,a/det,(c*f-d*e)/det,(b*e-a*f)/det]
def local(px,py,deg,tx,ty):
  r=math.radians(deg);c=math.cos(r);s=math.sin(r)
  return [c,s,-s,c,px-c*px+s*py+tx,py-s*px-c*py+ty]
def render(pose,SS=2,A=None,crop=True,eyes='eye_open',mouth='mouth_open'):
  A=A or {}
  PS=R['POSES'][pose]; M={}
  for k,(par,jn) in BONES.items():
    j=PS['J'].get(jn)
    if not j: M[k]=M[par] if par else I; continue
    q=A.get(k,[0,0,0]); m=local(j[0],j[1],q[0],q[1],q[2])
    if k=='head' and HS!=1: m=mul(m,[HS,0,0,HS,j[0]*(1-HS),j[1]*(1-HS)])
    if par: m=mul(M[par],m)
    M[k]=m
  maxY=max(ap(mul(M[boneOf(p)],PS['T'].get(p,I)),*pt)[1] for p,pt in PS['foot'])
  sx=(R['POSES']['stand']['J']['neck'][0]-R['CX'])*R['POSES']['stand']['scale']; cx=(PS.get('ax') or PS['J']['neck'][0])-sx/PS['scale']
  W,H=1000,900; base=[SS,0,0,SS,W/2*SS,(H-60)*SS]  # feet center at (W/2,H-60)
  base=mul(base,[PS['scale'],0,0,PS['scale'],0,0]); base=mul(base,[1,0,0,1,-cx,-maxY])
  out=Image.new('RGBA',(W*SS,H*SS),(0,0,0,0))
  for n in PS['order']:
    if n=='EYES': n=eyes+PS.get('sfx','')
    elif n=='MOUTH': n=mouth+PS.get('sfx','')
    pt=R['parts'].get(n)
    if not pt: continue
    tn='eye_open' if n=='eye_close' else 'mouth_open' if n=='mouth_close' else n
    m=mul(base,mul(M[boneOf(n)],PS['T'].get(n) or PS['T'].get(tn) or I))
    im=Image.open(f"{D}/parts/{n}.webp").convert('RGBA')
    m=mul(m,[1,0,0,1,pt['ox'],pt['oy']])
    if 'w' in pt: m=mul(m,[pt['w']/im.width,0,0,pt['h']/im.height,0,0])
    iv=inv(m)
    lay=im.transform(out.size,Image.AFFINE,iv[0:1]+[iv[2],iv[4],iv[1],iv[3],iv[5]],resample=Image.BICUBIC)
    out=Image.alpha_composite(out,lay)
  return out.crop(out.getbbox()) if crop else out
if __name__=='__main__':
  for p in sys.argv[3].split(','):
    im=render(p); im.save(f'/home/user/work/r_{p}.png'); print(p,im.size)
