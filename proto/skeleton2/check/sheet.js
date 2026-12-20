// 動きのコマを並べた確認用シート
const {createCanvas,SK,loadRig,fs}=require('./util.js');
(async()=>{
 const PP=process.env.POSES||'/home/user/work/poses.js';delete require.cache[require.resolve(PP)];
 const POSES=require(PP);
 const R=await loadRig(process.env.RIG||'/home/user/work/b',POSES);
 const spec=JSON.parse(process.argv[2]); // [[mode, ms, label, opts],...]
 const cols=+process.argv[3]||4, sc=+(process.argv[4]||.42), cw=Math.round(700*sc), ch=Math.round(640*sc)+18;
 const rows=Math.ceil(spec.length/cols);
 const cv=createCanvas(cw*cols,ch*rows),c=cv.getContext('2d');c.fillStyle='#fffaf3';c.fillRect(0,0,cv.width,cv.height);
 for(let i=0;i<spec.length;i++){
  const [mode,ms,label,o]=spec[i];const dog=new SK.Dog(R,{reduce:()=>!!(o&&o.rm)});
  const base=1000000-(1000000%5200)+3000; dog.blinkAt=1e12; dog.set(mode,base); dog.from={};dog.bodyFrom='body';
  if(o&&o.from){dog.set(o.from,base-5000);dog.pose(base-1);dog.set(mode,base)}
  const x=(i%cols)*cw,y=Math.floor(i/cols)*ch;
  c.save();c.beginPath();c.rect(x,y,cw,ch);c.clip();
  dog.draw(c,base+ms,x+cw/2,y+ch-14,sc,o||{});c.restore();
  c.fillStyle='#5a4535';c.font='13px sans-serif';c.fillText(label||mode+' '+ms,x+4,y+14);
 }
 fs.writeFileSync(process.env.OUT||'/home/user/work/sheet.png',cv.toBuffer('image/png'));
})();
