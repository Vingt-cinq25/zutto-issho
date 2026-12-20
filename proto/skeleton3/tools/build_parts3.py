# マイケルの v3 部品（28枚・姿勢別 rig）を切り抜き、試作用データ rig3.json と parts/*.webp を作る
# 使い方: SRC=<v3フォルダ>/ python3 -I build_parts3.py <出力フォルダ>
import json, io, sys, os
import numpy as np
from PIL import Image
D = os.environ.get('SRC', '/mnt/project-files/zutto-michael/20261220_shiba2_v3/')
OUT = sys.argv[1]; os.makedirs(OUT + '/parts', exist_ok=True)
rig = json.load(open(D + 'parts/20261220_マイケル→グラディス_shiba2_rig.json'))
parts, foot = {}, {}
for k, v in rig['part_files'].items():
    im = Image.open(D + 'parts/' + v).convert('RGBA')
    x0, y0, x1, y1 = im.getchannel('A').getbbox()
    x0 = max(0, x0 - 1); y0 = max(0, y0 - 1); x1 = min(650, x1 + 1); y1 = min(620, y1 + 1)
    c = im.crop((x0, y0, x1, y1))
    c.save(f'{OUT}/parts/{k}.png')
    b = io.BytesIO(); c.save(b, 'WEBP', quality=int(os.environ.get('Q','88')), method=6, exact=True)
    open(f'{OUT}/parts/{k}.webp', 'wb').write(b.getvalue())
    parts[k] = {'ox': x0, 'oy': y0, 'w': x1 - x0, 'h': y1 - y0, 'webp': len(b.getvalue())}
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 128); my = ys.max()
    foot[k] = [float(xs[ys >= my - 3].mean()), float(my)]

def base_name(p):
    for s in ('_sit', '_down'):
        if p.endswith(s): return p[:-len(s)]
    return p

POSES = {}
for name, P in rig['poses'].items():
    order = [{'eye_open': 'EYES', 'mouth_open': 'MOUTH'}.get(n, n) for n in P['back_to_front']]
    T = {}
    for part, t in P.get('part_transforms', {}).items():
        s = t.get('scale', 1); tx, ty = t.get('translate', [0, 0])
        T[part] = [s, 0, 0, s, tx, ty]
    # eye_close / mouth_close は eye_open / mouth_open と同じ変換
    J = dict(rig['joints_px']) if name == 'stand' else dict(P['joints_px'])
    if name == 'stand': J.update(P.get('joints_px', {}))
    # グラディス調整: 耳の回転の中心を耳の付け根の下の方へ（上の方だと回したとき付け根が頭から離れる）
    hs0 = T.get('head', [1])[0]
    for e in ('ear_front_root', 'ear_back_root'):
        J[e] = [J[e][0], J[e][1] + round(28 * hs0)]
    body = {'stand': 'body', 'sit': 'body_sit', 'down': 'body_down'}[name]
    if name == 'stand':
        F = [[n, foot[n]] for n in ('fleg_front_low', 'fleg_back_low', 'hleg_front_low', 'hleg_back_low')]
    else:
        F = [[n, foot[n]] for n in (body, f'fleg_front_low_{name}', f'fleg_back_low_{name}')]
    # 立ち姿と比べた大きさ（頭の縮尺の逆数で、頭の大きさをそろえる）
    hs = T.get('head', [1])[0]
    POSES[name] = {'order': order, 'J': J, 'T': T, 'body': body, 'foot': F, 'scale': round(1 / hs, 4)}

data = {'parts': parts, 'POSES': POSES, 'GROUND': 600, 'CX': 330}
json.dump(data, open(OUT + '/rig3.json', 'w'), indent=1, ensure_ascii=False)
print('webp total KB', sum(p['webp'] for p in parts.values()) // 1024)
print({k: v['scale'] for k, v in POSES.items()})
