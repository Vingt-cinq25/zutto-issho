# マイケルの v4 部品（32枚・850×660・姿勢別 rig、頭の縮尺は全姿勢1.0）を切り抜き、rig4.json と parts/*.webp を作る
# 使い方: SRC=<v4フォルダ>/ Q=80 DS=1 python3 -I build_parts4.py <出力フォルダ>
import json, io, sys, os
import numpy as np
from PIL import Image
D = os.environ.get('SRC', '/mnt/project-files/zutto-michael/20261220_shiba2_v4/')
DS = float(os.environ.get('DS', '1'))  # 画像だけ縮めて軽くする（描くときは元の大きさに戻す）
OUT = sys.argv[1]; os.makedirs(OUT + '/parts', exist_ok=True)
rig = json.load(open(D + 'parts/20261220_マイケル→グラディス_shiba2_rig.json'))
W, H = rig['canvas']['width'], rig['canvas']['height']
parts, foot = {}, {}
for k, v in rig['part_files'].items():
    im = Image.open(D + 'parts/' + v).convert('RGBA'); assert im.size == (W, H), (k, im.size)
    x0, y0, x1, y1 = im.getchannel('A').getbbox()
    x0 = max(0, x0 - 1); y0 = max(0, y0 - 1); x1 = min(W, x1 + 1); y1 = min(H, y1 + 1)
    c = im.crop((x0, y0, x1, y1)); c.save(f'{OUT}/parts/{k}.png')
    s = c if DS == 1 else c.resize((max(1, round(c.width * DS)), max(1, round(c.height * DS))), Image.LANCZOS)
    b = io.BytesIO(); s.save(b, 'WEBP', quality=int(os.environ.get('Q', '80')), method=6, exact=True)
    open(f'{OUT}/parts/{k}.webp', 'wb').write(b.getvalue())
    parts[k] = {'ox': x0, 'oy': y0, 'w': x1 - x0, 'h': y1 - y0, 'webp': len(b.getvalue())}
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 128); my = ys.max()
    foot[k] = [float(xs[ys >= my - 3].mean()), float(my)]

POSES = {}
BODY = {'stand': 'body', 'sit': 'body_sit', 'down': 'body_down', 'beg': 'body_sit'}
for name, P in rig['poses'].items():
    order = [{'eye_open': 'EYES', 'mouth_open': 'MOUTH'}.get(n, n) for n in P['back_to_front']]
    T = {}
    for part, t in P.get('part_transforms', {}).items():
        sc = t.get('scale', 1); tx, ty = t.get('translate', [0, 0]); T[part] = [sc, 0, 0, sc, tx, ty]
    J = dict(rig['joints_px']) if name == 'stand' else {}
    J.update(P.get('joints_px', {}))
    # v4 は耳の付け根がすでに28px下がっているので、ここでは動かさない
    body = BODY[name]
    if name == 'stand':
        F = [[n, foot[n]] for n in ('fleg_front_low', 'fleg_back_low', 'hleg_front_low', 'hleg_back_low')]
    elif name == 'beg':
        F = [[body, foot[body]]]
    else:
        F = [[n, foot[n]] for n in (body, f'fleg_front_low_{name}', f'fleg_back_low_{name}')]
    hs = T.get('head', [1])[0]; assert abs(hs - 1) < 1e-6, (name, hs)
    POSES[name] = {'order': order, 'J': J, 'T': T, 'body': body, 'foot': F, 'scale': 1}

data = {'parts': parts, 'POSES': POSES, 'GROUND': 640, 'CX': 450, 'DS': DS}
json.dump(data, open(OUT + '/rig4.json', 'w'), indent=1, ensure_ascii=False)
print('webp total KB', sum(p['webp'] for p in parts.values()) // 1024, list(POSES))
