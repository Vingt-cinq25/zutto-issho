# グラディス追加（試作のつなぎ）: 頭を0.88倍にすると、立ち姿の胴（body）の胸の右上の角が頬の下からとがって見える。
# その角だけを丸く、なだらかに消す（胸の中心 598,392 から半径66px より外、ぼかし14px）。座標は850×660キャンバス。
import sys, io, numpy as np
from PIL import Image
src, dst, ox, oy = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
a = np.asarray(Image.open(src).convert('RGBA')).copy().astype(np.float32)
h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; X = xx + ox; Y = yy + oy
cx, cy, r, f = 598, 392, 66, 14
d = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2); m = (X > cx) & (Y < cy)
k = np.clip((r - d) / f + 0.5, 0, 1); k = k * k * (3 - 2 * k)
al = a[..., 3]; al[m] = al[m] * k[m]; a[..., 3] = al
Image.fromarray(a.astype(np.uint8), 'RGBA').save(dst)
