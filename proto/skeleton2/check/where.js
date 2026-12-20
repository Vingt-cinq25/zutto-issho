const {SK,fs}=require('./util.js');
delete require.cache[require.resolve('/home/user/work/poses.js')];
const POSES=require('/home/user/work/poses.js');
const d=JSON.parse(fs.readFileSync('/home/user/work/b/rig_data.json'));
const ap=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
for(const name of process.argv.slice(2)){
 const M=SK.matrices(d.J,POSES[name]);
 const out=[];
 for(const k in SK.BONES){const j=d.J[SK.BONES[k][1]];const q=ap(M[k],j[0],j[1]);const deg=Math.round(Math.atan2(M[k][1],M[k][0])*180/Math.PI);
  let foot='';if(d.feet[k]&&k.endsWith('low')){const f=ap(M[k],...d.feet[k]);foot=` foot(${f.map(Math.round)})`}
  out.push(`${k}: joint(${q.map(Math.round)}) ${deg}°${foot}`)}
 console.log(name+'\n  '+out.join('\n  '));
}
