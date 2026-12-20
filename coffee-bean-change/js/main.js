{
const C={lost:'none',water:'#44A8F4',mat:'#1769AA',made:'#7A97DF',frame:'#D0C4E5'};
const GN={lost:'抜けた分',water:'水分',mat:'味の材料',made:'焙煎で生まれた物質',frame:'骨組み・その他'};
const GD={lost:'水蒸気・二酸化炭素・香りとして豆の外へ',water:'熱を伝え、反応の進み方を左右する',mat:'ショ糖・クロロゲン酸・クエン酸・リンゴ酸・アミノ酸・トリゴネリン・カフェイン',made:'メラノイジン・キナ酸・酢酸・クロロゲン酸ラクトン・二酸化炭素など',frame:'多糖類（細胞の壁）・脂質・タンパク質・ミネラルなど'};
const ORDER=['water','mat','made','frame'];
const PR={W:{n:'ウォッシュト',gf:20,gaba:20,lac:15,est:10,ac:1},H:{n:'ハニー',gf:45,gaba:45,lac:35,est:35,ac:1.05},N:{n:'ナチュラル',gf:80,gaba:90,lac:45,est:70,ac:1.1},AN:{n:'アナエロビック',gf:55,gaba:50,lac:90,est:95,ac:1.15}};
let P='W';
const SPOS=[0,33,39,45,52,60,70,80,92];
const STN=['生豆','ライト','シナモン','ミディアム','ハイ','シティ','フルシティ','フレンチ','イタリアン'];
const TASTE=['焙煎前の材料の状態。青っぽい香りで、まだ飲み物にはなりません。','1ハゼの手前。水分は大きく減りましたが、穀物っぽさが残ります。','1ハゼが始まる頃。強い酸と軽い香ばしさ。','浅煎り。ショ糖はほとんど反応し終わり、クエン酸・リンゴ酸がよく残るので果実のような酸味。','中煎り。メラノイジンと甘い香りが増え、酸と甘さのバランスがとれます。','中深煎り。酸・甘さ・苦味のバランスがよく、キャラメルやナッツの香り。','2ハゼが近づき、クロロゲン酸が大きく減って、苦味とコクが前に出ます。','2ハゼの最中。酸はかなり減り、強い苦味の物質とスモーキーな香りが主役に。','最も深い焙煎。豆は約2割軽くなり、焦げに近い苦味と香ばしさ。カフェインも少し抜けます。'];
const BEANC=['#9DB37A','#C49A6C','#B07C4B','#966138','#7A4A2A','#5F3820','#432616','#2B170D','#1E0F08'];
const A={tot:[100,89,87,86,85,84,83,81,79],wat:[11,4,3,2.5,2,1.8,1.5,1.2,1],mel:[0,2.5,5,8,11,14,17,19.5,21],suc:[1,.25,.06,.03,.015,.01,.005,.002,0],cga:[1,.9,.8,.72,.6,.5,.38,.25,.15],cm:[1,.97,.92,.85,.75,.65,.52,.4,.3],trig:[1,.95,.9,.85,.75,.65,.52,.38,.25],ami:[1,.7,.5,.4,.3,.25,.2,.15,.1],caf:[1,1,1,1,1,1,.99,.97,.94],ac:[0,.015,.025,.03,.038,.04,.035,.028,.02],lact:[0,.05,.15,.25,.3,.28,.2,.12,.06],ph:[0,0,0,0,3,8,25,55,100],rst:[0,10,20,35,50,65,80,92,100],est:[1,.97,.93,.9,.8,.7,.55,.4,.25],gf:[1,.4,.15,.1,.07,.05,.03,.01,0],gaba:[1,.8,.7,.6,.5,.4,.28,.18,.1],lac:[1,1,1,1,.95,.9,.85,.78,.7],terp:[1,.95,.9,.85,.72,.6,.42,.28,.15],car:[0,.3,.55,.75,.95,1,.85,.65,.45]};
const ip=(arr,s)=>{for(let i=0;i<SPOS.length-1;i++){if(s<=SPOS[i+1]){const t=(s-SPOS[i])/(SPOS[i+1]-SPOS[i]);return arr[i]+(arr[i+1]-arr[i])*t}}return arr[arr.length-1]};
const TP=[[0,25],[15,150],[33,192],[35,196],[45,205],[60,214],[75,224],[92,235],[100,240]];
const temp=s=>{for(let i=0;i<TP.length-1;i++)if(s<=TP[i+1][0]){const [a,b]=[TP[i],TP[i+1]];return a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0])}return 240};
const hexToRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function beanColor(s){for(let i=0;i<SPOS.length-1;i++){if(s<=SPOS[i+1]){const t=(s-SPOS[i])/(SPOS[i+1]-SPOS[i]),a=hexToRgb(BEANC[i]),b=hexToRgb(BEANC[i+1]);return `rgb(${a.map((x,j)=>Math.round(x+(b[j]-x)*t)).join(',')})`}}return BEANC[8]}
function calc(s){
 const p=PR[P],g={};
 g.water=ip(A.wat,s);g.mel=ip(A.mel,s);g.prot=9-.15*g.mel;g.lip=14;g.min=3.6;g.oth=2.2;
 g.suc=6.7*ip(A.suc,s);g.cga=5.3*ip(A.cga,s);g.cm=1.4*ip(A.cm,s);g.trig=.9*ip(A.trig,s);g.ami=.45*ip(A.ami,s);g.caf=1.07*ip(A.caf,s);
 g.quin=.36+(5.3-g.cga)*.2;g.ac=s<1?.01:6.7*ip(A.ac,s)*p.ac;g.lact=ip(A.lact,s);
 g.tot=ip(A.tot,s);
 g.co2=(s<26?0:s<33?.25*(s-26)/7:Math.min(.85,.25+.6*(s-33)/59))*g.tot/100;
 g.poly=g.tot-(g.water+g.prot+g.lip+g.min+g.oth+g.suc+g.cga+g.cm+g.trig+g.ami+g.caf+g.quin+g.ac+g.lact+g.mel+g.co2);
 g.lost=100-g.tot;
 g.gr={water:g.water,mat:g.suc+g.cga+g.cm+g.trig+g.ami+g.caf,made:g.mel+g.quin+g.ac+g.lact+g.co2,frame:g.poly+g.prot+g.lip+g.min+g.oth};
 g.terp=100*ip(A.terp,s);g.sw=100*ip(A.car,s);g.gf=p.gf*ip(A.gf,s);g.lac=p.lac*ip(A.lac,s);g.est=p.est*ip(A.est,s);g.gaba=p.gaba*ip(A.gaba,s);g.ph=ip(A.ph,s);g.rst=ip(A.rst,s);
 return g;
}
function alloc(gr){const tt=ORDER.reduce((a,k)=>a+gr[k],0),raw=ORDER.map(k=>gr[k]/tt*100),fl=raw.map(Math.floor);let rest=100-fl.reduce((a,b)=>a+b,0);raw.map((x,i)=>[x-fl[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(rest>0){fl[i]++;rest--}});const o={};ORDER.forEach((k,i)=>o[k]=fl[i]);return o}
const RX0=150,RY0=205,PITCH=25;
const CELLS=(()=>{const pts=[];for(let y=-RY0;y<=RY0;y+=PITCH)for(let x=-RX0;x<=RX0;x+=PITCH){const r=Math.hypot(x/RX0,y/RY0);if(r<.95)pts.push([x,y,r])}pts.sort((a,b)=>a[2]-b[2]);return pts.slice(0,100).sort((a,b)=>a[1]-b[1]||a[0]-b[0])})();

const stgEl=document.getElementById('stg'),sEl=document.getElementById('s');
stgEl.innerHTML=STN.map((n,i)=>`<button data-i="${i}">${n}</button>`).join('');
const svg=document.getElementById('bean'),box=document.getElementById('beanbox'),fig=document.getElementById('fig'),leg=document.getElementById('legend');

function wrapText(t,n){const out=[];let s=t;while(s.length>n){let cut=s.lastIndexOf('・',n);if(cut<n*.5)cut=n;else cut+=1;out.push(s.slice(0,cut));s=s.slice(cut)}out.push(s);return out}
function arcPath(cx,cy,r0,r1,a0,a1){a1=Math.min(a1,a0+2*Math.PI-1e-4);const L=a1-a0>Math.PI?1:0,P=(r,a)=>[(cx+r*Math.cos(a)).toFixed(1),(cy+r*Math.sin(a)).toFixed(1)],A=P(r1,a0),B=P(r1,a1),D=P(r0,a1),E=P(r0,a0);return `M${A[0]} ${A[1]}A${r1} ${r1} 0 ${L} 1 ${B[0]} ${B[1]}L${D[0]} ${D[1]}A${r0} ${r0} 0 ${L} 0 ${E[0]} ${E[1]}Z`}
function labelLayout(sl,o,start){
 const tot=sl.reduce((a,x)=>a+x.v,0),R=o.r1+3,lab={L:[],R:[]};let a=start;
 sl.forEach(x=>{const a1=a+2*Math.PI*x.v/tot,pct=x.v/tot*100,m=(a+a1)/2;
  if(o.labels&&pct>=o.min){const side=Math.cos(m)>=0?'R':'L',sg=side==='R'?1:-1,pts=[];const d=Math.min(.04,(a1-a)/4);
   for(let n=0;n<=60;n++){const t=a+d+(a1-a-2*d)*n/60;if(Math.cos(t)*sg>.02)pts.push(o.cy+R*Math.sin(t))}
   const it={x,pct,m,side,lo:pts.length?Math.min(...pts):o.cy+R*Math.sin(m),hi:pts.length?Math.max(...pts):o.cy+R*Math.sin(m)};
   it.lines=o.desc&&x.desc?wrapText(x.desc,o.chars):[];it.hh=o.one?20:o.two?42:(26+it.lines.length*22);
   const sh=o.one?7:10;it.llo=it.lo;it.lhi=it.hi;it.lo=Math.max(it.lo-sh,12);it.hi=Math.min(it.hi+sh,o.H-it.hh+2);it.ty=Math.min(Math.max(o.cy+R*Math.sin(m),it.lo),it.hi);lab[side].push(it)}a=a1});
 let cost=0;
 ['L','R'].forEach(side=>{const arr=lab[side].sort((p,q)=>(p.lo+p.hi)-(q.lo+q.hi)),gp=k=>arr[k].hh+(o.one?7:8);
  for(let rep=0;rep<4;rep++){for(let k=1;k<arr.length;k++)arr[k].ty=Math.min(Math.max(arr[k].ty,arr[k-1].ty+gp(k-1)),arr[k].hi);
   for(let k=arr.length-2;k>=0;k--)arr[k].ty=Math.max(Math.min(arr[k].ty,arr[k+1].ty-gp(k)),arr[k].lo)}
  for(let k=1;k<arr.length;k++)cost+=Math.max(0,arr[k-1].ty+gp(k-1)-arr[k].ty);
  arr.forEach(it=>cost+=Math.max(0,it.lo-it.ty)+Math.max(0,it.ty-it.hi))});
 return {cost,lab}
}
function bestStart(fn){let best=-Math.PI/2,bc=1e9;for(let k=0;k<=72;k++){const d=(k%2?1:-1)*Math.ceil(k/2)*5*Math.PI/180,st=-Math.PI/2+d,c=fn(st);if(c<bc-.5){bc=c;best=st}if(bc<.5)break}return best}
function donut(sl,o){
 const tot=sl.reduce((a,x)=>a+x.v,0),st=o.start??-Math.PI/2;let a=st,h='';
 sl.forEach(x=>{const a1=a+2*Math.PI*x.v/tot;if(x.v>0)h+=`<path d="${arcPath(o.cx,o.cy,o.r0,o.r1,a,a1)}" fill="${x.col}" stroke="#FAFBFE" stroke-width="2.5"/>`;a=a1});
 const {lab}=labelLayout(sl,o,st);
 ['L','R'].forEach(side=>{const arr=lab[side];
  arr.forEach(it=>{const sg=side==='R'?1:-1,R=o.r1+3,lx=o.cx+sg*(o.r1+o.gap),ty=it.ty,an=side==='R'?'start':'end',xe=lx-sg*8;it.y=ty-8;
   const ly=Math.min(Math.max(ty,it.llo),it.lhi),dy=Math.max(-R,Math.min(R,ly-o.cy)),xa=o.cx+sg*Math.sqrt(R*R-dy*dy);
   h+=`<line x1="${xa.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${xe.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#1E2A44" stroke-width="1.5"/><circle cx="${xa.toFixed(1)}" cy="${ly.toFixed(1)}" r="2.5" fill="#1E2A44"/>`;
   if(o.one){h+=`<text x="${lx}" y="${ty}" text-anchor="${an}" dominant-baseline="central" font-size="14" fill="#1E2A44">${it.x.n}<tspan fill="#55607A"> ${it.pct.toFixed(1)}%</tspan></text>`}
   else if(o.two){h+=`<text x="${lx}" y="${ty}" text-anchor="${an}" dominant-baseline="central" font-size="14" fill="#1E2A44">${it.x.n}</text><text x="${lx}" y="${ty+19}" text-anchor="${an}" dominant-baseline="central" font-size="14" fill="#55607A">${it.pct.toFixed(1)}%</text>`}
   else{h+=`<text x="${lx}" y="${ty}" text-anchor="${an}" dominant-baseline="central" font-size="19" font-weight="700" fill="#1E2A44">${it.x.n}　${it.pct.toFixed(1)}%</text>`;it.lines.forEach((t,j)=>h+=`<text x="${lx}" y="${ty+28+j*22}" text-anchor="${an}" dominant-baseline="central" font-size="14" fill="#55607A">${t}</text>`)}})});
 return h;
}
function centerText(cx,cy,title,sub,bean,r0){let h='';const fs=r0?Math.max(14,Math.min(19,Math.floor(r0*1.7/title.length))):19;if(bean)h+=`<ellipse cx="${cx}" cy="${cy-34}" rx="15" ry="20" fill="${bean}"/>`;h+=`<text x="${cx}" y="${cy+(bean?4:-6)}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="700" fill="#1E2A44">${title}</text><text x="${cx}" y="${cy+(bean?30:20)}" text-anchor="middle" dominant-baseline="central" font-size="14" fill="#55607A">${sub}</text>`;return h}
function stageName(s){let si=0;for(let i=0;i<SPOS.length;i++)if(s>=SPOS[i])si=i;return s>0&&s<SPOS[1]?'ライトの手前':STN[si]}
function draw(){
 const s=+sEl.value,g=calc(s),W=box.clientWidth||360,wide=W>=960;
 const sl=ORDER.map(k=>({n:GN[k],v:g.gr[k],col:C[k],desc:GD[k]}));
 let H,cx,cy,r1,r0;
 if(wide){r1=150;r0=98;H=2*r1+170;cx=W/2;cy=r1+60}else{r1=Math.min(140,(W-16)/2);r0=r1*.64;H=2*r1+16;cx=W/2;cy=H/2}
 leg.style.display=wide?'none':'grid';
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('width',W);svg.setAttribute('height',H);
 const oo={cx,cy,r0,r1,labels:wide,min:0,desc:true,chars:Math.max(11,Math.floor((W/2-r1-60)/16)),gap:44,H};oo.start=window.MAIN_START??MAIN_START;let h=donut(sl,oo);
 h+=centerText(cx,cy,stageName(s),`豆の重さ ${Math.round(g.tot)}%`,beanColor(s));
 svg.innerHTML=h;
 if(!wide)leg.innerHTML=ORDER.map(key=>{const sw=key==='water'?`background:${C.water};border-radius:50%`:`background:${C[key]}`;return `<div class="lg"><span class="sw" style="${sw}"></span><span><b>${GN[key]}</b><small>${GD[key]}</small></span><em>${(g.gr[key]/g.tot*100).toFixed(1)}%</em></div>`}).join('');
}
function compSlices(g){return [['水分',g.water,'water'],['ショ糖',g.suc,'mat'],['クロロゲン酸',g.cga,'mat'],['そのほかの材料',g.cm+g.trig+g.ami+g.caf,'mat'],['メラノイジン',g.mel,'made'],['キナ酸など',g.quin+g.ac+g.lact,'made'],['二酸化炭素',g.co2,'made'],['多糖類',g.poly,'frame'],['脂質',g.lip,'frame'],['タンパク質',g.prot,'frame'],['ミネラルなど',g.min+g.oth,'frame']].map(([n,v,k])=>({n,v,col:C[k]}))}
const MAIN_START=-Math.PI/12,CMP_START=-Math.PI/12;
let _mc;function tw(t){_mc=_mc||document.createElement('canvas').getContext('2d');_mc.font='16px "Zen Kaku Gothic New",sans-serif';return _mc.measureText(t).width}
function drawCompare(){
 const s=+sEl.value,G=[calc(0),calc(s)],SL=G.map(compSlices),st=window.CMP_START??CMP_START;
 const D=[['d0',0],['d1',1]].map(([id,i])=>{const el=document.getElementById(id),W=el.parentNode.clientWidth||340,sl=SL[i];
  const {lab}=labelLayout(sl,{cx:0,cy:200,r0:50,r1:90,labels:true,min:2.5,one:true,gap:28,H:400},st);
  const w=k=>Math.max(0,...lab[k].map(it=>tw(`${it.x.n} ${it.pct.toFixed(1)}%`)));return {el,W,i,sl,g:G[i],wL:w('L'),wR:w('R')}});
 const rfit=Math.min(...D.map(d=>(d.W-d.wL-d.wR-2*28-20)/2)),lab=rfit>=66,rmax=lab?Math.min(110,rfit):Math.min(120,(D[0].W-16)/2);
 D.forEach(({el,W,i,sl,g,wL,wR})=>{
  const r1=rmax*Math.sqrt(g.tot/100),r0=r1*.62,H=2*rmax+(lab?90:16),cy=H/2,tt=sl.reduce((a,x)=>a+x.v,0);
  const cx=lab?Math.round(10+wL+28+rmax+((W-20-wL-wR-56-2*rmax)/2)):W/2;
  const o={cx,cy,r0,r1,labels:lab,min:2.5,one:true,gap:28,H,start:st};
  el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.setAttribute('width',W);el.setAttribute('height',H);
  el.innerHTML=donut(sl,o)+centerText(cx,cy,i?(s===0?'生豆':stageName(s)):'生豆',`重さ ${Math.round(g.tot)}%`,null,r0);
  el.nextElementSibling.innerHTML=lab?'':'<p>3時の少し上から時計回りに次の順で並んでいます</p>'+sl.map(x=>`<span><i style="background:${x.col}${x.col===C.water?';border-radius:50%':''}"></i>${x.n}<em>${(x.v/tt*100).toFixed(1)}%</em></span>`).join('')});
}
function tables(){
 const s=+sEl.value,g=calc(s),g0=calc(0),pc=(o,k)=>o[k]/o.tot*100;
 const chg=(x,x0)=>{if(s===0)return '—';if(x0<.005)return x>.005?'<span class="up ar" aria-label="焙煎でできる">↑</span> <span class="up">新しくできる</span>':'—';const r=x/x0;if(r>1.03)return '<span class="up ar" aria-label="上がる">↑</span>';if(r<.97)return '<span class="ar" aria-label="下がる">↓</span>';return '<span class="ar" aria-label="ほぼ同じ">→</span>'};
 const MR=[['water','水分','water','味はない。焙煎中は豆の中に熱を伝え、反応の進み方を左右する'],['poly','多糖類（細胞の壁）','frame','それ自体の味はほとんどない。お湯に溶ける一部がとろみやコクになる'],['lip','脂質','frame','お湯にはほとんど溶けない。香りの成分を溶かし込んで保ち、エスプレッソやフレンチプレスでは口当たりをなめらかにする'],['prot','タンパク質','frame','味はほとんどしない。熱でほどけたアミノ酸がメイラード反応に加わり、メラノイジンの一部になる'],['min','ミネラル','frame','大半はカリウム。量が少なく、味への直接の影響は小さい'],['suc','ショ糖','mat','甘みの元だが、カップの中では甘さを感じるほど濃くない。焙煎で分解し、酸味の成分とカラメルのような香りの材料になる'],['cga','クロロゲン酸','mat','渋みと酸味。焙煎で分解し、キナ酸やまろやかな苦味のクロロゲン酸ラクトンに変わる'],['cm','クエン酸・リンゴ酸','mat','さわやかな酸味。クエン酸は柑橘、リンゴ酸は青りんごのような酸味'],['trig','トリゴネリン','mat','苦味。焙煎で分解し、ナイアシン（ビタミンの一種）と香ばしい香りの成分になる'],['ami','遊離アミノ酸','mat','量が少なく味はほとんど感じない。糖と反応して香ばしい香り（ピラジン類）や褐色の物質の材料になる'],['caf','カフェイン','mat','苦味。ただしコーヒーの苦味のうちカフェインの分は1割ほど'],['mel','メラノイジン','made','褐色の物質。苦味とコクになり、深煎りほど強くなる'],['quin','キナ酸','made','酸味と渋み。深煎りや、淹れてから時間がたったコーヒーの酸っぱさの一因'],['co2','二酸化炭素（豆に残る分）','made','味はほとんどない。お湯を注いだときの粉のふくらみやエスプレッソの泡になり、香りを運ぶ。焙煎直後に最も多く、数日から数週間で抜けていく']];
 MR.forEach(r=>CDESC[r[0]]=r[3]);CDESC.ac=TD.acI;CDESC.lact=TD.lactI;
 const sw=key=>key==='water'?`background:${C.water};border-radius:50%`:`background:${C[key]}`;
 const f=x=>(x<.995?x.toFixed(2):x.toFixed(1))+'%';
 document.querySelector('#mt tbody').innerHTML=MR.map(([k,n,grp,ds])=>{const a=pc(g0,k),b=pc(g,k);return `<tr><td><span class="sw2" style="${sw(grp)}"></span>${n}</td><td class="n">${f(a)}</td><td class="n">${f(b)}</td><td class="chg">${chg(b,a)}</td><td>${ds}</td></tr>`}).join('')+(s>0?`<tr><td colspan="5" data-l="" style="font-weight:400;color:var(--ink-sub)">このほかに、生豆の重さの約${Math.round(g.lost)}%が水蒸気・二酸化炭素・香りとして焙煎中に豆の外へ抜けています。焙煎でできる二酸化炭素の多くはこのときに抜け、残りが豆の中にとどまります。</td></tr>`:'');
}
function update(){
 const s=+sEl.value,g=calc(s);let si=0;for(let i=0;i<SPOS.length;i++)if(s>=SPOS[i])si=i;
 document.getElementById('nName').textContent=s>0&&s<SPOS[1]?'ライトの手前':STN[si];document.getElementById('barNow').textContent=`${s>0&&s<SPOS[1]?'ライトの手前':STN[si]}　豆の重さ ${Math.round(g.tot)}%`;
 document.getElementById('nTemp').textContent=s===0?'焙煎前':`約${Math.round(temp(s))}℃`;
 document.getElementById('nMass').textContent=`約${Math.round(g.tot)}%`;
 const prog=Math.max(0,Math.min(1,(s-30)/70));
 document.getElementById('nVol').textContent=s===0?'生豆と同じ':`生豆の約${(Math.pow(1+.2*prog,3)).toFixed(1)}倍`;
 document.getElementById('nTaste').textContent=s>0&&s<SPOS[1]?'水分が抜け、メイラード反応が始まって、豆が黄色から茶色へ色づいていく段階です。':TASTE[si];
 stgEl.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===si&&Math.abs(s-SPOS[si])<3)));{const b=document.querySelector('#stg [aria-pressed=true]'),c=document.getElementById('stg');if(b&&c.scrollWidth>c.clientWidth)c.scrollLeft=b.offsetLeft-c.clientWidth/2+b.offsetWidth/2}
 draw();tables();chart();drawCompare();
}

const CMP=[['water','水分'],['poly','多糖類'],['lip','脂質'],['prot','タンパク質'],['min','ミネラル'],['suc','ショ糖'],['cga','クロロゲン酸'],['cm','クエン酸・リンゴ酸'],['trig','トリゴネリン'],['ami','遊離アミノ酸'],['caf','カフェイン'],['mel','メラノイジン'],['quin','キナ酸'],['ac','酢酸'],['lact','クロロゲン酸ラクトン'],['co2','二酸化炭素（豆に残る分）']];
const CMT=[['sw','甘い香り（フラネオールなど）'],['rst','焙煎香（ピラジン類など）'],['terp','花・柑橘の香り（テルペン類）'],['est','果実・発酵の香り（エステル類）'],['ph','強い苦味（フェニルインダン類）'],['acI','酢酸'],['lactI','クロロゲン酸ラクトン'],['lac','乳酸'],['gf','ブドウ糖・果糖'],['gaba','GABA']];
const TD={sw:'カラメルのような甘い香り。糖から生まれ、シティあたりで最も多い',rst:'ナッツや香ばしさ。合計しても0.1%前後のごく少量',terp:'リナロールなど。品種や産地に由来し、焙煎が進むと減る',est:'果物やワインのような香り。発酵でできて、焙煎が進むと飛ぶ',ph:'後まで残る強い苦味。深煎りで急に増える',acI:'酢のような酸。少量なら甘さを支え、中煎りあたりで最も多い',lactI:'まろやかな苦味。浅煎りから中煎りでできる',lac:'まろやかな酸。発酵の強い精製で多い',gf:'甘み。焙煎で真っ先に反応し、甘い香りの材料になる',gaba:'味はほとんどない。乾燥のストレスで増える目印'};
const PSENS=['gf','lac','est','gaba','acI'];
const CDESC={};
const TQ=[['sour','酸味'],['bitter','苦味'],['sweet','甘い香り'],['roast','香ばしさ'],['fruit','果実・花の香り']];
const QD={sour:'材料の酸が焙煎で減るので、深煎りほど弱い',bitter:'2ハゼのあと強い苦味の成分が増えて急に強まる',sweet:'シティあたりで最も強く、深煎りでは弱まる',roast:'焙煎が深いほど強い',fruit:'焙煎が進むと飛んで弱まる'};
function qraw(g,k){const pc=x=>x/g.tot*100;if(k==='sour')return pc(g.cm)+.5*pc(g.quin)+.3*pc(g.cga)+2*pc(g.ac);if(k==='bitter')return 3*g.ph/100+tval(g,'lactI')/100+.5*pc(g.caf)+.5*pc(g.trig);if(k==='sweet')return g.sw;if(k==='roast')return g.rst;return (g.terp+g.est/PR[P].est*100)/2}
let QM=null;function qmax(){if(!QM){QM={};TQ.forEach(([k])=>QM[k]=Math.max(...dat().slice(33).map(g=>qraw(g,k))))}return QM}
const PAL=['#1E2A44','#1769AA','#44A8F4','#7A97DF','#55607A'],DSH=['','2 5','','2 5',''],MKS=['circle','square','triangle','diamond','cross'];
const GMK={water:['2 5','circle'],mat:['','square'],made:['2 5','triangle'],frame:['','diamond']};
function mk(sh,x,y,col,r=5){const st=`stroke="#FAFBFE" stroke-width="1.5"`;if(sh==='circle')return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${st}/>`;if(sh==='square')return `<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" fill="${col}" ${st}/>`;if(sh==='triangle')return `<polygon points="${x},${y-r-1} ${x+r+1},${y+r} ${x-r-1},${y+r}" fill="${col}" ${st}/>`;if(sh==='diamond')return `<polygon points="${x},${y-r-1.5} ${x+r+1.5},${y} ${x},${y+r+1.5} ${x-r-1.5},${y}" fill="${col}" stroke="#55607A" stroke-width="1.5"/>`;return `<g stroke="#FAFBFE" stroke-width="5" stroke-linecap="round"><line x1="${x-r}" y1="${y-r}" x2="${x+r}" y2="${y+r}"/><line x1="${x-r}" y1="${y+r}" x2="${x+r}" y2="${y-r}"/></g><g stroke="${col}" stroke-width="2.5" stroke-linecap="round"><line x1="${x-r}" y1="${y-r}" x2="${x+r}" y2="${y+r}"/><line x1="${x-r}" y1="${y+r}" x2="${x+r}" y2="${y-r}"/></g>`}
const DATA={};function dat(key=P){if(!DATA[key]){const keep=P;P=key;DATA[key]=[];for(let x=0;x<=100;x++)DATA[key].push(calc(x));P=keep}return DATA[key]}
const MAXI=(()=>{let a=0,l=0;Object.keys(PR).forEach(k=>dat(k).forEach(g=>{a=Math.max(a,g.ac/g.tot);l=Math.max(l,g.lact/g.tot)}));return {a,l}})();
function tval(g,k){if(k==='acI')return 100*(g.ac/g.tot)/MAXI.a;if(k==='lactI')return 100*(g.lact/g.tot)/MAXI.l;return g[k]}
const CH={
 A:{svg:'chart',chips:'chips',mode:'cmode',leg:'cleg',err:'cerr',M:'g',SEL:{c:['water','suc','cga','mel','co2']},
  series(){if(this.M==='g')return ORDER.map(k=>({n:GN[k],col:C[k],dash:GMK[k][0],mk:GMK[k][1],outline:k==='frame',d:dat(),f:g=>g.gr[k]/g.tot*100}));
   return this.SEL.c.map((k,i)=>({k,n:CMP.find(c=>c[0]===k)[1],col:PAL[i],dash:DSH[i],mk:MKS[i],d:dat(),f:g=>g[k]/g.tot*100}))},
  unit:'%',list(){return this.M==='g'?null:CMP},max:5},
 B:{svg:'tchart',chips:'tchips',mode:'tmode',leg:'tleg',err:'terr',M:'t',SEL:{t:['sw','rst','terp','est','ph'],p:['est']},
  series(){if(this.M==='p'){const k=this.SEL.p[0];return Object.keys(PR).map((pk,i)=>({n:PR[pk].n,col:PAL[i],dash:DSH[i],mk:MKS[i],d:dat(pk),f:g=>tval(g,k),cur:pk===P}))}
   return this.SEL.t.map((k,i)=>({k,n:CMT.find(c=>c[0]===k)[1],col:PAL[i],dash:DSH[i],mk:MKS[i],d:dat(),f:g=>tval(g,k)}))},
  unit:'',list(){return this.M==='p'?CMT.filter(c=>PSENS.includes(c[0])):CMT},max:5},
 C:{svg:'qchart',chips:'qchips',mode:'qmode',leg:'qleg',err:'qerr',M:'q',SEL:{q:[]},from:33,dec:true,
  series(){const M=qmax(),d=dat().map((g,x)=>x<33?null:g);return TQ.map(([k,n],i)=>({k,n,col:PAL[i],dash:DSH[i],mk:MKS[i],d,f:g=>g?10*qraw(g,k)/M[k]:null}))},
  unit:'',list(){return null},max:5}
};
function chart(){drawLC(CH.A);drawLC(CH.B);drawLC(CH.C)}
function drawLC(c){
 const el=document.getElementById(c.svg),W=el.clientWidth||600,H=Math.max(260,Math.min(360,Math.round(W*.55))),m={l:58,r:14,t:28,b:60},pw=W-m.l-m.r,ph=H-m.t-m.b;
 el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.setAttribute('height',H);
 const S=c.series(),s=+sEl.value;
 let mx=0;S.forEach(se=>se.d.forEach(g=>mx=Math.max(mx,se.f(g)??0)));
 const steps=[1,2,5,10,20,25,50,100];let st=steps.find(v=>mx/v<=5)||100;const ymax=Math.ceil(mx/st)*st||1;
 const X=v=>m.l+pw*v/100,Y=v=>m.t+ph*(1-v/ymax);
 let h='';
 if(c.from)h+=`<rect x="${m.l}" y="${m.t}" width="${(X(c.from)-m.l).toFixed(1)}" height="${ph}" fill="#F2EFF9"/><text x="${((m.l+X(c.from))/2).toFixed(1)}" y="${(m.t+ph/2).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="14" fill="#55607A">${pw<520?'飲む前':'生豆は飲む前の段階'}</text>`;
 for(let v=0;v<=ymax+1e-9;v+=st)h+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="${v?'#D9DEEA':'#55607A'}" stroke-width="1"/><text x="${m.l-6}" y="${Y(v).toFixed(1)}" text-anchor="end" dominant-baseline="central" font-size="14" fill="#55607A">${+v.toFixed(2)}${c.unit}</text>`;
 [[35,'1ハゼ'],[75,'2ハゼ']].forEach(([x,n])=>h+=`<line x1="${X(x)}" x2="${X(x)}" y1="${m.t}" y2="${m.t+ph}" stroke="#D0C4E5" stroke-width="1.5"/><text x="${X(x)}" y="${m.t-10}" text-anchor="middle" font-size="14" fill="#55607A">${n}</text>`);
 const idx=pw<520?[0,1,3,5,7]:[0,1,2,3,4,5,6,7,8];
 idx.forEach((i,j)=>{const x=X(SPOS[i]);h+=`<line x1="${x}" x2="${x}" y1="${m.t+ph}" y2="${m.t+ph+5}" stroke="#55607A"/><text x="${x}" y="${m.t+ph+(j%2?44:22)}" text-anchor="${i===0?'start':'middle'}" font-size="14" fill="#1E2A44">${STN[i]}</text>`});
 S.forEach(se=>{const pts=se.d.map((g,x)=>[x,se.f(g)]).filter(p=>p[1]!=null).map(([x,v])=>`${X(x).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
   if(se.outline)h+=`<polyline points="${pts}" fill="none" stroke="#55607A" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"/>`;
   h+=`<polyline points="${pts}" fill="none" stroke="${se.col}" stroke-width="${se.outline?4:3}" stroke-linejoin="round" stroke-linecap="round" ${se.dash?`stroke-dasharray="${se.dash}"`:''}/>`});
 S.forEach((se,i)=>{for(let x=4+i*3;x<=100;x+=16){const v=se.f(se.d[x]);if(v!=null)h+=mk(se.mk,+X(x).toFixed(1),+Y(v).toFixed(1),se.col)}});
 h+=`<line x1="${X(s)}" x2="${X(s)}" y1="${m.t}" y2="${m.t+ph}" stroke="#1E2A44" stroke-width="1.5"/>`;
 S.forEach(se=>{const v=se.f(se.d[Math.round(s)]);if(v!=null)h+=mk(se.mk,+X(s).toFixed(1),+Y(v).toFixed(1),se.col,6.5)});
 el.innerHTML=h;
 document.getElementById(c.leg).innerHTML=S.map(se=>{const v=se.f(se.d[Math.round(s)]);return `<span><svg width="44" height="16" aria-hidden="true">${se.outline?'<line x1="2" y1="8" x2="42" y2="8" stroke="#55607A" stroke-width="6.5" stroke-linecap="round"/>':''}<line x1="2" y1="8" x2="42" y2="8" stroke="${se.col}" stroke-width="${se.outline?4:3}" stroke-linecap="round" ${se.dash?`stroke-dasharray="${se.dash}"`:''}/>${mk(se.mk,22,8,se.col)}</svg>${se.n} <b>${v==null?'—':c.unit?v.toFixed(v<1?2:1)+'%':c.dec?v.toFixed(1):Math.round(v)}</b></span>`}).join('');
 document.getElementById(c.mode)?.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===c.M)));
 const ch=document.getElementById(c.chips),L=c.list();ch.style.display=L?'flex':'none';
 if(L)ch.innerHTML=L.map(([k,n])=>`<button data-k="${k}" aria-pressed="${c.SEL[c.M].includes(k)}">${n}</button>`).join('');
 if(c===CH.C){document.getElementById('qdesc').innerHTML=TQ.map(([k,n])=>`<dt>${n}</dt><dd>${QD[k]}</dd>`).join('')}
 if(c===CH.A){document.getElementById('cdesc').innerHTML=c.M==='c'?c.SEL.c.map(k=>`<dt>${CMP.find(x=>x[0]===k)[1]}</dt><dd>${CDESC[k]||''}</dd>`).join(''):''}
 if(c===CH.B){const dl=document.getElementById('tdesc');
  dl.innerHTML=c.M==='p'?`<dt>${CMT.find(x=>x[0]===c.SEL.p[0])[1]}</dt><dd>${TD[c.SEL.p[0]]}</dd><dt>精製方法で変わる成分</dt><dd>このモデルで精製方法によって量が変わるのは、ここで選べる5つの成分です。円グラフに出る大きな成分は精製方法ではほとんど変わりません。</dd>`:c.SEL.t.map(k=>`<dt>${CMT.find(x=>x[0]===k)[1]}</dt><dd>${TD[k]}</dd>`).join('')}
}
['A','B'].forEach(id=>{const c=CH[id],err=document.getElementById(c.err);
 document.getElementById(c.mode).addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b){c.M=b.dataset.m;err.textContent='';drawLC(c)}});
 document.getElementById(c.chips).addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k;err.textContent='';
  if(c.M==='p'){c.SEL.p=[k];drawLC(c);return}
  const SEL=c.SEL[c.M];if(SEL.includes(k)){if(SEL.length===1){err.textContent='少なくとも1つは選んでください。';return}c.SEL[c.M]=SEL.filter(x=>x!==k)}else{if(SEL.length>=c.max){err.textContent='同時に表示できるのは5つまでです。';return}c.SEL[c.M]=[...SEL,k]}drawLC(c)});
 const el=document.getElementById(c.svg);
 const seek=e=>{const r=el.getBoundingClientRect(),vb=el.viewBox.baseVal.width,x=(e.clientX-r.left)*(vb/r.width);sEl.value=Math.round(Math.max(0,Math.min(100,(x-58)/(vb-72)*100)));update()};
 el.addEventListener('pointerdown',e=>{seek(e);el.setPointerCapture(e.pointerId)});
 el.addEventListener('pointermove',e=>{if(e.buttons)seek(e)});
 new ResizeObserver(()=>drawLC(c)).observe(el)});
{const c=CH.C,el=document.getElementById(c.svg);const seek=e=>{const r=el.getBoundingClientRect(),vb=el.viewBox.baseVal.width,x=(e.clientX-r.left)*(vb/r.width);sEl.value=Math.round(Math.max(0,Math.min(100,(x-58)/(vb-72)*100)));update()};el.addEventListener('pointerdown',e=>{seek(e);el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(e.buttons)seek(e)});new ResizeObserver(()=>drawLC(c)).observe(el)}
const ro3=new ResizeObserver(drawCompare);ro3.observe(document.getElementById('cmp2'));
stgEl.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b){sEl.value=SPOS[+b.dataset.i];update()}});
sEl.addEventListener('input',update);
const ro=new ResizeObserver(draw);ro.observe(box);
update();
}
