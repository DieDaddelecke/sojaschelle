const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const D='/home/user/sojaschelle/screenshots/';require('fs').mkdirSync(D,{recursive:true});
const pg=await b.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('http://localhost:8765/index.html');await pg.waitForTimeout(1500);await pg.screenshot({path:D+'1_titel.png'});
await pg.keyboard.press('Enter');await pg.waitForTimeout(1500);
for(const lv of [0,1,2]){
 await pg.evaluate(l=>{SJ.startLevel(l);SJ.G.state='play';SJ.P.inv=99999;SJ.P.lives=9;const L=SJ.LV;L.spawns.forEach(s=>{if(s.x<700)s.done=true});},lv);
 await pg.evaluate(()=>{const L=SJ.LV;const sp=L.spawns.filter(s=>!s.done).slice(0,3);sp.forEach((s,i)=>{s.x=SJ.P.x+150+i*40;});});
 await pg.keyboard.down('ArrowRight');await pg.waitForTimeout(1200);await pg.keyboard.up('ArrowRight');
 for(let i=0;i<6;i++){await pg.keyboard.press('KeyX');await pg.waitForTimeout(120);}
 await pg.screenshot({path:D+(2+lv*2)+'_level'+(lv+1)+'.png'});
 await pg.evaluate(()=>{const L=SJ.LV;L.arenas.forEach(a=>a.done=true);L.spawns.forEach(s=>s.done=true);SJ.EN.length=0;SJ.P.x=L.boss.x+5;SJ.P.y=0;SJ.G.cam=L.boss.lock-40;});
 await pg.waitForTimeout(7000+lv*1500);await pg.screenshot({path:D+(3+lv*2)+'_boss'+(lv+1)+'.png'});
}
console.log(errs);await b.close();})();
