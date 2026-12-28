/* RAW Motorsports · site script v3. Progressive enhancement only: every page
   is fully rendered at build time; this file adds menus, filters, the
   countdown, the lightbox, the TSD tools and the forms. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG=(()=>{try{return JSON.parse($('#cfg').textContent)}catch(_){return {}}})();
const SITE=CFG.site||{}, EV=CFG.event||{}, STATIC=CFG.static!==false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const BASE=new URL('../',(document.currentScript&&document.currentScript.src)||location.href);
const inr=n=>'₹'+Number(n||0).toLocaleString('en-IN');
document.documentElement.classList.add('js');

/* ---- old single-page links (#war9, #simulator …) still work ---- */
function oldLink(){if(!CFG.redirects||location.hash.length<2)return false;const id=decodeURIComponent(location.hash.slice(1));const to=CFG.redirects[id];if(to&&!document.getElementById(id)){location.replace(new URL(to.replace(/^\//,''),BASE).href);return true;}return false;}
if(oldLink())return;
addEventListener('hashchange',oldLink);

/* ---- header: mobile menu ---- */
const mb=$('#mb'),mm=$('#mm');
function menu(open){if(!mm)return;mm.hidden=!open;mb.setAttribute('aria-expanded',String(open));document.documentElement.classList.toggle('mm-open',open);if(open){const f=$('summary,a',mm);f&&f.focus();}}
if(mb)mb.addEventListener('click',()=>menu(mm.hidden));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(mm&&!mm.hidden){menu(false);mb.focus();}closeDD();}});
matchMedia('(min-width:1100px)').addEventListener('change',e=>{if(e.matches)menu(false);});

/* ---- header: desktop dropdowns (click, keyboard, hover) ---- */
const dds=$$('.nv>li.has-dd');
function closeDD(except){dds.forEach(li=>{if(li!==except){li.classList.remove('open');const b=$('button',li);b&&b.setAttribute('aria-expanded','false');}});}
dds.forEach(li=>{
  const b=$('button',li);let t;
  b.addEventListener('click',()=>{const o=!li.classList.contains('open');closeDD(li);li.classList.toggle('open',o);b.setAttribute('aria-expanded',String(o));});
  li.addEventListener('mouseenter',()=>{if(matchMedia('(hover:hover)').matches){clearTimeout(t);closeDD(li);li.classList.add('open');b.setAttribute('aria-expanded','true');}});
  li.addEventListener('mouseleave',()=>{if(matchMedia('(hover:hover)').matches){t=setTimeout(()=>{li.classList.remove('open');b.setAttribute('aria-expanded','false');},140);}});
  li.addEventListener('focusout',e=>{if(!li.contains(e.relatedTarget)){li.classList.remove('open');b.setAttribute('aria-expanded','false');}});
});
document.addEventListener('click',e=>{if(!e.target.closest('.nv'))closeDD();});

/* ---- header over the home hero ---- */
const top=$('#top');
if(document.body.classList.contains('home')&&top){const f=()=>{const a=scrollY<40;top.classList.toggle('over',a);top.classList.toggle('up',!a);};f();addEventListener('scroll',f,{passive:true});}

/* ---- sub navigation: mark the section in view ---- */
const sub=$('.subnav');
if(sub&&'IntersectionObserver' in window){
  const links=$$('a[href^="#"]',sub),map=new Map(links.map(a=>[decodeURIComponent(a.hash.slice(1)),a]));
  const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){links.forEach(a=>a.removeAttribute('aria-current'));const a=map.get(en.target.id);if(a){a.setAttribute('aria-current','true');const w=sub.firstElementChild;const l=a.offsetLeft-w.clientWidth/2+a.clientWidth/2;w.scrollTo({left:l,behavior:reduce?'auto':'smooth'});}}});},{rootMargin:'-35% 0px -60% 0px'});
  map.forEach((a,id)=>{const el=document.getElementById(id);el&&io.observe(el);});
  const first=document.getElementById([...map.keys()][0]);
  const clear=()=>{if(first&&first.getBoundingClientRect().top>innerHeight*.4){links.forEach(a=>a.removeAttribute('aria-current'));sub.firstElementChild.scrollLeft=0;}};
  addEventListener('scroll',clear,{passive:true});
}

/* ---- reveal on scroll ---- */
if('IntersectionObserver' in window&&!reduce){const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('is-in');io.unobserve(en.target);}}),{rootMargin:'0px 0px -8% 0px'});$$('.reveal').forEach(el=>io.observe(el));}
else $$('.reveal').forEach(el=>el.classList.add('is-in'));

/* ---- back to top ---- */
const tt=$('.totop');
if(tt){addEventListener('scroll',()=>tt.classList.toggle('on',scrollY>1400),{passive:true});tt.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));}

/* ---- countdown (Asia/Kolkata start time comes from the event data) ---- */
$$('[data-countdown]').forEach(box=>{
  const start=Date.parse(box.dataset.countdown),end=Date.parse(box.dataset.end||box.dataset.countdown);
  const el={};$$('[data-cd]',box).forEach(b=>el[b.dataset.cd]=b);const cap=$('.cd-cap',box);const p=n=>String(n).padStart(2,'0');
  function tick(){let d=start-Date.now();
    if(d<=0){box.querySelector('.cd').hidden=true;if(cap)cap.textContent=Date.now()<end+864e5?'The rally is under way. Follow the notice board for bulletins and results.':'This edition has finished. Results are on the notice board.';return false;}
    const D=Math.floor(d/864e5);d-=D*864e5;const H=Math.floor(d/36e5);d-=H*36e5;const M=Math.floor(d/6e4);d-=M*6e4;const S=Math.floor(d/1e3);
    el.d.textContent=String(D);el.h.textContent=p(H);el.m.textContent=p(M);el.s.textContent=p(S);return true;}
  box.querySelector('.cd').hidden=false;if(tick())setInterval(tick,1000);
});

/* ---- archive search ---- */
const arQ=$('#ar-q'),arT=$('#ar-t'),arN=$('#ar-n'),arL=$('[data-arch="all"]');
if(arQ&&arL){const rows=$$('li[data-q]',arL),none=$('li.none',arL);
  function draw(){const q=arQ.value.trim().toLowerCase(),t=arT.value;let n=0;rows.forEach(li=>{const ok=(!t||li.dataset.type===t)&&(!q||li.dataset.q.includes(q));li.hidden=!ok;if(ok)n++;});if(none)none.hidden=n>0;arN.textContent=n+(n===1?' event':' events');}
  arQ.addEventListener('input',draw);arT.addEventListener('change',draw);draw();}

/* ---- gallery filters + lightbox with swipe ---- */
const lb=$('#lb');
$$('[data-gal]').forEach(gal=>{
  const items=$$('button[data-full]',gal);
  items.forEach((b,i)=>b.addEventListener('click',()=>open(items.filter(x=>!x.hidden),b)));
  const bar=$('[data-gal-filter="'+gal.dataset.gal+'"]');
  if(bar)$$('button',bar).forEach(c=>c.addEventListener('click',()=>{$$('button',bar).forEach(x=>x.setAttribute('aria-pressed','false'));c.setAttribute('aria-pressed','true');const f=c.dataset.f;items.forEach(b=>{b.hidden=!(f==='All'||b.dataset.y===f||b.dataset.k===f);});}));
});
let lbList=[],lbI=0;
function show(i){if(!lbList.length)return;lbI=(i+lbList.length)%lbList.length;const b=lbList[lbI],img=$('#lb-img');img.src=b.dataset.full;img.srcset=b.dataset.srcset||'';img.alt=$('img',b).alt;$('#lb-cap').textContent=b.dataset.cap||'';$('#lb-n').textContent=(lbI+1)+' / '+lbList.length;}
function open(list,b){if(!lb)return;lbList=list;show(list.indexOf(b));lb.showModal?lb.showModal():lb.setAttribute('open','');lb._from=b;}
if(lb){
  $('#lb-p').addEventListener('click',()=>show(lbI-1));$('#lb-nx').addEventListener('click',()=>show(lbI+1));$('#lb-x').addEventListener('click',()=>lb.close());
  lb.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(lbI+1);if(e.key==='ArrowLeft')show(lbI-1);});
  lb.addEventListener('close',()=>{lb._from&&lb._from.focus();});
  lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('lb-in'))lb.close();});
  let x0=null,y0=null;
  lb.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;});
  lb.addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){show(lbI+(dx<0?1:-1));}});
}

/* ---- notice board filters ---- */
$$('[data-nb]').forEach(box=>{const c=$('select[data-f="cat"]',box),ev=$('select[data-f="ev"]',box),rows=$$('tr[data-cat]',box),n=$('[data-n]',box);
  if(!rows.length)return;const draw=()=>{let k=0;rows.forEach(r=>{const ok=(!c||!c.value||r.dataset.cat===c.value)&&(!ev||!ev.value||r.dataset.ev===ev.value);r.hidden=!ok;if(ok)k++;});if(n)n.textContent=k+' documents';};
  c&&c.addEventListener('change',draw);ev&&ev.addEventListener('change',draw);draw();});

/* ---- TSD simulator (same maths as the 2026 site) ---- */
const S=id=>$('#s-'+id);
if(S('km')){
  const num=v=>{const n=parseFloat(String(v).replace(',','.'));return Number.isFinite(n)?n:NaN;};
  const fmt=x=>{x=Math.round(x);const h=Math.floor(x/3600),m=Math.floor(x%3600/60),s=x%60,p=n=>String(n).padStart(2,'0');return h?`${h}:${p(m)}:${p(s)}`:`${p(m)}:${p(s)}`;};
  const words=['zero','one','two','three','four','five','six','seven','eight','nine','ten'],say=n=>n<=10&&Number.isInteger(n)?words[n]:String(n),capf=s=>s.charAt(0).toUpperCase()+s.slice(1);
  function sim(){
    const km=num(S('km').value),sp=num(S('sp').value),am=num(S('am').value)||0,as=num(S('as').value)||0,pl=num(S('pl').value),pe=num(S('pe').value),err=S('err');
    if(!(km>0)||!(sp>0)){err.textContent='Enter a distance and an average speed above zero.';err.hidden=false;return;}
    err.hidden=true;if(sp>60){err.textContent='Set speeds above 60 km/h are unusual in TSD rallies; check the figure.';err.hidden=false;}
    const ideal=km/sp*3600,act=am*60+as,dev=Math.round(act-ideal),pen=dev>0?dev*(pl||0):-dev*(pe||0);
    S('ideal').textContent=fmt(ideal);S('act').textContent=fmt(act);S('dev').textContent=(dev>0?'+':dev<0?'−':'±')+Math.abs(dev)+' s';
    S('devl').textContent=dev>0?'Late':dev<0?'Early':'On time';S('pen').textContent=(Number.isInteger(pen)?String(pen):pen.toFixed(1))+' s';
    S('mk').style.left=(50+Math.max(-60,Math.min(60,dev))/60*48)+'%';
    S('work').textContent=`${S('km').value.trim()} km ÷ ${S('sp').value.trim()} km/h × 3,600 = ${ideal.toLocaleString('en-IN',{minimumFractionDigits:1,maximumFractionDigits:1})} s, shown to the nearest second.`;
    const a=Math.abs(dev),pw=say(Number.isInteger(pen)?pen:+pen.toFixed(1));
    S('say').textContent=dev===0?'Exactly on your ideal time: no penalty at this control.':`${capf(say(a))} second${a===1?'':'s'} ${dev>0?'late':'early'} adds ${pw} second${pen===1?'':'s'} of penalty.${dev<0&&pe>pl?' Early costs more than late.':''}`;
  }
  ['km','sp','am','as','pl','pe'].forEach(k=>S(k).addEventListener('input',sim));
  $$('[data-p]').forEach(b=>b.addEventListener('click',()=>{const [k,s,m,x]=b.dataset.p.split(',');S('km').value=k;S('sp').value=s;S('am').value=m;S('as').value=x;sim();}));
  sim();
}

/* ---- tulip quiz ---- */
if($('#q-opts')){
  const QZ=[{s:'t-right',o:['Turn right at the crossroads','Go straight over','Turn left'],a:0},{s:'t-forkl',o:['Keep right at the fork','Keep left at the fork','Turn back'],a:1},{s:'t-tleft',o:['Turn right at the T-junction','Go straight on','Turn left at the T-junction'],a:2},{s:'t-xstr',o:['Straight over the crossroads','Turn left','Turn right'],a:0},{s:'t-forkr',o:['Keep left at the fork','Keep right at the fork','Straight over the crossroads'],a:1}];
  let qi=0,qs=0;
  function drawQ(){const q=QZ[qi];$('#q-svg use').setAttribute('href','#'+q.s);$('#q-n').textContent=`Question ${qi+1} of ${QZ.length} · score ${qs}`;$('#q-msg').textContent='';$('#q-next').hidden=true;
    $('#q-opts').innerHTML=q.o.map((o,i)=>`<button class="opt" type="button" data-i="${i}">${esc(o)}</button>`).join('');
    $$('#q-opts .opt').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i,ok=i===q.a;if(ok)qs++;
      $$('#q-opts .opt').forEach(x=>{x.disabled=true;if(+x.dataset.i===q.a)x.classList.add('right');else if(x===b)x.classList.add('wrong');});
      $('#q-msg').textContent=ok?'Correct.':'Not quite: follow the line from the dot to the arrow.';const last=qi===QZ.length-1,nx=$('#q-next');nx.textContent=last?'Start again':'Next';nx.hidden=false;
      if(last)$('#q-n').textContent=`Done · you scored ${qs} of ${QZ.length}`;nx.focus();}));}
  $('#q-next').addEventListener('click',()=>{if(qi===QZ.length-1){qi=0;qs=0;}else qi++;drawQ();});drawQ();
}

/* ---- copy buttons ---- */
function copyText(text,btn){const o=btn.textContent;const done=()=>{btn.textContent='Copied';setTimeout(()=>{btn.textContent=o;},1600);};
  try{navigator.clipboard.writeText(text).then(done,()=>{btn.textContent='Select and copy';});}catch(_){btn.textContent='Select and copy';}}
document.addEventListener('click',e=>{const b=e.target.closest('.copy[data-copy]');if(b)copyText(b.dataset.copy,b);});
const cc=$('#copy-check');if(cc)cc.addEventListener('click',function(){copyText('First-time rally checklist\n'+$$('#checklist li').map(li=>'[ ] '+li.textContent.trim()).join('\n'),this);});
const fc=$('#f-copy');if(fc)fc.addEventListener('click',function(){copyText($('#f-text').textContent,this);});

async function api(url,opts){const r=await fetch(url,Object.assign({headers:{'Accept':'application/json'}},opts||{}));let body={};try{body=await r.json();}catch(_){}if(!r.ok){const e=new Error(body.error||('Request failed ('+r.status+')'));e.status=r.status;throw e;}return body;}

/* ---- contact form: prepares a WhatsApp / email message on the static site,
        posts to /api/enquiries when the full server is running ---- */
const cf=$('#cf');
if(cf){
  const topic=$('#f-topic'),exL=$('#f-extra-l'),ex=$('#f-extra');
  const EXTRA={updates:['Car','e.g. Suzuki Jimny'],member:['Rally experience','e.g. navigated two TSD rallies'],volunteer:['Any rally experience?','e.g. first time'],sponsor:['Company','e.g. your brand'],media:['Publication or channel','e.g. newspaper, YouTube'],other:['Subject','What it is about']};
  const KEY={updates:'Car',member:'Experience',volunteer:'Experience',sponsor:'Company',media:'Outlet',other:'Subject'};
  const INTENT={updates:'get updates on the 9th Wild Adventure Rally. Please send the Supplementary Regulations and entry form when they are issued.',member:'ask about RAW membership.',volunteer:'volunteer as a marshal or official at the next RAW event.',sponsor:'talk about partnering with RAW. Please send the sponsor deck.',media:'cover the Wild Adventure Rally as media. Please send the press kit.',other:'ask the RAW team something.'};
  const SEC=[SITE.whatsapp||'919471357555','the RAW helpline on +91 94713 57555'];
  const MAILTO={updates:SITE.email_entries,member:SITE.email_admin||SITE.email_info,volunteer:SITE.email_events||SITE.email_info,other:SITE.email_info,sponsor:SITE.email_partners,media:SITE.email_partners};
  const mailFor=t=>MAILTO[t]||SITE.email||'flagin@rawmotorsports.in';
  const SUBJ={updates:'9th WAR entry pack',sponsor:'Partnership',media:'Media',member:'Membership',volunteer:'Marshal / volunteer'};
  const mailHref=(t,text)=>'mailto:'+mailFor(t)+'?subject='+encodeURIComponent('RAW Motorsports: '+(SUBJ[t]||'Enquiry'))+'&body='+encodeURIComponent(text);
  function sync(){const e=EXTRA[topic.value]||EXTRA.other;exL.textContent=e[0];ex.placeholder=e[1];}
  const qt=new URLSearchParams(location.search).get('topic');if(qt&&EXTRA[qt])topic.value=qt;
  topic.addEventListener('change',sync);sync();
  cf.addEventListener('submit',async e=>{
    e.preventDefault();const name=$('#f-name'),phone=$('#f-phone'),err=$('#f-err'),btn=$('#f-send'),out=$('#f-out');
    const miss=[];if(!name.value.trim())miss.push('your name');if(!phone.value.trim())miss.push('a phone number');
    if(miss.length){err.textContent='Add '+miss.join(' and ')+' so we can reply.';err.hidden=false;(name.value.trim()?phone:name).focus();return;}
    err.hidden=true;const t=topic.value,city=$('#f-city').value.trim(),msg=$('#f-msg').value.trim(),x=ex.value.trim();
    const lines=['Hello RAW team,','','I’d like to '+(INTENT[t]||INTENT.other),'','Name: '+name.value.trim(),'Phone: '+phone.value.trim()];
    if(city)lines.push('City: '+city);if(x)lines.push((KEY[t]||'Note')+': '+x);if(msg){lines.push('');lines.push(msg);}
    const text=lines.join('\n');
    if(!STATIC){btn.disabled=true;btn.textContent='Sending…';
      try{await api('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({type:t,name:name.value,phone:phone.value,email:$('#f-email').value,city,extra:x,message:msg,website:$('#f-web').value})});
        $('#f-out-h').textContent='Thank you, '+name.value.trim().split(' ')[0]+'. Your message has reached the RAW team.';$('#f-text').textContent=text;$('#f-to').textContent='We usually reply within two working days. For anything urgent, call '+SEC[1]+'.';
        $('#f-wa').href='https://wa.me/'+SEC[0]+'?text='+encodeURIComponent(text);$('#f-mail').href=mailHref(t,text);out.hidden=false;out.focus();return;}
      catch(ex2){if(ex2.status&&ex2.status<500){err.textContent=ex2.message;err.hidden=false;return;}}
      finally{btn.disabled=false;btn.textContent='Prepare message';}}
    /* static site: nothing has been sent yet, and the wording says so */
    $('#f-out-h').textContent='Your message is ready to send';$('#f-text').textContent=text;
    $('#f-wa').href='https://wa.me/'+SEC[0]+'?text='+encodeURIComponent(text);$('#f-mail').href=mailHref(t,text);
    $('#f-to').textContent='It has not been sent yet. Open it in WhatsApp to send it to '+SEC[1]+', or email it to '+mailFor(t)+'.';
    out.hidden=false;out.focus();
  });
}

/* ---- entry status ---- */
const sf=$('#sf');
if(sf)sf.addEventListener('submit',async e=>{
  e.preventDefault();const err=$('#sf-err'),out=$('#sf-out');err.hidden=true;out.hidden=true;
  const ref=$('#s-ref').value.trim(),ph=$('#s-ph').value.trim();
  if(!ref||!ph){err.textContent='Enter your entry reference and the driver’s mobile number.';err.hidden=false;return;}
  if(STATIC){out.innerHTML='<b>Online status checks open with online entries</b><p class="small">Entries for the 9th Wild Adventure Rally open on 10 February 2027 (provisional). Until then, call the RAW helpline on <a href="tel:+919471357555">+91 94713 57555</a> or message it on <a href="https://wa.me/919471357555">WhatsApp</a>, quoting your reference.</p>';out.hidden=false;return;}
  try{const r=await api('/api/entries/status?ref='+encodeURIComponent(ref)+'&phone='+encodeURIComponent(ph));
    out.innerHTML=`<b>${esc(r.event)}</b><table class="sum"><tr><td>Reference</td><td>${esc(r.ref)}</td></tr><tr><td>Entry status</td><td>${esc(r.status)}</td></tr><tr><td>Payment</td><td>${esc(r.payment_status)} · ${inr(r.amount)}</td></tr><tr><td>Submitted</td><td>${esc(new Date(r.created_at).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}))}</td></tr></table>`;out.hidden=false;}
  catch(ex){err.textContent=ex.message;err.hidden=false;}
});

/* ---- online entry (only when entries are open AND the full server is running) ---- */
(function(){
  const form=$('#ef');if(!form||!EV.reg_open||STATIC)return;
  $('#reg-closed').hidden=true;form.hidden=false;
  const steps=$$('fieldset[data-step]',form),prog=$$('#ef-prog li'),err=$('#ef-err');let step=0;
  const fees=EV.fees||[],cats=EV.categories||{league:[],open:[]};
  $('#ef-types').innerHTML=fees.map((f,i)=>`<label class="opt-card"><input type="radio" name="entry_type" value="${esc(f.code)}"${i===0?' checked':''}><b>${esc(f.label)}</b><span>${inr(f.amount)}</span></label>`).join('');
  $('#ef-extra-fee').textContent=inr(EV.extra_category_fee||0);$('#ef-team-fee').textContent=inr(EV.team_fee||0);$('#ef-terms').textContent=EV.terms||'';
  $('#ef-docs').innerHTML=(EV.docs||[]).map(d=>`<div class="field"><label for="doc-${esc(d.code)}">${esc(d.label)}${d.required?' <span class="req">*</span>':''}</label><input id="doc-${esc(d.code)}" type="file" name="${esc(d.code)}" accept="image/jpeg,image/png,application/pdf"${d.required?' required':''}></div>`).join('');
  const type=()=>{const c=form.querySelector('input[name=entry_type]:checked');return c?c.value:'';};
  function amount(){const f=fees.find(x=>x.code===type());let a=f?f.amount:0;const n=form.querySelectorAll('input[name=extra_categories]:checked').length;a+=n*(EV.extra_category_fee||0);if($('#ef-team').checked)a+=(EV.team_fee||0);return {a,n,f};}
  function total(){$('#ef-total').textContent=inr(amount().a);}
  function syncCats(){const t=type(),L=t==='league'||t==='league_open',O=t==='open'||t==='league_open';
    const opts=[...(L?cats.league.map(c=>['League · '+c,'League: '+c]):[]),...(O?cats.open.map(c=>['Open · '+c,'Open: '+c]):[])];
    const sel=$('#ef-cat'),cur=sel.value;sel.innerHTML='<option value="">Choose</option>'+opts.map(o=>`<option value="${esc(o[0])}">${esc(o[1])}</option>`).join('');if(opts.some(o=>o[0]===cur))sel.value=cur;
    $('#ef-extra-wrap').hidden=!L;$('#ef-extra').innerHTML=L?cats.league.map(c=>`<label><input type="checkbox" name="extra_categories" value="${esc(c)}"> ${esc(c)}</label>`).join(''):'';total();}
  form.addEventListener('change',e=>{if(e.target.name==='entry_type')syncCats();else total();});syncCats();
  function summary(){const {a,n,f}=amount();const fd=new FormData(form);const rows=[['Event',EV.name],['Entry',f?f.label:''],['Category',fd.get('category')],['Driver',fd.get('driver_name')],['Navigator',fd.get('nav_name')],['Car',[fd.get('vehicle_make'),fd.get('vehicle_model'),fd.get('vehicle_reg')].filter(Boolean).join(' · ')]];
    let h=rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1]||'')}</td></tr>`).join('');h+=`<tr><td>${esc(f?f.label:'Entry')}</td><td>${inr(f?f.amount:0)}</td></tr>`;if(n)h+=`<tr><td>Extra League categories × ${n}</td><td>${inr(n*(EV.extra_category_fee||0))}</td></tr>`;if($('#ef-team').checked)h+=`<tr><td>Team entry</td><td>${inr(EV.team_fee||0)}</td></tr>`;h+=`<tr><td><b>Total</b></td><td><b>${inr(a)}</b></td></tr>`;$('#ef-sum').innerHTML=h;}
  function show(i){step=i;steps.forEach((f,j)=>{f.hidden=j!==i;});prog.forEach((p,j)=>{p.classList.toggle('done',j<i);if(j===i)p.setAttribute('aria-current','step');else p.removeAttribute('aria-current');});$('#ef-back').hidden=i===0;$('#ef-next').hidden=i===steps.length-1;$('#ef-submit').hidden=i!==steps.length-1;err.hidden=true;if(i===steps.length-1)summary();form.scrollIntoView({block:'start'});}
  function check(i){const bad=[...steps[i].querySelectorAll('input,select')].filter(el=>!el.checkValidity());if(i===0&&!$('#ef-cat').value)bad.unshift($('#ef-cat'));
    if(bad.length){const lab=form.querySelector(`label[for="${bad[0].id}"]`);err.textContent='Please complete: '+(lab?lab.textContent.replace('*','').trim():'the highlighted field')+'.';err.hidden=false;bad[0].focus();return false;}return true;}
  $('#ef-next').addEventListener('click',()=>{if(check(step))show(step+1);});$('#ef-back').addEventListener('click',()=>show(step-1));
  function loadRzp(){return new Promise((ok,no)=>{if(window.Razorpay)return ok();const sc=document.createElement('script');sc.src='https://checkout.razorpay.com/v1/checkout.js';sc.onload=ok;sc.onerror=()=>no(new Error('Could not load the payment window. Your entry is saved; pay later from Check your entry.'));document.head.appendChild(sc);});}
  async function payOnline(res){await loadRzp();return new Promise(resolve=>{const p=res.payment;const rz=new window.Razorpay({key:p.key,order_id:p.order_id,amount:p.amount,currency:'INR',name:'RAW Motorsports',description:EV.name+' entry '+res.ref,prefill:p.prefill||{},theme:{color:'#D90012'},
    handler:async r=>{try{await api('/api/payments/verify',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({ref:res.ref,razorpay_order_id:r.razorpay_order_id,razorpay_payment_id:r.razorpay_payment_id,razorpay_signature:r.razorpay_signature})});done(res,true);}catch(_){done(res,false,true);}resolve();},modal:{ondismiss:()=>{done(res,false);resolve();}}});rz.open();});}
  function done(res,paid,vf){form.hidden=true;const o=$('#ef-done');o.innerHTML=`<h3>Application received</h3><p>Your entry reference is <b class="mono">${esc(res.ref)}</b>. Keep it safe; we have also emailed it to you.</p><table class="sum"><tr><td>Entry fee</td><td>${inr(res.amount)}</td></tr><tr><td>Payment</td><td>${paid?'Received':vf?'Being confirmed':'Pending'}</td></tr><tr><td>Entry status</td><td>Under review</td></tr></table><p class="small">${paid?'Payment received is not the same as entry accepted: the organisers will check your documents and confirm acceptance by email.':esc(res.payment_note||SITE.payment_note||'Our team will contact you about payment.')}</p><div class="btns"><a class="btn btn-o" href="#login">Check your entry</a></div>`;o.hidden=false;o.focus();}
  form.addEventListener('submit',async e=>{e.preventDefault();if(!check(step))return;if(!$('#ef-consent').checked){err.textContent='Please accept the declaration to submit.';err.hidden=false;return;}
    const btn=$('#ef-submit');btn.disabled=true;btn.textContent='Submitting…';const fd=new FormData(form);fd.append('event',EV.slug);
    try{const res=await api('/api/entries',{method:'POST',body:fd});if(res.payment&&res.payment.mode==='razorpay')await payOnline(res);else done(res,false);}catch(ex){err.textContent=ex.message||'Something went wrong. Please try again.';err.hidden=false;}finally{btn.disabled=false;btn.textContent='Submit entry';}});
})();
})();
