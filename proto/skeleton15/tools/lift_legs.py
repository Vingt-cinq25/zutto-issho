# 姿勢の前足を上へずらす（絵は変えず、置き場所だけ）。伏せで前足が胴より低く、胴が床から浮いて見えるのを直す
# 使い方: python3 lift_legs.py <組み立てフォルダ> <出力フォルダ> <姿勢> <上へずらす量px>
import json, sys, shutil, os
src, dst, pose, dy = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
if os.path.exists(dst): shutil.rmtree(dst)
shutil.copytree(src, dst)
r = json.load(open(dst + '/rig4.json'))
P = r['POSES'][pose]
for j in ['fleg_front_shoulder', 'fleg_front_elbow', 'fleg_back_shoulder', 'fleg_back_elbow']:
    if j in P['J']: P['J'][j] = [P['J'][j][0], P['J'][j][1] - dy]
sfx = '_' + pose
for part in ['fleg_front_up', 'fleg_front_low', 'fleg_back_up', 'fleg_back_low']:
    name = part + sfx if part + sfx in r['parts'] else part
    t = P['T'].get(name, [1, 0, 0, 1, 0, 0])
    P['T'][name] = [t[0], t[1], t[2], t[3], t[4], t[5] - dy]
json.dump(r, open(dst + '/rig4.json', 'w'), ensure_ascii=False)
print(pose, 'lifted', dy)
