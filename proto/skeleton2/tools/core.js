"use strict";
// ずっといっしょ 骨格アニメ試作 v2（マイケルの部品 shiba2）
// 座標はすべてマイケルの共通キャンバス 650×620 の座標。部品は切り抜いて (ox,oy) に置く。
// ブラウザでも Node（@napi-rs/canvas）でも同じコードで動く。
const SK = (() => {
const BONES = {
 // 名前: [親, 回転の中心となる関節]
 body: [null, 'body_c'],
 head: ['body', 'neck'],
 ear_front: ['head', 'ear_front_root'],
 ear_back: ['head', 'ear_back_root'],
 fleg_front_up: ['body', 'fleg_front_shoulder'], fleg_front_low: ['fleg_front_up', 'fleg_front_elbow'],
 fleg_back_up: ['body', 'fleg_back_shoulder'], fleg_back_low: ['fleg_back_up', 'fleg_back_elbow'],
 hleg_front_up: ['body', 'hleg_front_hip'], hleg_front_low: ['hleg_front_up', 'hleg_front_knee'],
 hleg_back_up: ['body', 'hleg_back_hip'], hleg_back_low: ['hleg_back_up', 'hleg_back_knee'],
 tail_base: ['body', 'tail_root'], tail_tip: ['tail_base', 'tail_mid'],
};
const BONE_ORDER = Object.keys(BONES);
// 絵の部品 → どの骨に付くか
const ATTACH = {
 body: 'body', body_sit: 'body', body_down: 'body', head: 'head', eye_open: 'head', eye_close: 'head',
 mouth_open: 'head', mouth_close: 'head', ear_front: 'ear_front', ear_back: 'ear_back',
 fleg_front_up: 'fleg_front_up', fleg_front_low: 'fleg_front_low', fleg_back_up: 'fleg_back_up', fleg_back_low: 'fleg_back_low',
 hleg_front_up: 'hleg_front_up', hleg_front_low: 'hleg_front_low', hleg_back_up: 'hleg_back_up', hleg_back_low: 'hleg_back_low',
 tail_base: 'tail_base', tail_tip: 'tail_tip',
};

// ---- 行列 [a,b,c,d,e,f]（canvas の setTransform と同じ並び）
const mul = (a, b) => [a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1], a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3], a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5]];
const ap = (m, x, y) => [m[0]*x+m[2]*y+m[4], m[1]*x+m[3]*y+m[5]];
function inv(m){const d=m[0]*m[3]-m[1]*m[2];return [m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d]}
// 関節 (px,py) を中心に deg 度まわし、(tx,ty) ずらす
function local(px, py, deg, tx, ty){const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return [c,s,-s,c,px-c*px+s*py+tx,py-s*px-c*py+ty]}

// ---- 姿勢: { 骨名: [回転(度、時計回りが正), x, y] , body_img: 'body'|'body_sit'|'body_down' }
const KEYS = BONE_ORDER;
function lerpPose(a, b, t){
 const o = {};
 for (const k of KEYS){const p=a[k]||Z,q=b[k]||Z;o[k]=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t]}
 return o;
}
function addPose(a, b){const o={};for(const k of KEYS){const p=a[k]||Z,q=b[k]||Z;o[k]=[p[0]+q[0],p[1]+q[1],p[2]+q[2]]}return o}
const Z = [0, 0, 0];

function matrices(J, pose){
 const M = {};
 for (const k of BONE_ORDER){
  const [par, jn] = BONES[k], p = pose[k] || Z, j = J[jn];
  let m = local(j[0], j[1], p[0], p[1], p[2]);
  if (par) m = mul(M[par], m);
  M[k] = m;
 }
 return M;
}

// 絶対位置で描かれた見本（おすわり等）から、骨ごとの回転・ずれを逆算する
// abs: { 部品名: [回転(度), 中心の移動dx, dy, 中心cx, cy] }  中心=切り抜き枠の中心
function poseFromAbs(J, abs){
 const W = {}; // 骨の絶対行列
 for (const k of BONE_ORDER){
  const a = abs[k];
  if (!a){W[k]=null;continue}
  const [deg, dx, dy, cx, cy] = a;
  W[k] = local(cx, cy, deg, dx, dy);
 }
 const pose = {}, M = {};
 for (const k of BONE_ORDER){
  const [par, jn] = BONES[k], j = J[jn];
  const PM = par ? M[par] : [1,0,0,1,0,0];
  if (!W[k]){ // 見本にない骨は親についていく
   pose[k] = [0,0,0]; M[k] = mul(PM, local(j[0], j[1], 0, 0, 0)); continue;
  }
  const want = ap(W[k], j[0], j[1]);         // 関節が行くべき場所
  const q = ap(inv(PM), want[0], want[1]);   // 親から見た場所
  const parDeg = par ? Math.atan2(PM[1], PM[0])*180/Math.PI : 0;
  const myDeg = Math.atan2(W[k][1], W[k][0])*180/Math.PI;
  let d = myDeg - parDeg; while (d > 180) d -= 360; while (d < -180) d += 360;
  pose[k] = [d, q[0]-j[0], q[1]-j[1]];
  M[k] = mul(PM, local(j[0], j[1], d, pose[k][1], pose[k][2]));
 }
 return pose;
}

const ease = t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2;

class Dog {
 // R: rig（J=関節, P=部品{img,ox,oy}, ORDER=姿勢ごとの重ね順, POSES=姿勢, FOOT=接地点）
 constructor(R, opt = {}){
  this.R = R; this.mode = 'idle'; this.t0 = 0; this.from = {}; this.cur = {};
  this.bodyFrom = 'body'; this.bodyTo = 'body'; this.bodyMix = 1;
  this.blinkAt = 1500 + Math.random()*2500; this.face = 1; this.faceT = 1;
  this.reduce = opt.reduce || (() => false);
  this.mouthOpen = true;
 }
 set(mode, now){
  this.from = this.cur || {}; this.mode = mode; this.t0 = now;
  const target = {sit:'body_sit',paw:'body_sit',beg:'body_sit',down:'body_down',sleep:'body_down'}[mode] || 'body';
  this.bodyFrom = this.bodyNow || 'body'; this.bodyTo = target;
  if (mode === 'turn'){this.faceFrom = this.faceT; this.faceTo = -this.faceT}
 }
 seq(list, el){let t=el,prev=this.from;for(const [p,ms] of list){if(t<ms)return [lerpPose(prev,p,ease(t/ms)),t/ms,p];t-=ms;prev=p}return [prev,1,prev]}
 pose(now){
  const P = this.R.POSES, rm = this.reduce(), amp = rm ? .35 : 1, spd = rm ? .5 : 1, el = now - this.t0;
  const st = P.stand, sit = P.sit, down = P.down;
  const breathe = {body:[0,0,Math.sin(now/650*spd)*1.2*amp], head:[Math.sin(now/650*spd+1)*1.0*amp,0,0]};
  const earT = (now % 5200) < 260 && !rm ? Math.sin((now%5200)/260*Math.PI) : 0; // ときどき耳がぴくっ
  const ears = {ear_front:[-6*earT,0,0], ear_back:[5*earT,0,0]};
  const tailIdle = {tail_base:[Math.sin(now/900*spd)*2*amp,0,0], tail_tip:[Math.sin(now/900*spd-0.6)*3*amp,0,0]};
  let p, mix = 1; this.mouthOpen = true;
  switch (this.mode){
   case 'walk': case 'trot': {
    const trot = this.mode === 'trot', f = (trot ? 2.4 : 1.5)*spd, t = (el/1000)*f*Math.PI*2;
    const s = Math.sin(t), c = Math.cos(t), A = (trot ? 22 : 16)*amp, B = (trot ? 30 : 22)*amp;
    // 足を前に出すときに下の部品を後ろへ折る（足先が持ち上がる）
    p = {
     fleg_front_up:[-A*s,0,0], fleg_front_low:[c>0?B*c:0,0,0],
     hleg_back_up:[-A*s,0,0],  hleg_back_low:[c>0?B*c:0,0,0],
     fleg_back_up:[A*s,0,0],   fleg_back_low:[c<0?-B*c:0,0,0],
     hleg_front_up:[A*s,0,0],  hleg_front_low:[c<0?-B*c:0,0,0],
     body:[0,0,-Math.abs(Math.sin(t))*(trot?6:3)*amp], head:[Math.sin(2*t)*1.5*amp,0,0],
     tail_base:[Math.sin(t)*(trot?6:4)*amp,0,0], tail_tip:[Math.sin(t-0.7)*(trot?9:6)*amp,0,0],
    };
    p = lerpPose(this.from, addPose(st, p), Math.min(1, el/250)); break;
   }
   case 'wag': {
    const w = Math.sin(el/1000*Math.PI*2*(rm?1.2:3.6));
    p = addPose(lerpPose(this.from, st, Math.min(1, el/250)), {tail_base:[w*(rm?3:8),0,0], tail_tip:[Math.sin(el/1000*Math.PI*2*(rm?1.2:3.6)-0.9)*(rm?5:14),0,0], head:[Math.sin(el/500)*2*amp,0,0]});
    break;
   }
   case 'eat': {
    const [b, k] = this.seq([[P.eat1, 450]], el);
    const kk = (Math.sin(el/1000*Math.PI*2*(rm?.8:2.2))+1)/2;
    p = k < 1 ? b : lerpPose(P.eat1, P.eat2, kk*(rm?.4:1));
    this.mouthOpen = k < 1 ? true : kk > .5; break;
   }
   case 'blinktest': p = addPose(st, breathe); break;
   case 'mouthtest': p = addPose(st, breathe); this.mouthOpen = Math.floor(el/450)%2===0; break;
   case 'ears': {
    const e = Math.sin(el/1000*Math.PI*2*1.4);
    p = addPose(st, {ear_front:[-14*e*amp,0,0], ear_back:[12*e*amp,0,0], head:[3*e*amp,0,0]}); break;
   }
   case 'sit': [p] = this.seq([[sit, 750]], el); p = addPose(p, breathe); break;
   case 'paw': [p] = this.seq([[sit, 600], [P.paw, 450], [P.paw, 900], [sit, 450]], el); break;
   case 'beg': [p] = this.seq([[sit, 600], [P.beg, 500], [P.beg, 1100], [sit, 500]], el); break;
   case 'down': [p] = this.seq([[down, 850]], el); p = addPose(p, breathe); break;
   case 'sleep': [p] = this.seq([[down, 700], [P.sleep, 600]], el); p = addPose(p, {body:[0,0,Math.sin(now/1100)*1.6*amp]}); break;
   case 'turn': {
    const k = Math.min(1, el/(rm?250:420)); this.faceT = this.faceFrom + (this.faceTo-this.faceFrom)*ease(k);
    if (k >= 1){this.face = this.faceTo; this.mode = 'idle'; this.t0 = now; this.from = this.cur}
    p = lerpPose(this.from, st, Math.min(1, el/250)); break;
   }
   default: p = addPose(lerpPose(this.from, st, Math.min(1, el/350)), breathe);
  }
  if (!['walk','trot','wag','sleep'].includes(this.mode)) p = addPose(p, tailIdle);
  if (this.mode !== 'ears') p = addPose(p, ears);
  // 胴の絵の入れかえ（遷移のまんなかで素早く重ねがえ）
  const dur = {sit:750,paw:600,beg:600,down:850,sleep:700}[this.mode] || 350;
  const k = Math.min(1, el/dur);
  this.bodyMix = this.bodyFrom === this.bodyTo ? 1 : Math.max(0, Math.min(1, (k-.35)/.3));
  this.bodyNow = this.bodyMix >= 1 ? this.bodyTo : this.bodyFrom;
  this.cur = p; return p;
 }
 blinking(now){if(this.mode==='blinktest')return Math.floor((now-this.t0)/600)%2===1;if(this.mode==='sleep')return true;if(this.reduce())return false;if(now>this.blinkAt+140)this.blinkAt=now+2200+Math.random()*3000;return now>this.blinkAt&&now<this.blinkAt+140}
 grounded(p){
  const M = matrices(this.R.J, p);
  let maxY = -1e9;
  const body = this.bodyNow;
  for (const [bone, pt] of this.R.FOOT[body]){const y = ap(M[bone], pt[0], pt[1])[1]; if (y > maxY) maxY = y}
  const dy = this.R.GROUND - maxY, T = [1,0,0,1,0,dy];
  for (const k in M) M[k] = mul(T, M[k]);
  return M;
 }
 // (x,y)=足もと中央の位置、scale=縮尺
 draw(ctx, now, x, y, scale, opt = {}){
  const p = this.pose(now), M = opt.noGround ? matrices(this.R.J, p) : this.grounded(p), R = this.R;
  const blink = this.blinking(now);
  ctx.save(); ctx.translate(x, y); ctx.scale(scale*this.faceT, scale); ctx.translate(-R.CX, -R.GROUND);
  if (!opt.noShadow){ctx.fillStyle = 'rgba(120,90,60,.16)'; ctx.beginPath(); ctx.ellipse(R.CX, R.GROUND-2, 230, 14, 0, 0, Math.PI*2); ctx.fill();}
  const layer = (name, alpha) => {
   const pt = R.P[name]; if (!pt) return; const m = M[ATTACH[name]];
   ctx.save(); ctx.transform(m[0],m[1],m[2],m[3],m[4],m[5]); if (alpha < 1) ctx.globalAlpha = alpha;
   ctx.drawImage(pt.img, pt.ox, pt.oy); ctx.restore();
  };
  const order = R.ORDER[this.bodyMix >= .5 ? this.bodyTo : this.bodyFrom];
  for (const n of order){
   if (n === 'BODY'){
    if (this.bodyMix < 1){layer(this.bodyFrom, 1); layer(this.bodyTo, this.bodyMix)} else layer(this.bodyNow, 1);
   } else if (n === 'EYES') layer(blink ? 'eye_close' : 'eye_open', 1);
   else if (n === 'MOUTH') layer(this.mouthOpen ? 'mouth_open' : 'mouth_close', 1);
   else layer(n, 1);
  }
  if (opt.bones){
   ctx.lineWidth = 3/scale;
   for (const k of BONE_ORDER){const j = R.J[BONES[k][1]], q = ap(M[k], j[0], j[1]); ctx.fillStyle = '#e02020'; ctx.beginPath(); ctx.arc(q[0], q[1], 6, 0, Math.PI*2); ctx.fill()}
  }
  ctx.restore();
 }
}

return {Dog, matrices, poseFromAbs, lerpPose, addPose, BONES, ATTACH};
})();
if (typeof module !== 'undefined') module.exports = SK;
