import json,sys,cv2,numpy as np
from PIL import Image
D='/mnt/project-files/zutto-michael/20261220_shiba2/'
rig=json.load(open(D+'parts/20261220_マイケル→グラディス_shiba2_rig.json'))
def load(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
P={k:load(D+'parts/'+v) for k,v in rig['part_files'].items()}
def comp(names):
    out=np.zeros_like(P['head'])
    for n in names:
        s=P[n]; a=s[...,3:4]/255.0
        oa=out[...,3:4]/255.0
        na=a+oa*(1-a)
        rgb=(s[...,:3]*a+out[...,:3]*oa*(1-a))/np.maximum(na,1e-6)
        out=np.concatenate([rgb,na*255],axis=2)
    return out.astype(np.float32)
P['headc']=comp(['head','eye_open','mouth_open'])
refname=sys.argv[1]
ref=load(D+'reference/'+rig['references'][refname])
RP=260
ref=cv2.copyMakeBorder(ref,RP,RP,RP,RP,cv2.BORDER_CONSTANT,value=0)
refrgb=np.ascontiguousarray(ref[...,:3]); refa=ref[...,3]
res={}
names=sys.argv[2].split(',')
for k in names:
    im=P[k]; a=im[...,3]
    ys,xs=np.where(a>0); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    crop=im[y0:y1,x0:x1]
    h,w=crop.shape[:2]; pad=int(np.hypot(w,h)/2-min(w,h)/2)+4
    cp=cv2.copyMakeBorder(crop,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=0)
    cx,cy=cp.shape[1]/2,cp.shape[0]/2
    best=None
    for ang in range(-150,151,3):
        M=cv2.getRotationMatrix2D((cx,cy),ang,1.0)
        r=cv2.warpAffine(cp,M,(cp.shape[1],cp.shape[0]),flags=cv2.INTER_LINEAR)
        m=(r[...,3]>230).astype(np.float32)
        if m.sum()<50: continue
        tpl=np.ascontiguousarray(r[...,:3])
        mask=np.dstack([m]*3)
        out=cv2.matchTemplate(refrgb,tpl,cv2.TM_SQDIFF,mask=mask)
        mn,_,loc,_=cv2.minMaxLoc(out)
        score=mn/m.sum()
        if best is None or score<best[0]: best=(score,ang,loc)
    score,ang,loc=best
    # center of crop in original canvas
    ocx,ocy=x0+w/2,y0+h/2
    ncx,ncy=loc[0]+cx-RP,loc[1]+cy-RP
    res[k]=dict(score=round(float(score),1),ang=-ang,dx=round(float(ncx-ocx),1),dy=round(float(ncy-ocy),1),c0=[float(ocx),float(ocy)])
    print(k,res[k],flush=True)
json.dump(res,open(f'reg_{refname}.json','w'),indent=1)
