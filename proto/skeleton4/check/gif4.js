const {createCanvas,loadImage}=require('@napi-rs/canvas');const fs=require('fs');const SK3=require('/home/user/work/core4.js');
(async()=>{const dir='/home/user/work/b4';const d=JSON.parse(fs.readFileSync(dir+'/rig4.json'));const P={};for(const k in d.parts)P[k]={img:await loadImage(dir+'/parts/'+k+'.png'),ox:d.parts[k].ox,oy:d.parts[k].oy,w:d.parts[k].w,h:d.parts[k].h};
const R={P,POSES:d.POSES,GROUND:d.GROUND,CX:d.CX};fs.mkdirSync('/tmp/f4',{recursive:true});
const dog=new SK3.Dog(R,{});dog.blinkAt=1e12;const W=340,H=280,sc=.42;let n=0,t=10000;
const L={walk:'歩く',wag:'しっぽ',sit:'おすわり',paw:'お手',beg:'チンチン',down:'伏せ',sleep:'ねんね',idle:'たつ',eat:'食べる',blinktest:'まばたき'};
for(const [m,dur] of [['walk',1340],['wag',800],['eat',1200],['sit',700],['paw',2300],['beg',2700],['down',800],['sleep',1500],['idle',700],['blinktest',1200]]){dog.set(m,t);for(let e=0;e<dur;e+=67){const c=createCanvas(W,H),x=c.getContext('2d');x.fillStyle='#fff8ef';x.fillRect(0,0,W,H);dog.draw(x,t+e,W/2,H-12,sc);x.fillStyle='#5a4535';x.font='16px sans-serif';x.fillText(L[m],10,22);fs.writeFileSync(`/tmp/f4/${String(n++).padStart(4,'0')}.png`,c.toBuffer('image/png'))}t+=dur}
console.log(n)})();
