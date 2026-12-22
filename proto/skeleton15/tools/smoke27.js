// 試作ページを jsdom＋@napi-rs/canvas で動かして、エラーが出ないか・描けているかを見る
const {JSDOM,VirtualConsole}=require('jsdom');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');
const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(String(e.stack||e)));vc.on('error',e=>errors.push('console.error '+e));vc.on('log',e=>console.log('log',e));
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
 const P=w.HTMLCanvasElement.prototype;
 const nc=el=>{if(!el._n||el._n.width!==el._w||el._n.height!==el._h){el._n=createCanvas(el._w||300,el._h||150)}return el._n};
 Object.defineProperty(P,'width',{get(){return this._w??(+this.getAttribute('width')||300)},set(v){this._w=+v;this._h=this.height;this._n=null}});
 Object.defineProperty(P,'height',{get(){return this._h??(+this.getAttribute('height')||150)},set(v){this._h=+v;this._w=this.width;this._n=null}});
 P.getContext=function(){this._w=this.width;this._h=this.height;const n=nc(this);const ctx=n.getContext('2d');
  if(!ctx._wrapped){const di=ctx.drawImage.bind(ctx);ctx.drawImage=(img,...a)=>di(img&&img._n?img._n:(img&&img._img?img._img:img),...a);ctx._wrapped=true}return ctx};
 w.Image=class{constructor(){this.onload=null;this.onerror=null}set src(s){this._s=s;loadImage(s).then(i=>{this._img=i;this.width=i.width;this.height=i.height;this.onload&&this.onload()}).catch(e=>this.onerror&&this.onerror(e))}get src(){return this._s}};
 w.matchMedia=()=>({matches:false});w.devicePixelRatio=2;
}});
const w=dom.window;
setTimeout(()=>{
 const sb=[...w.document.querySelectorAll('#stg button')];console.log('stages',sb.map(b=>b.textContent).join(','));const want=process.argv[4];if(want){const b=sb.find(x=>x.textContent.startsWith(want));b&&b.click()}
 const btns=[...w.document.querySelectorAll('#acts button')];
 console.log('buttons',btns.map(b=>b.textContent).join(','));
 const seq=(process.argv[3]||'おすわり').split(',');let i=0;
 const cv=w.document.getElementById("cvNew");const tag=process.argv[5]||"x";const step=()=>{if(i>0&&cv._n)fs.writeFileSync("/home/user/work/shots/"+tag+"_"+(process.argv[4]||"")+"_"+seq[i-1]+".png",cv._n.toBuffer("image/png"));if(i<seq.length){const b=btns.find(x=>x.textContent===seq[i]);b&&b.click();i++;setTimeout(step,1600)}else finish()};
 step();
},3000);
function finish(){
 const nb=[...w.document.querySelectorAll('#nbtn button')];nb.find(b=>b.textContent==='16匹').click();
 setTimeout(()=>{
  for(const id of ['cvOld','cvNew','cvBig','walk']){const el=w.document.getElementById(id);if(el._n)fs.writeFileSync('/home/user/work/smoke_'+(process.argv[4]||'')+id+'.png',el._n.toBuffer('image/png'))}
  console.log('fps text:',w.document.getElementById('fps').textContent);
  console.log('errors:',errors.length?errors.join('\n'):'none');process.exit(0)},2500);
}
