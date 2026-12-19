import json,base64,io
from PIL import Image
L=json.load(open('parts/layout.json'))
def uri(path,fmt='WEBP',q=90):
    im=Image.open(path);b=io.BytesIO();im.save(b,fmt,quality=q,method=6) if fmt=='WEBP' else im.save(b,fmt);return f'data:image/{fmt.lower()};base64,'+base64.b64encode(b.getvalue()).decode()
parts={k:{'src':uri(f'parts/{k}.png'),'ox':v[0],'oy':v[1]} for k,v in L['off'].items()}
# sheet: only needed frames, re-packed
import re
t=open('/tmp/idx.html').read()
SH=json.loads(re.search(r'"shiba2":(\{.*?\]\]\})',t).group(1))
sheet=Image.open('/home/user/zutto-issho/img/shiba2s.webp')
need=['w','t','e','p','b','d']
x=0;frames=[];newSH={}
for k in need:
    newSH[k]=[]
    for (sx,sy,sw,sh) in SH[k]:
        frames.append((sheet.crop((sx,sy,sx+sw,sy+sh)),x));newSH[k].append([x,0,sw,sh]);x+=sw+2
mh=max(f.size[1] for f,_ in frames)
out=Image.new('RGBA',(x,mh),(0,0,0,0))
for f,ox in frames: out.paste(f,(ox,0))
b=io.BytesIO();out.save(b,'WEBP',quality=82,method=6)
sheet_uri='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
base_uri=uri('/home/user/zutto-issho/img/shiba2.webp')
s=open('template.html').read()
s=s.replace('__PARTS__',json.dumps(parts)).replace('__SHEET__',sheet_uri).replace('__BASE__',base_uri).replace('__SH__',json.dumps(newSH))
open('proto.html','w').write(s)
print(len(s), len(b.getvalue()))
