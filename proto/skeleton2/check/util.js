const {createCanvas, loadImage} = require('@napi-rs/canvas');
const fs=require('fs');
const SK=require('/home/user/work/core.js');
async function loadRig(dir, poses){
 const d=JSON.parse(fs.readFileSync(dir+'/rig_data.json'));
 const P={};
 for(const k in d.parts){P[k]={img:await loadImage(dir+'/parts/'+k+'.png'),ox:d.parts[k].ox,oy:d.parts[k].oy}}
 return {J:d.J,P,FOOT:d.FOOT,ORDER:d.ORDER,GROUND:d.GROUND,CX:d.CX,POSES:poses};
}
module.exports={createCanvas,loadImage,SK,loadRig,fs};
