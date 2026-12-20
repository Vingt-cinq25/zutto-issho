const {createCanvas,loadImage}=require('@napi-rs/canvas');const fs=require('fs');
(async()=>{
 const D='/mnt/project-files/zutto-michael/20261220_shiba2_v2/reference/20261220_マイケル→グラディス_shiba2_';
 const full=await loadImage(D+'full.png'),sit=await loadImage(D+'full_sit.png'),down=await loadImage(D+'full_down.png');
 const s=.6,W=650*s,H=620*s;const cv=createCanvas(W*3,H+70),c=cv.getContext('2d');c.fillStyle='#fffaf3';c.fillRect(0,0,cv.width,cv.height);
 [full,sit,down].forEach((im,i)=>c.drawImage(im,W*i,40,W,H));
 c.font='bold 16px sans-serif';c.fillStyle='#5a4535';
 ['マイケルの見本 full（立ち）','見本 full_sit（おすわり）','見本 full_down（伏せ）'].forEach((t,i)=>c.fillText(t,W*i+8,24));
 const ring=(x,y,r,n)=>{c.strokeStyle='#e0302a';c.lineWidth=3;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.fillStyle='#e0302a';c.font='bold 18px sans-serif';c.fillText(n,x+r-4,y-r+4)};
 const P=(x,y,i)=>[W*i+x*s,40+y*s];
 // 立ち: 首の線、奥の耳、手前の耳の付け根
 ring(...P(420,310,0),26,'A');ring(...P(575,130,0),24,'B');ring(...P(405,150,0),20,'C');
 // おすわり: 前足の板、後ろ足のしずく形、つながらない足先
 ring(...P(430,420,1),40,'D');ring(...P(170,500,1),46,'E');ring(...P(270,560,1),28,'F');
 // 伏せ: 後ろ足、前足
 ring(...P(160,500,2),42,'E');ring(...P(520,540,2),40,'D');
 c.font='14px sans-serif';c.fillStyle='#5a4535';
 c.fillText('A 頭の下の輪郭線が胸の上を横切り、首が取れて見える  B 奥の耳の根元が頭の外にあり、浮いて見える  C 耳の付け根にも輪郭線',8,H+52);
 c.fillText('D 立ち用の前足を回しただけなので、胸に板が貼りついて見える  E 立ち用の太もも（しずく形）は座った腿に見えない  F 足先が腿とつながって見えない',8,H+68);
 fs.writeFileSync('/home/user/work/annot.png',cv.toBuffer('image/png'));
})();
