const {SK,fs}=require('./util.js');
const POSES=require('/home/user/work/poses.js');
const d=JSON.parse(fs.readFileSync('/home/user/work/b/rig_data.json'));
const out={};
for(const name of ['sit','down','paw','beg','sleep','eat1','eat2']){
 const p=POSES[name];const q={};
 for(const k in p){
  const jn=SK.BONES[k][1];const a=d.J_michael[jn],b=d.J[jn];const [deg,tx,ty]=p[k];
  if(a[0]===b[0]&&a[1]===b[1]){continue}
  const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
  const dx=a[0]-b[0],dy=a[1]-b[1];
  // t' = t + (I-R)(p-p')
  const nx=tx+(dx-(c*dx-s*dy)),ny=ty+(dy-(s*dx+c*dy));
  q[k]=[deg,Math.round(nx),Math.round(ny)];
 }
 console.log(name,JSON.stringify(q));
}
