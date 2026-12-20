const {createCanvas,loadImage}=require('@napi-rs/canvas');const fs=require('fs');
(async()=>{const im=await loadImage('/home/user/work/v3_issues_raw.png');const cv=createCanvas(im.width,im.height+60),c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.drawImage(im,0,0);
c.fillStyle='#b02020';c.font='bold 15px sans-serif';
const t=['① 食べる：あごの下の下地のふちが見える','② お手：胸にまっすぐな切れ目・毛の粒','③ チンチン：胸の切れ目と毛の粒','④ 歩く：後ろ足の横に毛の粒','⑤ おすわり：問題なし'];
t.forEach((s,i)=>c.fillText(s,i*310+6,im.height+24));
c.fillStyle='#555';c.font='13px sans-serif';c.fillText('実際の表示の約2倍で切り出し（スマホ縦・成犬の高さ約230pxを想定）',6,im.height+48);
fs.writeFileSync('/home/user/work/v3_issues.png',cv.toBuffer('image/png'))})();
