const P=require('/root/.claude/skills/codixel/core/pixel.js');
const OUT='/home/user/sojaschelle/pixelart/';const PER=640;
const rng=P.rng(7);const REG=new Map();const R=(o)=>{const r=P.hueRamp(o.n||6,o);r.forEach((c,i)=>{if(!REG.has(c))REG.set(c,[r,i]);});return r;};
const HX=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const UNP=r=>r.map(c=>P.unpack(c).slice(0,3));
const band=(b,x,y,ramp,v)=>b.pset(x,y,ramp[P.band(P.clamp(v),ramp.length,x,y)]);

/* ---------- Himmel (statisch 320x160) ---------- */
const sky=new P.Buf(320,160);
{const rs=R({hue:205,sat:0.55,light:[0.52,0.84],shift:12,satDrop:0.2,n:5});for(let y=0;y<160;y++)for(let x=0;x<320;x++)band(sky,x,y,rs,0.15+0.85*(y/150));}
P.clouds(sky,{base:52,h:26,cols:UNP(R({hue:215,sat:0.2,light:[0.74,0.98],shift:30,n:4})),seed:5,amount:0.9,t:0,T:1});
P.clouds(sky,{base:24,h:12,cols:UNP(R({hue:215,sat:0.2,light:[0.78,0.98],shift:30,n:4})),seed:9,amount:0.7,t:0,T:1});

/* ---------- Ferne Ebene: Alpen + Wald, kachelbar 640 ---------- */
const far=new P.WBuf(PER,160);
const haze=P.col([150,180,215]);
const mt=P.tile((x)=>70+38*P.fbm(x*0.006,0.5,3,3)+22*Math.abs(Math.sin(x*0.011+1.3)),PER,80);
const rM=R({hue:222,sat:0.26,light:[0.42,0.68],shift:20,n:5}),rSnow=R({hue:215,sat:0.15,light:[0.82,0.97],n:3});
for(let x=0;x<PER;x++){const top=Math.round(160-mt(x,0)-18);for(let y=top;y<160;y++){
  const s=mt(x+1,0)-mt(x-1,0); // Hangneigung: links-lit
  const snow=y<top+10+6*P.fbm(x*0.1,y*0.1,2,4)&&top<70&&mt(x,0)>Math.max(mt(x-14,0),mt(x+14,0))-6;
  if(snow)band(far,x,y,rSnow,0.55+s*0.25);else band(far,x,y,rM,0.45+s*0.18-(y-top)/260);}}
// Hügel mit Wald
const hill=P.tile((x)=>34+8*Math.sin(x*0.02)+5*P.fbm(x*0.03,2,2,8),PER,60);
const rHill=R({hue:120,sat:0.28,light:[0.36,0.6],shift:30,n:4});
for(let x=0;x<PER;x++){const top=Math.round(160-hill(x,0)-26);for(let y=top;y<160;y++)band(far,x,y,rHill,0.6-(y-top)/90+(hill(x+1,0)-hill(x-1,0))*0.2);}
const rCon=R({hue:140,sat:0.3,light:[0.22,0.5],shift:40,n:5});
for(let i=0;i<46;i++){const x=Math.floor(rng()*PER);P.conifer(far,{x,base:Math.round(160-hill(x,0)-24+rng()*6),h:16+Math.floor(rng()*12),rx:4+rng()*2,cols:UNP(rCon),bark:[HX('#4a3a30'),HX('#5a4838')],seed:i+3,haze:0.35,hazeCol:[150,180,215]});}

/* ---------- Mittlere Ebene: Altstadt-Häuserzeile, kachelbar 640 ---------- */
const mid=new P.WBuf(PER,160);const GY=160;
const plasterHues=[[48,0.42],[18,0.38],[200,0.25],[95,0.25],[35,0.3],[0,0.28]];
const rRoof=R({hue:12,sat:0.5,light:[0.16,0.52],shift:35,n:6}),rRoof2=R({hue:220,sat:0.12,light:[0.16,0.45],n:6});
const rWood=R({hue:25,sat:0.45,light:[0.12,0.42],shift:30,n:5}),rGlass=R({hue:212,sat:0.35,light:[0.12,0.55],shift:30,n:5});
const rShut=R({hue:130,sat:0.38,light:[0.18,0.45],n:4}),rWhite=R({hue:45,sat:0.12,light:[0.7,0.95],n:3});
const rStone=R({hue:30,sat:0.1,light:[0.35,0.65],n:4});
const rBrick=R({hue:8,sat:0.45,light:[0.2,0.5],shift:30,n:5}),rMetal=R({hue:215,sat:0.08,light:[0.25,0.7],n:5});
const rLamp=R({hue:42,sat:0.75,light:[0.45,0.85],n:3}),rCurt=R({hue:40,sat:0.15,light:[0.65,0.92],n:3}),rCurtR=R({hue:355,sat:0.45,light:[0.3,0.55],n:3});
const rLeaf=R({hue:115,sat:0.5,light:[0.16,0.45],n:4});
// Schattierung: Farbe um Rampenstufen verschieben, Bruchteile per Dither
function shade(x,y,amt){const c=mid.get(x,y);if(!(c>>>24)||!amt)return;const e=REG.get(c);if(!e)return;const [r,i]=e;
  const s=Math.sign(amt)*(Math.floor(Math.abs(amt))+(P.bt(x,y)<Math.abs(amt)%1?1:0));mid.pset(x,y,r[Math.max(0,Math.min(r.length-1,i-s))]);}
function windowAt(b,x,y,w,h,o={}){
  const r=o.rng||Math.random;
  // Verdachung
  if(o.hood){for(let xx=x-2;xx<=x+w+1;xx++){b.pset(xx,y-3,o.rP[5]);b.pset(xx,y-2,o.rP[3]);}for(let xx=x-2;xx<=x+w+1;xx++)shade(xx,y-1,1);}
  // Läden mit Lamellen + Schlagschatten
  if(o.shutters){for(const sx of [x-4,x+w+1]){for(let yy=y-1;yy<=y+h;yy++)for(let xx=sx;xx<sx+3;xx++)b.pset(xx,yy,rShut[(yy-y)%2?1:(xx===sx?3:2)]);
      for(let yy=y;yy<=y+h+1;yy++)shade(sx+3,yy,1.5);}}
  // Rahmen
  for(let yy=y-1;yy<=y+h;yy++)for(let xx=x-1;xx<=x+w;xx++)b.pset(xx,yy,rWhite[(xx===x-1||yy===y-1)?2:1]);
  // Glas mit Reflexen, Laibungsschatten oben/links
  const lit=r()<0.05;
  for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){const d=(xx-x)+(yy-y)*0.7;const refl=(d%10)<2;
    let v=lit?0.5:0.22+0.35*(1-(yy-y)/h)+(refl?0.4:0);if(yy-y<2)v-=0.3;if(xx===x)v-=0.2;
    band(b,xx,yy,lit?rLamp:rGlass,v);}
  // Vorhänge
  if(o.curtain){const rc=r()<0.5?rCurt:rCurtR;for(let yy=y;yy<y+h-1;yy++){const k=Math.max(0,2-Math.floor((yy-y)/3));for(let i=0;i<=k;i++){b.pset(x+i,yy,rc[i===k?0:1]);b.pset(x+w-1-i,yy,rc[i===k?0:2]);}}}
  const mx=x+Math.floor(w/2);for(let yy=y;yy<y+h;yy++)b.pset(mx,yy,rWhite[1]);const my=y+Math.floor(h*0.4);for(let xx=x;xx<x+w;xx++)b.pset(xx,my,rWhite[1]);
  // Sims + Schlagschatten
  for(let xx=x-2;xx<=x+w+1;xx++){b.pset(xx,y+h+1,rWhite[2]);b.pset(xx,y+h+2,rStone[1]);shade(xx+1,y+h+3,1.5);shade(xx+1,y+h+4,0.5);}
  // Wasserspuren unter dem Sims
  if(!o.flowers)for(const sx of [x,x+w-1])if(r()<0.6){const L=3+Math.floor(r()*6);for(let k=0;k<L;k++)shade(sx,y+h+5+k,0.6*(1-k/L));}
  // Blumenkasten mit Geranien
  if(o.flowers){for(let xx=x-1;xx<=x+w;xx++){b.pset(xx,y+h,rWood[2]);b.pset(xx,y+h+1,rWood[1]);
      const lv=((xx*7+y)%3);b.pset(xx,y+h-1,lv?rLeaf[2]:rLeaf[1]);if(lv===1)b.pset(xx,y+h-2,(xx%2)?HX('#d83848'):HX('#f07090'));if(lv===2&&xx%2)b.pset(xx,y+h-2,HX('#f8a0b0'));
      if(xx%3===0){b.pset(xx,y+h+2,rLeaf[1]);b.pset(xx,y+h+3,rLeaf[0]);}}}
}
function doorAt(b,x,w,h,o={}){const top=GY-h;
  // Gewände
  for(let yy=top-2;yy<GY;yy++)for(const [xx,i] of [[x-2,3],[x-1,2],[x+w,1],[x+w+1,1]])b.pset(xx,yy,rStone[i]);
  for(let yy=top;yy<GY;yy++)for(let xx=x;xx<x+w;xx++){const arch=yy-top<w/2&&((yy-top-w/2)**2+(xx-x-(w-1)/2)**2>(w/2)**2);if(arch){b.pset(xx,yy,rStone[2]);continue;}
    const plank=(xx-x)%3===0;let v=plank?0.2:0.5;if(xx===x||yy-top<w/2+1)v-=0.25;band(b,xx,yy,rWood,v);}
  for(let yy=top+w/2+2;yy<GY-2;yy+=5)for(let xx=x+1;xx<x+w-1;xx++)b.pset(xx,yy,rWood[1]);
  b.pset(x+w-3,GY-h/2,rLamp[2]);b.pset(x+w-3,GY-h/2+1,rLamp[0]);
  // Stufe
  for(let xx=x-3;xx<=x+w+2;xx++){b.pset(xx,GY-2,rStone[3]);b.pset(xx,GY-1,rStone[1]);}
  // Laterne über der Tür
  if(o.lamp){const lx=x+w+4,ly=top-4;b.pset(lx-2,ly-3,rMetal[1]);b.pset(lx-1,ly-3,rMetal[1]);b.pset(lx,ly-3,rMetal[1]);b.pset(lx,ly-2,rMetal[1]);
    for(let yy=ly-1;yy<ly+4;yy++)for(let xx=lx-1;xx<=lx+1;xx++)b.pset(xx,yy,(xx===lx-1||xx===lx+1||yy===ly-1||yy===ly+3)?rMetal[0]:rLamp[yy<ly+1?2:1]);
    for(let yy=ly;yy<ly+6;yy++)shade(lx+2,yy+1,1);}
  // Blumentöpfe
  if(o.pots)for(const px of [x-6,x+w+3]){for(let yy=GY-6;yy<GY-2;yy++)for(let xx=px;xx<px+3;xx++)b.pset(xx,yy,rBrick[xx===px?3:2]);
    for(const [dx,dy,c] of [[0,-7,rLeaf[2]],[1,-8,rLeaf[3]],[2,-7,rLeaf[1]],[1,-7,rLeaf[2]],[-1,-7,rLeaf[1]],[3,-8,rLeaf[2]]])b.pset(px+dx,GY+dy,c);
    shade(px+3,GY-5,1);shade(px+3,GY-4,1);shade(px+3,GY-3,1);}
}
function pretzel(b,x,y){const m=['.XXX.XXX.','X...X...X','X..X.X..X','.XX...XX.','..X...X..','...XXX...'];
  m.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='X')b.pset(x+i,y+j,j<2?rWood[3]:rWood[2]);}));for(let i=0;i<9;i++)shade(x+i+1,y+7,0.5);}
function sign(b,x,y,text){ // Ausleger mit Schild
  for(let k=0;k<12;k++)b.pset(x+k,y,rMetal[k%2?1:2]);for(let k=0;k<4;k++)b.pset(x+k,y+1+(3-k)/1.5|0,rMetal[1]);
  for(let yy=y+2;yy<y+11;yy++)for(let xx=x+3;xx<x+14;xx++)b.pset(xx,yy,(yy===y+2||xx===x+3)?rWood[3]:rWood[2]);
  if(text==='brezn')pretzel(b,x+4,y+3);else{for(let yy=y+3;yy<y+10;yy++)for(let xx=x+5;xx<x+12;xx++){const mug=xx<x+10&&yy>y+3;b.pset(xx,yy,mug?(yy<y+5?rWhite[2]:rLamp[1]):rWood[2]);}b.pset(x+10,y+6,rLamp[0]);b.pset(x+11,y+6,rLamp[0]);b.pset(x+11,y+7,rLamp[0]);}
  for(let yy=y+3;yy<y+12;yy++)shade(x+14,yy,1.5);}
const HOUSES=[];
function house(x0,w,floors,kind,seed,opt={}){
  const r=P.rng(seed);const [hu,sa]=plasterHues[Math.floor(r()*plasterHues.length)];
  const rP=R({hue:hu,sat:sa,light:[0.3,0.9],shift:30,n:7});const roof=r()<0.75?rRoof:rRoof2;
  const fh=22,gh=28,H=gh+fh*(floors-1);const top=GY-H;
  HOUSES.push({x0,w,top,rP,back:!!opt.back});
  // Fassade: Licht von links oben, großflächige Fleckigkeit, Schmutz unten
  for(let y=top;y<GY;y++)for(let x=x0;x<x0+w;x++){let v=0.68-0.14*((y-top)/H)-0.06*((x-x0)/w)+(P.fbm(x*0.025,y*0.025,2,seed)-0.5)*0.06;
    const g=P.clamp((y-(GY-16))/16);v-=g*(0.12+0.2*P.fbm(x*0.15,y*0.3,2,seed+3));band(mid,x,y,rP,v);}
  // Lisenen an den Ecken
  if(kind!=='fachwerk'&&r()<0.7)for(let y=top;y<GY-5;y++){for(const [xx,a] of [[x0,-0.7],[x0+1,-0.5],[x0+2,0.4],[x0+w-3,-0.4],[x0+w-2,0.2],[x0+w-1,0.9]])shade(xx,y,a);}
  // abgeplatzter Putz mit Ziegeln
  for(let n=0;n<1+Math.floor(r()*2);n++){const px=x0+6+Math.floor(r()*(w-20)),py=top+8+Math.floor(r()*(H-30)),pw=6+Math.floor(r()*5),ph=4+Math.floor(r()*3);
    for(let y=py;y<py+ph;y++)for(let x=px;x<px+pw;x++){const e=((x-px-pw/2)/(pw/2))**2+((y-py-ph/2)/(ph/2))**2;if(e>1-0.25*P.noise(x,y,seed))continue;
      const mortar=(y-py)%2===0||((x+((y-py)>>1)*2)%4===0);mid.pset(x,y,mortar?rStone[2]:rBrick[1+((x+y)%3===0?1:0)]);}
    for(let x=px;x<px+pw;x++){shade(x,py,1);}}
  // Sockel
  for(let y=GY-6;y<GY;y++)for(let x=x0;x<x0+w;x++)band(mid,x,y,rStone,0.55-(y-GY+6)*0.07+(x===x0?0.2:0)+((x-x0)%9===0?-0.2:0));
  for(let x=x0;x<x0+w;x++){mid.pset(x,GY-7,rStone[3]);shade(x,GY-8,-0.5);}
  // Stockwerksgesims mit Schatten
  if(floors>1){const yc=GY-gh;for(let x=x0;x<x0+w;x++){mid.pset(x,yc-1,rP[6]);mid.pset(x,yc,rP[4]);mid.pset(x,yc+1,rP[2]);shade(x,yc+2,1.5);shade(x,yc+3,0.7);}}
  // Fachwerk
  if(kind==='fachwerk'){const beam=(x,y)=>{mid.pset(x,y,rWood[2]);mid.pset(x+1,y,rWood[1]);shade(x+2,y+1,1);};
    for(let f=1;f<floors;f++){const yb=GY-gh-fh*(f-1);for(let x=x0;x<x0+w;x++){mid.pset(x,yb,rWood[2]);mid.pset(x,yb+1,rWood[1]);mid.pset(x,yb-fh+1,rWood[2]);mid.pset(x,yb-fh+2,rWood[1]);shade(x,yb+2,1.2);shade(x,yb-fh+3,1);}
      const st=Math.round(w/4);for(let x=x0;x<x0+w;x+=st)for(let y=yb-fh+1;y<=yb;y++)beam(x,y);
      for(let k=0;k<w-st;k+=st){const xa=x0+k;for(let t=0;t<fh-3;t++){const xx=Math.round(xa+2+t*(st-3)/(fh-3));beam(xx,yb-t-1);}}}}
  // Fenster
  const nwin=Math.max(2,Math.floor((w-8)/18));const sp=w/nwin;const hood=r()<0.5,cur=r()<0.6;
  for(let f=1;f<floors;f++){const y=GY-gh-fh*f+7;for(let i=0;i<nwin;i++){const x=Math.round(x0+sp*i+sp/2-4);windowAt(mid,x,y,8,11,{shutters:kind!=='fachwerk'&&sp>=17,flowers:r()<0.4,hood:hood&&kind!=='fachwerk',curtain:cur&&r()<0.7,rP,rng:r});}}
  // Erdgeschoss
  const dl=r()<0.5;const dx=Math.round(x0+w*(dl?0.25:0.65)-6);doorAt(mid,dx,12,21,{lamp:r()<0.6,pots:r()<0.5});
  const sx=dl?dx+20:x0+8;if(w>60)windowAt(mid,sx,GY-24,Math.min(20,w-34),12,{rng:r,curtain:false});
  if(opt.sign)sign(mid,dl?x0+w-16:x0+2,GY-gh-12,opt.sign);
  // Dach
  let roofTop;
  if(kind==='giebel'||kind==='fachwerk'){const rh=Math.round(w*0.5);roofTop=top-rh;const cx=x0+w/2;
    for(let y=top-rh;y<top+2;y++){const k=(y-(top-rh))/rh;const hw=k*(w/2+3);
      for(let x=Math.floor(cx-hw);x<=Math.ceil(cx+hw);x++){const dEdge=hw-Math.abs(x-cx);
        if(y>=top){if(dEdge<4&&(x<x0||x>=x0+w))band(mid,x,y,roof,0.3);continue;}
        if(dEdge<4){const left=x<cx;const t=((y+Math.floor(Math.abs(x-cx)))%3===0);band(mid,x,y,roof,(left?0.72:0.32)-(t?0.18:0)-(dEdge<1?0.25:0));}
        else if(dEdge<5)band(mid,x,y,rWood,left=x<cx?0.5:0.2);
        else{let v=0.62-0.1*k+(P.fbm(x*0.05,y*0.05,2,seed+1)-0.5)*0.1;band(mid,x,y,rP,v);}}}
    // Schatten unter dem Ortgang
    for(let y=top-rh+4;y<top+4;y++){const k=(y-(top-rh))/rh;const hw=k*(w/2+3)-5;for(const s of [-1,1])for(let d=0;d<3;d++)shade(Math.round(cx+s*(hw-d)),y+1,d<2?1.5:0.6);}
    windowAt(mid,Math.round(cx-4),top-Math.round(rh*0.45),8,10,{rng:r,curtain:true});
  } else {const rh=Math.round(18+w*0.12);roofTop=top-rh;
    for(let y=top-rh;y<top+1;y++){const k=(y-(top-rh))/rh;const inset=Math.round((1-k)*rh*0.55);
      for(let x=x0-3+inset;x<x0+w+3-inset;x++){const row=((y-top)%3+3)%3;const seam=((x+(Math.floor((y-top)/3)%2)*2)%4)===0;
        let v=0.66+(row===0?0.16:row===2?-0.18:0)-(seam?0.12:0)-0.2*k+(P.fbm(x*0.1,y*0.2,2,seed+5)-0.5)*0.15;if(x<x0-3+inset+2)v+=0.15;if(x>x0+w-inset)v-=0.2;band(mid,x,y,roof,v);}}
    {const ins=Math.round(rh*0.55);for(let x=x0-2+ins;x<x0+w+2-ins;x++){mid.pset(x,top-rh,roof[2]);mid.pset(x,top-rh-1,roof[4]);}}
    // Gaube
    const gx=Math.round(x0+w/2-6),gy=top-rh+5;for(let y=gy;y<top-2;y++)for(let x=gx;x<gx+12;x++)band(mid,x,y,rP,0.6-(x-gx)*0.02);
    for(let x=gx-2;x<gx+14;x++){mid.pset(x,gy-1,roof[2]);mid.pset(x,gy-2,roof[4]);}for(let y=gy;y<top-2;y++)shade(gx+12,y,1.5);
    windowAt(mid,gx+3,gy+2,6,top-gy-6,{rng:r});}
  // Dachrinne + Fallrohr + Traufschatten
  if(kind==='traufe')for(let x=x0;x<x0+w;x++){mid.pset(x,top,rMetal[3]);mid.pset(x,top+1,rMetal[1]);for(let d=2;d<7;d++)shade(x,top+d,d<4?2:d<6?1:0.5);}
  const pipe=x0+w-4;for(let y=top+2;y<GY-1;y++){mid.pset(pipe,y,rMetal[3]);mid.pset(pipe+1,y,rMetal[1]);shade(pipe+2,y,1);if((y-top)%14===0){mid.pset(pipe-1,y,rMetal[0]);mid.pset(pipe+2,y,rMetal[0]);}}
  // Schornstein
  if(r()<0.75){const cxp=x0+Math.round(w*(0.25+r()*0.5)),cw=6;let cy=roofTop+6;
    for(let y=cy-10;y<cy+6;y++)for(let x=cxp;x<cxp+cw;x++){const mortar=(y%3===0)||((x+((y/3)|0)*2)%4===0);mid.pset(x,y,mortar?rBrick[0]:rBrick[x<cxp+2?3:x>cxp+cw-2?1:2]);}
    for(let x=cxp-1;x<=cxp+cw;x++){mid.pset(x,cy-11,rStone[3]);mid.pset(x,cy-10,rStone[1]);}
    for(let y=cy-9;y<cy+8;y++)for(let d=0;d<3;d++)shade(cxp+cw+d,y+d,1.2);
    HOUSES[HOUSES.length-1].chim=[cxp+cw/2,cy-12];}
  return H;
}
// Nachbearbeitung: zurückgesetzte Häuser, Seitenwände, Kontaktschatten
function depthPass(){
  HOUSES.forEach((h,i)=>{const prev=HOUSES[(i-1+HOUSES.length)%HOUSES.length],next=HOUSES[(i+1)%HOUSES.length];
    if(h.back){for(let y=0;y<GY;y++)for(let x=h.x0;x<h.x0+h.w;x++)shade(x,y,1);
      // Schlagschatten des vorderen linken Nachbarn (Licht von links oben)
      for(let y=Math.max(prev.top,0);y<GY;y++)for(let d=0;d<8;d++){if(y>prev.top+d)shade(h.x0+d,y,d<6?1.5:0.7);}
      // sichtbare (beleuchtete) Seitenwand des rechten Nachbarn ist im Schatten -> dunkle Kante
      for(let y=next.top;y<GY;y++){shade(h.x0+h.w-1,y,1.5);shade(h.x0+h.w-2,y,0.6);}}});
  for(let y=GY-10;y<GY;y++)for(let x=0;x<PER;x++)shade(x,y,0.15*(y-GY+10)/2.5);
}

function church(x0){const w=36,H=128,top=GY-H;const rP=R({hue:48,sat:0.3,light:[0.5,0.9],n:5});const rCu=R({hue:165,sat:0.35,light:[0.25,0.7],shift:30,n:6});
  for(let y=top+30;y<GY;y++)for(let x=x0;x<x0+w;x++){let v=0.66-0.1*((y-top)/H);if(x<x0+2)v+=0.15;if(x>x0+w-3)v-=0.3;band(mid,x,y,rP,v);}
  // Gesimse
  for(const yy of [top+30,top+66,top+100])for(let x=x0-1;x<=x0+w;x++){mid.pset(x,yy,rP[4]);mid.pset(x,yy+1,rP[1]);}
  // Uhr
  const cx=x0+w/2,cy=top+52;for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){const d=Math.hypot(x,y);if(d<=7.2)mid.pset(cx+x,cy+y,d>6?HX('#c8a030'):HX('#f4f0e0'));}
  for(let i=0;i<5;i++)mid.pset(cx,cy-i,HX('#202020'));for(let i=0;i<4;i++)mid.pset(cx+i,cy,HX('#202020'));
  // Schallfenster
  for(const xx of [x0+8,x0+w-14])windowAt(mid,xx,top+72,6,16,{});
  // Zwiebelhaube
  const oy=top+14;for(let y=oy-26;y<top+30;y++)for(let x=x0-4;x<x0+w+4;x++){
    const dy=y-oy,dx=x-cx;let rx;if(dy>=0)rx=w/2+3- dy*0.55;else{const t=-dy/26;rx=(w/2+3)*Math.sqrt(Math.max(0,1-t*t*1.2))*(1-0.5*t*t)+ (t>0.8?0:0);}
    if(dy>=0&&dy>16){rx=w/2-2;} if(Math.abs(dx)>rx||rx<=0)continue;
    const nx=dx/Math.max(1,rx),ny=dy<0?dy/26:0.3;band(mid,x,y,rCu,0.55-nx*0.45-ny*0.3);}
  for(let y=oy-38;y<oy-24;y++)mid.pset(cx,y,HX('#d8b040'));for(let x=-3;x<=3;x++)mid.pset(cx+x,oy-34,HX('#d8b040'));
  // Laterne
  for(let y=oy-30;y<oy-24;y++)for(let x=cx-2;x<=cx+2;x++)band(mid,x,y,rCu,0.6-(x-cx)*0.2);
  // Portal
  doorAt(mid,Math.round(cx-8),16,28);
}
function maibaum(x){const top=GY-140;for(let y=top;y<GY;y++){for(let k=-1;k<=1;k++){const blue=((y+ (x+k)*1.5)%10)<5;mid.pset(x+k,y,blue?(k===1?HX('#1f4c9a'):HX('#2f6cc8')):(k===1?HX('#c8ccd8'):HX('#f2f4fa')));}}
  // Kranz + Zunftzeichen
  for(let x2=-6;x2<=6;x2++){mid.pset(x+x2,top+14,HX('#2e7a2e'));mid.pset(x+x2,top+15,HX('#1e5a1e'));}
  for(let i=0;i<4;i++){const yy=top+40+i*24,side=i%2?1:-1;for(let k=2;k<9;k++)mid.pset(x+side*k,yy,HX('#5a4030'));for(let yy2=yy+1;yy2<yy+8;yy2++)for(let k=4;k<9;k++)band(mid,x+side*k,yy2,rWhite,0.6-(k-4)*0.1);}
  for(let x2=-1;x2<=1;x2++){mid.pset(x+x2,top-1,HX('#2e7a2e'));mid.pset(x+x2,top-2,HX('#2e7a2e'));}mid.pset(x,top-3,HX('#2e7a2e'));
}
// Zeile füllen
let x=0;const plan=[];const kinds=['giebel','traufe','fachwerk','traufe','giebel','fachwerk','traufe'];let s=11,k=0;
while(x<PER){let w=60+Math.floor(rng()*36);if(k===3){plan.push({t:'church',x,w:44});x+=44;k++;continue;}
  if(PER-x<110)w=PER-x;plan.push({t:'house',x,w,f:2+Math.floor(rng()*1.8),kind:kinds[k%kinds.length],seed:s++,back:k%3===1,sign:k===2?'brezn':k===5?'bier':null});x+=w;k++;}
for(const p of plan){if(p.t==='house')house(p.x,p.w,p.f,p.kind,p.seed,{back:p.back,sign:p.sign});else church(p.x+4);}
depthPass();

function bunting(xa,ya,xb,yb){const n=Math.abs(xb-xa);for(let i=0;i<=n;i++){const t=i/n,x=Math.round(xa+(xb-xa)*t),y=Math.round(ya+(yb-ya)*t+14*4*t*(1-t));mid.pset(x,y,rMetal[1]);
  if(i%6===1){const c=((i/6)|0)%2?HX('#2f6cc8'):HX('#f2f4fa'),c2=((i/6)|0)%2?HX('#1f4c9a'):HX('#c8ccd8');for(let j=1;j<=4;j++)for(let k=0;k<=4-j;k++){mid.pset(x+k,y+j,k===4-j?c2:c);}}}}
const hs=HOUSES;for(let i=0;i<hs.length-1;i++){const a=hs[i],b=hs[i+1];if(b.x0-(a.x0+a.w)<60&&i%2===0)bunting(a.x0+a.w-8,a.top+6,b.x0+10,b.top+6);}
// dünne, durchscheinende Rauchfahnen, nach rechts oben verweht
for(const h of hs)if(h.chim){const [cx,cy]=h.chim;for(let i=0;i<22;i++){const t=i/22;const x=cx+Math.round(t*t*16+Math.sin(i*0.7)*1.2),y=cy-1-i;const rr=0.6+t*2.2;const a=0.55*(1-t);
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){if(dx*dx+dy*dy>rr*rr)continue;const px=x+dx,py=y+dy;const c=mid.get(px,py);const base=c>>>24?P.unpack(c).slice(0,3):[150,180,210];
    if(!(c>>>24)){if(P.bt(px,py)<a*0.9)mid.pset(px,py,P.mix([200,212,228],[240,242,248],1-t));continue;}mid.pset(px,py,P.mix(base,[235,238,245],a));}}}

maibaum(plan[1].x+plan[1].w-2);

P.save(sky,OUT+'l1_sky.png');P.save(far,OUT+'l1_far.png');P.save(mid,OUT+'l1_mid.png');
// Vorschau: Spielbild 320x180 bei cam=0 und cam=320, mit Boden + Habeck
const ground=P.load('/home/user/sojaschelle/assets/ground.png'),hab=P.load('/home/user/sojaschelle/assets/habeck.png');
function frame(cam){const f=new P.Buf(320,180);for(let y=0;y<160;y++)for(let x=0;x<320;x++)f.px[y*320+x]=sky.px[y*320+x];
  P.wrapBlit(f,far,Math.round(cam*0.2));P.wrapBlit(f,mid,Math.round(cam*0.55));
  for(let y=160;y<180;y++)for(let x=0;x<320;x++){const gx=32+((x+cam)%32),gy=(y-160)%32;f.px[y*320+x]=ground.px[gy*ground.w+gx];}
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){const c=hab.px[y*hab.w+x];if(c>>>24)f.px[(y+98)*320+x+100]=c;}
  return f;}
const old=P.load('/home/user/sojaschelle/screenshots/2_level1.png');
const oldc=P.resize(P.crop(old,80,52,800,450),320,180);
P.save(P.sheet([{buf:frame(0),label:'neu cam 0',scale:3},{buf:frame(700),label:'neu cam 700',scale:3},{buf:oldc,label:'alt',scale:3}],{cols:1}),OUT+'l1_preview.png');
console.log('ok');
P.save(P.sheet([{buf:P.crop(frame(0),0,20,200,140),label:'zoom',scale:5}],{}),OUT+'l1_zoom.png');
