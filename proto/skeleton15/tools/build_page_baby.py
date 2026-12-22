# 赤ちゃん（shiba0）だけの試作ページを作る（成犬・子犬のページは1MBに近いので分ける）
# 使い方: python3 build_page_baby.py <出力html> <赤ちゃんの組み立てフォルダ> <今の赤ちゃんの絵 png> [SC]
import json, base64, sys, os, io
from PIL import Image
out, BB, oldb = sys.argv[1:4]
SC = float(sys.argv[4]) if len(sys.argv) > 4 else 0.89
rig = json.load(open(BB + '/rig4.json'))
src = {k: 'data:image/webp;base64,' + base64.b64encode(open(f'{BB}/parts/{k}.webp', 'rb').read()).decode() for k in rig['parts']}
r = {'POSES': rig['POSES'], 'GROUND': rig['GROUND'], 'CX': rig['CX'], 'HS': 1.0, 'SC': SC, 'SH': {'ry': 32, 'dy': 18, 'bodyOne': True},
     'DEF': 'lie', 'MODEPOSE': {'idle': 'lie', 'wiggle': 'lie', 'milk': 'lie', 'wag': 'lie', 'ears': 'lie', 'blinktest': 'lie', 'mouthtest': 'lie', 'turn': 'lie', 'walk': 'lie', 'curl': 'curl', 'sleep': 'sleep'},
     'parts': {k: {'ox': v['ox'], 'oy': v['oy'], 'w': v['w'], 'h': v['h']} for k, v in rig['parts'].items()}}
im = Image.open(oldb).convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((600, 600)); bio = io.BytesIO(); im.save(bio, 'WEBP', quality=70)
old = {'baby': 'data:image/webp;base64,' + base64.b64encode(bio.getvalue()).decode()}
D = __file__.rsplit('/', 1)[0]
core = open(D + '/' + os.environ.get('CORE', 'core25.js')).read().replace("if (typeof module !== 'undefined') module.exports = SK3;", '')
s = open(D + '/template_baby.html').read()
for a, b in [('__RIGS__', json.dumps({'baby': r}, ensure_ascii=False)), ('__PARTSRCS__', json.dumps({'baby': src})), ('__OLDIMG__', json.dumps(old)), ('__CORE__', core)]:
    assert a in s, a; s = s.replace(a, b)
open(out, 'w').write(s); print(len(s.encode()), 'bytes')
