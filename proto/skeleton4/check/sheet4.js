// v3: 動きのコマを並べた確認用シート  使い方: node sheet3.js '[[mode,ms,label,opts],...]' cols scale
const {createCanvas,loadImage}=require('@napi-rs/canvas');const fs=require('fs');
delete require.cache[require.resolve(''+(process.env.CORE||'/home/user/work/core4.js')+'')];
const SK3=require(''+(process.env.CORE||'/home/user/work/core4.js')+'');if(process.env.AOV){const o=JSON.parse(process.env.AOV);for(const k in o)SK3.A[k]=o[k]}
(async()=>{
 const dir=process.env.RIG||'/home/user/work/b4';const d=JSON.parse(fs.readFileSync(dir+'/rig4.json'));
 const P={};for(const k in d.parts)P[k]={img:await loadImage(dir+'/parts/'+k+'.png'),ox:d.parts[k].ox,oy:d.parts[k].oy,w:d.parts[k].w,h:d.parts[k].h};
 const R={P,POSES:d.POSES,GROUND:d.GROUND,CX:d.CX};
 const spec=JSON.parse(process.argv[2]);const cols=+process.argv[3]||4,sc=+(process.argv[4]||.42);
 const cw=Math.round(900*sc),ch=Math.round(700*sc)+18,rows=Math.ceil(spec.length/cols);
 const cv=createCanvas(cw*cols,ch*rows),c=cv.getContext('2d');c.fillStyle=process.env.BG||'#fffaf3';c.fillRect(0,0,cv.width,cv.height);
 for(let i=0;i<spec.length;i++){
  const [mode,ms,label,o]=spec[i];const dog=new SK3.Dog(R,{reduce:()=>false,makeCanvas:(w,h)=>createCanvas(w,h)});
  const base=1000000-(1000000%5200)+3000;dog.blinkAt=1e12;dog.set(mode,base-10000);dog.set(mode,base);dog.prevPose=dog.pose;
  if(o&&o.face){dog.face=dog.faceT=o.face}
  const x=(i%cols)*cw,y=Math.floor(i/cols)*ch;
  c.save();c.beginPath();c.rect(x,y,cw,ch);c.clip();dog.draw(c,base+ms,x+cw/2,y+ch-10,sc,o||{});c.restore();
  c.fillStyle='#5a4535';c.font='13px sans-serif';c.fillText(label||mode,x+4,y+14);
 }
 fs.writeFileSync(process.env.OUT||'/home/user/work/sheet4.png',cv.toBuffer('image/png'));
})();
