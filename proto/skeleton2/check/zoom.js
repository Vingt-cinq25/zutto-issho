// 継ぎ目を拡大して見る
const {createCanvas,SK,loadRig,fs}=require('./util.js');
(async()=>{
 const POSES=require('/home/user/work/poses.js');
 const R=await loadRig(process.env.RIG||'/home/user/work/b',POSES);
 const spec=JSON.parse(process.argv[2]); // [[mode,ms,label,[x0,y0,w,h]],...]
 const S=260,cols=4,rows=Math.ceil(spec.length/cols);
 const cv=createCanvas(S*cols,(S+18)*rows),c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);
 for(let i=0;i<spec.length;i++){
  const [mode,ms,label,box]=spec[i];const dog=new SK.Dog(R);
  const base=1000000-(1000000%5200)+3000;dog.blinkAt=1e12;dog.set(mode,base);dog.from={};
  const one=createCanvas(650,620),oc=one.getContext('2d');oc.fillStyle='#fff';oc.fillRect(0,0,650,620);
  dog.draw(oc,base+ms,R.CX,R.GROUND,1,{noGround:true,noShadow:true});
  const x=(i%cols)*S,y=Math.floor(i/cols)*(S+18);
  const sc=S/Math.max(box[2],box[3]);
  c.drawImage(one,box[0],box[1],box[2],box[3],x,y+18,box[2]*sc,box[3]*sc);
  c.fillStyle='#333';c.font='13px sans-serif';c.fillText(label,x+4,y+13);
 }
 fs.writeFileSync(process.env.OUT||'/home/user/work/zoom.png',cv.toBuffer('image/png'));
})();
