// 姿勢ごとに 自分の組み立て | マイケルの見本 | 重ね を並べる
const {createCanvas,loadImage,SK,loadRig,fs}=require('./util.js');
(async()=>{
 delete require.cache[require.resolve('/home/user/work/poses.js')];
 const POSES=require('/home/user/work/poses.js');
 const R=await loadRig(process.env.RIG||'/home/user/work/b',POSES);
 const D=(process.env.REFD||'/mnt/project-files/zutto-michael/20261220_shiba2/')+'reference/20261220_マイケル→グラディス_shiba2_';
 const rows=process.argv.slice(2).length?process.argv.slice(2):['stand:full','sit:full_sit','down:full_down'];
 const cv=createCanvas(650*3,620*rows.length),c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);
 for(let i=0;i<rows.length;i++){
  const [mode,ref]=rows[i].split(':');
  const dog=new SK.Dog(R);dog.set(mode==='stand'?'idle':mode,0);
  const one=createCanvas(650,620),oc=one.getContext('2d');
  dog.draw(oc,99999-((99999)%5200)+3000,R.CX,R.GROUND,1,{noGround:true,noShadow:true});
  const im=await loadImage(D+ref+'.png');
  c.drawImage(one,0,620*i);c.drawImage(im,650,620*i);
  c.globalAlpha=1;c.drawImage(im,1300,620*i);c.globalAlpha=.55;c.drawImage(one,1300,620*i);c.globalAlpha=1;
  c.strokeStyle='rgba(0,120,255,.35)';c.fillStyle='#03c';c.font='14px sans-serif';
  for(let g=0;g<650;g+=50){c.beginPath();c.moveTo(1300+g,620*i);c.lineTo(1300+g,620*i+620);c.stroke();c.fillText(g,1302+g,620*i+14)}
  for(let g=0;g<620;g+=50){c.beginPath();c.moveTo(1300,620*i+g);c.lineTo(1950,620*i+g);c.stroke();c.fillText(g,1302,620*i+g-2)}
 }
 fs.writeFileSync(process.env.OUT||'/home/user/work/cmp.png',cv.toBuffer('image/png'));
})();
