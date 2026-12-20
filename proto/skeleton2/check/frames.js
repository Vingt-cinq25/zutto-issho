const {createCanvas,SK,loadRig,fs}=require('./util.js');
(async()=>{
 const POSES=require('/home/user/work/poses.js');
 const R=await loadRig(process.env.RIG||'/home/user/work/b',POSES);
 fs.mkdirSync('/tmp/fr',{recursive:true});
 const sc=.38,W=270,H=250;let n=0;
 const dog=new SK.Dog(R);dog.blinkAt=1e12;
 const scenes=[['walk',1340,67],['wag',800,67],['sit',1400,67],['idle',700,67],['down',1500,67],['idle',900,67],['paw',2400,67],['blinktest',1200,67]];
 let t=10000;
 for(const [m,dur,step] of scenes){dog.set(m,t);for(let e=0;e<dur;e+=step){const c=createCanvas(W,H),x=c.getContext('2d');x.fillStyle='#fff8ef';x.fillRect(0,0,W,H);dog.draw(x,t+e,W/2,H-12,sc);
  x.fillStyle='#5a4535';x.font='16px sans-serif';x.fillText({walk:'歩く',wag:'しっぽ',sit:'おすわり',idle:'たつ',down:'伏せ',paw:'お手',blinktest:'まばたき'}[m],10,22);
  fs.writeFileSync(`/tmp/fr/${String(n++).padStart(4,'0')}.png`,c.toBuffer('image/png'))}t+=dur}
 console.log(n);
})();
