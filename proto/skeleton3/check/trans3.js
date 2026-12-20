const {createCanvas,loadImage}=require('@napi-rs/canvas');const fs=require('fs');const SK3=require('/home/user/work/core3.js');
(async()=>{const dir='/home/user/work/b3';const d=JSON.parse(fs.readFileSync(dir+'/rig3.json'));const P={};for(const k in d.parts)P[k]={img:await loadImage(dir+'/parts/'+k+'.png'),ox:d.parts[k].ox,oy:d.parts[k].oy};
const R={P,POSES:d.POSES,GROUND:d.GROUND,CX:d.CX};const sc=.4,cw=300,ch=280;const steps=[0,80,160,240,320];const pairs=[['idle','sit'],['sit','down'],['down','idle']];
const cv=createCanvas(cw*steps.length,ch*pairs.length),c=cv.getContext('2d');c.fillStyle='#fffaf3';c.fillRect(0,0,cv.width,cv.height);
pairs.forEach(([a,b],r)=>steps.forEach((ms,i)=>{const dog=new SK3.Dog(R,{makeCanvas:(w,h)=>createCanvas(w,h)});dog.blinkAt=1e12;const t=100000;dog.set(a,t-3000);dog.prevPose=dog.pose;dog.draw(createCanvas(10,10).getContext('2d'),t-1,0,0,.1);dog.set(b,t);
 const one=createCanvas(cw,ch),oc=one.getContext('2d');dog.draw(oc,t+ms,cw/2,ch-10,sc);c.drawImage(one,i*cw,r*ch);c.fillStyle='#333';c.font='13px sans-serif';c.fillText(`${a}→${b} ${ms}ms`,i*cw+4,r*ch+14)}));
fs.writeFileSync('/home/user/work/trans3.png',cv.toBuffer('image/png'))})();
