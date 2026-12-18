/* MO FIT sales chat (مساعد المبيعات). Free: no AI provider, no server, no cost.
   Answers from facts the coach confirmed, shows live prices when the price table loads,
   qualifies the visitor (goal, days, level) and hands them to the coach on WhatsApp with a ready message.
   Only on the logged-out landing. Never promises results. Medical questions go to the coach. */
(function(){
"use strict";
var WA="201093047225";
var PRICE={b:[300,810,1530,2700],s:[500,1350,2550,4500],v:[1000,2700,5100,9000]};
var NAMES={b:"البرنامج",s:"المتابعة",v:"واحد لواحد VIP"};
var MONTHS=[1,3,6,12];
try{ if(window.sb&&sb.from){ sb.from("price_plans").select("*").eq("active",true).order("position").then(function(r){
  if(!r||!r.data||!r.data.length)return; var m={b:{},s:{},v:{}};
  r.data.forEach(function(p){var t=String(p.id).charAt(0); if(m[t]) m[t][p.months]=p.price;});
  ["b","s","v"].forEach(function(t){ if(MONTHS.every(function(x){return m[t][x];})) PRICE[t]=MONTHS.map(function(x){return m[t][x];}); });
}).catch(function(){}); } }catch(e){}
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,",");}
function priceText(){
  return "الباقات (بالجنيه المصري):\n• "+NAMES.b+": "+fmt(PRICE.b[0])+" في الشهر. برنامج تمرين وأكل مخصوص ليك جوه التطبيق من غير متابعة.\n• "+NAMES.s+": "+fmt(PRICE.s[0])+" في الشهر. نفس البرنامج مع متابعة أسبوعية من الكوتش وشات مباشر.\n• "+NAMES.v+": "+fmt(PRICE.v[0])+" في الشهر. متابعة يومية، رد خلال 24 ساعة، مراجعة فيديوهات التمرين ومكالمة شهرية.\nالاشتراك الأطول أرخص: 3 شهور "+fmt(PRICE.s[1])+" و6 شهور "+fmt(PRICE.s[2])+" و12 شهر "+fmt(PRICE.s[3])+" في باقة المتابعة (مثال).";
}
var FAQ=[
 {k:["سعر","اسعار","أسعار","بكام","كام","تكلف","باقة","باقات","اشتراك","عروض","خصم","فلوس"],a:function(){return priceText();},chips:["ازاي ادفع؟","عايز اشترك"]},
 {k:["ادفع","دفع","انستا","instapay","فودافون","كاش"],a:function(){return "الدفع بـ Instapay قبل ما الكوتش يعمل البرنامج. الكوتش بيبعتلك التفاصيل على واتساب بعد ما تختار الباقة.";},chips:["البرنامج بيجهز امتى؟","عايز اشترك"]},
 {k:["امتى","يجهز","وقت","مدة التسليم","يتسلم","يخلص"],a:function(){return "البرنامج بيتسلم بعد حوالي يومين لـ 3 أيام من ما الدفع يتأكد.";},chips:["الأسعار","عايز اشترك"]},
 {k:["بنات","ست","سيدة","انسة","أنسة","حريمي","women","girl"],a:function(){return "أيوه، الكوتش بيدرب بنات كمان وليهم نظام مختلف يناسبهم.";},chips:["الأسعار","كلم الكوتش"]},
 {k:["معتمد","شهادة","شهاده","iasst","مؤهل","خبرة","خبره","مين الكوتش","محمد"],a:function(){return "الكوتش محمد علي مدرب لياقة معتمد (Certified Fitness Trainer) من IASST فيينا، أكتوبر 2026. هو لسه بادئ في التدريب أونلاين، وبيتابع كل عميل بنفسه. من غير وعود فاضية ولا نتايج متفبركة.";},chips:["الأسعار","كلم الكوتش"]},
 {k:["نتيجة","نتايج","نتائج","اضمن","ضمان","هنزل","هخس","هتخس","كيلو"],a:function(){return "مفيش حد صادق يضمنلك رقم أو نتيجة. النتيجة بتتوقف على التزامك بالتمرين والأكل. اللي الكوتش بيضمنه إن برنامجك يتبني على هدفك وإنه يتابعك ويعدّله على حسب تقدمك.";},chips:["الأسعار","استشارة مجانية"]},
 {k:["استشارة","استشاره","مجان","تجربة","جرب"],a:function(){return "تقدر تسأل الكوتش عن هدفك على واتساب قبل ما تشترك، من غير التزام.";},chips:["استشارة مجانية","الأسعار"]},
 {k:["علم","دراسة","مقال","مصدر"],a:function(){return "في صفحة «علم الجيم» مقالات بمصادرها العلمية، زي أجزاء عضلة الكتف وكمية البروتين.";},link:{t:"افتح علم الجيم",u:"gym-science.html"}},
 {k:["اصابة","إصابة","اصابه","مرض","سكر","ضغط","قلب","حامل","دكتور","الم","ألم","علاج","ركبة","ضهر","ظهر","مكمل","منشط","ستيرويد"],a:function(){return "السؤال ده محتاج الكوتش يراجعه معاك شخصياً، ومش هينفع أرد عليه هنا. وفي أي حالة طبية أو إصابة اسأل دكتورك الأول.";},chips:["كلم الكوتش"],hand:"medical"},
 {k:["تطبيق","اب","app","موبايل","ايفون","اندرويد"],a:function(){return "الاشتراك بيديك حساب في تطبيق MO FIT: برنامج التمرين، الأكل، تسجيل الخطوات والتقدم، والدوري. بيشتغل على الموبايل من المتصفح ومن غير تحميل من المتجر.";},chips:["الأسعار","عايز اشترك"]}
];
var st={goal:"",days:"",level:"",step:0,log:[]};
var el={};
function $(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.textContent=h; return e;}
function scroll(){el.body.scrollTop=el.body.scrollHeight;}
function say(txt,who){var m=$("div","mfsb-m "+(who||"bot")); txt.split("\n").forEach(function(l,i){if(i)m.appendChild(document.createElement("br")); m.appendChild(document.createTextNode(l));}); el.body.appendChild(m); scroll(); return m;}
function chips(list,fn){var w=$("div","mfsb-chips"); list.forEach(function(c){var b=$("button","mfsb-chip",c); b.type="button"; b.onclick=function(){w.remove(); (fn||route)(c);}; w.appendChild(b);}); el.body.appendChild(w); scroll();}
function link(t,u,ext){var a=$("a","mfsb-cta",t); a.href=u; if(ext){a.target="_blank"; a.rel="noopener";} var w=$("div","mfsb-chips"); w.appendChild(a); el.body.appendChild(w); scroll();}
function waUrl(extra){
  var msg="السلام عليكم كوتش 👋\nأنا جاي من شات موقع MO FIT.";
  if(st.goal)msg+="\n🎯 هدفي: "+st.goal; if(st.days)msg+="\n📅 أيام التمرين: "+st.days; if(st.level)msg+="\n💪 مستواي: "+st.level;
  if(extra)msg+="\n"+extra;
  return "https://wa.me/"+WA+"?text="+encodeURIComponent(msg);
}
function handoff(extra){ say("تمام. دوس هنا والكوتش هيرد عليك بنفسه على واتساب برسالتك الجاهزة."); link("💬 كلّم الكوتش على واتساب",waUrl(extra),true); }
function recommend(){
  var t="s", why="متابعة أسبوعية وتعديل للبرنامج على حسب تقدمك";
  if(st.level==="مبتدئ"){t="s"; why="لأنك لسه بتبدأ، المتابعة الأسبوعية بتصحح المسار بدري";}
  if(st.level==="متمرن بقالي فترة"){t="b"; why="ممكن تبدأ بباقة البرنامج لو بتتابع نفسك، أو المتابعة لو عايز كوتش وراك";}
  say("بناءً على إجاباتك، أقرب باقة ليك: «"+NAMES[t]+"» ("+fmt(PRICE[t][0])+" في الشهر). "+why+".\nده اقتراح عام والكوتش هو اللي بيأكد معاك الأنسب.");
  chips(["الأسعار كلها","كلم الكوتش"],function(c){route(c);});
}
function flow(c){
  if(st.step===1){st.goal=c; st.step=2; say("كام يوم في الأسبوع تقدر تتمرن؟"); chips(["3 أيام","4 أيام","5 أيام أو أكتر"],flow); return;}
  if(st.step===2){st.days=c; st.step=3; say("مستواك إيه دلوقتي؟"); chips(["مبتدئ","متمرن بقالي فترة"],flow); return;}
  if(st.step===3){st.level=c; st.step=0; recommend(); return;}
}
function route(q){
  q=String(q).trim(); if(!q)return;
  if(q.length>300)q=q.slice(0,300);
  say(q,"me");
  if(st.step){flow(q);return;}
  var s=q.toLowerCase();
  if(/^(عايز اشترك|اشترك|ابدأ|ابدا|ابدأ دلوقتي)$/.test(q)||s.indexOf("اشترك")>-1&&s.indexOf("ازاي")<0){
    st.step=1; say("حلو! 3 أسئلة سريعة عشان أرشحلك الباقة الأنسب. هدفك إيه؟"); chips(["تخسيس","بناء عضلات","لياقة عامة"],flow); return; }
  if(s.indexOf("كلم")>-1||s.indexOf("واتس")>-1||s.indexOf("استشارة مجانية")>-1){handoff(s.indexOf("استشارة")>-1?"عايز أحجز الاستشارة المجانية.":""); return;}
  if(s.indexOf("الأسعار")>-1&&s.indexOf("كلها")>-1){say(priceText()); chips(["عايز اشترك","كلم الكوتش"]); return;}
  var best=null,bs=0;
  FAQ.forEach(function(f){var n=0; f.k.forEach(function(k){if(s.indexOf(k.toLowerCase())>-1)n++;}); if(n>bs){bs=n;best=f;}});
  if(best){
    say(best.a());
    if(best.link)link(best.link.t,best.link.u,false);
    if(best.hand==="medical"){link("💬 اسأل الكوتش على واتساب",waUrl("عندي سؤال: "+q.slice(0,150)),true);}
    else if(best.chips)chips(best.chips);
    return;
  }
  say("مش متأكد إني فهمت سؤالك كويس، فمش هخمّن. أحسن حاجة تسأل الكوتش مباشرة.");
  link("💬 اسأل الكوتش على واتساب",waUrl("سؤالي: "+q.slice(0,150)),true);
  chips(["الأسعار","عايز اشترك"]);
}
function open(){ el.box.classList.add("on"); el.fab.classList.add("off"); if(!st.log.length){st.log.push(1);
  say("أهلاً بيك في MO FIT 👋\nأنا مساعد الموقع (رد آلي مش الكوتش نفسه). أقدر أرد على الأسعار والدفع والتسليم، وأوصلك بالكوتش على واتساب.");
  chips(["الأسعار","عايز اشترك","ازاي ادفع؟","استشارة مجانية"]);}
  setTimeout(function(){try{el.inp.focus();}catch(e){}},50);}
function close(){el.box.classList.remove("on"); el.fab.classList.remove("off");}
function build(){
  var css=document.createElement("style");
  css.textContent=".mfsb-fab{position:fixed;inset-inline-start:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:95;display:none;align-items:center;gap:8px;border:0;border-radius:999px;padding:12px 18px;background:linear-gradient(135deg,#FF6B1A,#FF9248);color:#fff;font:700 14px/1 'IBM Plex Sans Arabic','Changa',system-ui,sans-serif;box-shadow:0 10px 28px rgba(255,107,26,.45);cursor:pointer}.mfsb-fab.show{display:flex}body:has(#loginView:not(.hidden)) .mfsb-fab{bottom:calc(16px + env(safe-area-inset-bottom))}.mfsb-fab.off{display:none!important}.mfsb-box{position:fixed;inset-inline-start:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:96;width:min(370px,calc(100vw - 24px));height:min(560px,calc(100vh - 24px));display:none;flex-direction:column;border-radius:22px;overflow:hidden;background:#0F1730;border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.55);font-family:'IBM Plex Sans Arabic','Changa',system-ui,sans-serif;direction:rtl}.mfsb-box.on{display:flex}.mfsb-h{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:linear-gradient(135deg,#FF6B1A,#FF9248);color:#fff}.mfsb-h b{font:400 18px/1 Anton,system-ui,sans-serif;letter-spacing:.12em;direction:ltr}.mfsb-h small{display:block;font:600 11px/1.3 inherit;opacity:.92}.mfsb-x{border:0;background:rgba(0,0,0,.2);color:#fff;width:30px;height:30px;border-radius:50%;font-size:18px;cursor:pointer}.mfsb-b{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:8px}.mfsb-m{max-width:86%;padding:9px 12px;border-radius:16px;font-size:14px;line-height:1.75;color:#E6EBF5;white-space:normal}.mfsb-m.bot{align-self:flex-start;background:rgba(255,255,255,.08);border-end-start-radius:4px}.mfsb-m.me{align-self:flex-end;background:#FF6B1A;color:#fff;border-end-end-radius:4px}.mfsb-chips{display:flex;flex-wrap:wrap;gap:6px}.mfsb-chip,.mfsb-cta{border:1px solid rgba(255,176,112,.5);background:rgba(255,107,26,.12);color:#FFB070;border-radius:999px;padding:7px 13px;font:600 13px/1.3 inherit;cursor:pointer;text-decoration:none}.mfsb-cta{background:#25D366;border-color:#25D366;color:#06260f;font-weight:800}.mfsb-f{display:flex;gap:6px;padding:10px;border-top:1px solid rgba(255,255,255,.1)}.mfsb-f input{flex:1;min-width:0;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;padding:10px 14px;font:400 14px inherit;outline:0}.mfsb-f button{border:0;border-radius:999px;background:#FF6B1A;color:#fff;padding:0 16px;font:700 14px inherit;cursor:pointer}.mfsb-note{font-size:10.5px;color:#8B96B3;text-align:center;padding:0 10px 8px}";
  document.head.appendChild(css);
  el.fab=$("button","mfsb-fab","💬 اسأل MO FIT"); el.fab.type="button"; el.fab.setAttribute("aria-label","فتح شات المساعد"); el.fab.onclick=open;
  el.box=$("div","mfsb-box"); el.box.setAttribute("role","dialog"); el.box.setAttribute("aria-label","مساعد MO FIT");
  var h=$("div","mfsb-h"); var t=$("div"); var b=$("b",null,"MO FIT"); var sm=$("small",null,"مساعد الموقع · رد آلي"); t.appendChild(b); t.appendChild(sm);
  var x=$("button","mfsb-x","×"); x.type="button"; x.setAttribute("aria-label","إغلاق"); x.onclick=close; h.appendChild(t); h.appendChild(x);
  el.body=$("div","mfsb-b");
  var f=$("form","mfsb-f"); el.inp=$("input"); el.inp.type="text"; el.inp.placeholder="اكتب سؤالك..."; el.inp.maxLength=300; el.inp.setAttribute("aria-label","سؤالك");
  var sb2=$("button",null,"إرسال"); sb2.type="submit"; f.appendChild(el.inp); f.appendChild(sb2);
  f.onsubmit=function(e){e.preventDefault(); var v=el.inp.value; el.inp.value=""; route(v);};
  el.box.appendChild(h); el.box.appendChild(el.body); el.box.appendChild(f); el.box.appendChild(Object.assign($("div","mfsb-note"),{textContent:"ردود آلية من معلومات الكوتش. مفيش نتائج مضمونة."}));
  document.body.appendChild(el.fab); document.body.appendChild(el.box);
}
function visible(){var v=document.getElementById("loginView"); return !!v && !v.classList.contains("hidden") && v.offsetParent!==null;}
function tick(){ if(!el.fab)return; var on=visible(); el.fab.classList.toggle("show",on); if(!on)el.box.classList.remove("on"); }
function init(){ build(); tick(); setInterval(tick,1200); }
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init); else init();
})();
