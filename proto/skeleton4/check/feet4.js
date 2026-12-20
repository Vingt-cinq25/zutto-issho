// 足先の高さ（床からの浮き）を測る  node feet4.js mode ms  (AOV で値を上書き)
const fs=require('fs');const SK=require(process.env.CORE||'/home/user/work/core4.js');if(process.env.AOV){const o=JSON.parse(process.env.AOV);for(const k in o)SK.A[k]=o[k]}
const d=JSON.parse(fs.readFileSync((process.env.RIG||'/home/user/work/b4')+'/rig4.json'));
const R={P:{},POSES:d.POSES,GROUND:d.GROUND,CX:d.CX};const dog=new SK.Dog(R,{reduce:()=>false});
const mode=process.argv[2],ms=+process.argv[3];const base=1e6-(1e6%5200)+3000;dog.set(mode,base-1e4);dog.set(mode,base);
const p=dog.anim(base+ms);const PS=d.POSES[dog.pose];const [M,maxY]=dog.matrices(dog.pose,p);
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const bone=n=>/^body/.test(n)?'body':n.replace(/_(sit|down|beg)$/,'');
const parts=dog.pose==='stand'?['fleg_front_low','fleg_back_low','hleg_front_low','hleg_back_low']:PS.foot.map(f=>f[0]);
const out={};for(const n of parts){const f=PS.foot.find(x=>x[0]===n);if(!f)continue;const m=mul(M[bone(n)],PS.T[n]||[1,0,0,1,0,0]);out[n]=Math.round(maxY-(m[1]*f[1][0]+m[3]*f[1][1]+m[5]))}
console.log(mode,ms,JSON.stringify(out));
