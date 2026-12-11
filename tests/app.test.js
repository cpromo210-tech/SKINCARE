/* Skincare app tests. Run: npm test */
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const path=require('path');
const HTML=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const FIX=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','sample-routine.json'),'utf8'));
const ok=(n,c)=>{console.log((c?'PASS':'FAIL')+'  '+n);if(!c)process.exitCode=1;};

// Boot the app in jsdom with whatever saved data a phone would have.
function boot(seed){return new Promise(res=>{
  const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/scrollTo|navigation/.test(e.message))errs.push(e.message+(e.detail?' :: '+String(e.detail).split('\n')[0]:''))});
  const dom=new JSDOM(HTML,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'https://x.test/',
    beforeParse(w){Object.entries(seed||{}).forEach(([k,v])=>w.localStorage.setItem('skinv2_'+k,JSON.stringify(v)));w.HTMLAnchorElement.prototype.click=function(){w.__downloads=(w.__downloads||0)+1;};w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{};}});
  const w=dom.window,d=w.document;
  setTimeout(()=>res({w,d,errs,q:s=>d.querySelector(s),qa:s=>[...d.querySelectorAll(s)],
    click:el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true})),
    type:(el,v)=>{el.value=v;el.dispatchEvent(new w.Event('input',{bubbles:true}));},
    saved:k=>JSON.parse(w.localStorage.getItem('skinv2_'+k))}),300);
});}

(async()=>{
/* ── 1. The owner's phone: old data, no routine yet ── */
// seed OLD-format data exactly as the live app wrote it: done steps are positions (numbers), no routine key.
const OLD={skin:{'2026-11-24':4,'2026-11-25':2},done:{'2026-11-27':{am:[0,1,2],pm:[0,1]}},prod:{ha:{state:'own',opened:null},pads:{state:'out',opened:null},mask1:{state:'want',opened:null}},mask:{}};
let A=await boot(OLD);let {w,d,q,qa,click,saved}=A;
ok('boots with zero errors (old data, no routine)',A.errs.length===0);if(A.errs.length)console.log(A.errs);
ok('no routine ships in the code',w.eval('R===null')&&!/Dermatica|Biodance|Tirtir|Medicube|Rejuran|Naturium|Isntree|Astura|DRMTLGY/.test(HTML));
ok('old data shows the welcome back screen, not a fresh interview',q('#ov.on')&&/history is safe/.test(q('#ov').textContent));
ok('old data untouched before the routine loads',saved('done')['2026-11-27'].am.join()==='0,1,2'&&saved('skin')['2026-11-24']===4&&saved('prod').pads.state==='out');
w.readFile(JSON.parse(JSON.stringify(FIX)));
ok('loading the routine file closes the welcome screen',!q('#ov.on')&&w.eval('R.products.length')===12);
ok('routine saved under skinv2_routine',saved('routine').products.length===12);
ok('old done steps convert to product ids',(()=>{const x=saved('done')['2026-11-27'];return x.am.join()==='wash,vitc,ha'&&x.pm.join()==='wash,pads';})());
ok('old skin log and product states carry over',w.eval('S.skin["2026-11-24"]===4')&&w.eval('S.prod.pads.state')==='out'&&w.eval('S.prod.ha.state')==='own');
ok('products missing from old prod default to owned',w.eval('S.prod.ret.state')==='own');
ok('old day still scores after conversion',w.eval('dayScore("2026-11-27")')==='none'||w.eval('dayScore("2026-11-27")')==='part');
ok('all 6 panels rendered',['week','streak','skin','shelf','photos','ref'].every(i=>d.getElementById(i).innerHTML.length>300));
ok('6 tabs',qa('#tb button').length===6);
// schedule engine
ok('schedule: Sun needle, Tue/Fri retinoid, rest quiet',w.eval('[0,1,2,3,4,5,6].map(nightType).join()')==='needle,quiet,retinoid,quiet,quiet,retinoid,quiet');
ok('day strip uses the product tags',w.eval('dayLabel(0)')==='Stamp'&&w.eval('dayLabel(2)')==='Tret');
ok('retinoid night has the retinoid and no pads',w.eval('(()=>{const p=buildPM(2);return p.some(s=>s.id==="ret"&&!s.off)&&!p.some(s=>s.id==="pads")})()'));
ok('needle night: minoxidil paused with a reason',w.eval('(()=>{const s=buildPM(0).find(s=>s.id==="mxp");return s.off&&/microneedling/.test(s.note)})()'));
ok('morning after needling: minoxidil paused',w.eval('buildAM(1).find(s=>s.id==="mxa").off')&&!w.eval('buildAM(2).find(s=>s.id==="mxa").off'));
// override: the user can keep a skipped step for one day
w.eval('(()=>{tab="week";view="pm";wkOffset=0;selDate=new Date(TODAY);selDate.setDate(TODAY.getDate()-TODAY.getDay());renderWeek();})()');
const sunK=w.eval('key(selDate)');
ok('skipped step offers "Use it anyway"',!!q('#week [data-a=keep][data-id=mxp]')&&!q('#week [data-a=tog][data-id=mxp]'));
click(q('#week [data-a=keep][data-id=mxp]'));
ok('keeping it turns the step back on for that day only',!!q('#week [data-a=tog][data-id=mxp]')&&saved('ovr')[sunK].pm.join()==='mxp'&&w.eval('buildPM(0).find(s=>s.id==="mxp").off'));
ok('kept step is marked as your call, with the dermatologist line',/Your call/.test(q('#week').textContent)&&/dermatologist/.test(q('#week').textContent));
click(q('#week [data-a=tog][data-id=mxp]'));ok('kept step can be tapped and counts',saved('done')[sunK].pm.includes('mxp'));
click(q('#week [data-a=keep][data-id=mxp]'));
ok('skip it after all removes the keep and the tap',!saved('ovr')[sunK].pm.length&&!saved('done')[sunK].pm.includes('mxp')&&!!q('#week [data-a=keep][data-id=mxp]'));
w.eval('(()=>{selDate=new Date(TODAY);renderAll();})()');
// tap a step
click(q('[data-a=view][data-v=am]'));
const first=q('#week [data-a=tog]');const k=first.dataset.k;click(first);
ok('tapping a step saves its product id',saved('done')[k].am.length===1&&typeof saved('done')[k].am[0]==='string');
ok('step shows done + progress moved',q('#week .li.done')&&/^1 of/.test(q('#pgt').textContent));
click(q('#week [data-a=tog]'));ok('tap again undoes it',saved('done')[k].am.length===0);
// complete whole day -> streak
w.eval('(()=>{const dw=TODAY.getDay();S.done[TKEY]={am:buildAM(dw).filter(live).map(s=>s.id),pm:buildPM(dw).filter(live).map(s=>s.id)};renderAll();})()');
ok('full day scores full, streak = 1',w.eval('dayScore(TKEY)==="full"&&streakN()===1'));
click(q('[data-a=view][data-v=pm]'));
ok('rating card appears when evening is 100%',!!q('#week [data-a=rate]'));
click(q('#week [data-a=rate][data-v="2"]'));ok('rating saved',w.eval('S.skin[TKEY]===2'));
click(q('[data-a=wk][data-n="-1"]'));click(qa('#week .day')[3]);
ok('can open a past day',/Wednesday/.test(q('#week .hd .dt').textContent)&&!!q('[data-a=today]'));
ok('future week blocked',q('[data-a=wk][data-n="1"]').disabled===false);click(q('[data-a=today]'));ok('back to today',q('[data-a=wk][data-n="1"]').disabled===true);
// shelf
click(q('[data-a=tab][data-v=shelf]'));
click(q('[data-a=state][data-id=ha][data-v=out]'));
ok('mark serum as ran out',w.eval('S.prod.ha.state==="out"')&&saved('prod').ha.state==='out');
ok('out product greyed in routine, not counted',w.eval('(()=>{const a=buildAM(3);return a.find(s=>s.id==="ha").st==="out"&&activeCount(a)===5})()'));
click(q('[data-a=state][data-id=repair][data-v=own]'));click(q('[data-a=open][data-id=repair]'));ok('opened-today starts countdown',w.eval('daysLeft("repair")===120'));
click(q('[data-a=filt][data-v=reorder]'));ok('reorder filter shows the run-out serum',/Hydrating serum/.test(q('#shelf').textContent)&&!/Vitamin C serum/.test(q('#shelf').textContent));
click(q('[data-a=filt][data-v=all]'));click(q('[data-a=state][data-id=mask1][data-v=own]'));
ok('owned mask appears on quiet night',w.eval('nightType(TODAY.getDay())!=="quiet"')||(()=>{click(q('[data-a=tab][data-v=week]'));click(q('[data-a=view][data-v=pm]'));return !!q('[data-a=mask][data-id=mask1]')})());

/* ── 2. Add, edit, reorder, remove ── */
click(q('[data-a=tab][data-v=shelf]'));click(q('[data-a=add]'));
ok('add opens the product sheet',q('#ov.on')&&/Add a product/.test(q('#ov').textContent));
A.type(q('#fn'),'Eye cream X');A.type(q('#fk'),'eye');
click(q('[data-a=sh-when][data-v=both]'));click(q('[data-a=sh-day][data-g=pm][data-i="0"]'));
click(q('[data-a=sh-save]'));
const eid=w.eval('R.products.find(p=>p.n==="Eye cream X").id');
ok('new product saved to the routine',!!eid&&saved('routine').products.some(p=>p.id===eid));
ok('new product lands in thin to thick order',(()=>{const o=saved('routine').order.am;return o.indexOf(eid)===o.indexOf('cream')-1;})());
ok('which nights saved (Sunday evening off)',w.eval('P("'+eid+'").days.pm.join()')==='1,2,3,4,5,6'&&w.eval('P("'+eid+'").days.am.length')===7);
ok('new product counts as owned',w.eval('S.prod["'+eid+'"].state')==='own');
click(q('[data-a=edit][data-id="'+eid+'"]'));A.type(q('#fn'),'Eye balm');A.type(q('#fl'),'45');click(q('[data-a=sh-save]'));
ok('edit renames and saves',saved('routine').products.find(p=>p.id===eid).n==='Eye balm'&&w.eval('P("'+eid+'").life')===45);
click(q('[data-a=add]'));A.type(q('#fn'),'   ');click(q('[data-a=sh-save]'));
ok('a blank name is refused with a red note',/bad/.test(q('#toast').className)&&q('#ov.on'));click(q('[data-a=sh-cancel]'));
click(q('[data-a=order]'));
const o0=w.eval('R.order.am.slice()');click(q('#ov [data-a=mv][data-n="1"]'));
ok('reorder moves a step down and saves',saved('routine').order.am[1]===o0[0]&&saved('routine').order.am[0]===o0[1]);
ok('first step cannot move up',q('#ov [data-a=mv][data-n="-1"]').disabled);
click(q('[data-a=ord-per][data-v=pm]'));ok('order editor switches to evening',/Retinoid cream/.test(q('#ov').textContent));
click(q('[data-a=ov-close]'));
click(q('[data-a=edit][data-id="'+eid+'"]'));click(q('[data-a=sh-rm]'));
ok('remove needs a second tap',/Tap again/.test(q('#ov').textContent)&&w.eval('!!P("'+eid+'")'));
click(q('[data-a=sh-rm]'));
ok('second tap removes it from products and order',!saved('routine').products.some(p=>p.id===eid)&&!saved('routine').order.am.includes(eid));
click(q('#toast [data-a=undo]'));ok('undo brings it back',saved('routine').products.some(p=>p.id===eid)&&saved('routine').order.am.includes(eid));
w.eval('(()=>{const p=P("'+eid+'");p.n="<img src=x onerror=window.__x=1>";saveR();renderAll();})()');
ok('product names are shown as text, never as code',!q('#shelf img')&&w.__x===undefined);

/* ── 3. Clash warnings ── */
ok('no warnings for a clean plan',w.eval('clashes(R.products.filter(p=>p.id!=="'+eid+'")).length')===0);
click(q('[data-a=edit][data-id=ret]'));click(q('[data-a=sh-day][data-g=pm][data-i="0"]'));
ok('sheet warns live: retinoid on a needle night',/Derma stamp.*same night/.test(q('#shw').textContent));
click(q('[data-a=sh-save]'));
ok('warnings only: the change still saves',saved('routine').products.find(p=>p.id==='ret').days.pm.join()==='0,2,5');
ok('shelf shows the schedule check',/Schedule check/.test(q('#shelf').textContent)&&/Sunday/.test(q('#shelf').textContent));
ok('needle night skips the retinoid and says why',w.eval('(()=>{const s=buildPM(0).find(s=>s.id==="ret");return s.off&&/microneedling/.test(s.note)})()'));
w.eval('(()=>{P("pads").days.pm=[1,2,3,4,5,6];saveR();renderAll();})()');
ok('retinoid plus exfoliant warns, pads skipped on retinoid night',w.eval('clashes(R.products).some(x=>/Exfoliating pads/.test(x)&&/Tuesday/.test(x))')&&w.eval('buildPM(2).find(s=>s.id==="pads").off'));
w.eval('(()=>{P("vitc").days.pm=[1];saveR();})()');
ok('vitamin C at night gets a gentle note',w.eval('clashes(R.products).some(x=>/usually a morning step/.test(x))'));
const allTxt=d.body.textContent+q('#ov').textContent;
ok('no medical claims in the copy',!/\b(cures?|diagnos|treats? acne|skin score|detects? acne)\b/i.test(HTML.replace(/<script>[\s\S]*?KINDS=/,'')));
ok('prescription steps carry the dermatologist line',w.eval('(()=>{tab="week";view="pm";selDate=new Date(TODAY);selDate.setDate(TODAY.getDate()-((TODAY.getDay()+7-2)%7));renderWeek();return /dermatologist/.test(document.getElementById("week").textContent)})()'));
// backup includes the routine; old-style backups without one keep the current routine
let dl=0;w.HTMLAnchorElement.prototype.click=function(){dl++;};click(q('[data-a=tab][data-v=ref]'));click(q('[data-a=export]'));click(q('[data-a=exportr]'));
ok('save backup and save routine both download',dl===2);
w.readFile({app:'skincare',done:{},skin:{'2026-01-01':3},photos:{},prod:{},mask:{}});
ok('old backup without a routine keeps the routine',w.eval('R.products.length')>=12&&w.eval('S.skin["2026-01-01"]')===3);
// save failure is loud
const o=w.Storage.prototype.setItem;w.Storage.prototype.setItem=function(){throw new Error('Quota')};
click(q('[data-a=tab][data-v=week]'));const b=q('#week [data-a=tog]');if(b)click(b);
ok('failed save shows red warning',/bad/.test(q('#toast').className)&&/Not saved/.test(q('#toast').textContent));w.Storage.prototype.setItem=o;
ok('no em dashes or emoji glyphs in UI',!/—|–|·|☀|☾|⚠|℞|◆|×/.test(allTxt+d.body.textContent));
ok('still zero errors',A.errs.length===0);if(A.errs.length)console.log(A.errs);

/* ── 4. A brand new phone: the interview ── */
const B=await boot({});({w,d,q,qa,click,saved}=B);
ok('new phone: boots with zero errors',B.errs.length===0);if(B.errs.length)console.log(B.errs);
ok('new phone: starts the interview, nothing saved yet',q('#ov.on')&&/Build your routine/.test(q('#ov').textContent)&&w.localStorage.getItem('skinv2_routine')===null);
click(q('[data-a=iv-go][data-n="1"]'));click(q('[data-a=iv-pick][data-g=skin][data-v=dry]'));click(q('[data-a=iv-pick][data-g=concerns][data-v=spots]'));
click(q('[data-a=iv-go][data-n="2"]'));
click(q('[data-a=iv-pick][data-g=actives][data-v=retinoid]'));click(q('[data-a=iv-pick][data-g=actives][data-v=exfoliant]'));
ok('interview asks which nights for each active',!!q('[data-a=iv-day][data-g=retinoid]')&&!!q('[data-a=iv-day][data-g=exfoliant]'));
click(q('[data-a=iv-day][data-g=exfoliant][data-i="2"]'));
ok('interview warns when retinoid and exfoliant share a night',/same night/.test(q('#ov').textContent));
click(q('[data-a=iv-day][data-g=exfoliant][data-i="2"]'));
click(q('[data-a=iv-go][data-n="3"]'));
q('#ivn').value='Hydrating toner';q('#ivw').value='both';click(q('[data-a=iv-add]'));
ok('interview adds a product by name',/Hydrating toner/.test(q('#ov').textContent));
click(q('[data-a=iv-go][data-n="4"]'));B.type(q('#iva'),'06:45');
click(q('[data-a=iv-go][data-n="5"]'));click(q('[data-a=iv-pick][data-g=budget][data-v="50"]'));
click(q('[data-a=iv-done]'));
const r=saved('routine');
ok('interview builds a saved routine',!q('#ov.on')&&r&&r.products.length===6);
ok('interview keeps thin to thick order',r.order.am[0]===r.products.find(p=>p.kind==='cleanser').id&&r.order.am[r.order.am.length-1]===r.products.find(p=>p.kind==='spf').id);
ok('interview saves the profile',saved('profile').skin==='dry'&&saved('profile').am==='06:45'&&saved('profile').budget==='50'&&saved('profile').concerns.join()==='spots');
ok('new routine shows on the Week tab',qa('#week [data-a=tog]').length>0);
ok('new phone: zero errors after setup',B.errs.length===0);if(B.errs.length)console.log(B.errs);
})();
