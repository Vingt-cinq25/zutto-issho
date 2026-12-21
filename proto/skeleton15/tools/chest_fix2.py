# グラディス追加（試作のつなぎ）: 頭を0.88倍にすると、立ち姿の胴（body）の胸の右端が頬の線より外へ出て、角に見える。
# 頬の右の線（0.88倍にした頭の右端）と、それを下へ延ばした線より外の胴を、なだらかに消す。座標は850×660キャンバス。
# 使い方: python3 chest_fix2.py <rig4.jsonのあるフォルダ> <出力body.png> [頭の倍率]
import sys, json, numpy as np
from PIL import Image
R, dst = sys.argv[1], sys.argv[2]; s = float(sys.argv[3]) if len(sys.argv) > 3 else 0.88
d = json.load(open(R + '/rig4.json')); P = d['parts']; nx, ny = d['POSES']['stand']['J']['neck']
H = np.asarray(Image.open(R + '/parts/head.png'))[..., 3]; ho = P['head']
right = {}
for yy in range(H.shape[0]):
    xs = np.where(H[yy] > 128)[0]
    if len(xs):
        y = round(ny + (yy + ho['oy'] - ny) * s); x = nx + (xs.max() + ho['ox'] - nx) * s
        right[y] = max(right.get(y, -1e9), x)
ys = sorted(right); ylo = max(ys)
# 頬の下の部分（下から50px）で傾きを求め、下へ延ばす
seg = [(y, right[y]) for y in ys if y > ylo - 50]
A = np.polyfit([p[0] for p in seg], [p[1] for p in seg], 1)
a = np.asarray(Image.open(R + '/parts/body.png').convert('RGBA')).copy().astype(np.float32); bo = P['body']
# 頬の下の端から、胴の右の線（もとの絵の線）へ、まっすぐつなぐ。つなぐ先は頬の下から60px下
Y1 = ylo + 60; r1 = np.where(a[Y1 - bo['oy'], :, 3] > 128)[0].max() + bo['ox']
X0 = right[ylo] - 2
def line(y):
    if y in right and y <= ylo: return right[y] - 2
    if y <= Y1: return X0 + (r1 - X0) * (y - ylo) / (Y1 - ylo)
    return 1e9
f = 3.0
for yy in range(a.shape[0]):
    y = yy + bo['oy']
    if y < 280 or y > Y1: continue
    L = line(y); xs = np.arange(a.shape[1]) + bo['ox']
    k = np.clip((L - xs) / f + 0.5, 0, 1)
    a[yy, :, 3] *= k
Image.fromarray(a.astype(np.uint8), 'RGBA').save(dst)
print('cheek bottom y', ylo, 'slope', A)
