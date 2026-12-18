/* ======================================================================
   MOFIT — simplified client interface (واجهة مبسطة)

   One switch per client, stored on the client record: profiles.ui_mode
   ('simple' | 'pro'). The coach flips it from the client's card in the
   dashboard. Existing clients default to 'pro', so nothing changes for
   anyone until the coach chooses it for that client.

   Same app, same components, same design tokens, same animations. In
   simple mode there are fewer screens, bigger type, one plain idea per
   screen and one clear action; the advanced widgets (charts, drawers,
   trackers, league, exports) are hidden rather than removed, so flipping
   the switch back restores the full app instantly.
   ====================================================================== */
(function(){
if(window.__mfSimple) return; window.__mfSimple=1;

/* the four screens a beginner actually needs, in plain Egyptian Arabic */
const SIMPLE_TABS=[["home","النهارده"],["train","تمريني"],["food","أكلي"],["habits","يومي"]];

/* what simple mode hides, per screen. Everything else stays exactly where it is. */
const HIDE={
  home:["#hSteps","#hReady",".hc-drawer",".card.tip","#fcwCard"],
  train:["#tTools","#tPrep","#failCard"],
  food:["#dtBar","#smCard",".dp-btn"],
  habits:[".hb-week",".hb-hist","#ghSlot","#cycSlot"]
};

const CSS=`
html.mf-simple{font-size:17.6px}
html.mf-simple #main .card{border-radius:22px}
html.mf-simple #main .muted,html.mf-simple #main small{font-size:max(12.5px,1em)}
html.mf-simple #main .hint{font-size:14px;line-height:1.8}
html.mf-simple #nav button span{font-size:12px;font-weight:800}
html.mf-simple #nav button{min-height:60px}
/* the one action per screen */
.mf-hero{position:relative;overflow:hidden;border-radius:26px;padding:20px 18px 18px;margin:0 0 14px;
  background:linear-gradient(160deg,rgba(255,107,26,.20),rgba(255,107,26,.05) 55%,rgba(255,255,255,.03));
  border:1px solid rgba(255,146,72,.34);box-shadow:0 20px 44px -26px rgba(255,107,26,.85);
  animation:mfHeroIn .5s cubic-bezier(.22,1,.36,1) both}
@keyframes mfHeroIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.mf-hero:before{content:"";position:absolute;inset:-40% -10% auto;height:120px;
  background:radial-gradient(60% 100% at 50% 0%,rgba(255,146,72,.30),transparent 70%);pointer-events:none}
.mf-hero .mf-k{display:flex;align-items:center;gap:8px;font:800 11.5px/1 var(--font-num,system-ui);
  letter-spacing:.16em;color:#FFB070;text-transform:uppercase;margin-bottom:10px}
.mf-hero .mf-k i{width:6px;height:6px;border-radius:50%;background:#FF6B1A;box-shadow:0 0 0 4px rgba(255,107,26,.18);animation:mfDot 2.4s ease-in-out infinite}
@keyframes mfDot{0%,100%{box-shadow:0 0 0 3px rgba(255,107,26,.16)}50%{box-shadow:0 0 0 8px rgba(255,107,26,.05)}}
.mf-hero h2{margin:0 0 6px;font:800 23px/1.3 var(--disp);color:#fff}
.mf-hero p{margin:0 0 16px;font-size:15px;line-height:1.75;color:#C9D3E3}
.mf-hero .mf-go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:58px;
  border:0;border-radius:18px;font:800 18px/1.2 var(--disp);color:#fff;cursor:pointer;
  background:linear-gradient(135deg,#FF5A0A,#FFA24D);box-shadow:0 14px 30px -12px rgba(255,107,26,.9),inset 0 1px 0 rgba(255,255,255,.35);
  position:relative;overflow:hidden;transition:transform .18s cubic-bezier(.22,1,.36,1)}
.mf-hero .mf-go:active{transform:scale(.985)}
.mf-hero .mf-go:after{content:"";position:absolute;top:0;bottom:0;left:-70px;width:60px;
  background:linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent);transform:skewX(-20deg);
  animation:mfShine 4.2s ease-in-out infinite}
@keyframes mfShine{0%,60%{left:-70px}100%{left:115%}}
@media(prefers-reduced-motion:reduce){.mf-hero,.mf-hero .mf-go:after,.mf-hero .mf-k i{animation:none}.mf-hero .mf-go:after{display:none}}
.mf-more{display:block;width:100%;margin:12px 0 0;padding:12px;border-radius:14px;border:1px dashed rgba(255,255,255,.22);
  background:transparent;color:#C9D3E3;font:700 13.5px/1.2 var(--disp);cursor:pointer}
`;

function injectCSS(){
  if(document.getElementById("mfSimpleCSS")) return;
  const s=document.createElement("style"); s.id="mfSimpleCSS"; s.textContent=CSS;
  document.head.appendChild(s);
}

/* which mode is this screen in? a coach looking at a client sees that client's mode */
function mode(){
  try{
    if(typeof S==="undefined"||!S||!S.me) return null;
    if(S.me.role==="coach") return S.client?(S.client.ui_mode||"pro"):null;
    return S.me.ui_mode||"pro";
  }catch(e){ return null; }
}
function simpleOn(){ return mode()==="simple"; }

/* ---- one plain idea + one action, per screen ---- */
function heroFor(tab){
  if(window.mfPlanFuture&&window.mfPlanFuture()&&(tab==="home"||tab==="train")) return null;
  const hero=document.querySelector("#main .card.hero");
  const rest=!!(hero&&/راحة/.test(hero.innerText||""));
  if(tab==="home") return rest
    ? {k:"يوم راحة",t:"يوم راحة",p:"مش محتاج تمرين النهارده.",b:"سجّل أكلك النهارده",go:()=>{S.tab="food";render();}}
    : {k:"تمرين النهارده",t:"تمرينك مستنيك",p:"افتح تمرينك وسجّل كل مجموعة.",b:"افتح التمرين",go:()=>{S.tab="train";render();}};
  if(tab==="train") return {k:"تمريني",t:"تمرينك",p:"التمارين تحت. سجّل الوزن والتكرار بعد كل مجموعة.",b:"روح لأول تمرين",go:()=>{const el=document.getElementById("exList")||document.querySelector("#main .card");el&&el.scrollIntoView({behavior:"smooth",block:"start"});}};
  if(tab==="food") return {k:"أكلي",t:"سجّل اللي أكلته",p:"كل صنف بيتحسب لوحده.",b:"سجّل صنف",go:()=>{
      const b=[...document.querySelectorAll("#meals button")].find(x=>/سجّل صنف/.test(x.innerText||""));
      if(b) return b.click();
      const m=document.getElementById("meals"); m&&m.scrollIntoView({behavior:"smooth",block:"start"});
    }};
  if(tab==="habits") return {k:"يومي",t:"سجّل يومك",p:"نومك ومياهك وحالتك.",b:"افتح دفتر النهارده",go:()=>{
      const t=document.querySelector(".hb-tray"); t&&t.scrollIntoView({behavior:"smooth",block:"center"});
    }};
  return null;
}

function paint(){
  const on=simpleOn();
  const html=document.documentElement;
  html.classList.toggle("mf-simple",on);
  if(!on){
    document.querySelectorAll(".mf-hero").forEach(n=>n.remove());
    document.querySelectorAll('#main [data-mf-hidden="1"]').forEach(n=>{ n.style.display=""; delete n.dataset.mfHidden; });
    return;
  }
  injectCSS();
  const tab=(typeof S!=="undefined"&&S&&S.tab)||"home";
  (HIDE[tab]||[]).forEach(sel=>{ document.querySelectorAll("#main "+sel).forEach(n=>{ if(n.dataset.mfHidden!=="1"){ n.dataset.mfHidden="1"; n.style.display="none"; } }); });
  const main=document.getElementById("main"); if(!main) return;
  const host=main.lastElementChild; if(!host||!host.children.length) return;
  const old=main.querySelector(".mf-hero");
  if(old&&old.dataset.tab===tab) return;
  const h=heroFor(tab); if(!h) return;
  if(old) old.remove();
  const d=document.createElement("div");
  d.className="mf-hero"; d.dataset.tab=tab;
  d.innerHTML=`<div class="mf-k"><i></i>${h.k}</div><h2>${h.t}</h2><p>${h.p}</p><button type="button" class="mf-go">${h.b}</button>`;
  d.querySelector(".mf-go").onclick=e=>{ e.preventDefault(); try{ h.go(); }catch(_){} };
  host.insertBefore(d,host.firstChild);
  /* one thing to do: on Home everything else waits behind one tap */
  if(tab==="home"){
    const keep=[d];
    [...host.children].forEach(el=>{ if(keep.indexOf(el)<0&&el.id!=="hCI"){ el.dataset.mfFold="1"; el.style.display="none"; } });
    const more=document.createElement("button");
    more.type="button"; more.className="mf-more"; more.textContent="شوف باقي يومك";
    more.onclick=()=>{ host.querySelectorAll('[data-mf-fold="1"]').forEach(el=>{ el.style.display=""; delete el.dataset.mfFold; }); more.remove(); };
    d.appendChild(more);
  }
}

/* ---- fewer screens: the same nav, filtered and renamed in plain Arabic ---- */
try{
  const _tabs=tabs;
  tabs=function(){
    const t=_tabs.apply(this,arguments);
    if(!simpleOn()) return t;
    return t.filter(x=>SIMPLE_TABS.some(s=>s[0]===x[0])).map(x=>{ const s=SIMPLE_TABS.find(y=>y[0]===x[0]); return [x[0],s[1]]; });
  };
}catch(e){}

/* ---- re-apply after every render ---- */
try{
  const _render=render;
  render=function(){ const r=_render.apply(this,arguments); try{ paint(); }catch(e){} return r; };
}catch(e){}
try{
  const _openClient=openClient;
  openClient=async function(){ const r=await _openClient.apply(this,arguments); try{ paint(); }catch(e){} return r; };
}catch(e){}

/* a safety net for renders that do not go through the wrapped functions */
function watch(){
  const main=document.getElementById("main");
  if(!main||main.__mfWatch) return;
  main.__mfWatch=1;
  let t=0;
  new MutationObserver(()=>{ clearTimeout(t); t=setTimeout(()=>{ try{ paint(); }catch(e){} },60); })
    .observe(main,{childList:true,subtree:false});
}
if(document.readyState!=="loading"){ watch(); setTimeout(()=>{try{paint();}catch(e){}},800); }
else document.addEventListener("DOMContentLoaded",()=>{ watch(); setTimeout(()=>{try{paint();}catch(e){}},800); });

/* the coach flips the switch in the dashboard: this applies it without a reload */
window.mfSimpleRefresh=function(){ try{ paint(); }catch(e){} };
})();
