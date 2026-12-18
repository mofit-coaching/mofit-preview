/* MO FIT Iron & Ink: hand-drawn icons + effects switch. Remove the <script> to revert. */
(function(){
  var d=document.documentElement; d.classList.add('ii');
  /* theme: localStorage ii-theme = dark (default) | light | auto (follow phone) */
  function applyTheme(){var pref=localStorage.getItem('ii-theme')||'dark',mq=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches;var dark=pref==='dark'||(pref==='auto'&&mq);d.classList.toggle('ii-dark',dark);d.classList.toggle('ii-light',!dark);var b=document.getElementById('ii-darkbase');if(b)b.media=dark?'all':'not all';}
  window.iiTheme=function(v){localStorage.setItem('ii-theme',v);applyTheme();};applyTheme();
  if(window.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
  if((navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)||localStorage.getItem('ii-lite')==='1') d.classList.add('ii-lite');
  var f=document.createElement('div');f.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  f.innerHTML='<svg width="0" height="0"><defs><filter id="iiRough"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="1.3"/></filter></defs></svg>';
  (document.body||d).appendChild(f);
  var P={home:'M3.5 11.2L12 3.6l8.6 7.8M5.6 10v9.8h4.6v-5.6h3.6v5.6h4.6V10',
  train:'M2.5 9.5v5M5.5 6.5v11M18.5 6.5v11M21.5 9.5v5M5.5 12h13',
  food:'M7 3v7.5c0 1.7 3.6 1.7 3.6 0V3M8.8 10.6V21M16.5 21V3c-2.6 1.6-3.6 5-3.6 8.2h3.6',
  habits:'M12 3.2a8.8 8.8 0 10.1 0M7.8 12.4l2.9 2.9 5.4-6',
  body:'M3 20.5h18M6.5 16.5l4-5 3 2.8 5-7M17 7.3h3.2v3.2',
  form:'M12 7.2a2.4 2.4 0 100-4.8 2.4 2.4 0 000 4.8M12 8v6.2M6.5 11l5.5-3 5.5 3M9 21l3-6.8 3 6.8',
  clients:'M9 11a3.2 3.2 0 100-6.4A3.2 3.2 0 009 11M3 20c0-3.4 2.7-6 6-6s6 2.6 6 6M16.5 4.8a3 3 0 010 5.8M21 20c0-2.5-1.3-4.5-3.3-5.4',
  videos:'M4 6.5h16a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1v-9a1 1 0 011-1M10 9.6v4.8l4.4-2.4z',
  setup:'M12 15a3 3 0 100-6 3 3 0 000 6M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1',
  supps:'M8 4h8l-1 4H9zM7 8h10v12H7zM7 13h10'};
  function mk(dd){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="ii-a" pathLength="1" d="'+dd+'"/><path class="ii-b" pathLength="1" d="'+dd+'"/></svg>';}
  try{ if(typeof ICON==='object') for(var k in P) ICON[k]=mk(P[k]); }catch(e){}

  /* hook API for per-screen signature moments: IIfx.register('home', function(main){ if(main.querySelector('[data-ii=home]'))return; ... }) ; fns must be idempotent */
  var IIfx=window.IIfx={h:{},register:function(tab,fn){(IIfx.h[tab]=IIfx.h[tab]||[]).push(fn);IIfx.run();},
    run:function(){var m=document.getElementById('main');if(!m||typeof S==='undefined')return;var l=(IIfx.h[S.tab]||[]).concat(IIfx.h['*']||[]);l.forEach(function(fn){try{fn(m)}catch(e){console.warn('ii',e)}});},
    count:function(el,to,ms){ms=ms||1300;var t0=performance.now();(function f(){var p=Math.min(1,(performance.now()-t0)/ms),v=Math.round(to*(1-Math.pow(1-p,3)));el.textContent=to>=1000?v.toLocaleString('en'):v;if(p<1)requestAnimationFrame(f)})()}};
  function watch(){var m=document.getElementById('main');if(!m){return setTimeout(watch,400)}new MutationObserver(function(){clearTimeout(IIfx._t);IIfx._t=setTimeout(IIfx.run,80)}).observe(m,{childList:true,subtree:true});IIfx.run();}
  watch();
})();
/* Iron & Ink — AI chat: "signal" stage inside the chat card. Two wires run into a live core;
   while the assistant is typing (the app's own dots indicator) the stage speeds up and بيفكر… appears.
   Idempotent (data-ii-ai). Decorative only; wrapped so reduced-motion/ii-lite still it. */
(function(){
  if(!window.IIfx) return;
  var SPARK="M170 20l2.6 7 7 2.6-7 2.6-2.6 7-2.6-7-7-2.6 7-2.6z";
  function stage(){
    return '<div class="ii-ai-stage" data-ii-ai><svg viewBox="0 0 340 64" role="img" aria-label="المساعد الذكي">'
      +'<path class="ii-ai-wire" d="M6 32h128"/>'
      +'<path class="ii-ai-pulse" d="M6 32h128"/>'
      +'<path class="ii-ai-wire" d="M334 32H206"/>'
      +'<path class="ii-ai-pulse" style="animation-delay:1.3s" d="M334 32H206"/>'
      +'<circle class="ii-ai-shock" cx="170" cy="32" r="16"/>'
      +'<circle class="ii-ai-core" cx="170" cy="32" r="15"/>'
      +'<g class="ii-ai-orbit"><circle cx="170" cy="10" r="2.6"/><circle cx="170" cy="54" r="2.2" opacity=".8"/></g>'
      +'<path class="ii-ai-spark" d="'+SPARK+'"/>'
      +'<text class="ii-ai-think" x="170" y="62" text-anchor="middle">بيفكر…</text>'
      +'</svg></div>';
  }
  IIfx.register("ai",function(main){
    var card=main.querySelector(".aich-card"); if(!card||card.hasAttribute("data-ii-ai")) return;
    var head=card.querySelector(".card-h"); if(!head) return;
    card.setAttribute("data-ii-ai","1");
    var t=document.createElement("template"); t.innerHTML=stage();
    var st=t.content.firstChild; head.insertAdjacentElement("afterend",st);
    var L=card.querySelector("#aichL");
    if(L) new MutationObserver(function(){
      st.classList.toggle("live",!!L.querySelector(".aich-dots"));
    }).observe(L,{childList:true,subtree:true});
  });
})();

;/* MO FIT Iron & Ink: body scanner overlay on the Digital Twin figure. Decorative, reads nothing. */
(function(){
  if(!window.IIfx) return;
  /* landmark heights as % of the 200x300 twin figure: neck, chest, waist, hips, thigh */
  var L=[[19,.0],[27,.4],[40,.8],[51,1.2],[63,1.6]];
  IIfx.register('body',function(main){
    var svg=main.querySelector('.twin-svg'); if(!svg) return;
    var host=svg.parentElement; if(!host||host.querySelector('[data-ii-body]')) return;
    host.classList.add('ii-scanhost');
    var h='<div class="ii-scan" data-ii-body="1" aria-hidden="true"><i class="ii-br a"></i><i class="ii-br b"></i><i class="ii-br c"></i><i class="ii-br d"></i>'+
      '<i class="ii-grid ii-fx"></i><i class="ii-laser ii-fx"></i>';
    L.forEach(function(p,i){var side=i%2?'left:20%':'left:80%';h+='<i class="ii-pt ii-fx" style="top:'+p[0]*0.99+'%;'+side+';--w:'+(p[1]*.6+.2).toFixed(2)+'s"></i>';});
    h+='</div>';
    host.insertAdjacentHTML('beforeend',h);
  });
})();

;/* MO FIT Iron & Ink: Food "macro plate". Three rings (protein, carbs, fat) on a plate + kcal left. Reads DOM + targets() only. */
(function(){
  if(!window.IIfx) return;
  function n(s){return parseFloat(String(s||'').replace(/,/g,'').replace(/[^\d.\-]/g,''))||0}
  var C={P:['#FF6B1A','#FFC878'],C:['#5b6cff','#9fb0ff'],F:['#e8edf5','#8C97A8']};
  function arc(r,p,id,c){var L=2*Math.PI*r;p=Math.max(0,Math.min(1,p));
    return '<circle cx="75" cy="75" r="'+r+'" fill="none" class="iif-trk" stroke-width="8"/><circle class="iif-arc" cx="75" cy="75" r="'+r+'" fill="none" stroke="url(#'+id+')" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+L.toFixed(1)+'" stroke-dashoffset="'+L.toFixed(1)+'" transform="rotate(-90 75 75)" style="--k:'+(L*(1-p)).toFixed(1)+'"/>';}
  IIfx.register('food',function(main){
    var card=main.querySelector('#fTot'); if(!card) return;
    var rows=card.querySelectorAll('.macro'); if(rows.length<3) return;
    var v=[],t=[]; rows.forEach(function(r,i){ var sp=r.querySelectorAll('.between>span'); var b=r.querySelector('b.num'); v[i]=n(b&&b.textContent); t[i]=n(r.querySelector('.muted')&&r.querySelector('.muted').textContent); });
    var kt=0; try{ kt=Math.round(targets(S.client,typeof shownDayType==="function"?shownDayType(S.client):undefined).kcal||0); }catch(e){}
    var sm=card.querySelector('h2 small'), smTxt=sm?(sm.textContent||''):'', hasLeft=/[0-9٠-٩]/.test(smTxt), left=hasLeft?n(smTxt):0;
    var sig=[v.join(','),t.join(','),left].join('|'), cur=card.querySelector('[data-ii-food]');
    if(cur&&cur.getAttribute('data-sig')===sig) return;
    if(cur) cur.remove();
    var pc=t.map(function(x,i){return x>0?v[i]/x:0});
    var uid='f'+Math.floor(Math.random()*1e5);
    var s='<svg viewBox="0 0 150 150" aria-hidden="true" focusable="false"><defs>'+['P','C','F'].map(function(k,i){return '<linearGradient id="iif'+k+uid+'" x1="0" x2="1"><stop offset="0" stop-color="'+C[k][0]+'"/><stop offset="1" stop-color="'+C[k][1]+'"/></linearGradient>'}).join('')+'</defs>'
      +'<circle class="iif-dish" cx="75" cy="75" r="72"/><circle class="iif-rim ii-fx" cx="75" cy="75" r="68" fill="none" stroke="rgba(255,180,90,.28)" stroke-dasharray="2 6"/>'
      +arc(58,pc[0],'iifP'+uid)+arc(45,pc[1],'iifC'+uid)+arc(32,pc[2],'iifF'+uid)+'</svg>';
    var box=document.createElement('div'); box.className='ii-food'; box.setAttribute('data-ii-food','1'); box.setAttribute('data-sig',sig);
    var names=['بروتين','كارب','دهون'], cols=['#FF6B1A','#5b6cff','#e8edf5'];
    box.innerHTML='<div class="iif-plate">'+s+'<div class="iif-mid">'+(hasLeft?'<b class="cnt">0</b><small>kcal باقي</small>':'<b class="cnt">—</b><small>مفيش هدف</small>')+'</div></div><div class="iif-leg">'+names.map(function(nm,i){return '<div><i style="background:'+cols[i]+'"></i>'+nm+'<em>'+Math.round(pc[i]*100)+'%</em></div>'}).join('')+'</div>';
    var h=card.querySelector('.card-h'); if(h&&h.nextSibling) card.insertBefore(box,h.nextSibling); else card.appendChild(box);
    card.classList.add('ii-has');
    var el=box.querySelector('.cnt'); if(el&&hasLeft){ var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches; if(reduce||document.documentElement.classList.contains('ii-lite')) el.textContent=left.toLocaleString('en'); else IIfx.count(el,left); }
  });
})();

;/* MO FIT Iron & Ink: Form Lab gauge. Latest score is read from the rendered scan list. No writes. */
(function(){
  if(!window.IIfx) return;
  var ARC=157; /* length of the half circle r=50 */
  function latest(main){
    var s=main.querySelector('#flScans .fl-row .fl-score'); if(!s) return null;
    var t=(s.textContent||'').replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[^0-9]/g,'');
    var n=parseInt(t,10); return isNaN(n)?null:Math.max(0,Math.min(100,n));
  }
  function build(n){
    var has=n!==null, p=has?n/100:0, rot=-90+180*p;
    var ticks=''; for(var i=0;i<=10;i++){var a=Math.PI*(1-i/10), c=Math.cos(a), s=Math.sin(a); ticks+='<line class="ii-tick" x1="'+(70+c*60).toFixed(1)+'" y1="'+(76-s*60).toFixed(1)+'" x2="'+(70+c*64).toFixed(1)+'" y2="'+(76-s*64).toFixed(1)+'"/>';}
    var g='<div class="ii-g"><svg viewBox="0 0 140 112" aria-hidden="true"><defs><linearGradient id="iiGg" x1="0" x2="1"><stop offset="0" stop-color="#f43f5e"/><stop offset=".5" stop-color="#FFB347"/><stop offset="1" stop-color="#3ddc84"/></linearGradient></defs>'+
      '<path class="ii-trk" d="M20 76a50 50 0 01100 0" pathLength="1"/><path class="ii-arc" d="M20 76a50 50 0 01100 0" pathLength="1" style="--iik:'+(1-p).toFixed(3)+'"/>'+ticks+
      '<g class="ii-nd" style="--iir:'+rot.toFixed(1)+'deg"><path d="M70 76L70 34" style="stroke:var(--iix,#F4F1EA)" stroke-width="3" stroke-linecap="round"/></g><circle cx="70" cy="76" r="6" fill="#FF6B1A"/>'+
      '<text class="ii-num" x="70" y="108" text-anchor="middle">'+(has?'0':'--')+'</text></svg><div class="ii-cap">'+(has?'آخر سكور فورم من 100':'لسه مفيش تحليل. صوّر أول مجموعة')+'</div></div>';
    var a='<div class="ii-a"><svg viewBox="0 0 140 110" aria-hidden="true"><g class="ii-bodyg ii-fx"><path class="ii-bar" d="M34 24h72"/>'+
      '<circle class="ii-body" cx="70" cy="14" r="7"/><path class="ii-body" d="M70 21V52L48 70L56 100M70 52L90 68L82 100"/></g>'+
      '<path class="ii-ang" d="M62 58a14 14 0 00-8 8"/><path class="ii-ang" d="M70 30V50" stroke-dasharray="2 4"/>'+
      '<circle class="ii-jt ii-fx" cx="48" cy="70" r="3.6"/><circle class="ii-jt ii-fx" cx="70" cy="52" r="3.6" style="animation-delay:.3s"/><circle class="ii-jt ii-fx" cx="90" cy="68" r="3.6" style="animation-delay:.6s"/></svg>'+
      '<div class="ii-cap">زوايا ركبة · ورك · ضهر</div></div>';
    return g+a;
  }
  function paint(box,n){
    var sc=box.querySelector('.ii-num'); if(!sc||n===null) return;
    if(sc.getAttribute('data-done')==='1') return;
    sc.setAttribute('data-done','1');
    /* IIfx.count writes textContent on the element: works on SVG text */
    IIfx.count(sc,n,1300);
  }
  IIfx.register('form',function(main){
    var hero=main.querySelector('#flModeBody .card.hero'); if(!hero) return;
    var n=latest(main), key=n===null?'none':String(n);
    var old=hero.querySelector('[data-ii-form]');
    if(old&&old.getAttribute('data-k')===key) return;
    if(old) old.remove();
    var box=document.createElement('div'); box.className='ii-fgauge on'; box.setAttribute('data-ii-form','1'); box.setAttribute('data-k',key);
    box.innerHTML=build(n); hero.appendChild(box); paint(box,n);
  });
  /* score sheet (opened outside #main): glow the existing ring number, nothing moved */
  new MutationObserver(function(){
    var r=document.querySelector('.fl-hero-score svg'); if(r&&!r.classList.contains('ii-sc')) r.classList.add('ii-sc');
  }).observe(document.body,{childList:true,subtree:true});
})();

;/* MO FIT Iron & Ink: Habits streak flame. Reads only the rendered heat grid. No writes. */
(function(){
  if(!window.IIfx) return;
  function streakOf(root){
    var cells=[].slice.call(root.querySelectorAll('.heat i'));
    if(!cells.length) return null;
    var lg=function(c){return /\bl[1-4]\b/.test(c.className)};
    var ti=cells.findIndex(function(c){return c.classList.contains('today')});
    var last=ti>=0?ti:cells.length-1;
    var run=0,best=0,i;
    for(i=0;i<=last;i++){ if(lg(cells[i])){run++;best=Math.max(best,run)}else run=0; }
    var cur=0; i=last;
    if(!lg(cells[i])) i--;            /* today not logged yet: streak still alive from yesterday */
    for(;i>=0&&lg(cells[i]);i--) cur++;
    return {cur:cur,best:best,todayDone:lg(cells[last])};
  }
  var SVG='<svg viewBox="0 0 54 64" aria-hidden="true"><defs><linearGradient id="iiFg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E5500A"/><stop offset=".6" stop-color="#FF8A2A"/><stop offset="1" stop-color="#FFD58A"/></linearGradient></defs>'+
   '<g class="ii-fl-body"><path d="M27 3c2 14 20 19 20 38a20 20 0 01-40 0c0-9 4-14 8-18 1 7 4 10 8 11-2-11-1-19 4-31z" fill="url(#iiFg)" style="stroke:var(--iix,#F4F1EA)" stroke-opacity=".55" stroke-width="1.2" stroke-linejoin="round"/>'+
   '<path class="ii-fl-in" d="M27 30c1 8 11 11 11 21a11 11 0 01-22 0c0-5 2-8 5-10 1 4 2 6 4 6-1-6 0-11 2-17z" fill="#FFE9B8" opacity=".88"/></g></svg>';
  IIfx.register('habits',function(main){
    var hero=main.querySelector('.hb-hero .hb-hero-txt'), heat=main.querySelector('.heat');
    if(!hero||!heat) return;
    var s=streakOf(main); if(!s) return;
    var old=hero.querySelector('[data-ii-habits]');
    var key=s.cur+'/'+s.best+'/'+s.todayDone;
    if(old&&old.getAttribute('data-k')===key) return;
    if(old) old.remove();
    var on=s.cur>0, el=document.createElement('div');
    el.setAttribute('data-ii-habits','1'); el.setAttribute('data-k',key);
    el.className='ii-streak '+(on?'on':'off');
    var em=''; if(on) for(var i=0;i<5;i++) em+='<i class="ii-em ii-fx" style="--x:'+(-10+i*5)+'px;--d:'+(2+i*.4).toFixed(1)+'s;--w:'+(i*.45).toFixed(2)+'s;margin-left:'+(-8+i*4)+'px"></i>';
    var lab=on?(s.cur===1?'يوم التزام':s.cur===2?'يومين التزام':s.cur<11?'أيام التزام':'يوم التزام')+' ورا بعض':'الشعلة مطفية';
    var sub=on?(s.todayDone?'النهارده اتسجّل، وأطول سلسلة ليك '+s.best:'سجّل النهارده عشان الشعلة تفضل '+(s.cur>=s.best?'وتكسر رقمك':'مولّعة')):'سجّل النهارده وابدأ سلسلة جديدة';
    el.innerHTML='<div class="ii-flame">'+SVG+em+'</div><div class="ii-fl-t"><div class="ii-fl-n"><b>'+s.cur+'</b><span>'+lab+'</span></div><small>'+sub+'</small></div>';
    hero.appendChild(el);
    if(on) IIfx.count(el.querySelector('.ii-fl-n b'),s.cur,900);
  });
})();

;/* MO FIT Iron & Ink: Home "barbell of the day". Loads one plate pair per daily goal (workout, food, steps). Reads DOM only. */
(function(){
  if(!window.IIfx) return;
  var NS='http://www.w3.org/2000/svg';
  function num(s){return +(String(s||'').replace(/[^\d.]/g,''))||0}
  function read(main){
    var hero=main.querySelector('.card.hero');
    var train=!!(hero&&hero.querySelector('.hero-body'));
    var hasTrain=train;
    var tdone=false;
    var td=main.querySelector('#hToday'); if(td&&td.textContent.trim().length>0) tdone=true;
    var food=0,hn=main.querySelector('#hN svg');
    if(hn){var m=(hn.textContent||'').replace(/,/g,'').match(/(\d+)\D+?(\d+)/); if(m&&+m[2]>0) food=+m[1]/+m[2];}
    var steps=0,sn=main.querySelector('.stp-n');
    if(sn){var nums=(sn.textContent||'').replace(/,/g,'').match(/\d+/g)||[]; if(nums.length>=2&&+nums[1]>0) steps=+nums[0]/+nums[1];}
    return {hasTrain:hasTrain,t:hasTrain?(tdone?1:0):1,f:food,s:steps};
  }
  function plate(x,h,w,cls,sx,d,cx){return '<g class="iih-pl '+cls+'" style="animation-delay:'+d+'s;--sx:'+sx+'px"><rect x="'+x+'" y="'+(35-h/2)+'" width="'+w+'" height="'+h+'" rx="4" fill="none" stroke="rgba(255,255,255,.4)"/></g>';}
  function build(st){
    var hs=[58,46,34], states=[st.t>=1,st.f>=.9,st.s>=.9], g='';
    for(var i=0;i<3;i++){
      var c=states[i]?'on':'off', xl=34+i*17, xr=340-34-i*17-12;
      g+=plate(xl,hs[i],12,c,-60,.3+i*.25)+plate(xr,hs[i],12,c,60,.3+i*.25);
    }
    return '<svg viewBox="0 0 340 70" aria-hidden="true" focusable="false"><defs><linearGradient id="iihSt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8edf5"/><stop offset=".5" stop-color="#7d8798"/><stop offset="1" stop-color="#3a4252"/></linearGradient><linearGradient id="iihOp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC878"/><stop offset="1" stop-color="#E5500A"/></linearGradient></defs>'
      +'<rect class="iih-bar" x="6" y="32" width="328" height="6" rx="3"/>'
      +'<g class="ii-fx"><path class="iih-pulse" d="M6 35H100l8-20 12 42 10-22H334" fill="none" stroke="#FFB347" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" pathLength="400"/>'
      +'<circle class="iih-shock" cx="52" cy="35" r="20"/><circle class="iih-shock" style="animation-delay:2.2s" cx="288" cy="35" r="20"/></g>'+g+'</svg>';
  }
  IIfx.register('home',function(main){
    var hero=main.querySelector('.card.hero'); if(!hero) return;
    var st=read(main), sig=[st.t>=1,st.f>=.9,st.s>=.9].join(), cur=hero.querySelector('[data-ii-home]');
    if(cur&&cur.getAttribute('data-sig')===sig) return;
    if(cur) cur.remove();
    if(!st.hasTrain){ var old=hero.querySelector('[data-ii-home]'); if(old) old.remove(); return; }
    var box=document.createElement('div'); box.className='ii-home'; box.setAttribute('data-ii-home','1'); box.setAttribute('data-sig',sig);
    var n=[st.t>=1,st.f>=.9,st.s>=.9].filter(Boolean).length;
    var names=[st.hasTrain?'تمرين':'راحة','أكل','خطوات'];
    box.innerHTML=build(st)+'<div class="iih-leg">'+[st.t>=1,st.f>=.9,st.s>=.9].map(function(o,i){return '<span class="'+(o?'on':'')+'"><i></i>'+names[i]+'</span>'}).join('')+'</div><p class="iih-cap">رفعة النهارده: <b>'+n+'</b> من <b>3</b> مجموعات</p>';
    var h=hero.querySelector('.card-h'); if(h&&h.nextSibling) hero.insertBefore(box,h.nextSibling); else hero.appendChild(box);
  });
})();

;/* Iron & Ink — public Prices: spinning weight-plate medallion per tier card (b=10, s=20, v=25 KG)
   + forged corner notch. Additive, idempotent (data-ii-price). Watches the pre-login pane itself
   (it lives outside #main, so the shared IIfx watcher does not see it). */
(function(){
  var KG={"t-b":10,"t-s":20,"t-v":25};
  var GRAD={"t-b":["#e8edf5","#7d8798","#3a4252"],"t-s":["#FFC878","#E5500A","#7a2a04"],"t-v":["#FFE9A8","#E5A93B","#6b4a08"]};
  function plate(tier,uid){
    var kg=KG[tier]||10, g=GRAD[tier]||GRAD["t-b"], id="iiPl"+uid;
    return '<span class="ii-plate" aria-hidden="true"><svg viewBox="0 0 100 100">'
      +'<defs><radialGradient id="'+id+'" cx=".35" cy=".3" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/>'
      +'<stop offset=".4" stop-color="'+g[1]+'"/><stop offset="1" stop-color="'+g[2]+'"/></radialGradient></defs>'
      +'<g class="ii-plate-disk"><circle cx="50" cy="50" r="46" fill="url(#'+id+')" stroke="rgba(255,255,255,.4)"/>'
      +'<circle cx="50" cy="50" r="36" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/>'
      +'<circle cx="50" cy="50" r="9" fill="#0d0f14" stroke="rgba(255,255,255,.4)"/>'
      +'<text x="50" y="31" text-anchor="middle" font-size="14" fill="rgba(0,0,0,.65)">'+kg+'</text>'
      +'<text x="50" y="82" text-anchor="middle" font-size="12" fill="rgba(0,0,0,.65)" transform="rotate(180 50 50)">KG</text>'
      +'</g></svg></span>';
  }
  var n=0;
  function deco(){
    document.querySelectorAll("#plansPane .pq-card").forEach(function(card){
      if(card.hasAttribute("data-ii-price")) return;
      card.setAttribute("data-ii-price","1");
      var tier=(card.className.match(/t-(\w)/)||[])[0], h=card.querySelector(".pq-h");
      if(h&&tier){ var t=document.createElement("template"); t.innerHTML=plate(tier,(++n).toString(36)); h.insertBefore(t.content.firstChild,h.firstChild); }
      var notch=document.createElement("i"); notch.className="ii-notch"; notch.setAttribute("aria-hidden","true");
      card.appendChild(notch);
    });
  }
  function boot(){
    var lv=document.getElementById("loginView"); if(!lv) return setTimeout(boot,400);
    new MutationObserver(function(){ deco(); }).observe(lv,{subtree:true,childList:true});
    deco();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
})();

;/* Iron & Ink — Coach Radar: live radar stage inside the cockpit card.
   Data: ckpRows() (cockpit.js) buckets -> blips; top 3 urgent rows -> side list.
   Idempotent via data-ii-radar; decorative motion wrapped so ii-lite/reduced-motion kill it. */
(function(){
  if(!window.IIfx) return;
  function hash(s){ s=String(s||""); var h=0; for(var i=0;i<s.length;i++){ h=(h*31+s.charCodeAt(i))>>>0; } return h; }
  function clip(t,n){ t=String(t||""); return t.length>n?t.slice(0,n-1)+"…":t; }
  function svg(rows){
    var blips="",i,r,h,ang,rad,x,y;
    for(i=0;i<rows.length&&i<14;i++){
      r=rows[i]; h=hash(r.c&&r.c.id||i); ang=(h%360)*Math.PI/180; rad=24+(h%56);
      x=(100+rad*Math.cos(ang)).toFixed(1); y=(102+rad*Math.sin(ang)).toFixed(1);
      blips+='<circle class="ii-radar-blip ii-b-'+(r.bucket||"green")+(r.bucket==="red"?" hot":r.bucket==="new"?" new":"")+'" cx="'+x+'" cy="'+y+'" r="'+(r.bucket==="red"?5:4.2)+'"/>';
    }
    var urgent=rows.filter(function(r){return r.bucket==="red"||r.bucket==="new";}).slice(0,3);
    var list="";
    if(urgent.length){
      list+='<text class="ii-radar-h" x="330" y="34" text-anchor="end">مين محتاجك دلوقتي</text>';
      urgent.forEach(function(r,i){
        var yy=62+i*30, nm=clip((r.c&&(r.c.full_name||r.c.email)||"").split(" ")[0],12),
            al=clip(r.a&&r.a[0]?r.a[0].text:"",24);
        list+='<circle class="ii-b-'+r.bucket+'" cx="330" cy="'+(yy-4)+'" r="3.6"/>'
             +'<text class="ii-radar-txt" x="318" y="'+yy+'" text-anchor="end">'+nm+'</text>'
             +'<text class="ii-radar-dim" x="330" y="'+(yy+14)+'" text-anchor="end">'+al+'</text>';
      });
    } else if(rows.length){
      list+='<text class="ii-radar-h" x="330" y="34" text-anchor="end">الرادار نضيف</text>'
           +'<text class="ii-radar-dim" x="330" y="58" text-anchor="end">كل العملاء على المسار ✅</text>';
    }
    var empty=rows.length?"":'<text class="ii-radar-empty" x="100" y="106" text-anchor="middle">مفيش إشارات لسه</text>';
    return '<div class="ii-radar-stage" data-ii-radar><svg viewBox="0 0 340 210" role="img" aria-label="رادار الكوتش">'
      +'<defs><linearGradient id="iiSw" x1="0" x2="1"><stop class="ii-sweep-stop" offset="0" stop-opacity="0"/><stop class="ii-sweep-stop" offset="1" stop-opacity=".55"/></linearGradient></defs>'
      +'<circle class="ii-radar-face" cx="100" cy="102" r="90"/>'
      +'<circle class="ii-radar-ring" cx="100" cy="102" r="60"/><circle class="ii-radar-ring" cx="100" cy="102" r="30"/>'
      +'<path class="ii-radar-cross" d="M10 102h180M100 12v180"/>'
      +'<g class="ii-radar-sweep"><path d="M100 102L100 12A90 90 0 0 1 190 102z" fill="url(#iiSw)"/></g>'
      +blips+empty+list+'</svg></div>';
  }
  IIfx.register("cockpit",function(main){
    var card=main.querySelector(".card"); if(!card||card.hasAttribute("data-ii-radar")) return;
    var head=card.querySelector(".card-h"); if(!head) return;
    card.setAttribute("data-ii-radar","1");
    var rows=[]; try{ rows=(typeof ckpRows==="function"?ckpRows():[])||[]; }catch(e){}
    var tmp=document.createElement("div"); tmp.innerHTML=svg(rows);
    head.insertAdjacentElement("afterend",tmp.firstChild);
    /* count-up on the summary stats */
    card.parentElement&&main.querySelectorAll(".ckp-sum .v.num:not([data-ii-count])").forEach(function(el){
      var to=parseInt(String(el.textContent).replace(/[^\d]/g,""),10);
      el.setAttribute("data-ii-count","1");
      if(!isNaN(to)&&to>0) IIfx.count(el,to);
    });
  });
})();

;/* Iron & Ink — public Sign-up: a barbell at the top of the form; each completed
   section slams a plate onto the bar (name, WhatsApp, email+password, training days).
   Pure DOM reads, no submits touched. Idempotent (data-ii-signup); watches #loginView. */
(function(){
  var SLOT_X=[46,65,84,103]; /* plates stack on one end of the bar, like the concept */
  function stage(){
    var plates=SLOT_X.map(function(x,i){
      return '<rect class="ii-su-plate" data-ii-plate="'+i+'" x="'+x+'" y="7" width="12" height="34" rx="3"/>';
    }).join("");
    return '<div class="ii-su-stage" data-ii-signup><svg viewBox="0 0 340 48" role="img" aria-label="تقدم ملء البيانات">'
      +'<defs><linearGradient id="iiSuSt" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8edf5"/><stop offset=".5" stop-color="#7d8798"/><stop offset="1" stop-color="#3a4252"/></linearGradient>'
      +'<linearGradient id="iiSuOp" x1="0" x2="0" y1="0" y2="1"><stop class="ii-su-platestop2" offset="0"/><stop class="ii-su-platestop" offset="1"/></linearGradient></defs>'
      +'<rect class="ii-su-bar" x="10" y="21" width="320" height="6" rx="3"/>'
      +plates+'</svg><div class="ii-su-cap">كمّل بياناتك — <b>البار بيتحمّل</b> 🏋️</div></div>';
  }
  function val(p,sel){ var el=p.querySelector(sel); return el?String(el.value||"").trim():""; }
  function check(pane){
    var st=pane.querySelector("[data-ii-signup]"); if(!st) return;
    var done=pane.querySelector("#suDone:not(.hidden)");
    var ok=[
      val(pane,"#suName").length>=2,
      val(pane,"#suPhone").replace(/\D/g,"").length>=10,
      /@.+\./.test(val(pane,"#suEmail"))&&val(pane,"#suPass").length>=8,
      pane.querySelectorAll("#suDays .chip.on").length>0
    ];
    st.querySelectorAll("[data-ii-plate]").forEach(function(r,i){
      r.classList.toggle("on",!!done||!!ok[i]);
    });
  }
  function deco(){
    var pane=document.getElementById("signupPane");
    if(!pane||pane.hasAttribute("data-ii-su")||!pane.querySelector("#suForm")) return;
    pane.setAttribute("data-ii-su","1");
    var t=document.createElement("template"); t.innerHTML=stage();
    pane.insertBefore(t.content.firstChild,pane.firstChild);
    pane.addEventListener("input",function(){ check(pane); });
    pane.addEventListener("click",function(){ setTimeout(function(){ check(pane); },0); });
    check(pane);
  }
  function boot(){
    var lv=document.getElementById("loginView"); if(!lv) return setTimeout(boot,400);
    new MutationObserver(function(){ deco(); var p=document.getElementById("signupPane"); if(p) check(p); })
      .observe(lv,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
    deco();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
})();

;/* Theme switch: small button top-left of the header. Cycles Dark > Light > Follow phone. */
(function(){
  if(!window.IIfx) return;
  var ICO={dark:'<path d="M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z"/>',light:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.2 5.2L7 7M17 17l1.8 1.8M5.2 18.8L7 17M17 7l1.8-1.8"/>',auto:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17" /><path d="M12 3.5a8.5 8.5 0 010 17z" fill="currentColor"/>'};
  var NM={dark:'داكن',light:'فاتح',auto:'زي موبايلك'};
  function cur(){return localStorage.getItem('ii-theme')||'dark'}
  function paint(b){var v=cur();b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+ICO[v]+'</svg>';b.title=b.setAttribute('aria-label','الثيم: '+NM[v])||''}
  function mk(){
    var t=document.getElementById('top'); if(!t) return;
    if(t.querySelector('.ii-theme-btn')) return;
    var top=t.querySelector('.top-row')||t.querySelector('.top')||t; var b=document.createElement('button'); b.type='button'; b.className='ii-theme-btn'; paint(b);
    b.onclick=function(){var n={dark:'light',light:'auto',auto:'dark'}[cur()];window.iiTheme(n);paint(b);toast(n)};
    top.appendChild(b);
  }
  function toast(n){var o=document.querySelector('.ii-theme-toast');if(o)o.remove();var e=document.createElement('div');e.className='ii-theme-toast';e.textContent='الثيم: '+NM[n];document.body.appendChild(e);setTimeout(function(){e.classList.add('out')},1400);setTimeout(function(){e.remove()},1900)}
  IIfx.register('*',function(){mk()});
  new MutationObserver(function(){mk()}).observe(document.body,{childList:true,subtree:true});
})();

;/* MO FIT Iron & Ink: Train "plate loader". For barbell lifts, draws the plates for the weight typed in the sets. Reads DOM only. */
(function(){
  if(!window.IIfx) return;
  var BAR=20, PL=[[25,58,13,'#E5500A'],[20,52,12,'#FF6B1A'],[15,46,11,'#FF8A2A'],[10,40,10,'#FFA24A'],[5,32,8,'#FFC878'],[2.5,26,7,'#e8edf5'],[1.25,22,6,'#aeb4bf']];
  function isBarbell(n){ n=n||''; if(/dumbbell|\bDB\b|machine|smith|cable|assisted|push-up|dip|pull-up|pulldown|\bSa\b/i.test(n)) return false; return /barbell|\bBB\b|bench press|back squat|front squat|deadlift|overhead press|\bOHP\b|hip thrust|\bRDL\b|romanian/i.test(n); }
  function split(w){ var side=(w-BAR)/2, out=[]; if(side<=0) return out; PL.forEach(function(p){ while(side>=p[0]-1e-9&&out.length<8){ out.push(p); side-=p[0]; } }); return out; }
  function wOf(ex){ var v=0; ex.querySelectorAll('input[data-k="weight"]').forEach(function(i){ var x=parseFloat(String(i.value).replace(',','.')); if(x>0) v=x; }); return v; }
  function fmt(x){return (Math.round(x*100)/100).toString()}
  function svg(pls,uid){
    var g='',n=pls.length, x=0, mid=170;
    // bar 340 wide; collar block at each end of the loadable sleeve
    var body='<rect class="iit-bar" x="4" y="32" width="332" height="6" rx="3" fill="url(#iitSt'+uid+')"/><rect x="'+(mid-24)+'" y="26" width="48" height="18" rx="3" style="fill:var(--ii-plate,#2a3142)" stroke="#8C97A8" opacity=".85"/>';
    var off=0;
    pls.forEach(function(p,i){
      var w=p[2], xl=mid-30-off-w, xr=mid+30+off;
      var d=(.15+i*.14).toFixed(2);
      g+='<g class="iit-pl" style="animation-delay:'+d+'s;--sx:-60px"><rect x="'+xl+'" y="'+(35-p[1]/2)+'" width="'+w+'" height="'+p[1]+'" rx="3" fill="'+p[3]+'"/></g>';
      g+='<g class="iit-pl" style="animation-delay:'+d+'s;--sx:60px"><rect x="'+xr+'" y="'+(35-p[1]/2)+'" width="'+w+'" height="'+p[1]+'" rx="3" fill="'+p[3]+'"/></g>';
      off+=w+3;
    });
    var fx=n?'<g class="ii-fx"><circle class="iit-shock" cx="'+(mid-40)+'" cy="35" r="22"/><circle class="iit-shock" style="animation-delay:1.1s" cx="'+(mid+40)+'" cy="35" r="22"/></g>':'';
    return '<svg viewBox="0 0 340 70" aria-hidden="true" focusable="false"><defs><linearGradient id="iitSt'+uid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8edf5"/><stop offset=".5" stop-color="#7d8798"/><stop offset="1" stop-color="#3a4252"/></linearGradient></defs>'+body+g+fx+'</svg>';
  }
  function cap(w,pls){
    if(!w) return 'اكتب الوزن وهتشوف الأطباق · البار فاضي <bdi>'+BAR+' kg</bdi>';
    if(w<=BAR) return 'البار فاضي · <bdi>'+BAR+' kg</bdi>';
    var cnt={}; pls.forEach(function(p){cnt[p[0]]=(cnt[p[0]]||0)+1});
    var parts=Object.keys(cnt).sort(function(a,b){return b-a}).map(function(k){return (cnt[k]>1?cnt[k]+'×':'')+k});
    var side=pls.reduce(function(a,p){return a+p[0]},0), tot=BAR+2*side;
    return '<bdi>'+BAR+' + 2×('+parts.join(' + ')+') = '+fmt(tot)+' kg</bdi>'+(Math.abs(tot-w)>.01?'<small>أقرب تحميل للوزن <bdi>'+fmt(w)+' kg</bdi> بأطباق الجيم العادية</small>':'');
  }
  var uidN=0;
  function upd(ex){
    var box=ex.querySelector('[data-ii-train]'); var w=wOf(ex), sig=String(w);
    if(box&&box.getAttribute('data-sig')===sig) return;
    var pls=split(w); if(box) box.remove();
    box=document.createElement('div'); box.className='ii-train'; box.setAttribute('data-ii-train','1'); box.setAttribute('data-sig',sig);
    box.innerHTML=svg(pls,++uidN)+'<p class="iit-cap">'+cap(w,pls)+'</p>';
    var b=ex.querySelector('.ex-b'); if(!b) return;
    var sh=b.querySelector('.set-head'); if(sh) b.insertBefore(box,sh); else b.insertBefore(box,b.firstChild);
  }
  IIfx.register('train',function(main){
    main.querySelectorAll('.ex').forEach(function(ex){
      var nm=(ex.querySelector('.ex-t b')||{}).textContent;
      if(isBarbell(nm)) upd(ex);
    });
    if(!main.__iitEv){ main.__iitEv=1;
      var h=function(e){ var ex=e.target.closest&&e.target.closest('.ex'); if(ex) setTimeout(function(){ if(ex.querySelector('[data-ii-train]')) upd(ex); },60); };
      ['input','change','click'].forEach(function(t){ main.addEventListener(t,h,true); });
    }
  });
})();

;
