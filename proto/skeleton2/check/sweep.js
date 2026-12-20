// しっぽなど1つの骨の値をいくつか試して並べる
const {createCanvas,loadImage,SK,loadRig,fs}=require('./util.js');
(async()=>{
 const POSES=require('/home/user/work/poses.js');
 const [mode,ref,bone,...vals]=process.argv.slice(2);
 const R=await loadRig(process.env.RIG||'/home/user/work/b',POSES);
 const im=await loadImage((process.env.REFD||'/mnt/project-files/zutto-michael/20261220_shiba2/')+'reference/20261220_マイケル→グラディス_shiba2_'+ref+'.png');
 const n=vals.length,cols=Math.min(3,n),rows=Math.ceil(n/cols);
 const cv=createCanvas(400*cols,330*rows),c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);
 for(let i=0;i<n;i++){
  const v=JSON.parse(vals[i]);const P=JSON.parse(JSON.stringify(POSES));Object.assign(P[mode],v);R.POSES=P;
  const dog=new SK.Dog(R);dog.set(mode,0);
  const one=createCanvas(650,620),oc=one.getContext('2d');dog.draw(oc,99999-((99999)%5200)+3000,R.CX,R.GROUND,1,{noGround:true,noShadow:true});
  const x=(i%cols)*400,y=Math.floor(i/cols)*330;
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,400,330);c.clip();const WN=(process.env.WIN||'0,300').split(',').map(Number);c.translate(-WN[0],-WN[1]);
  if(process.env.SOLO){c.drawImage(one,0,0)}else{c.drawImage(im,0,0);c.globalAlpha=.6;c.drawImage(one,0,0);c.globalAlpha=1;}c.restore();
  c.fillStyle='#03c';c.font='13px sans-serif';c.fillText(vals[i],x+4,y+14);
 }
 fs.writeFileSync('/home/user/work/sweep.png',cv.toBuffer('image/png'));
})();
