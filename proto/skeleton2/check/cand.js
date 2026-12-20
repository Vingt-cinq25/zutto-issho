// おすわりの候補をいくつか並べる（関節ごとに上書き）
const fs=require('fs');const {execSync}=require('child_process');
const base=require('/home/user/work/poses.js');
const C=JSON.parse(process.argv[2]);
const spec=[];
C.forEach((ov,i)=>{const P=JSON.parse(JSON.stringify(base));Object.assign(P.sit,ov);fs.writeFileSync(`/tmp/pc${i}.js`,'module.exports='+JSON.stringify(P));});
// 1つずつ描いて横に並べる
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const imgs=[];
 for(let i=0;i<C.length;i++){execSync(`POSES=/tmp/pc${i}.js RIG=/home/user/work/b2raw OUT=/tmp/pc${i}.png node sheet.js '[["sit",2000,"候補${i}"]]' 1 .5`);imgs.push(await loadImage(`/tmp/pc${i}.png`))}
 const w=imgs[0].width,h=imgs[0].height,cols=3,rows=Math.ceil(imgs.length/cols);
 const cv=createCanvas(w*cols,h*rows),c=cv.getContext('2d');imgs.forEach((im,i)=>c.drawImage(im,(i%cols)*w,Math.floor(i/cols)*h));
 fs.writeFileSync('/home/user/work/cand.png',cv.toBuffer('image/png'));
})();
