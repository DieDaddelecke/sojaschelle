const P=require('/root/.claude/skills/codixel/core/pixel.js');
const OUT='/home/user/sojaschelle/pixelart/';
const L=(()=>{const v=[-1,-1,1.3],m=Math.hypot(...v);return v.map(a=>a/m);})();
// generic: mask fn, height fn (for normals) or value fn, ramp
function render(w,h,{inside,height,value,ramp,lo=0.08,hi=0.95,post,raw}){
  const b=new P.Buf(w,h);const n=ramp.length;
  const vals=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!inside(x+.5,y+.5))continue;let v;
    if(value)v=value(x+.5,y+.5);else{const e=0.5,hx=(height(x+.5+e,y+.5)-height(x+.5-e,y+.5)),hy=(height(x+.5,y+.5+e)-height(x+.5,y+.5-e));
      const nn=[-hx,-hy,1],m=Math.hypot(...nn);v=(nn[0]*L[0]+nn[1]*L[1]+nn[2]*L[2])/m;}
    vals.push([x,y,v]);}
  for(const [x,y,v] of vals){const t=Math.max(0,Math.min(1,(v-lo)/(hi-lo)));b.pset(x,y,ramp[P.band(t,n,x,y)]);}
  if(post)post(b);
  return raw?b:P.smoothEdge(b);
}
const ell=(cx,cy,rx,ry)=>(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
const dome=(cx,cy,rx,ry,k=1)=>(x,y)=>{const d=1-((x-cx)/rx)**2-((y-cy)/ry)**2;return d>0?k*Math.sqrt(d)*Math.min(rx,ry):0;};
const R=(o)=>P.hueRamp(o.n||6,o);
const C=(r,i)=>r[Math.max(0,Math.min(r.length-1,i))];
const finish=(b,ramp,li=2,sh=0)=>P.selout(b,ramp[li],ramp[sh]);

// --- Bratwurst 16x6, leicht gebogen, Grillstreifen
const rW=R({hue:12,sat:0.62,light:[0.14,0.56],shift:40,n:6});
const curve=x=>3.6-1.6*(1-Math.pow((x-8)/8,2)); // center line y
const wurst=render(16,7,{inside:(x,y)=>{const r=x<2?Math.sqrt(Math.max(0,4-(2-x)**2))/2*2.7: x>14?Math.sqrt(Math.max(0,4-(x-14)**2))/2*2.7:2.7;return Math.abs(y-curve(x))<=r*1.05;},
  height:(x,y)=>{const d=1-((y-curve(x))/2.8)**2;const ex=x<2?1-((2-x)/2.2)**2:x>14?1-((x-14)/2.2)**2:1;return Math.max(0,d*ex)**0.5*3;},ramp:rW,lo:-0.1,hi:0.95,
  post:b=>{for(const sx of [4,8,12]){for(let k=0;k<3;k++){const x=sx+1-k,y=Math.round(curve(sx))-1+k;const c=b.get(x,y);if(c>>>24){const i=rW.indexOf(c);b.pset(x,y,rW[i>=3?1:0]);}}}}});
// --- Schnitzel 16x10 flach, Panade, Zitronenscheibe? nein (nicht gefragt)
const rS=R({hue:36,sat:0.6,light:[0.22,0.7],n:6});
const sch=(x,y)=>{const a=Math.atan2(y-5,x-8);const r=1+0.08*Math.sin(a*3+1)+0.05*Math.sin(a*5);return ((x-8)/7.6)**2+((y-5)/4.3)**2<=r*r;};
const schnitzel=render(16,10,{inside:sch,value:(x,y)=>{let e=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!sch(x+dx*1.2,y+dy*1.2))e++;
  const bump=(P.fbm(x*0.6,y*0.6,2,7)-0.5)*1.4;const base=0.62-0.25*((y)/10)+bump*0.45;return e?(sch(x-1.3,y-1.3)?base-0.35:base+0.15):base;},ramp:rS,lo:0,hi:0.9});
// --- Klopapierrolle 10x11 (Zylinder liegend? stehend)
const rT=R({hue:215,sat:0.12,light:[0.38,0.97],shift:40,n:5});
const tp=render(10,11,{inside:(x,y)=>x>=1&&x<=9&&((y>=2.2&&y<=9)||ell(5,2.2,4,1.8)(x,y)||ell(5,9,4,1.8)(x,y)),
  value:(x,y)=>{if(ell(5,2.2,4,1.8)(x,y))return ell(5,2.4,1.6,0.9)(x,y)?0.02:0.97;const t=(x-1)/8;return 0.9-0.75*t+(Math.abs(y-6)<0.6?-0.08:0);},ramp:rT,lo:0,hi:1,
  post:b=>{const brown=P.col(P.hsl(30,0.45,0.45)),dk=P.col(P.hsl(30,0.35,0.22));for(const [x,y] of [[3,2],[7,2],[4,1],[5,1],[6,1]])b.pset(x,y,brown);for(const [x,y] of [[4,2],[5,2],[6,2],[5,3]])b.pset(x,y,dk);for(let y=4;y<9;y++)b.pset(5,y,P.col(rT[Math.min(4,1+(y%2))]));}});
// --- Ökopunkt-Münze 9x9 grün mit Blatt, 4 Drehframes
const rC=R({hue:120,sat:0.6,light:[0.14,0.66],n:6});
function coin(sx){const rx=Math.max(1.3,4.2*sx);return render(9,9,{inside:ell(4.5,4.5,Math.max(0.6,rx),4.2),value:(x,y)=>{
  const d=Math.hypot((x-4.5)/Math.max(0.6,rx),(y-4.5)/4.2);const rim=d>0.72;const lit=(-(x-4.5)/Math.max(1,rx)-(y-4.5)/4.2)*0.5;
  if(rim)return 0.55+lit*0.8;
  // Blatt in der Mitte (nur bei breiter Ansicht)
  if(sx>0.55){const u=(x-4.5)/sx-(y-4.5)*0.35,v=y-4.5;const leaf=(u/1.7)**2+(v/2.7)**2<=1;if(leaf)return Math.abs(u)<0.45?0.6:0.88;}
  return 0.32-lit*0.4;},ramp:rC,lo:0,hi:1,raw:sx<0.5});}
const coins=[1,0.66,0.3,0.66].map(coin);
// --- Bio-Apfel 10x11
const rA=R({hue:356,sat:0.78,light:[0.2,0.68],shift:45,n:6});const rL=R({hue:110,sat:0.6,light:[0.2,0.55],n:4});
const apfel=render(11,12,{inside:(x,y)=>ell(3.9,7,3.6,4.3)(x,y)||ell(7.1,7,3.6,4.3)(x,y),height:(x,y)=>Math.max(dome(3.9,7,3.7,4.4)(x,y),dome(7.1,7,3.7,4.4)(x,y))*1.3,ramp:rA,lo:-0.25,hi:0.92,
  post:b=>{const st=P.col(P.hsl(28,0.5,0.25));b.pset(5,1,st);b.pset(5,2,st);b.pset(6,0,st);
    b.pset(6,2,rL[2]);b.pset(7,1,rL[3]);b.pset(8,1,rL[2]);b.pset(7,2,rL[1]);b.pset(8,2,rL[1]);b.pset(9,1,rL[1]);}});
// --- Tofuburger 13x11
const rB=R({hue:32,sat:0.62,light:[0.2,0.7],n:6});const rG=R({hue:100,sat:0.62,light:[0.22,0.6],n:4});const rTo=R({hue:45,sat:0.4,light:[0.45,0.9],n:4});
const burger=(()=>{const b=new P.Buf(13,11);
  const top=render(13,6,{inside:(x,y)=>ell(6.5,5.6,6.3,5.2)(x,y)&&y<6,height:dome(6.5,5.6,6.4,5.3),ramp:rB,lo:-0.1,hi:1});
  for(let y=0;y<6;y++)for(let x=0;x<13;x++){const c=top.get(x,y);if(c)b.pset(x,y,c);}
  // Sesam
  for(const [x,y] of [[4,2],[7,1],[9,3],[5,4]])b.pset(x,y,P.col(P.hsl(48,0.5,0.9)));
  // Salat gewellt
  for(let x=0;x<13;x++){b.pset(x,6,rG[(x%3===0)?3:2]);if(x%2===0)b.pset(x,7,rG[1]);}
  // Tofu
  for(let x=1;x<12;x++){b.pset(x,7,x%2===0?rG[1]:rTo[2]);b.pset(x,8,rTo[x<4?2:1]);}
  b.pset(3,7,rTo[3]);b.pset(4,7,rTo[3]);
  // Unterseite
  for(let x=1;x<12;x++){b.pset(x,9,rB[x<4?3:2]);b.pset(x,10,rB[1]);}
  return b;})();
// --- Jutebeutel 11x14 flach (Stoff), Henkel, grüner Aufdruck
const rJ=R({hue:40,sat:0.32,light:[0.3,0.82],n:6});const rP=R({hue:120,sat:0.55,light:[0.22,0.5],n:3});
const jute=(()=>{const bag=render(11,10,{inside:(x,y)=>x>=0.6&&x<=10.4&&y>=0&&y<=9.6&&!(y>8.8&&(x<1.4||x>9.6)),
   value:(x,y)=>0.72-0.35*(x/11)-0.1*(y/10)+(Math.abs(x-3.5)<0.6&&y>2?-0.18:0)+(y<1.2?0.12:0),ramp:rJ,lo:0,hi:1});
  const b=new P.Buf(11,14);
  // Henkel
  const hd=rJ[1];for(const [x,y] of [[2,3],[2,2],[3,1],[4,0],[6,0],[7,1],[8,2],[8,3],[5,0]])b.pset(x,y,hd);
  for(let y=0;y<10;y++)for(let x=0;x<11;x++){const c=bag.get(x,y);if(c)b.pset(x,y+4,c);}
  // Blatt-Aufdruck
  for(const [x,y,i] of [[5,7,1],[6,7,2],[4,8,1],[5,8,2],[6,8,1],[5,9,1],[4,10,0],[5,10,0]])b.pset(x,y,rP[i]);
  return b;})();

const items={wurst:[wurst,rW],schnitzel:[schnitzel,rS],tp:[tp,rT],apfel:[apfel,rA],tofu:[burger,rB],jute:[jute,rJ]};
const fin={};for(const k in items){const [b,r]=items[k];fin[k]=finish(b,r,1,0);}
fin.coin=coins.map(c=>finish(c,rC,1,0));
for(const k in fin){if(Array.isArray(fin[k]))continue;const e=P.edgeCheck(fin[k]);console.log(k,fin[k].w+'x'+fin[k].h,'nubs',e.nubs.length,'strips',e.strips.length,'holes',e.holes.length,'top',P.colorCount(fin[k]).slice(0,2).map(c=>c.share.toFixed(2)).join(','));}
// Szene: auf Kopfsteinpflaster-Ausschnitt in 1x und 6x
const list=[...Object.keys(items).map(k=>({buf:fin[k],label:k})),...fin.coin.map((c,i)=>({buf:c,label:'coin'+i}))];
const big=P.sheet(list,{scale:6,cols:5});
// 1x Reihe auf Spielhintergrund-Farbe
const row=new P.Buf(160,24);row.clear('#6a7890');let x=4;for(const it of list){for(let yy=0;yy<it.buf.h;yy++)for(let xx=0;xx<it.buf.w;xx++){const c=it.buf.get(xx,yy);if(c>>>24)row.pset(x+xx,20-it.buf.h+yy,c);}x+=it.buf.w+4;}
P.save(P.sheet([{buf:big,label:'',scale:1},{buf:row,label:'1x (x3)',scale:3}],{cols:1}),OUT+'items_preview.png');
require('fs').writeFileSync('/tmp/claude-0/s/057038259314/scratchpad/items_fin.json',JSON.stringify(Object.fromEntries(Object.entries(fin).map(([k,v])=>[k,Array.isArray(v)?v.map(b=>({w:b.w,h:b.h,px:[...b.px]})):{w:v.w,h:v.h,px:[...v.px]}]))));
