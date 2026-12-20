import json,base64,sys
import os
B=os.environ.get('RIG','/home/user/work/b')
rig=json.load(open(B+'/rig_data.json'))
old=json.load(open('/home/user/work/old_assets.json'))
src={k:'data:image/webp;base64,'+base64.b64encode(open(f'{B}/parts/{k}.webp','rb').read()).decode() for k in rig['parts']}
r={k:rig[k] for k in ['J','FOOT','ORDER','GROUND','CX']}; r['parts']={k:{'ox':v['ox'],'oy':v['oy']} for k,v in rig['parts'].items()}
core=open('/home/user/work/core.js').read().replace('if (typeof module !== \'undefined\') module.exports = SK;','')
poses=open('/home/user/work/poses.js').read().replace("if (typeof module !== 'undefined') module.exports = POSES;",'')
s=open('/home/user/work/template.html').read()
for a,b in [('__RIG__',json.dumps(r,ensure_ascii=False)),('__PARTSRC__',json.dumps(src)),('__SHEET__',old['SHEET']),('__BASE__',old['BASE']),('__SH__',json.dumps(old['SH'])),('__CORE__',core),('__POSES__',poses)]:
    assert a in s,a; s=s.replace(a,b)
open(sys.argv[1],'w').write(s); print(len(s)//1024,'KB')
