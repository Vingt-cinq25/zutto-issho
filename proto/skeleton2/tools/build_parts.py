# マイケルの部品を切り抜き、試作用のデータ(rig_data.json と parts/*.webp)を作る
import json,io,base64,sys,os
import numpy as np, cv2
CLEAN='--raw' not in sys.argv; cleaned={}
from PIL import Image
import os
D=os.environ.get('SRC','/mnt/project-files/zutto-michael/20261220_shiba2/')
OUT=sys.argv[1]; os.makedirs(OUT+'/parts',exist_ok=True)
rig=json.load(open(D+'parts/20261220_マイケル→グラディス_shiba2_rig.json'))
parts={}; foot={}
for k,v in rig['part_files'].items():
    im=Image.open(D+'parts/'+v).convert('RGBA')
    if CLEAN:
        # 背景を抜いたときの薄いもや(不透明度40未満)を、絵の輪郭から4px以上離れたところだけ消す
        a=np.array(im); al=a[...,3]
        solid=(al>=60).astype(np.uint8)
        dist=cv2.distanceTransform(1-solid,cv2.DIST_L2,3)
        kill=(al>0)&(al<40)&(dist>4); a[...,3][kill]=0; a[...,:3][a[...,3]==0]=0
        cleaned[k]=int(kill.sum())
        im=Image.fromarray(a)
    x0,y0,x1,y1=im.getchannel('A').getbbox()
    x0=max(0,x0-1);y0=max(0,y0-1);x1=min(650,x1+1);y1=min(620,y1+1)
    c=im.crop((x0,y0,x1,y1))
    c.save(f'{OUT}/parts/{k}.png')
    b=io.BytesIO(); c.save(b,'WEBP',quality=88,method=6,exact=True)
    open(f'{OUT}/parts/{k}.webp','wb').write(b.getvalue())
    parts[k]={'ox':x0,'oy':y0,'w':x1-x0,'h':y1-y0,'webp':len(b.getvalue())}
    a=np.asarray(im)[...,3]
    ys,xs=np.where(a>128); my=ys.max(); foot[k]=[float(xs[ys>=my-3].mean()),float(my)]
J=dict(rig['joints_px']); J.setdefault('body_c',[300,400])
# グラディスが調整した関節（部品どうしの重なりの中に入れる）
ADJ={'neck':[430,300],'fleg_back_elbow':[445,428],'tail_root':[116,336],'ear_front_root':[407,148]}
J0=dict(J); J.update(ADJ)
FOOT={
 'body':[['fleg_front_low',foot['fleg_front_low']],['fleg_back_low',foot['fleg_back_low']],['hleg_front_low',foot['hleg_front_low']],['hleg_back_low',foot['hleg_back_low']]],
}
FOOT['body_sit']=FOOT['body']+[['body',foot['body_sit']]]
FOOT['body_down']=FOOT['body']+[['body',foot['body_down']]]
std=[{'eye_open':'EYES','mouth_open':'MOUTH','body':'BODY'}.get(n,n) for n in rig['standing_back_to_front']]
data={'J':J,'J_michael':J0,'J_adjusted':ADJ,'parts':parts,'FOOT':FOOT,'ORDER':{'body':std,'body_sit':std,'body_down':std},'GROUND':587,'CX':340,'feet':foot}
json.dump(data,open(OUT+'/rig_data.json','w'),indent=1,ensure_ascii=False)
print('cleaned',cleaned)
print('webp total KB',sum(p['webp'] for p in parts.values())//1024)
print(json.dumps(foot))
