import json,base64,sys,os
B=os.environ.get('RIG','/home/user/work/b10')
rig=json.load(open(B+'/rig4.json'))
old=json.load(open('/home/user/work/old_assets_q70.json'));ci=json.load(open('/home/user/work/cmp10_imgs.json'))
src={k:'data:image/webp;base64,'+base64.b64encode(open(f'{B}/parts/{k}.webp','rb').read()).decode() for k in rig['parts']}
r={'POSES':rig['POSES'],'GROUND':rig['GROUND'],'CX':rig['CX'],'parts':{k:{'ox':v['ox'],'oy':v['oy'],'w':v['w'],'h':v['h']} for k,v in rig['parts'].items()}}
core=open('/home/user/work/core21.js').read().replace("if (typeof module !== 'undefined') module.exports = SK3;",'')
s=open('/home/user/work/template24.html').read()
for a,b in [('__RIG__',json.dumps(r,ensure_ascii=False)),('__PARTSRC__',json.dumps(src)),('__SHEET__',old['SHEET']),('__BASE__',old['BASE']),('__SH__',json.dumps(old['SH'])),('__CORE__',core),('__V2IMG__',ci['v3']),('__V3IMG__',ci['v4'])]:
    assert a in s,a; s=s.replace(a,b)
open(sys.argv[1],'w').write(s); print(len(s)//1024,'KB')
