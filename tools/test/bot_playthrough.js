const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const D='/tmp/claude-0/s/057038259314/scratchpad/shots/';
const pg=await b.newPage({viewport:{width:960,height:560}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('http://localhost:8765/index.html');await pg.waitForTimeout(1200);
await pg.keyboard.press('Enter');await pg.waitForTimeout(1000);await pg.keyboard.press('Enter');await pg.waitForTimeout(300);
await pg.evaluate(()=>{SJ.P.lives=99;});
// simple bot: inject key states each frame via page script
await pg.evaluate(()=>{window.BOT=setInterval(()=>{const G=SJ.G,P=SJ.P;if(G.state!=='play'){if(['clear','intro'].includes(G.state))dispatchEvent(new KeyboardEvent('keydown',{code:'Enter'})),dispatchEvent(new KeyboardEvent('keyup',{code:'Enter'}));return;}
 P.lives=99;let tgt=null,d=1e9;for(const e of SJ.EN){if(e.killed)continue;const dd=Math.abs(e.x-P.x);if(dd<d){d=dd;tgt=e;}}if(G.boss&&!G.boss.hidden&&G.boss.state!=='defeat'){const dd=Math.abs(G.boss.x-P.x);if(dd<d){d=dd;tgt=G.boss;}}
 const k=(c,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:c}));
 const dy=tgt?tgt.y-P.y:0;if(tgt&&d<90&&dy>20&&P.onGround){k('KeyS',1);k('Space',1);setTimeout(()=>{k('Space',0);k('KeyS',0);},60);}
 if(tgt&&d<220&&Math.abs(dy)<24){const dir=tgt.x>P.x?1:-1;if(d>26){k(dir>0?'ArrowRight':'ArrowLeft',1);k(dir>0?'ArrowLeft':'ArrowRight',0);}else{k('ArrowRight',0);k('ArrowLeft',0);if(P.face!==dir){k(dir>0?'ArrowRight':'ArrowLeft',1);}}if(d<=34){k('KeyX',1);setTimeout(()=>k('KeyX',0),30);}}
 else{k('ArrowLeft',0);k('ArrowRight',1);if(P.onGround&&Math.random()<0.08){k('Space',1);setTimeout(()=>k('Space',0),250);}}
},50);});
let lastLv=-1;
for(let i=0;i<900;i++){await pg.waitForTimeout(1000);const s=await pg.evaluate(()=>({st:SJ.G.state,lv:SJ.G.lvl,x:Math.round(SJ.P.x),w:SJ.LV.w,hp:SJ.P.hp,sc:SJ.G.score,boss:SJ.G.boss&&SJ.G.boss.hp,en:SJ.EN.length}));
 if(i%20===0)console.log(i,JSON.stringify(s));if(s.boss!=null&&i%40===0)await pg.screenshot({path:D+'bot'+i+'.png'});
 if(s.st==='win'||s.st==='entry'||s.st==='scores'||s.st==='over'){console.log('END',JSON.stringify(s));break;}}
console.log(errs);await b.close();})();
