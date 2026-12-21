# マイケルの v4/v5 部品（32枚・850×660・姿勢別 rig、頭の縮尺は全姿勢1.0）を切り抜き、rig4.json と parts/*.webp を作る
# 使い方: SRC=<v4フォルダ>/ Q=80 DS=1 python3 -I build_parts4.py <出力フォルダ>
import json, io, sys, os
import numpy as np
from PIL import Image
D = os.environ.get('SRC', '/mnt/project-files/zutto-michael/20261220_shiba2_v4/')
DS = float(os.environ.get('DS', '1'))  # 画像だけ縮めて軽くする（描くときは元の大きさに戻す）
OUT = sys.argv[1]; os.makedirs(OUT + '/parts', exist_ok=True)
import glob
rig = json.load(open(glob.glob(D + 'parts/*rig.json')[0]))
cv = rig['canvas']
W, H = (cv['width'], cv['height']) if isinstance(cv, dict) else (cv[0], cv[1])
parts, foot = {}, {}

# グラディス追加: 首のつなぎ目の下地（頭の下半分を少しずつ下へずらして重ねたもの）。胴の後ろに描いて、喉と首の後ろのくびれを埋める
def neck_fill():
    from PIL import ImageFilter
    im = Image.open(D + 'parts/' + rig['part_files']['head']).convert('RGBA')
    # 外側の輪郭線をずらして写さないよう、縁を少し削る
    al = im.getchannel('A').filter(ImageFilter.MinFilter(int(os.environ.get('NF_ER', '9'))))
    im.putalpha(Image.fromarray(np.minimum(np.asarray(im.getchannel('A')), np.asarray(al))))
    lo = np.asarray(im).astype(np.float32).copy(); lo[:int(os.environ.get('NF_TOP', '250'))] = 0
    acc = np.zeros_like(lo)
    for dy in [int(v) for v in os.environ.get('NF_DY', '3,6,9,12,15,18,21,24,27,30,33,36').split(',')]:
        dx = -round(dy * float(os.environ.get('NF_SL', '0.45')))  # 下へいくほど少し後ろ（胸の線に沿う）
        sh = np.zeros_like(lo); sh[dy:, :W + dx] = lo[:-dy, -dx:]
        a1 = sh[..., 3:4] / 255; a0 = acc[..., 3:4] / 255; ao = a1 + a0 * (1 - a1)
        acc[..., :3] = np.where(ao > 0, (sh[..., :3] * a1 + acc[..., :3] * a0 * (1 - a1)) / np.maximum(ao, 1e-6), 0); acc[..., 3:4] = 255 * ao
    out = Image.fromarray(np.clip(acc, 0, 255).astype(np.uint8), 'RGBA')
    # 段々にならないよう、縁だけ少しぼかす
    out.putalpha(out.getchannel('A').filter(ImageFilter.GaussianBlur(1.5)))
    return out

# グラディス追加（マイケルの絵の直しが来るまでのつなぎ）: 立ちの胴の背中に描かれた、しっぽの付け根の白い毛先を消す
def body_fix(im):
    a = np.asarray(im).copy(); al = a[..., 3].astype(np.float32)
    yb = 300.5
    for x in range(236, 374):
        w = 1.0 if x >= 250 else (x - 236) / 14  # 端はなだらかに
        for y in range(270, 304):
            k = np.clip((y - (yb - 2)) / 3, 0, 1)  # 背中の線の上だけ消す（2〜3pxでぼかす）
            al[y, x] = al[y, x] * (1 - w + w * k)
    a[..., 3] = np.clip(al, 0, 255).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')
SRCS = dict(rig['part_files'])
if os.environ.get('NECKFILL', '0') == '1': SRCS['neck_fill'] = None
for k, v in SRCS.items():
    im = neck_fill() if v is None else Image.open(D + 'parts/' + v).convert('RGBA'); assert im.size == (W, H), (k, im.size)
    if k == 'body' and os.environ.get('BODYFIX', '0') == '1': im = body_fix(im)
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
BODY = {'stand': 'body', 'sit': 'body_sit', 'down': 'body_down', 'beg': 'body_beg' if 'body_beg' in rig['part_files'] else 'body_sit', 'sleep': 'body_sleep', 'eat': 'body_eat'}
for name, P in rig['poses'].items():
    order = [{'eye_open': 'EYES', 'mouth_open': 'MOUTH', 'eye_open_eat': 'EYES', 'mouth_close_eat': 'MOUTH', 'mouth_open_eat': 'MOUTH'}.get(n, n) for n in P['back_to_front']]
    if 'neck_fill' in SRCS: order.insert(order.index(BODY[name]), 'neck_fill')
    T = {}
    for part, t in P.get('part_transforms', {}).items():
        sc = t.get('scale', 1); tx, ty = t.get('translate', [0, 0]); T[part] = [sc, 0, 0, sc, tx, ty]
    J = dict(rig['joints_px']) if name == 'stand' else {}
    J.update(P.get('joints_px', {}))
    # v4 は耳の付け根がすでに28px下がっているので、ここでは動かさない
    body = BODY[name]
    if name in ('stand', 'eat'):
        F = [[n, foot[n]] for n in ('fleg_front_low', 'fleg_back_low', 'hleg_front_low', 'hleg_back_low')]
    elif name == 'beg' and body == 'body_beg':
        F = [[n, foot[n]] for n in ('hleg_front_low_beg', 'hleg_back_low_beg')]
    elif name == 'beg':
        F = [[body, foot[body]]]
    elif name == 'sleep':
        # 仰向け: 足は宙に上がるので、背中・頭・しっぽの一番下を床へ
        F = [[n, foot[n]] for n in ('body_sleep', 'head_sleep', 'tail_base_sleep') if n in foot]
    else:
        F = [[n, foot[n]] for n in (body, f'fleg_front_low_{name}', f'fleg_back_low_{name}')]
    hs = T.get('head', T.get('head_sleep', T.get('head_eat', [1])))[0]; assert abs(hs - 1) < 1e-6, (name, hs)
    POSES[name] = {'order': order, 'J': J, 'T': T, 'body': body, 'foot': F, 'scale': 1}
    if name == 'eat':
        POSES[name]['sfx'] = '_eat'
        POSES[name]['ax'] = rig['poses']['stand']['joints_px']['neck'][0]  # 足は立ち姿と同じ位置なので、横は立ち姿の首にそろえる
        for k in ('neck', 'ear_front_root', 'ear_back_root'): pass

data = {'parts': parts, 'POSES': POSES, 'GROUND': 640, 'CX': 450, 'DS': DS}
json.dump(data, open(OUT + '/rig4.json', 'w'), indent=1, ensure_ascii=False)
print('webp total KB', sum(p['webp'] for p in parts.values()) // 1024, list(POSES))
