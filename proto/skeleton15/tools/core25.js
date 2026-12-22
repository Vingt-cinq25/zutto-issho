"use strict";

// 影の絵（ぼかした楕円）を一度だけ作って使い回す（毎コマ グラデーションを作らない）
const SHADOW_SPR = {};
function shadowSprite(ctx, kind){
 if (SHADOW_SPR[kind] !== undefined) return SHADOW_SPR[kind];
 let c = null;
 try {
  const N = 128; c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(N, N) : (typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), {width: N, height: N}) : null);
  if (c){const g = c.getContext('2d'), r = g.createRadialGradient(N/2, N/2, 0, N/2, N/2, N/2);
   if (kind === 'g'){r.addColorStop(0, 'rgba(150,108,68,1)'); r.addColorStop(.62, 'rgba(150,108,68,.66)'); r.addColorStop(1, 'rgba(150,108,68,0)')}
   else {r.addColorStop(0, 'rgba(105,72,44,1)'); r.addColorStop(.5, 'rgba(105,72,44,.55)'); r.addColorStop(1, 'rgba(105,72,44,0)')}
   g.fillStyle = r; g.fillRect(0, 0, N, N)}
 } catch (e) { c = null }
 return (SHADOW_SPR[kind] = c);
}
// ずっといっしょ 骨格アニメ試作（成犬・子犬。R.HS で段階ごとの頭の縮尺、R.SC で表示の大きさ）
// もとは v6（マイケルの成犬 v6 部品・姿勢別 rig、頭の縮尺は全姿勢1.0）
// 姿勢ごとに部品・関節・部品の変換（拡大縮小＋移動）が違う。座標は 850×660 キャンバス。
const SK3 = (() => {
const BONES = {
 body: [null, 'body_c'], head: ['body', 'neck'],
 ear_front: ['head', 'ear_front_root'], ear_back: ['head', 'ear_back_root'],
 fleg_front_up: ['body', 'fleg_front_shoulder'], fleg_front_low: ['fleg_front_up', 'fleg_front_elbow'],
 fleg_back_up: ['body', 'fleg_back_shoulder'], fleg_back_low: ['fleg_back_up', 'fleg_back_elbow'],
 hleg_front_up: ['body', 'hleg_front_hip'], hleg_front_low: ['hleg_front_up', 'hleg_front_knee'],
 hleg_back_up: ['body', 'hleg_back_hip'], hleg_back_low: ['hleg_back_up', 'hleg_back_knee'],
 tail_base: ['body', 'tail_root'], tail_tip: ['tail_base', 'tail_mid'],
 // v10: おすわりの手前の前足の手首から先（お手で手のひらを下へ向ける）
 fleg_front_paw: ['fleg_front_low', 'fleg_front_wrist'],
};
const ORDER = Object.keys(BONES);
// 姿勢ごとの胴と足の倍率（頭はそのまま）。チンチンの絵が胴・足だけ小さく描かれているのを合わせる
const BS = (typeof process !== 'undefined' && process.env && process.env.BS) ? JSON.parse(process.env.BS) : {};
// 頭まわり（頭・耳・目・口）を首の付け根を中心に、全姿勢そろえて縮める（全体の釣り合いの試し）
let HS = (typeof process !== 'undefined' && process.env && process.env.HS) ? +process.env.HS : 0.88;
const boneOf = p => {
 if (/^body/.test(p)) return 'body';
 if (/^(eye|mouth)_|^neck_fill$/.test(p)) return 'head';
 return p.replace(/_(sit|down|beg|sleep|eat|curl)$/, '');
};
const mul = (a, b) => [a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1], a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3], a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5]];
const ap = (m, x, y) => [m[0]*x+m[2]*y+m[4], m[1]*x+m[3]*y+m[5]];
function local(px, py, deg, tx, ty){const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return [c,s,-s,c,px-c*px+s*py+tx,py-s*px-c*py+ty]}
const Z = [0,0,0], I = [1,0,0,1,0,0];
function add(a, b){const o={};for(const k of ORDER){const p=a[k]||Z,q=b[k]||Z;o[k]=[p[0]+q[0],p[1]+q[1],p[2]+q[2]]}return o}
function lerp(a, b, t){const o={};for(const k of ORDER){const p=a[k]||Z,q=b[k]||Z;o[k]=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t]}return o}
const ease = t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2;
const BASE = {idle:'stand',walk:'stand',trot:'stand',wag:'stand',ears:'stand',blinktest:'stand',mouthtest:'stand',eat:'eat',turn:'stand',sit:'sit',paw:'sit',beg:'beg',down:'down',sleep:'sleep'};

// 動きの値（骨ごとに [回転(度、時計回り+), x, y]、その姿勢のキャンバス座標）
const A = {
 // v10: 手首から先が分かれたので、乗せる時は手首を曲げて手のひらを下へ（マイケル指定の角度）
 paw:  {fleg_front_up:[-67,0,0], fleg_front_low:[-20,0,0], fleg_front_paw:[87,0,0], head:[2,0,0]},
 pawUp:{fleg_front_up:[-85,0,0], fleg_front_low:[-35,0,0], fleg_front_paw:[95,0,0], head:[-4,0,0]},
 // v4 はチンチン専用の前足があるので、小さく動かすだけ
 // v5 はチンチン専用の前足が差し出した形で描かれている。さらに肩ごと12px前へ、手首を15度前へ
 beg:  {},
 // v10: ねんねは仰向け専用の部品（頭・しっぽも回転済み）なので、寝息で胴を少し上下させるだけ
 // 胴を大きく傾けると後ろ足が浮くので、胴はほんの少しだけ傾けて下げ、首（頭）で下を向く
 eat1: {},
 eat2: {head:[2.5,0,3]},
};

class Dog {
 constructor(R, opt = {}){
  this.R = R; this.reduce = opt.reduce || (() => false); this.mk = opt.makeCanvas;
  this.mode = 'idle'; this.t0 = 0; this.from = {}; this.cur = {};
  const d0 = R.DEF || 'stand'; this.pose = d0; this.prevPose = d0; this.prevSnap = {}; this.tr = 1;
  this.face = 1; this.faceT = 1; this.blinkAt = 1500 + Math.random()*2500; this.mouthOpen = true;
 }
 set(mode, now){
  const np = (this.R.MODEPOSE && this.R.MODEPOSE[mode]) || BASE[mode] || this.R.DEF || 'stand';
  if (np !== this.pose){this.prevPose = this.pose; this.prevSnap = this.cur || {}; this.tStart = now; this.from = {}} else this.from = this.cur || {};
  this.pose = np; this.mode = mode; this.t0 = now;
  if (mode === 'turn'){this.faceFrom = this.faceT; this.faceTo = -this.faceT}
 }
 seq(list, el){let t=el,prev=this.from;for(const [p,ms] of list){if(t<ms)return lerp(prev,p,ease(t/ms));t-=ms;prev=p}return prev}
 anim(now){
  const rm = this.reduce(), amp = rm ? .35 : 1, spd = rm ? .5 : 1, el = now - this.t0;
  const breathe = {body:[0,0,Math.sin(now/650*spd)*1.2*amp], head:[Math.sin(now/650*spd+1)*1.0*amp,0,0]};
  const et = (now % 5200) < 260 && !rm ? Math.sin((now % 5200)/260*Math.PI) : 0;
  // v6 は耳の付け根の内側が頭の中へ深く延びたので、両方向に動かす
  const ears = {ear_front:[-3.5*et,0,0], ear_back:[3*et,0,0]};
  // v6 はしっぽの部品の下が丸く延びたので、両方向に振る
  const tailIdle = {tail_base:[Math.sin(now/900*spd)*2*amp,0,0], tail_tip:[Math.sin(now/900*spd-.6)*3*amp,0,0]};
  let p; this.mouthOpen = true; this.mouthMilk = false;
  switch (this.mode){
   case 'walk': case 'trot': {
    const trot = this.mode === 'trot', f = (trot?2.4:1.5)*spd, t = el/1000*f*Math.PI*2, s = Math.sin(t), c = Math.cos(t);
    const Af = (trot?20:15)*amp, Ah = (trot?18:13)*amp, B = (trot?28:20)*amp;
    p = {fleg_front_up:[-Af*s,0,0], fleg_front_low:[c>0?B*c:0,0,0], hleg_back_up:[-Ah*s,0,0], hleg_back_low:[c>0?B*c:0,0,0],
         fleg_back_up:[Af*s,0,0], fleg_back_low:[c<0?-B*c:0,0,0], hleg_front_up:[Ah*s,0,0], hleg_front_low:[c<0?-B*c:0,0,0],
         body:[0,0,-Math.abs(s)*(trot?5:2.5)*amp], head:[Math.sin(2*t)*1.2*amp,0,0],
         tail_base:[s*(trot?5:3)*amp,0,0], tail_tip:[Math.sin(t-.7)*(trot?8:5)*amp,0,0]};
    p = lerp(this.from, p, Math.min(1, el/250)); break;
   }
   case 'wag': {const w=Math.sin(el/1000*Math.PI*2*(rm?1.2:3.6));p=add(lerp(this.from,{},Math.min(1,el/250)),{tail_base:[w*(rm?3:7),0,0],tail_tip:[Math.sin(el/1000*Math.PI*2*(rm?1.2:3.6)-.9)*(rm?5:12),0,0],head:[Math.sin(el/500)*1.5*amp,0,0]});break}
   case 'ears': {const e=Math.sin(el/1000*Math.PI*2*1.4);p={ear_front:[-7*e*amp,0,0],ear_back:[6*e*amp,0,0],head:[2*e*amp,0,0]};break}
   case 'blinktest': p = breathe; break;
   case 'mouthtest': p = breathe; this.mouthOpen = Math.floor(el/450)%2 === 0; break;
   case 'eat': {const k=(Math.sin(el/1000*Math.PI*2*(rm?.8:2.2))+1)/2;p=el<450?lerp(this.from,A.eat1,ease(el/450)):lerp(A.eat1,A.eat2,k*(rm?.4:1));this.mouthOpen=el<450||k>.5;break}
   // お手: 前足を相手へ向けて持ち上げ、上から乗せて少し保つ
   case 'paw': p = this.seq([[{},300],[A.pawUp,450],[A.pawUp,120],[A.paw,320],[A.paw,850],[{},450]], el); break;
   // チンチンは前足を出したまま保ち、手先を小さく揺らす（最後に縮こまった形へ戻らないように）
   case 'beg': {const w=el<450?0:Math.sin((el-450)/380);p=add(this.seq([[A.beg,450]], el),{body:[Math.sin(now/900*spd)*1.2*amp,0,0],fleg_front_low:[w*4*amp,0,0],fleg_back_low:[Math.sin((el-450)/380+.6)*(el<450?0:4)*amp,0,0]});break}
   case 'sleep': {const b=(1-Math.cos(now/4800*Math.PI*2*spd))/2, tw=Math.max(0,Math.sin(now/2300))**8;p=add(lerp(this.from,{},Math.min(1,el/250)),{body:[0,0,-b*6*amp],fleg_front_low:[tw*5*amp,0,0]});break}
   // 赤ちゃん: もぞもぞ（伏せたまま前足・後ろ足・頭を少しずつ動かす）
   case 'wiggle': {const t=el/1000*spd, w1=Math.sin(t*2.1), w2=Math.sin(t*1.7+1.3), w3=Math.sin(t*1.3+2.1);
    p=add(lerp(this.from,{},Math.min(1,el/300)),{fleg_front_up:[4*w1*amp,0,0],fleg_front_low:[-5*w1*amp,0,0],fleg_back_up:[-3*w2*amp,0,0],fleg_back_low:[4*w2*amp,0,0],hleg_front_up:[3*w3*amp,0,0],hleg_back_up:[-2*w3*amp,0,0],head:[2.5*Math.sin(t*1.1)*amp,0,0],body:[0,0,Math.sin(now/650*spd)*1.2*amp]});break}
   // 赤ちゃん: ミルク（頭を少し上げて、口をすぼめたり閉じたり）
   case 'milk': {const up=el<400?ease(el/400):1, k=Math.sin(el/1000*Math.PI*2*(rm?1:2.4));p=add(lerp(this.from,{},Math.min(1,el/300)),{head:[-6*up*amp+k*0.8*amp,0,0],body:[0,0,Math.sin(now/650*spd)*1.2*amp]});this.mouthMilk=el>=300&&k>-0.2;this.mouthOpen=false;break}
   // 赤ちゃん: すやすや（丸まって寝息で頭だけ少し上下）
   case 'curl': {const b=(1-Math.cos(now/3600*Math.PI*2*spd))/2;p=add(lerp(this.from,{},Math.min(1,el/250)),{head:[0,0,b*3*amp],body:[0,0,-b*1.5*amp]});break}
   case 'turn': {const k=Math.min(1,el/(rm?250:420));this.faceT=this.faceFrom+(this.faceTo-this.faceFrom)*ease(k);if(k>=1){this.face=this.faceTo;this.mode='idle';this.t0=now;this.from=this.cur}p=lerp(this.from,{},Math.min(1,el/250));break}
   default: p = add(lerp(this.from, {}, Math.min(1, el/350)), breathe);
  }
  if (!['walk','trot','wag','sleep','curl'].includes(this.mode)) p = add(p, tailIdle);
  if (this.mode !== 'ears' && this.mode !== 'sleep' && this.mode !== 'curl') p = add(p, ears);
  this.cur = p; return p;
 }
 blinking(now){if(this.mode==='blinktest')return Math.floor((now-this.t0)/600)%2===1;if(this.mode==='sleep'||this.mode==='curl')return true;if(this.reduce())return false;if(now>this.blinkAt+140)this.blinkAt=now+2200+Math.random()*3000;return now>this.blinkAt&&now<this.blinkAt+140}
 matrices(pose, p){
  const PS = Object.assign({}, this.R.POSES[pose], {bs: BS[pose] || 1}), M = {};
  for (const k of ORDER){const [par, jn] = BONES[k], j = PS.J[jn]; if (!j){M[k]=par?M[par]:I;continue} const q = p[k]||Z; let m = local(j[0], j[1], q[0], q[1], q[2]); if (k === 'body' && PS.bs && PS.bs !== 1) {const s=PS.bs; m = mul(m, [s,0,0,s,j[0]*(1-s),j[1]*(1-s)])} const hs = k === 'head' ? ((this.R.HS != null ? this.R.HS : HS)) / (PS.bs || 1) : 1; if (hs !== 1) m = mul(m, [hs,0,0,hs,j[0]*(1-hs),j[1]*(1-hs)]); if (par) m = mul(M[par], m); M[k] = m}
  // 接地: いちばん低い足先を床へ
  let maxY = -1e9;
  for (const [part, pt] of PS.foot){const T = PS.T[part] || I, m = mul(M[boneOf(part)], T), y = ap(m, pt[0], pt[1])[1]; if (y > maxY) maxY = y}
  return [M, maxY];
 }
 restFeet(pose){
  // 休みの形（動かしていない）での各接地点の高さ（床からの差）と、大きな影の左右の広がりを覚えておく
  this._rest = this._rest || {};
  if (!this._rest[pose]){const R = this.R, PS = R.POSES[pose], [M, maxY] = this.matrices(pose, {});
   let x0 = 1e9, x1 = -1e9;
   const ys = PS.foot.map(([part, pt]) => {const m = mul(M[boneOf(part)], PS.T[part] || I), pp = R.P[part];
    const xs = /^body/.test(part) && pp ? [pp.ox + pp.w*.18, pp.ox + pp.w*.82] : [pt[0]];
    for (const xx of xs){const q = ap(m, xx, pt[1]); x0 = Math.min(x0, q[0] - 34); x1 = Math.max(x1, q[0] + 34)}
    return maxY - ap(m, pt[0], pt[1])[1]});
   this._rest[pose] = {ys, cx: (x0 + x1) / 2, rx: Math.max(80, (x1 - x0) / 2 + 34)}}
  return this._rest[pose];
 }
 drawShadow(ctx, pose, PS, M, maxY){
  // 大きな影は姿勢ごとに休みの形で決めた位置・大きさに固定（歩く・しっぽなどで動かない）
  // 足先の小さな濃い影だけが足について、持ち上げると薄れる
  const R = this.R, SH = R.SH || {ry: 36, dy: 15, bodyOne: false}, rest = this.restFeet(pose), blobs = [];
  PS.foot.forEach(([part, pt], i) => {
   const m = mul(M[boneOf(part)], PS.T[part] || I), pp = R.P[part], isBody = /^body/.test(part) && pp;
   const lift = (maxY - ap(m, pt[0], pt[1])[1]) - rest.ys[i];
   const a = Math.max(0, 1 - Math.max(0, lift) / 34), y = maxY - rest.ys[i];
   if (a <= 0) return;
   if (isBody && !SH.bodyOne){for (const f of [.18,.34,.5,.66,.82]){const q = ap(m, pp.ox + pp.w*f, pt[1]); blobs.push([q[0], y, 46, a])}}
   else if (isBody){const qa = ap(m, pp.ox + pp.w*.16, pt[1]), qb = ap(m, pp.ox + pp.w*.84, pt[1]); blobs.push([(qa[0]+qb[0])/2, y, Math.max(40, Math.abs(qb[0]-qa[0])/2 + 20), a])}  // 胴は1つの長い影
   else {const q = ap(m, pt[0], pt[1]); blobs.push([q[0], y, 36, a])}
  });
  const cx = rest.cx, rx = rest.rx, ry = SH.ry, cy = maxY - SH.dy;
  const sg = shadowSprite(ctx, 'g'), sb = shadowSprite(ctx, 'b');
  ctx.save();
  if (sg){ctx.globalAlpha = .34; ctx.drawImage(sg, cx - rx, cy - ry, rx*2, ry*2)}
  for (const [bx, by, brx, a] of blobs){if (sb){ctx.globalAlpha = .46 * a; ctx.drawImage(sb, bx - brx, by + 2 - 9, brx*2, 18)}}
  ctx.restore();
 }
 drawPose(ctx, pose, p, now, opt){
  const R = this.R, PS = R.POSES[pose], [M, maxY] = this.matrices(pose, p), blink = this.blinking(now);
  ctx.save();
  // 姿勢ごとの大きさ合わせ（頭の大きさが立ち姿と同じになるように）、足もと中央を基準に
  // 首の位置を姿勢どうしで横にそろえる（座っても頭の真下に体がくる）
  const P0 = R.POSES[R.DEF || 'stand'], sx = (P0.J.neck[0] - R.CX) * P0.scale, cx = (PS.ax || PS.J.neck[0]) - sx / PS.scale;
  ctx.scale(PS.scale, PS.scale); ctx.translate(-cx, -maxY);
  // 影: 地面に広がるやわらかい影（足先より奥＝上まで広げる）＋足先ごとの濃い接地影
  if (!opt.noShadow && !(R.SH && R.SH.classic)) this.drawShadow(ctx, pose, PS, M, maxY);
  for (let n of PS.order){
   if (n === 'EYES') n = (blink ? 'eye_close' : 'eye_open') + (PS.sfx || '');
   else if (n === 'MOUTH') n = (this.mouthMilk && R.P.mouth_milk ? 'mouth_milk' : this.mouthOpen ? 'mouth_open' : 'mouth_close') + (PS.sfx || '');
   const pt = R.P[n]; if (!pt) continue;
   const tn = n === 'eye_close' ? 'eye_open' : n === 'mouth_close' ? 'mouth_open' : n === 'neck_fill' ? 'head' : n;
   const m = mul(M[boneOf(n)], PS.T[n] || PS.T[tn] || I);
   ctx.save(); ctx.transform(m[0],m[1],m[2],m[3],m[4],m[5]); if (pt.w) ctx.drawImage(pt.img, pt.ox, pt.oy, pt.w, pt.h); else ctx.drawImage(pt.img, pt.ox, pt.oy); ctx.restore();
  }
  if (opt.bones){ctx.fillStyle='#e02020';for(const k of ORDER){const j=PS.J[BONES[k][1]];if(!j)continue;const q=ap(M[k],j[0],j[1]);ctx.beginPath();ctx.arc(q[0],q[1],6,0,Math.PI*2);ctx.fill()}}
  ctx.restore();
 }
 // (x,y)=足もと中央、scale=表示の縮尺（立ち姿の基準）
 draw(ctx, now, x, y, scale, opt = {}){
  const p = this.anim(now), R = this.R;
  scale *= (R.SC || 1);
  const begin = c => {c.save(); c.translate(x, y); c.scale(scale*this.faceT, scale)};
  // 成犬（SH.classic）は確定したとき（core22）の影のまま。子犬は drawPose の中で、その姿勢の足もとに合わせて描く
  if (!opt.noShadow && R.SH && R.SH.classic){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle='rgba(120,90,60,.16)';ctx.beginPath();ctx.ellipse(0,-2,240,14,0,0,Math.PI*2);ctx.fill();ctx.restore()}
  // 姿勢の切りかえは一瞬で入れかえ、少しだけ縦に弾ませる（重ねて薄く見せると頭が二重に見えるため）
  const el = now - (this.tStart || -1e9), bounce = this.reduce() ? 0 : (el < 220 ? Math.sin(el/220*Math.PI)*0.035 : 0);
  begin(ctx); if (bounce) ctx.scale(1 + bounce*0.5, 1 - bounce); this.drawPose(ctx, this.pose, p, now, opt); ctx.restore();
 }
}
return {Dog, BONES, A, setHS: v => {HS = v}};
})();
if (typeof module !== 'undefined') module.exports = SK3;
