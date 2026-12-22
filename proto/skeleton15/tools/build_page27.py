# 成犬（skeleton14 の確定版部品）と子犬（ジェミー v1）を1枚の試作ページにまとめる
# 使い方: python3 build_page26.py <出力html> <成犬の組み立てフォルダ> <子犬の組み立てフォルダ> <今の成犬の絵 data URL の入ったファイル> <今の子犬の絵 webp>
import json, base64, sys, re, os
out, AD, PU, oldad, oldpu = sys.argv[1:6]
def pack(B, HS, SC, SH):
    rig = json.load(open(B + '/rig4.json'))
    src = {k: 'data:image/webp;base64,' + base64.b64encode(open(f'{B}/parts/{k}.webp', 'rb').read()).decode() for k in rig['parts']}
    r = {'POSES': rig['POSES'], 'GROUND': rig['GROUND'], 'CX': rig['CX'], 'HS': HS, 'SC': SC, 'SH': SH,
         'parts': {k: {'ox': v['ox'], 'oy': v['oy'], 'w': v['w'], 'h': v['h']} for k, v in rig['parts'].items()}}
    return r, src
# 影: 成犬は確定したとき（v14, core22）の影に戻す（法師さん 12-22 15:44Z「成犬は影のこと気にならない」「むしろ伏せの影が変になった」）。子犬は足もとに合わせた影
ra, sa = pack(AD, 0.88, 1, {'classic': True})
rp, sp = pack(PU, 1.0, float(sys.argv[6]) if len(sys.argv) > 6 else 1.011, {'ry': 32, 'dy': 18, 'bodyOne': True})
old = {'adult': open(oldad).read().strip(), 'puppy': 'data:image/webp;base64,' + base64.b64encode(open(oldpu, 'rb').read()).decode()}
D = __file__.rsplit('/', 1)[0]
core = open(D + '/' + os.environ.get('CORE','core24.js')).read().replace("if (typeof module !== 'undefined') module.exports = SK3;", '')
s = open(D + '/template27.html').read()
for a, b in [('__RIGS__', json.dumps({'adult': ra, 'puppy': rp}, ensure_ascii=False)), ('__PARTSRCS__', json.dumps({'adult': sa, 'puppy': sp})), ('__OLDIMG__', json.dumps(old)), ('__CORE__', core)]:
    assert a in s, a; s = s.replace(a, b)
open(out, 'w').write(s); print(len(s.encode()), 'bytes')
