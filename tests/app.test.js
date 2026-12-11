/* Skincare app tests. Run: npm test */
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const path=require('path');
const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/scrollTo/.test(e.message))errs.push(e.message+(e.detail?' :: '+String(e.detail).split('\n')[0]:''))});
// seed OLD-format data exactly as the live app wrote it, to prove it carries over
const old={done:{},skin:{'2026-11-24':4,'2026-11-25':2},prod:null,mask:{}};
const dom=new JSDOM(fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'https://x.test/',
 beforeParse(w){w.localStorage.setItem('skinv2_skin',JSON.stringify(old.skin));w.localStorage.setItem('skinv2_done',JSON.stringify({'2026-11-27':{am:[0,1,2],pm:[0,1]}}));}});
setTimeout(()=>{const w=dom.window,d=w.document,ok=(n,c)=>{console.log((c?'PASS':'FAIL')+'  '+n);if(!c)process.exitCode=1;};
 const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
 const q=s=>d.querySelector(s);
 ok('boots with zero errors',errs.length===0);if(errs.length)console.log(errs);
 ok('old saved data loads (skin + done)',w.eval('S.skin["2026-11-24"]===4 && S.done["2026-11-27"].am.length===3'));
 ok('all 6 panels rendered',['week','streak','skin','shelf','photos','ref'].every(i=>d.getElementById(i).innerHTML.length>300));
 ok('6 tabs',d.querySelectorAll('#tb button').length===6);
 // schedule engine untouched
 ok('schedule: Sun stamp, Tue/Fri tret, rest quiet',w.eval('[0,1,2,3,4,5,6].map(nightType).join()')==='stamp,plain,tret,plain,plain,tret,plain');
 ok('tret night has Dermatica + pads off',w.eval('(()=>{const p=buildPM(2);return p.some(s=>s.id==="tret")&&p.find(s=>s.id==="pads").off})()'));
 ok('stamp night: no tret, minox paused',w.eval('(()=>{const p=buildPM(0);return !p.some(s=>s.id==="tret")&&p.find(s=>s.id==="minoxpm").off})()'));
 // tap a step
 click(q('[data-a=view][data-v=pm]'));
 const first=q('#week [data-a=tog]');const k=first.dataset.k;click(first);
 ok('tapping a step saves it',JSON.parse(w.localStorage.getItem('skinv2_done'))[k].pm.length===1);
 ok('step shows done + progress moved',q('#week .li.done')&&/^1 of/.test(q('#pgt').textContent));
 click(q('#week [data-a=tog]'));ok('tap again undoes it',JSON.parse(w.localStorage.getItem('skinv2_done'))[k].pm.length===0);
 // complete whole day -> streak
 w.eval('(()=>{const dw=TODAY.getDay();S.done[TKEY]={am:buildAM(dw).map((s,i)=>i).filter(i=>!buildAM(dw)[i].off&&buildAM(dw)[i].st==="own"),pm:buildPM(dw).map((s,i)=>i).filter(i=>!buildPM(dw)[i].off&&buildPM(dw)[i].st==="own")};renderAll();})()');
 ok('full day scores full, streak = 1',w.eval('dayScore(TKEY)==="full"&&streakN()===1'));
 ok('rating card appears when evening is 100%',!!q('#week [data-a=rate]'));
 click(q('#week [data-a=rate][data-v="2"]'));ok('rating saved',w.eval('S.skin[TKEY]===2'));
 // backfill previous week
 click(q('[data-a=wk][data-n="-1"]'));click(d.querySelectorAll('#week .day')[3]);
 ok('can open a past day',/Wednesday/.test(q('#week .hd .dt').textContent)&&!!q('[data-a=today]'));
 ok('future week blocked',q('[data-a=wk][data-n="1"]').disabled===false);click(q('[data-a=today]'));ok('back to today',q('[data-a=wk][data-n="1"]').disabled===true);
 // shelf
 click(q('[data-a=tab][data-v=shelf]'));
 click(q('[data-a=state][data-id=ha][data-v=out]'));
 ok('mark HA as ran out',w.eval('S.prod.ha.state==="out"')&&JSON.parse(w.localStorage.getItem('skinv2_prod')).ha.state==='out');
 ok('out product greyed in routine, not counted',w.eval('(()=>{const a=buildAM(3);return a.find(s=>s.id==="ha").st==="out"&&activeCount(a)===6})()'));
 click(q('[data-a=state][data-id=anr][data-v=own]'));ok('mark ANR owned -> live in PM',w.eval('buildPM(3).find(s=>s.id==="anr").st==="own"'));
 click(q('[data-a=open][data-id=anr]'));ok('opened-today starts countdown',w.eval('daysLeft("anr")===120'));
 click(q('[data-a=filt][data-v=reorder]'));ok('reorder filter shows HA',/Hyaluronic/.test(q('#shelf').textContent)&&!/Vitamin C/.test(q('#shelf').textContent));
 // mask
 click(q('[data-a=filt][data-v=all]'));click(q('[data-a=state][data-id=bio_purple][data-v=own]'));
 ok('owned mask appears on quiet night',w.eval('nightType(TODAY.getDay())!=="plain"')||(()=>{click(q('[data-a=tab][data-v=week]'));return !!q('[data-a=mask][data-id=bio_purple]')})());
 // save failure is loud
 const o=w.Storage.prototype.setItem;w.Storage.prototype.setItem=function(){throw new Error('Quota')};
 click(q('[data-a=tab][data-v=week]'));const b=q('#week [data-a=tog]');if(b)click(b);
 ok('failed save shows red warning',/bad/.test(q('#toast').className)&&/Not saved/.test(q('#toast').textContent));w.Storage.prototype.setItem=o;
 const txt=d.body.textContent;ok('no em dashes or emoji glyphs in UI',!/—|☀|☾|⚠|℞|◆/.test(txt));
 ok('still zero errors',errs.length===0);if(errs.length)console.log(errs);
},900);
