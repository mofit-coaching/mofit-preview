/* ======================================================================
   MOFIT — plan start date (تاريخ بداية الخطة)

   The coach sets it from the client's card in the dashboard. Everything
   that counts time for that client already reads profiles.start_date
   (currentWeek, the week ring, today's workout day, progress weeks), so
   one date drives all of it.

   A future date: the client sees "خطتك هتبدأ يوم ..." on Home and Train
   until that day arrives, and the counting starts on its own because
   every counter is computed from the date, not stored.
   No date: exactly what the app does today (week 1 from today).
   ====================================================================== */
(function(){
if(window.__mfStartDate) return; window.__mfStartDate=1;

function arDate(iso){
  try{
    const d=new Date(iso+"T00:00:00");
    return d.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long"});
  }catch(e){ return iso; }
}
function daysTo(iso){
  try{ return Math.round((new Date(iso+"T00:00:00")-new Date(today()+"T00:00:00"))/864e5); }catch(e){ return 0; }
}
/* the client record the current screen belongs to */
function who(){
  try{
    if(typeof S==="undefined"||!S||!S.me) return null;
    if(S.me.role==="coach") return S.client||null;
    return S.client||S.me;
  }catch(e){ return null; }
}
window.mfPlanStart=function(){
  const p=who(); if(!p||!p.start_date) return null;
  const n=daysTo(p.start_date);
  return {date:p.start_date,days:n,future:n>0};
};
window.mfPlanFuture=function(){ const s=window.mfPlanStart(); return !!(s&&s.future); };

const CSS=`
.mf-start{margin:0 0 14px;padding:16px 16px 15px;border-radius:22px;position:relative;overflow:hidden;
  background:linear-gradient(160deg,rgba(91,108,255,.20),rgba(91,108,255,.05) 60%,rgba(255,255,255,.03));
  border:1px solid rgba(122,138,255,.42);box-shadow:0 18px 40px -26px rgba(91,108,255,.9);
  animation:mfStartIn .5s cubic-bezier(.22,1,.36,1) both}
@keyframes mfStartIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.mf-start .k{display:flex;align-items:center;gap:8px;font:800 11.5px/1 var(--font-num,system-ui);letter-spacing:.16em;
  color:#A9B4FF;text-transform:uppercase;margin-bottom:9px}
.mf-start h2{margin:0 0 6px;font:800 21px/1.35 var(--disp);color:#fff}
.mf-start p{margin:0;font-size:14px;line-height:1.8;color:#C6CEE4}
.mf-start .cd{display:flex;gap:8px;margin-top:12px}
.mf-start .cd span{flex:1;text-align:center;padding:9px 4px;border-radius:14px;background:rgba(255,255,255,.07);
  border:1px solid rgba(255,255,255,.12);font:800 20px/1 var(--font-num,system-ui);color:#fff}
.mf-start .cd span small{display:block;margin-top:5px;font:600 10.5px/1 var(--disp);color:#9AA6BA;letter-spacing:0}
@media(prefers-reduced-motion:reduce){.mf-start{animation:none}}
`;

function coachChip(p){
  /* inside the client: the coach sees and changes the start date in one tap */
  const main=document.getElementById("main"); if(!main) return;
  const host=main.lastElementChild; if(!host) return;
  const tab=(typeof S!=="undefined"&&S&&S.tab)||"";
  const old=main.querySelector(".mf-sdchip");
  if(!(S.me&&S.me.role==="coach"&&S.client&&tab==="hub")){ if(old) old.remove(); return; }
  const d=(S.client.start_date||"");
  if(old&&old.dataset.d===d) return;
  if(old) old.remove();
  if(!document.getElementById("mfSdCSS")){ const st=document.createElement("style"); st.id="mfSdCSS";
    st.textContent=".mf-sdchip{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;margin:0 0 12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12)}.mf-sdchip b{font:700 13px/1.4 var(--disp);color:#E6EBF5}.mf-sdchip small{display:block;color:#9AA6BA;font-size:11px}.mf-sdchip button{margin-inline-start:auto;flex:none;font:800 11.5px/1 var(--disp);padding:9px 12px;border-radius:99px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#C9D3E3;cursor:pointer}";
    document.head.appendChild(st); }
  const el=document.createElement("div");
  el.className="mf-sdchip"; el.dataset.d=d;
  el.innerHTML=`<div><b>تاريخ بداية الخطة</b><small>${d?arDate(d)+" · الأسبوع "+currentWeek(S.client):"مش متحدد — الحساب من النهارده"}</small></div><button type="button">${d?"تغيير":"حدّد التاريخ"}</button>`;
  el.querySelector("button").onclick=()=>{ if(window.mfStartDateSheet) window.mfStartDateSheet(S.client); };
  host.insertBefore(el,host.firstChild);
}

function paint(){
  const p=who(); if(!p) return;
  try{ coachChip(p); }catch(e){}
  const tab=(typeof S!=="undefined"&&S&&S.tab)||"home";
  const main=document.getElementById("main"); if(!main) return;
  const host=main.lastElementChild; if(!host) return;
  const s=window.mfPlanStart();
  const old=main.querySelector(".mf-start");
  const want=(s&&s.future&&(tab==="home"||tab==="train"));
  if(!want){ if(old) old.remove(); return; }
  if(old&&old.dataset.d===s.date&&old.dataset.t===tab) return;
  if(old) old.remove();
  if(!document.getElementById("mfStartCSS")){ const st=document.createElement("style"); st.id="mfStartCSS"; st.textContent=CSS; document.head.appendChild(st); }
  const d=document.createElement("div");
  d.className="mf-start"; d.dataset.d=s.date; d.dataset.t=tab;
  const dd=Math.max(0,s.days);
  const daysWord=(n)=> n===1?"يوم واحد": n===2?"يومين": (n>=3&&n<=10)?n+" أيام": n+" يوم";
  const left=(n)=> n===1?"باقي يوم واحد": n===2?"باقي يومين": "باقي "+n+" أيام";
  d.innerHTML=`<div class="k">بداية الخطة</div>
    <h2>خطتك هتبدأ يوم ${arDate(s.date)}</h2>
    <p>${left(dd)} على بداية خطتك. أول ما اليوم ده يجي، كل حاجة بتبدأ لوحدها من يوم 1.</p>
    <div class="cd"><span>${dd}<small>${dd===1?"يوم فاضل":(dd===2?"يومين فاضلين":(dd>=3&&dd<=10?"أيام فاضلة":"يوم فاضل"))}</small></span></div>`;
  host.insertBefore(d,host.firstChild);
  /* nothing to do before day 1: the rest of Home waits behind one tap */
  const simpleMode=document.documentElement.classList.contains("mf-simple");
  if(simpleMode&&(tab==="home"||tab==="train")){
    const others=[...host.children].filter(el=>el!==d);
    if(others.length){
      others.forEach(el=>{ el.dataset.mfFold="1"; el.style.display="none"; });
      const more=document.createElement("button");
      more.type="button"; more.className="mf-more"; more.textContent="شوف خطتك";
      more.style.cssText="display:block;width:100%;margin:12px 0 0;padding:12px;border-radius:14px;border:1px dashed rgba(255,255,255,.22);background:transparent;color:#C9D3E3;font:700 13.5px/1.2 var(--disp);cursor:pointer";
      more.onclick=()=>{ host.querySelectorAll('[data-mf-fold="1"]').forEach(el=>{ el.style.display=""; delete el.dataset.mfFold; }); more.remove(); };
      d.appendChild(more);
    }
  } else if(tab==="home"||tab==="train"){
    /* full app: only today's workout waits until day 1, everything else stays */
    host.querySelectorAll(".card.hero").forEach(el=>{ el.style.display="none"; });
  }
}

/* ---- coach: set the date from the client's card ---- */
window.mfStartDateSheet=function(c){
  if(!c) return;
  const cur=c.start_date||"";
  const body=openSheet(`<div class="between"><b style="font-size:1.05rem">تاريخ بداية الخطة</b><button class="btn sm ghost" data-close>✕</button></div>
    <p class="hint" style="margin:10px 0 12px">كل حاجة بتتحسب من التاريخ ده: رقم الأسبوع، تمرين النهارده، التقدم. لو حطيته في المستقبل، العميل هيشوف "خطتك هتبدأ يوم …" لحد ما اليوم ده يجي.</p>
    <label class="f">العميل<b style="display:block;margin-top:4px">${esc(c.full_name||c.email)}</b></label>
    <label class="f">تبدأ الخطة يوم<input type="date" id="sdDate" value="${esc(cur||today())}"></label>
    <div class="row" style="display:flex;gap:8px;margin-top:12px">
      <button class="btn primary" id="sdSave" style="flex:1">💾 احفظ التاريخ</button>
      <button class="btn ghost" id="sdClear">امسح</button>
    </div>`);
  body.querySelector("#sdSave").onclick=async()=>{
    const v=body.querySelector("#sdDate").value||null;
    if(!v) return toast("اختار تاريخ");
    const { error }=await sb.from("profiles").update({start_date:v}).eq("id",c.id);
    if(error) return toast(error.message);
    c.start_date=v; if(S.client&&S.client.id===c.id) S.client.start_date=v;
    toast("✓ الخطة بتبدأ "+arDate(v)); closeSheet();
    if(window.mfStartRefresh) mfStartRefresh();
    if(typeof render==="function") render();
  };
  body.querySelector("#sdClear").onclick=async()=>{
    const { error }=await sb.from("profiles").update({start_date:null}).eq("id",c.id);
    if(error) return toast(error.message);
    c.start_date=null; if(S.client&&S.client.id===c.id) S.client.start_date=null;
    toast("✓ اتشال — الحساب رجع زي الأول"); closeSheet(); if(typeof render==="function") render();
  };
};
window.mfStartRefresh=function(){ try{ paint(); }catch(e){} };

try{
  const _render=render;
  render=function(){ const r=_render.apply(this,arguments); try{ paint(); }catch(e){} return r; };
}catch(e){}
try{
  const _openClient=openClient;
  openClient=async function(){ const r=await _openClient.apply(this,arguments); try{ paint(); }catch(e){} return r; };
}catch(e){}
function watch(){
  const main=document.getElementById("main");
  if(!main||main.__mfStartWatch) return;
  main.__mfStartWatch=1;
  let t=0;
  new MutationObserver(()=>{ clearTimeout(t); t=setTimeout(()=>{ try{ paint(); }catch(e){} },80); }).observe(main,{childList:true,subtree:false});
}
if(document.readyState!=="loading"){ watch(); setTimeout(()=>{try{paint();}catch(e){}},900); }
else document.addEventListener("DOMContentLoaded",()=>{ watch(); setTimeout(()=>{try{paint();}catch(e){}},900); });
})();
