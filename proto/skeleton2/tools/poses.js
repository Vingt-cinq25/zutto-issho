// 姿勢データ（骨ごとに [回転(度,時計回り+), x, y]）。関節は rig_data.json の J（グラディス調整後）が基準
const POSES = {
 stand: {},
 sit: {
  head:[-3,-22,12],
  fleg_front_up:[-6,32,26], fleg_front_low:[4,0,0],
  fleg_back_up:[-4,28,22], fleg_back_low:[4,0,0],
  hleg_front_up:[-20,45,85], hleg_front_low:[-72,0,-10],
  hleg_back_up:[-20,-45,85], hleg_back_low:[-72,0,-10],
  tail_base:[-140,109,130], tail_tip:[-15,0,0],
 },
 down: {
  head:[0,0,135],
  fleg_front_up:[-51,-13,135], fleg_front_low:[-27,-42,-35],
  fleg_back_up:[-51,-13,135], fleg_back_low:[-27,-40,-31],
  hleg_front_up:[-39,6,94], hleg_front_low:[-31,0,0],
  hleg_back_up:[-39,-84,94], hleg_back_low:[-31,0,0],
  tail_base:[-35,29,176], tail_tip:[-25,0,0],
 },
};
POSES.paw = Object.assign({}, POSES.sit, {fleg_front_up:[-70,32,26], fleg_front_low:[-25,-3,-6], head:[-6,-22,14]});
POSES.beg = Object.assign({}, POSES.sit, {body:[-12,0,0], head:[5,-20,8], hleg_front_up:[-8,45,85], hleg_back_up:[-8,-45,85], fleg_front_up:[-40,0,-20], fleg_front_low:[80,0,0], fleg_back_up:[-35,0,-20], fleg_back_low:[85,7,-12]});
POSES.sleep = Object.assign({}, POSES.down, {head:[14,-8,142], ear_front:[10,0,-1], ear_back:[10,0,0]});
POSES.eat1 = {body:[4,0,0], head:[22,29,83], fleg_front_up:[-4,0,0], fleg_back_up:[-4,0,0], tail_base:[6,-3,1]};
POSES.eat2 = {body:[4,0,0], head:[27,33,90], fleg_front_up:[-4,0,0], fleg_back_up:[-4,0,0], tail_base:[6,-3,1]};
if (typeof module !== 'undefined') module.exports = POSES;
