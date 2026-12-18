/* ======================================================================
   COACH: CLIENTS
   ====================================================================== */
async function loadClients(){
  const [{ data }, { data:ov }] = await Promise.all([ sb.from("profiles").select("*").eq("role","client").order("created_at",{ascending:false}), sb.rpc("coach_overview") ]);
  S.coachClients=(data||[]).filter(function(c){var n=String(c.full_name||''),e=String(c.email||''),i=String(c.id||'');return !c.archived&&!/^test/i.test(i)&&!/^test/i.test(e)&&n.indexOf('عميل تجريبي')<0;}); S.overview=Object.fromEntries((ov||[]).map(o=>[o.client_id,o])); await Promise.all([loadHealth(),loadEvents()]);
}
function profileFields(p={}){
  return `<div class="grid2">
    <label class="f">النوع<select data-p="sex"><option value=""></option>${["ذكر","أنثى"].map(s=>`<option ${p.sex===s?"selected":""}>${s}</option>`).join("")}</select></label>
    <label class="f">العمر<input inputmode="numeric" data-p="age" value="${esc(p.age??"")}"></label>
    <label class="f">الطول (سم)<input inputmode="decimal" data-p="height_cm" value="${esc(p.height_cm??"")}"></label>
    <label class="f">الوزن عند البداية (كجم)<input inputmode="decimal" data-p="start_weight" value="${esc(p.start_weight??"")}"></label>
    <label class="f">🎯 الوزن المستهدف (كجم)<input inputmode="decimal" data-p="target_weight" value="${esc(p.target_weight??"")}"></label>
    <label class="f">تاريخ البداية${djField(`<input type="date" data-p="start_date" value="${esc(p.start_date??today())}">`,p.start_date??today())}</label>
    <label class="f">عدد الوجبات<select data-p="meals_per_day">${[2,3,4,5,6].map(n=>`<option ${(+p.meals_per_day||3)===n?"selected":""}>${n}</option>`).join("")}</select></label>
    <label class="f">مستوى النشاط<select data-p="activity_factor">${ACTIVITY.map(([l,v])=>`<option value="${v}" ${(+p.activity_factor||1.2)===v?"selected":""}>${l}</option>`).join("")}</select></label>
    <label class="f">الهدف<select data-p="goal">${GOALS.map(([l])=>`<option ${p.goal===l?"selected":""}>${l}</option>`).join("")}</select></label>
    <label class="f">سعرات يدوية (اختياري)${hasManualMacros(p)?` <small class="muted">مش بتتحسب – الماكروز بالجرام هي الأساس</small>`:""}<input inputmode="decimal" data-p="manual_kcal" value="${esc(p.manual_kcal??"")}"></label>
    <label class="f">بروتين جم/كجم (1.6-2.2)<input inputmode="decimal" data-p="protein_gpk" placeholder="1.8" value="${esc(p.protein_gpk??"")}"></label></div>
    <div class="grid3"><label class="f">بروتين %<input inputmode="decimal" data-p="p_pct" value="${Math.round((p.p_pct??0.3)*100)}"></label>
    <label class="f">كارب %<input inputmode="decimal" data-p="c_pct" value="${Math.round((p.c_pct??0.4)*100)}"></label>
    <label class="f">دهون %<input inputmode="decimal" data-p="f_pct" value="${Math.round((p.f_pct??0.3)*100)}"></label></div>`;
}
function readProfile(root){
  const v=k=>root.querySelector(`[data-p="${k}"]`).value, goal=v("goal");
  return { sex:v("sex")||null, age:num(v("age")), height_cm:num(v("height_cm")), start_weight:num(v("start_weight")), target_weight:num(v("target_weight")), start_date:v("start_date")||null,
    meals_per_day:num(v("meals_per_day"))||3, activity_factor:+v("activity_factor"), goal, goal_adj:(GOALS.find(g=>g[0]===goal)||[0,0])[1],
    manual_kcal:num(v("manual_kcal")), protein_gpk:num(v("protein_gpk")), p_pct:(num(v("p_pct"))??30)/100, c_pct:(num(v("c_pct"))??40)/100, f_pct:(num(v("f_pct"))??30)/100 };
}
/* ---------- weekly report: one summary per active client, sent as a chat message from the coach ---------- */
function weeklyReportBody(c,o,st){
  const first=(c.full_name||"").split(" ")[0], wk=currentWeek(c), L=[`أهلاً ${first} 👋 ملخص أسبوعك (أسبوع ${wk}):`];
  L.push(st.sets?`🏋 التمرين: ${st.ex} تمرين · ${st.sets} مجموعة مسجلة`:`🏋 التمرين: لسه مفيش تسجيل الأسبوع ده`);
  if(o?.adherence7!=null) L.push(`🎯 الالتزام آخر 7 أيام: ${pct(o.adherence7)}`);
  const W=o?.weights||[]; if(W.length>=2){ const d=W[W.length-1][1]-W[W.length-2][1]; L.push(`⚖ الوزن: ${fmt(W[W.length-1][1],1)} كجم (${d>0?"+":""}${fmt(d,1)} عن آخر قياس)`); }
  L.push(!st.sets?`خلّينا نرجع للتسجيل من بكرة، وأنا معاك لو محتاج أي تعديل 💪`:(o?.adherence7!=null&&+o.adherence7<0.7)?`عايزين نرفع الالتزام الأسبوع الجاي – قولي إيه اللي واقف قدامك ونظبطه 🙏`:`شغل ممتاز، كمّل بنفس الثبات 🔥`);
  return L.join("\n");
}
async function weeklyReportCard(host,C){
  const act=C.filter(c=>c.active); if(!host) return;
  if(!act.length){ host.innerHTML=""; return; }
  host.innerHTML=`<div class="card-h"><div class="ic acc">📄</div><h2>تقرير الأسبوع<small>ملخص لكل عميل · بتبعته بإيدك من الشات</small></h2></div><p class="hint">بيحمّل…</p>`;
  const minW=Math.min(...act.map(c=>currentWeek(c)));
  const { data } = await sb.from("set_logs").select("client_id,exercise_id,week,reps,weight").gte("week",minW).range(0,4999);
  const St={}; act.forEach(c=>{ const wk=currentWeek(c), rows=(data||[]).filter(s=>s.client_id===c.id&&s.week===wk&&logged(s)); St[c.id]={sets:rows.length, ex:new Set(rows.map(r=>r.exercise_id)).size}; });
  host.innerHTML=`<div class="card-h"><div class="ic acc">📄</div><h2>تقرير الأسبوع<small>ملخص لكل عميل · بتبعته بإيدك من الشات</small></h2></div>`+act.map(c=>{ const o=S.overview?.[c.id], st=St[c.id]; return `<div class="alert-row wr" data-wr="${c.id}"><div class="av">${initials(c)}</div><div class="nm"><b>${esc(c.full_name||c.email)}</b><span class="pill ${st.sets?"acc-soft":"acc"}">🏋 ${st.sets} مجموعة</span>${o?.adherence7!=null?`<span class="pill">🎯 ${pct(o.adherence7)}</span>`:""}</div><button type="button" class="nudge-mini" data-wrs="${c.id}" aria-label="ابعت التقرير في الشات" title="ابعت التقرير في الشات">✉</button></div>`; }).join("");
  host.querySelectorAll("[data-wrs]").forEach(b=>b.onclick=async e=>{ e.stopPropagation(); const cl=C.find(x=>x.id===b.dataset.wrs), body=weeklyReportBody(cl,S.overview?.[cl.id],St[cl.id]);
    if(!confirm(`نبعت التقرير لـ ${cl.full_name||"العميل"} في الشات؟\n\n${body}`)) return; b.disabled=true;
    const { error } = await sb.from("messages").insert({client_id:cl.id, sender_role:chatMine(), body}); b.disabled=false;
    if(error) return toast("تعذر الإرسال، جرّب تاني"); b.classList.add("sent"); toast("✓ التقرير اتبعت في الشات"); });
}
/* ---------- progress analysis: plateau (lift flat 3+ logged weeks) + deload suggestion. Suggestions only, nothing edits a program. ---------- */
function progressAnalysis(c,exs,sets){
  const wk=currentWeek(c), out={plateaus:[],deload:null}; if(isDeload(c,wk)) return out;
  const byEx={}; sets.forEach(s=>{ if(logged(s)&&s.week<=wk){ ((byEx[s.exercise_id]=byEx[s.exercise_id]||{})[s.week]=(byEx[s.exercise_id][s.week]||[])).push(s); } });
  const best=ws=>Math.max(0,...ws.map(s=>e1rm(s)||0)); let dropped=0, tracked=0;
  exs.forEach(ex=>{ const W=byEx[ex.id]; if(!W) return; const wks=Object.keys(W).map(Number).filter(w=>!isDeload(c,w)).sort((a,b)=>a-b); if(wks.length<3) return;
    const B=wks.map(w=>best(W[w])), n=B.length, last3=B.slice(-3), prior=Math.max(0,...B.slice(0,-3)), top=Math.max(...last3);
    if(B[n-1]<B[n-2]) dropped++; tracked++;
    const base=B[n-3]; if(base>0 && Math.max(B[n-2],B[n-1])<=base*1.01 && wks[n-1]>=wk-1) out.plateaus.push({name:ex.name,weeks:3,top:Math.round(top)}); });
  const lastW=sets.filter(s=>s.week===wk-1&&logged(s)); const fail=lastW.filter(isFailure).length;
  if(lastW.length>=10 && fail/lastW.length>=0.5) out.deload={why:`${Math.round(fail/lastW.length*100)}% من مجموعات الأسبوع اللي فات وصلت للفشل`};
  else if(tracked>=3 && dropped/tracked>=0.5) out.deload={why:`الأوزان نزلت في ${dropped} من ${tracked} تمارين`};
  return out;
}
async function progressCard(host,C){
  if(!host) return; const act=C.filter(c=>c.active); if(!act.length){ host.innerHTML=""; return; }
  host.innerHTML=`<div class="card-h"><div class="ic acc">📈</div><h2>تحليل التقدم<small>ثبات الأوزان واقتراحات الديلود</small></h2></div><p class="hint">بيحلّل…</p>`;
  const minW=Math.max(1,Math.min(...act.map(c=>currentWeek(c)))-6);
  const [{ data:sets }, { data:exs }] = await Promise.all([ sb.from("set_logs").select("client_id,exercise_id,week,set_no,reps,weight,rir,failure").gte("week",minW).range(0,9999), sb.from("program_exercises").select("id,client_id,name").in("client_id",act.map(c=>c.id)).range(0,4999) ]);
  const rows=act.map(c=>({c,a:progressAnalysis(c,(exs||[]).filter(e=>e.client_id===c.id),(sets||[]).filter(s=>s.client_id===c.id))})).filter(r=>r.a.plateaus.length||r.a.deload);
  host.innerHTML=`<div class="card-h"><div class="ic acc">📈</div><h2>تحليل التقدم<small>${rows.length?rows.length+" عميل فيهم ملاحظات":"مفيش ثبات ولا إجهاد ملحوظ 👌"}</small></h2></div>`+rows.map(({c,a})=>`<div class="alert-row" data-pg="${c.id}"><div class="av">${initials(c)}</div><div class="nm"><b>${esc(c.full_name||c.email)}</b>${a.deload?`<span class="pill acc">🔄 اقتراح ديلود: ${esc(a.deload.why)}</span>`:""}${a.plateaus.slice(0,4).map(p=>{ const alts=(typeof altsFor==="function"?altsFor(p.name):[]).slice(0,2); return `<span class="pill acc-soft">➖ ${esc(p.name)} ثابت 3 أسابيع${alts.length?" · بدائل: "+alts.map(esc).join("، "):""}</span>`; }).join("")}</div></div>`).join("")+(rows.length?`<p class="hint">دي اقتراحات بس – مفيش برنامج بيتغيّر لوحده. اضغط على العميل لتعديل البرنامج.</p>`:"");
  host.querySelectorAll("[data-pg]").forEach(r=>r.onclick=async()=>{ await openClient(C.find(x=>x.id===r.dataset.pg)); S.tab="setup"; S.setupTab="program"; render(); window.scrollTo(0,0); });
}
async function viewClients(el){
  const C=S.coachClients;
  el.innerHTML=`<div class="grid3" style="margin-bottom:14px"><div class="stat dark"><div class="l">العملاء</div><div class="v">${C.length}</div></div>
      <div class="stat acc"><div class="l">مفعّل</div><div class="v">${C.filter(c=>c.active).length}</div></div>
      <div class="stat"><div class="l">برامج محفوظة</div><div class="v">${S.templates.length}</div></div></div>
    <button class="btn primary block" id="addBtn" style="margin-bottom:14px">+ إضافة عميل جديد</button>
    <div class="card" id="cpCard"></div>
    <div class="card" id="alerts"></div>
    <div class="card" id="aidg" hidden></div>
    <div class="card" id="wrep"></div>
    <div class="card" id="pgan"></div>
    <div class="card" id="brain"></div>
    <div class="card" id="ciov"></div>
    <div class="card" id="mlst"></div>
    <div class="card"><div class="card-h"><div class="ic dark">👥</div><h2>عملائك</h2></div>
      ${C.length>4?`<input id="cq" placeholder="🔍 ابحث بالاسم أو الإيميل" style="margin-bottom:8px">`:""}<div id="cfl" class="qr-row" role="group" aria-label="فلتر العملاء" style="display:flex;gap:6px;overflow-x:auto;margin-bottom:8px;padding-bottom:2px"></div><div id="cl"></div></div>
    <div class="card" id="resCard"></div>
    <div class="card" id="staff" hidden></div>
    <div class="card" id="bk"></div>
    <div class="card" id="prices"></div>
    <div class="card"><div class="card-h"><div class="ic acc">✍</div><h2>برامج الكوتش المحفوظة<small>بتظهر في قائمة "برنامج الكوتش" عند اختيار النظام</small></h2></div><div id="tplList"></div></div>`;
  const AL=Object.fromEntries(C.map(c=>{ const a=clientAlerts(c,S.overview?.[c.id]), h=healthAlert(c); if(h) a.push(h); a.push(...eventAlerts(c)); const r=rateAlert(c); if(r) a.push(r); return [c.id,a.sort((x,y)=>y.p-x.p)]; }));
  const urgent=C.filter(c=>AL[c.id].length).sort((a,b)=>AL[b.id][0].p-AL[a.id][0].p||AL[b.id].length-AL[a.id].length);
  $("#alerts").innerHTML=`<div class="card-h"><div class="ic acc">🔔</div><h2>يحتاجوا اهتمامك النهارده<small>${urgent.length?urgent.length+" عميل":"كله تمام 👌"}</small></h2></div>`+
    (urgent.length?urgent.map(c=>`<div class="alert-row" data-id="${c.id}"><div class="av">${initials(c)}</div><div class="nm"><b>${esc(c.full_name||c.email)}</b>${AL[c.id].map(a=>`<span class="pill ${a.p>=3?"acc":a.p==2?"acc-soft":""}">${a.icon} ${esc(a.text)}</span>`).join(" ")}</div><button type="button" class="nudge-mini" data-nudge="${c.id}" title="ابعت رسالة في الشات" aria-label="ابعت رسالة في الشات">✉</button>${c.phone?`<a class="wa-mini" href="${esc(remindLink(c,AL[c.id][0]))}" target="_blank" rel="noopener" title="تذكير واتساب" onclick="event.stopPropagation()">💬</a>`:""}</div>`).join(""):`<p class="hint">مفيش تنبيهات – كل العملاء بيسجلوا ومتابعاتهم متردّ عليها.</p>`);
  $("#alerts").querySelectorAll("[data-nudge]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); const cl=C.find(x=>x.id===b.dataset.nudge); nudgeClient(cl,AL[cl.id][0],b); });
  $("#alerts").querySelectorAll("[data-id]").forEach(r=>r.onclick=async()=>{ const c=C.find(x=>x.id===r.dataset.id), a=AL[c.id][0]; await openClient(c);
    if(/متابعة/.test(a.text)){ S.tab="body"; S.bodySeg="c"; const o=S.overview?.[c.id]; S.ciWeek=/ناقصة/.test(a.text)?currentWeek(c)-1:(o?.last_checkin_week||currentWeek(c)); } else if(/البلوك/.test(a.text)){ S.tab="setup"; S.setupTab="program"; } else if(/اشتراك|مدفوع/.test(a.text)){ S.tab="setup"; S.setupTab="data"; } else S.tab="home";
    render(); window.scrollTo(0,0); });
  let CF="all", CQ="";
  const FIL=[["all","الكل",()=>true],["attn","محتاج اهتمام",c=>(AL[c.id]||[]).length>0],["sub","اشتراك",c=>{ const x=subStatus(c); return !!x&&x.cls!=="good"; }],["off","غير مفعّل",c=>!c.active]];
  const drawF=()=>{ const h=$("#cfl"); if(!h) return; h.innerHTML=FIL.map(([k,t,f])=>`<button type="button" class="qr" data-f="${k}" aria-pressed="${CF===k}" style="flex:none;min-height:36px;${CF===k?"background:var(--c30-tint);border-color:var(--c30);font-weight:700":""}">${t}${k==="all"?"":" · "+C.filter(f).length}</button>`).join(""); h.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{ CF=b.dataset.f; drawF(); draw(CQ); }); };
  const draw=q=>{ CQ=q||""; const FF=FIL.find(x=>x[0]===CF)[2]; const list=C.filter(c=>FF(c)&&(!q||(c.full_name||"").includes(q)||(c.email||"").includes(q)));
    $("#cl").innerHTML=list.length?list.map(c=>{ const wk=currentWeek(c), tot=planWeeks(c); return `<div class="client" data-id="${c.id}"><div class="av">${initials(c)}${(()=>{ if(!c.active) return ""; const a=AL[c.id]||[], m=a.length?a[0].p:0, lv=m>=3?"bad":m==2?"mid":"good"; return `<i class="risk ${lv}" title="${esc(a.length?a.slice(0,2).map(x=>x.text).join(" · "):"تمام")}"></i>`; })()}</div>
      <div class="nm"><b>${esc(c.full_name||"—")}</b><small>${seenHTML(c)}${(s=>s?s.icon+" "+esc(s.text)+" · ":"")(subStatus(c))}${esc(c.split_name||"بدون برنامج")}${c.level?" · "+esc(c.level):""} · ${esc(c.goal||"")}</small>
      <div class="bar" style="height:5px"><i style="width:${(tot?wk:wInBlock(wk))/(tot||BLOCK)*100}%"></i></div></div><div style="text-align:center"><b class="num">${tot?wk:wInBlock(wk)}</b><div class="muted" style="font-size:.66rem">/${tot||BLOCK}${!tot&&wk>BLOCK?" · ب"+blockOf(wk):""}</div></div>${AL[c.id].length?`<span class="pill acc">🔔 ${AL[c.id].length}</span>`:""}${c.active?"":`<span class="pill navy">موقوف</span>`}<button class="sdt" type="button" data-sdt="${c.id}" title="تاريخ بداية الخطة" style="flex:none;font:800 11px/1 var(--disp);padding:7px 10px;border-radius:99px;cursor:pointer;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#C9D3E3">📅 ${c.start_date?esc(c.start_date.slice(5).replace("-","/")):"—"}</button><button class="uim" type="button" data-uim="${c.id}" data-mode="${c.ui_mode==="simple"?"simple":"pro"}" title="واجهة العميل: مبسطة ولا احترافية" aria-pressed="${c.ui_mode==="simple"}" style="flex:none;font:800 11px/1 var(--disp);padding:7px 10px;border-radius:99px;cursor:pointer;border:1px solid ${c.ui_mode==="simple"?"rgba(255,146,72,.75)":"rgba(255,255,255,.22)"};background:${c.ui_mode==="simple"?"rgba(255,107,26,.22)":"rgba(255,255,255,.06)"};color:${c.ui_mode==="simple"?"#FFB070":"#C9D3E3"}">${c.ui_mode==="simple"?"مبسط":"احترافي"}</button><button class="client-del" type="button" data-del="${c.id}" aria-label="حذف العميل" title="حذف العميل وكل بياناته">🗑</button></div>`; }).join(""):emptyBox("🙋","لسه مفيش عملاء","ضيف أول عميل وابدأ ابنِ برنامجه: تمرين وأكل ومتابعة من مكان واحد.",{label:"+ إضافة عميل جديد",click:"#addBtn"});
    $("#cl").querySelectorAll("[data-sdt]").forEach(b=>b.onclick=e=>{ e.stopPropagation();if(window.mfStartDateSheet) mfStartDateSheet(C.find(c=>c.id===b.dataset.sdt)); });
  $("#cl").querySelectorAll("[data-uim]").forEach(b=>b.onclick=async e=>{ e.stopPropagation();const cur=b.dataset.mode, next=cur==="simple"?"pro":"simple"; b.disabled=true;const { error }=await sb.from("profiles").update({ui_mode:next}).eq("id",b.dataset.uim); b.disabled=false;if(error) return toast(error.message);const cl=C.find(x=>x.id===b.dataset.uim); if(cl) cl.ui_mode=next;b.dataset.mode=next; b.textContent=next==="simple"?"مبسط":"احترافي"; b.setAttribute("aria-pressed",next==="simple");b.style.borderColor=next==="simple"?"rgba(255,146,72,.75)":"rgba(255,255,255,.22)";b.style.background=next==="simple"?"rgba(255,107,26,.22)":"rgba(255,255,255,.06)";b.style.color=next==="simple"?"#FFB070":"#C9D3E3";toast(next==="simple"?"✓ واجهة "+((cl&&cl.full_name)||"العميل")+" بقت مبسطة":"✓ رجعت الواجهة الاحترافية");if(S.client&&S.client.id===b.dataset.uim){ S.client.ui_mode=next; if(window.mfSimpleRefresh) mfSimpleRefresh(); } });
  $("#cl").querySelectorAll("[data-del]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); deleteClientFlow(C.find(c=>c.id===b.dataset.del),async()=>{ await loadClients(); viewClients(el); }); });
    $("#cl").querySelectorAll(".client").forEach(r=>r.onclick=async()=>{ await openClient(C.find(c=>c.id===r.dataset.id)); S.tab="home"; render(); window.scrollTo(0,0); }); };
  weeklyReportCard($("#wrep"),C); progressCard($("#pgan"),C); if(typeof coachBrainCard==="function") coachBrainCard($("#brain"),C); checkinOverviewCard($("#ciov"),C);
  if(typeof aiDigestCard==="function") aiDigestCard(C,AL); mlStorageMeter($("#mlst"));
  drawF(); draw(""); $("#cq")&&($("#cq").oninput=e=>draw(e.target.value.trim()));
  $("#tplList").innerHTML=S.templates.length?S.templates.map(t=>`<div class="item" style="padding:9px 0"><div class="nm"><b>✍ ${esc(t.name)}</b><small>${t.days} أيام · ${t.plan.map(d=>esc(d.label)).join(" / ")}</small></div><button class="x" data-tdel="${t.id}">✕</button></div>`).join(""):`<p class="hint">من ⚙️ التحكم ← برنامج التمرين عند أي عميل، اضغط "💾 حفظ كبرنامج كوتش".</p>`;
  $("#tplList").querySelectorAll("[data-tdel]").forEach(b=>b.onclick=async()=>{ if(!confirm("حذف البرنامج المحفوظ؟ (برامج العملاء الحالية مش هتتأثر)")) return; await sb.from("program_templates").delete().eq("id",b.dataset.tdel); await loadCoachTemplates(); viewClients(el); });
  $("#addBtn").onclick=()=>addClientSheet(el);
  coachPhotoCard($("#cpCard"));
  if(window.mofitResultsCard) mofitResultsCard($("#resCard"));
  const age=backupAge();
  $("#bk").innerHTML=`<div class="card-h"><div class="ic ${age===null||age>14?"acc":""}">📦</div><h2>النسخة الاحتياطية<small>${age===null?"⚠ عمرك ما نزّلت نسخة – اعمل واحدة دلوقتي":age>14?"⚠ آخر نسخة من "+age+" يوم":"✅ آخر نسخة من "+age+" يوم"}</small></h2></div>
    <p class="hint">ملف واحد فيه كل العملاء والبرامج والتسجيلات والأطعمة. احفظه على Google Drive كل أسبوعين.</p><button class="btn navy block" id="bkBtn">📦 نزّل نسخة احتياطية كاملة</button>`;
  $("#bkBtn").onclick=e=>exportBackup(e.currentTarget);
  coachPricesCard($("#prices"));
  renderStaffCard($("#staff"));
}
function addClientSheet(el){
  const body=openSheet(`<div class="between"><b style="font-size:1.1rem">عميل جديد</b><button class="btn sm ghost" data-close>✕</button></div>
    <div class="seg" style="margin:10px 0 14px"><button class="on" data-st="1">1 · الحساب</button><button data-st="2">2 · البيانات</button><button data-st="3">3 · التمرين</button></div>
    <div data-step="1"><label class="f">اسم العميل<input id="nName"></label><label class="f">الإيميل (اسم الدخول)<input id="nEmail" type="email" autocomplete="off"></label>
      <label class="f">كلمة السر<div class="row"><input id="nPass" class="grow" autocomplete="new-password" value="${genPass()}"><button class="btn sm" id="gen">توليد</button></div></label></div>
    <div data-step="2" class="hidden">${profileFields({})}</div>
    <div data-step="3" class="hidden" id="nSys">${systemFields(3,"متوسط")}</div>
    <p class="err" id="nErr"></p>
    <div class="row"><button class="btn grow hidden" id="nBack">→ السابق</button><button class="btn navy grow" id="nNext">التالي ←</button><button class="btn primary grow hidden" id="nCreate">إنشاء الحساب ✓</button></div><div id="nDone"></div>`);
  let step=1; const getSys=wireSystemPicker($("#nSys"),null);
  const go=n=>{ step=n; body.querySelectorAll("[data-step]").forEach(d=>d.classList.toggle("hidden",+d.dataset.step!==n)); body.querySelectorAll("[data-st]").forEach(b=>b.classList.toggle("on",+b.dataset.st===n));
    $("#nBack").classList.toggle("hidden",n===1); $("#nNext").classList.toggle("hidden",n===3); $("#nCreate").classList.toggle("hidden",n!==3); };
  body.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>go(+b.dataset.st));
  $("#nNext").onclick=()=>go(step+1); $("#nBack").onclick=()=>go(step-1);
  body.querySelector("[data-close]").onclick=closeSheet; $("#gen").onclick=()=>$("#nPass").value=genPass();
  $("#nCreate").onclick=async()=>{
    $("#nErr").textContent=""; const btn=$("#nCreate"); btn.disabled=true; btn.textContent="جارٍ الإنشاء…";
    const email=$("#nEmail").value.trim(), password=$("#nPass").value, full_name=$("#nName").value.trim(), {sys,level}=getSys();
    const { data, error } = await adminCall({ body:{ action:"create_client", email, password, full_name, profile:readProfile(body) } });
    btn.disabled=false; btn.textContent="إنشاء الحساب ✓";
    const msg=await fnErr(error,data); if(msg){ $("#nErr").textContent=msg; return; }
    if(sys) await applyProgram({id:data.id}, sys, level); else await sb.from("profiles").update({level}).eq("id",data.id);
    const link=location.href.split("#")[0].split("?")[0];
    const share=`أهلاً ${full_name} 👋\nده حسابك في Mofit:\n🔗 ${link}\n📧 ${email}\n🔑 ${password}`;
    $("#nDone").innerHTML=`<div class="card" style="background:var(--good-soft);box-shadow:none;margin-top:12px"><b>✓ تم إنشاء الحساب</b><pre style="white-space:pre-wrap;font-family:inherit;margin:8px 0">${esc(share)}</pre>
      <div class="row"><button class="btn sm navy" id="cp">📋 نسخ الرسالة</button><a class="btn sm" style="text-decoration:none" target="_blank" href="https://wa.me/?text=${encodeURIComponent(share)}">واتساب ↗</a></div></div>`;
    $("#cp").onclick=()=>navigator.clipboard.writeText(share).then(()=>toast("✓ اتنسخت"));
    $("#nCreate").classList.add("hidden"); $("#nBack").classList.add("hidden");
    await loadClients(); viewClients(el);
  };
}

/* ======================================================================
   COACH: CLIENT CONTROL PANEL
   ====================================================================== */
async function viewSetup(el){
  const tabsH=[["data","👤 البيانات"],["program","🏋️ التمرين"],["diet","🥗 التغذية"],["brain","🧠 عقل الكوتش"],["supps","💊 المكملات"],["report","📄 تقرير"],["account","🔐 الحساب"]];
  el.innerHTML=`<div class="seg" style="margin-bottom:14px">${tabsH.map(([k,l])=>`<button data-sub="${k}" class="${S.setupTab===k?"on":""}">${l}</button>`).join("")}</div><div id="xpCardHost" class="card"></div><div id="sub"></div>`;
  el.querySelectorAll("[data-sub]").forEach(b=>b.onclick=()=>{ S.setupTab=b.dataset.sub; viewSetup(el); });
  if(window.mofitExport){ try{ window.mofitExport.mount($("#xpCardHost"), S.client); }catch(e){} }
  const sub=$("#sub");
  if(S.setupTab==="data") return setupData(sub);
  if(S.setupTab==="brain") return window.viewBrain?viewBrain(sub):null;
  if(S.setupTab==="program") return setupProgram(sub);
  if(S.setupTab==="diet") return setupDiet(sub);
  if(S.setupTab==="supps") return setupSupps(sub);
  if(S.setupTab==="report") return viewReport(sub);
  return setupAccount(sub);
}
function setupData(el){
  const p=S.client, t=targets(p);
  el.innerHTML=`<div class="card dark"><div class="card-h"><div class="ic">🧮</div><h2>الأهداف المحسوبة<small>Mifflin-St Jeor · TDEE = BMR × النشاط</small></h2></div>
      <div class="grid3"><div class="stat dark" style="background:rgba(255,255,255,.08)"><div class="l">BMR</div><div class="v num">${fmt(t.bmr)}</div></div><div class="stat dark" style="background:rgba(255,255,255,.08)"><div class="l">TDEE</div><div class="v num">${fmt(t.tdee)}</div></div><div class="stat dark" style="background:rgba(255,255,255,.08)"><div class="l">السعرات</div><div class="v num" style="color:var(--acc)">${fmt(t.kcal)}</div></div>
      <div class="stat dark" style="background:rgba(255,255,255,.08)"><div class="l">بروتين</div><div class="v num">${fmt(t.P)}</div><div class="s">جم${t.P&&p.start_weight?" · "+fmt(t.P/p.start_weight,2)+" جم/كجم":""}</div></div><div class="stat dark" style="background:rgba(255,255,255,.08)"><div class="l">كارب</div><div class="v num">${fmt(t.C)}</div><div class="s">جم</div></div><div class="stat dark" style="background:rgba(255,255,255,.08)"><div class="l">دهون</div><div class="v num">${fmt(t.F)}</div><div class="s">جم</div></div></div></div>
    <div class="card"><div class="card-h"><div class="ic acc">💳</div><h2>الاشتراك<small>${(s=>s?s.icon+" "+esc(s.text):"لم يحدد")(subStatus(p))}</small></h2></div>
      ${typeof subPickerHTML==="function"?subPickerHTML(p):""}
      <div class="grid2"><label class="f">الباقة<input id="sPlan" placeholder="شهري / 3 شهور…" value="${esc(p.sub_plan??"")}"></label>
      <label class="f">السعر<input id="sPrice" inputmode="decimal" value="${esc(p.sub_price??"")}"></label>
      <label class="f">من${djField(`<input type="date" id="sStart" value="${esc(p.sub_start??"")}">`,p.sub_start)}</label>
      <label class="f">إلى${djField(`<input type="date" id="sEnd" value="${esc(p.sub_end??"")}">`,p.sub_end)}</label></div>
      <div class="row" style="margin-bottom:10px"><label class="row" style="gap:6px;margin-inline-start:auto;font-weight:700"><input type="checkbox" id="sPaid" style="width:auto;min-height:0" ${p.sub_paid?"checked":""}> مدفوع</label></div>
      ${"bonus_weeks" in p?`<label class="f">🎁 أسابيع هدية (بتتضاف على أسابيع الباقة)<input id="sBonus" inputmode="numeric" value="${esc(p.bonus_weeks??0)}"></label><p class="hint">الباقة: ${planBaseWeeks(p)??"—"} أسبوع · الإجمالي للعميل: ${planBaseWeeks(p)===null?"مفتوح":maxWeek(p)} أسبوع</p>`:`<p class="hint">الأسابيع الظاهرة للعميل: ${planBaseWeeks(p)===null?"مفتوحة (حدد التواريخ)":planBaseWeeks(p)+" أسبوع"}</p>`}
      <label class="f">ملاحظات الدفع<input id="sNotes" value="${esc(p.sub_notes??"")}"></label>
      <label class="f">📱 رقم واتساب العميل (للتذكيرات)<input id="sPhone" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx" value="${esc(p.phone??"")}"></label>
      <button class="btn navy block" id="sSave">حفظ الاشتراك</button></div>
    <div class="card"><div class="card-h"><div class="ic">👤</div><h2>بيانات العميل</h2></div>
      <label class="f">الاسم<input data-x="full_name" value="${esc(p.full_name??"")}"></label>${profileFields(p)}
      <label class="f">ملاحظات الكوتش (خاصة – العميل مش بيشوفها)<textarea rows="2" data-x="coach_notes" placeholder="بيتحمل…"></textarea></label>
      <button class="btn primary block" id="pSave">حفظ البيانات</button></div>`;
  if(typeof wireSubPicker==="function") wireSubPicker(el);
  el.insertAdjacentHTML("afterbegin",healthCard(p)+painCard(p)+'<div class="card" id="aicH" hidden></div>'); fillCoachNote(el,p); el.insertAdjacentHTML("beforeend",assessmentCardHTML(p)); wireAssessment($("#ohsa"),p);
  if(typeof aiClientCard==="function") aiClientCard(p);
  el.querySelectorAll("[data-pres]").forEach(b=>b.onclick=async()=>{ const { error } = await sb.from("client_events").update({resolved_at:new Date().toISOString()}).eq("id",b.dataset.pres); if(error) return toast("تعذر الحفظ"); await loadEvents(); toast("تم ✓"); setupData(el); });
  $("#hClear")&&($("#hClear").onclick=async()=>{ const { error } = await sb.from("health_screens").update({cleared_at:new Date().toISOString()}).eq("client_id",p.id); if(error) return toast("تعذر الحفظ"); await loadHealth(); toast("تم ✓"); setupData(el); });
  $("#sSave").onclick=async()=>{ if($("#sPhone").value.trim()&&!normPhone($("#sPhone").value)) return toast("رقم الواتساب مش صحيح"); const { error } = await sb.from("profiles").update({sub_plan:$("#sPlan").value.trim()||null, sub_price:num($("#sPrice").value), sub_start:$("#sStart").value||null, sub_end:$("#sEnd").value||null, sub_paid:$("#sPaid").checked, sub_notes:$("#sNotes").value.trim()||null, phone:normPhone($("#sPhone").value), ...($("#sBonus")?{bonus_weeks:Math.max(0,Math.floor(+$("#sBonus").value)||0)}:{})}).eq("id",p.id);
    if(error) return toast(error.message); await refreshClient(); toast("✓ اتحفظ الاشتراك"); setupData(el); };
  $("#pSave").onclick=async()=>{
    const upd={...readProfile(el), full_name:el.querySelector('[data-x="full_name"]').value.trim(), };
    const { error:ne } = await sb.from("coach_private").upsert({client_id:p.id, notes:el.querySelector('[data-x="coach_notes"]').value.trim()||null, updated_at:new Date().toISOString()},{onConflict:"client_id"}); if(ne) return toast(ne.message);
    const { error } = await sb.from("profiles").update(upd).eq("id",p.id); if(error) return toast(error.message);
    await refreshClient(); toast("✓ اتحفظت"); render();
  };
}
/* ---------- in-app exercise picker (no window.prompt) ----------
   Draws the name list from the form library (exdb-data.js → window.EXDB) plus any
   exercise that already has a performance video, and shows the first Arabic cue
   under each name so the coach can tell two similar movements apart.
   The panel paints its own dark surface so it stays readable in every theme. */
function exdbNames(){
  const set=new Set(Object.keys(window.EXDB||{}));
  Object.keys(S.videos||{}).forEach(n=>set.add(n));
  return [...set].sort((a,b)=>a.localeCompare(b,"en"));
}
function exdbCue(name){ const e=(window.EXDB||{})[name]; return (e&&e.s&&e.s[0])||""; }
function expickCSS(){
  if(document.getElementById("expickCSS")) return;
  const st=document.createElement("style"); st.id="expickCSS";
  st.textContent=`.expick{margin:-8px -16px calc(-20px - env(safe-area-inset-bottom));padding:14px 16px calc(22px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#121E38,#0D1730);color:#F1F5F9;border-radius:26px 26px 0 0}
  .expick .between b{color:#F8FAFC}
  .expick .sub-lbl{color:#9FB0D0;font-size:.74rem;font-weight:600}
  .expick input{background:#16223D!important;color:#F1F5F9!important;border:1px solid #2A3C64!important;box-shadow:none!important}
  .expick input::placeholder{color:#7F8FB3}
  .expick .hint,.expick p{color:#9FB0D0}
  .expick label.f{color:#C7D3EA}
  .expick .btn.ghost{color:#C7D3EA;border-color:#2A3C64}
  .expick .exr{display:flex;gap:10px;align-items:center;padding:10px;border-radius:14px;cursor:pointer;border:1.5px solid transparent;transition:background .15s}
  .expick .exr:active{background:rgba(249,115,22,.14)}
  .expick .exr .fi{width:40px;height:40px;border-radius:12px;background:rgba(249,115,22,.16);color:#FDBA74;display:grid;place-items:center;flex:none}
  .expick .exr .fi svg{width:20px;height:20px;stroke:currentColor;fill:none}
  .expick .exr .nm{flex:1;min-width:0;font-size:.86rem}
  .expick .exr .nm b{display:block;color:#F8FAFC;font-weight:700;letter-spacing:.2px}
  .expick .exr .nm small{display:block;color:#9FB0D0;font-size:.75rem;line-height:1.65;margin-top:2px}
  .expick .empty{color:#9FB0D0}
  .expick .sep{border-top:1px solid #24365B;margin-top:14px;padding-top:12px}`;
  document.head.appendChild(st);
}
function openExercisePicker(onPick){
  const lib=exdbNames(), lbl=(typeof dayLabel==="function"&&dayLabel(S.day))||"";
  const body=openSheet(`<div class="expick"><div class="between" style="margin-bottom:8px"><div><b>➕ ضيف تمرين</b><div class="sub-lbl">يوم ${S.day}${lbl?" · "+esc(lbl):""}</div></div><button class="btn sm ghost" data-close aria-label="إغلاق">✕</button></div>
    <input id="exQ" placeholder="🔍 اكتب اسم التمرين بالإنجليزي…" autocomplete="off" autocapitalize="characters" spellcheck="false">
    <div class="hint" id="exCnt" style="margin-top:6px"></div>
    <div id="exRes" style="margin-top:8px"></div>
    <div class="sep">
      <label class="f">مش لاقيه في المكتبة؟ اكتبه بنفسك</label>
      <div class="row"><input id="exFree" class="grow" placeholder="اسم التمرين" autocomplete="off" autocapitalize="characters"><button class="btn sm primary" id="exFreeAdd">إضافة</button></div>
      <p class="hint" style="margin:6px 0 0">التمرين اللي مش في المكتبة بيتضاف عادي، بس من غير صور وشرح أداء.</p>
    </div></div>`);
  expickCSS();
  const q=body.querySelector("#exQ"), res=body.querySelector("#exRes"), cnt=body.querySelector("#exCnt");
  body.querySelector("[data-close]").onclick=closeSheet;
  let shown=[];
  const draw=()=>{
    cnt.textContent=q.value.trim()?`${shown.length} نتيجة`:`${lib.length} تمرين في مكتبة الأداء`;
    res.innerHTML=shown.length?shown.slice(0,60).map((n,i)=>{
        const cue=exdbCue(n), hasVid=!!(S.videos&&S.videos[n]);
        return `<div class="exr" data-i="${i}"><div class="fi">🏋️</div><div class="nm"><b>${esc(n)}</b><small>${cue?esc(cue):(hasVid?"🎬 فيديو الأداء متاح":"من غير شرح أداء في المكتبة")}</small></div></div>`;
      }).join("")
      :emptyBox("🔎","مفيش تمرين بالاسم ده في المكتبة — اكتبه في الخانة تحت.");
    res.querySelectorAll("[data-i]").forEach(d=>d.onclick=()=>{ const n=shown[+d.dataset.i]; if(!n) return; closeSheet(); onPick(n); });
  };
  const run=()=>{ const raw=q.value.trim(), t=raw.toUpperCase();
    shown=!t?lib.slice():lib.filter(n=>n.includes(t)||exdbCue(n).includes(raw));
    draw(); };
  q.oninput=run; run();
  setTimeout(()=>{ try{ q.focus({preventScroll:true}); }catch(e){} },120);
  body.querySelector("#exFreeAdd").onclick=()=>{ const v=body.querySelector("#exFree").value.trim(); if(!v) return toast("اكتب اسم التمرين"); closeSheet(); onPick(v.toUpperCase()); };
}
/* in-app replacement for the "name this coach program" prompt */
function openProgramNameSheet(def,onSave){
  const body=openSheet(`<div class="expick"><div class="between" style="margin-bottom:10px"><b>💾 حفظ كبرنامج كوتش</b><button class="btn sm ghost" data-close aria-label="إغلاق">✕</button></div>
    <label class="f">اسم البرنامج (هيظهر في قايمة أنظمة التمرين لكل العملاء)</label>
    <input id="tpName" maxlength="80" autocomplete="off" value="${esc(def)}">
    <p class="hint">هيتحفظ بكل الأيام اللي فيها تمارين دلوقتي، بنفس المجموعات والعدات والرير والملاحظات.</p>
    <button class="btn primary block" id="tpSave" style="margin-top:12px">حفظ</button></div>`);
  expickCSS();
  body.querySelector("[data-close]").onclick=closeSheet;
  const inp=body.querySelector("#tpName");
  setTimeout(()=>{ try{ inp.focus({preventScroll:true}); inp.select(); }catch(e){} },120);
  body.querySelector("#tpSave").onclick=async()=>{ const name=inp.value.trim(); if(!name) return toast("اكتب اسم البرنامج"); await onSave(name); };
}

function setupProgram(el){
  const p=S.client, days=[...new Set(S.program.map(e=>e.day_no))].sort((a,b)=>a-b);
  if(S._bcid!==p.id){ S._bcid=p.id; S.day=days[0]||1; }
  if(!days.includes(S.day)&&days.length) S.day=days[0];
  el.innerHTML=`<div id="brHost"></div><div class="card"><div class="card-h"><div class="ic acc">🧩</div><h2>مساعد بناء البرنامج<small>مسودة تمرين + أكل من إجابات العميل — بتتطبق باعتمادك على نسخته بس</small></h2></div>
      <button class="btn primary block" id="pbOpen">⚡ افتح المساعد</button></div><div class="card" style="${p.program_pending?"border:1.5px solid var(--acc-line,#FDBA74)":""}"><label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="progPend" ${p.program_pending?"checked":""} style="width:22px;height:22px;min-height:0;margin-top:2px"><span><b>البرنامج لسه متعملش</b><br><small class="muted">لما تفعّلها، العميل بيشوف رسالة متحركة إن الكوتش لسه بيجهّز التمرين، ومبيشوفش أي تمارين. البرنامج بتاعك محفوظ زي ما هو.</small></span></label></div><div class="card"><div class="card-h"><div class="ic acc">🧭</div><h2>نظام التمرين والمستوى<small>الحالي: ${esc(p.split_name||"لم يحدد")}${p.level?" · "+esc(p.level):""}</small></h2></div>
      <div id="sysBox">${systemFields(p.training_days||3, p.level||"متوسط")}</div>
      <button class="btn danger block" id="sysApply" style="margin-top:10px">⚠ استبدال البرنامج بنظام جديد</button>
      <p class="hint">⚠ التطبيق بيستبدل البرنامج الحالي ويمسح المجموعات المسجلة على التمارين القديمة.</p></div>
    <div class="card"><div class="card-h"><div class="ic">🔄</div><h2>أسابيع الديلود<small>العميل بيشوف مجموعات أقل ~40% وRIR 3-4 – بتتكرر في كل بلوك (كل 12 أسبوع)</small></h2></div>
      <div class="row" style="gap:6px" id="dl">${[...Array(12)].map((_,i)=>`<button class="chip ${(p.deload_weeks||[]).includes(i+1)?"on":""}" data-dw="${i+1}">${i+1}</button>`).join("")}</div>
      <div class="row" style="margin-top:10px"><span class="hint grow">الافتراضي حسب المستوى: مبتدئ بدون · متوسط أسبوع 6 · متقدم 4 و8</span><button class="btn sm navy" id="dlSave">حفظ</button></div></div>
    ${cardioEditorHTML(p)}
    <div class="card"><div class="card-h"><div class="ic acc">📆</div><h2>جدول الأسبوع<small>اسحب الأيام ورتّبها – وحط أيام راحة بينها</small></h2></div>
      <div id="wk"></div>
      <div class="row" style="margin-top:10px"><button class="btn grow" id="wkAuto">⚡ توزيع تلقائي للراحة</button><button class="btn primary grow" id="wkSave">حفظ الجدول</button></div>
      <p class="hint">الدورة 7 أيام وبتبدأ من تاريخ البداية${p.start_date?" ("+esc(p.start_date)+")":""}. المجموعات المسجلة بتفضل مع تمارينها.</p></div>
    <div class="card"><div class="card-h"><div class="ic dark">✏️</div><h2>تعديل البرنامج يدوياً<small>العدات · RIR · الراحة · التمبو · رابط الفيديو</small></h2></div>
      <div class="scroller">${[1,2,3,4,5,6,7].map(d=>`<button class="chip ${S.day===d?"on":""}" data-d="${d}">يوم ${d}${days.includes(d)?" ("+S.program.filter(e=>e.day_no===d).length+")":""}</button>`).join("")}</div>
      <div class="row" style="margin:10px 0"><input id="dLbl" class="grow" placeholder="اسم اليوم (مثلاً Push)" value="${esc(dayLabel(S.day))}"><button class="btn sm" id="dLblSave">حفظ الاسم</button></div>
      <div id="pList"></div>
      <div class="row"><button class="btn navy grow" id="exAdd">+ تمرين ليوم ${S.day}</button>${S.program.length?`<button class="btn grow" id="tplSave">💾 حفظ كبرنامج كوتش</button>`:""}</div></div>`;
  const getSys=wireSystemPicker($("#sysBox"), p.split_key, p.id);
  $("#pbOpen")&&($("#pbOpen").onclick=()=>typeof openProgramBuilder==="function"?openProgramBuilder(p):toast("المساعد مش متاح دلوقتي"));
  weekEditor($("#wk"), el); wireCardioEditor(p);
  if(window.mofitWarmup){ const _wu=document.createElement("div"); _wu.id="wuCoach"; _wu.className="card"; el.appendChild(_wu); window.mofitWarmup.coachInto(_wu,p,S.day); }
  blockReviewHTML(p).then(h=>{ const x=$("#brHost"); if(x){ x.innerHTML=h; wireBlockReview(p,el); } });
  el.querySelectorAll("[data-dw]").forEach(b=>b.onclick=()=>b.classList.toggle("on"));
  $("#dlSave").onclick=async()=>{ const w=[...el.querySelectorAll("[data-dw].on")].map(b=>+b.dataset.dw); const { error } = await sb.from("profiles").update({deload_weeks:w}).eq("id",p.id); if(error) return toast(error.message); await refreshClient(); toast("✓ اتحفظ"); };
  $("#progPend").onchange=async e=>{ const v=e.target.checked; const { error } = await sb.from("profiles").update({program_pending:v}).eq("id",p.id); if(error){ e.target.checked=!v; return toast(error.message); } await refreshClient(); S.tab="setup"; toast(v?"✓ التمرين مخفي عن العميل لحد ما تلغي الخيار":"✓ التمرين ظاهر للعميل"); render(); };
  $("#sysApply").onclick=async()=>{
    const {sys,level}=getSys(); if(!sys) return toast("اختار نظام");
    if(S.program.length && !confirm(`استبدال برنامج ${p.full_name||"العميل"} الحالي بـ "${sys.name}" (${level})؟\n\nهيتمسح البرنامج الحالي وكل المجموعات والأوزان المسجلة على تمارينه، ومينفعش ترجعها.\n\nمتأكد؟`)) return;
    if(await applyProgram(p, sys, level)){ await refreshClient(); S.day=1; toast("✓ تم تطبيق النظام"); render(); }
  };
  el.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{S.day=+b.dataset.d; setupProgram(el);});
  $("#dLblSave").onclick=async()=>{ const v=$("#dLbl").value.trim()||null; const { error } = await sb.from("program_exercises").update({day_label:v}).eq("client_id",p.id).eq("day_no",S.day); if(error) return toast(error.message); S.program.filter(e=>e.day_no===S.day).forEach(e=>e.day_label=v); toast("✓ اتحفظ"); };
  const exs=S.program.filter(e=>e.day_no===S.day), list=$("#pList");
  list.innerHTML=exs.length?"":emptyBox("😴","يوم راحة","مفيش تمارين في اليوم ده.","","es-sm");
  exs.forEach((ex,idx)=>{
    const d=document.createElement("div"); d.className="edit-ex"; const lib=S.videos[(ex.name||"").toUpperCase()];
    d.innerHTML=`<div class="between" style="margin-bottom:8px"><b>${idx+1}. ${esc(ex.name)}</b><div class="row"><button class="btn sm" data-up>▲</button><button class="btn sm" data-dn>▼</button></div></div>
      <div class="grid3"><label class="f">اسم التمرين<input data-e="name" value="${esc(ex.name)}"></label>
        <label class="f">المجموعات<input inputmode="numeric" data-e="sets" value="${ex.sets}"></label>
        <label class="f">العدات<input data-e="target_reps" placeholder="8-12" value="${esc(ex.target_reps??"")}"></label>
        <label class="f">RIR<input data-e="target_rir" placeholder="1-2" value="${esc(ex.target_rir??"")}"></label>
        <label class="f">الراحة (ثانية)<input inputmode="numeric" data-e="rest_sec" placeholder="90" value="${esc(ex.rest_sec??"")}"></label>
        <label class="f">التمبو<input data-e="tempo" placeholder="3-1-1-0" value="${esc(ex.tempo??"")}"></label></div>
      <label class="f">🎬 رابط فيديو الأداء (YouTube)<input data-e="video_url" placeholder="${lib?"✓ فيديو من المكتبة":"https://youtu.be/…"}" value="${esc(ex.video_url??"")}"></label>
      <label class="f">ملاحظات للعميل<input data-e="notes" value="${esc(ex.notes??"")}"></label>
      <div class="row"><button class="btn sm primary" data-save aria-label="حفظ ${esc(ex.name)}">حفظ</button>${videoFor(ex)?`<button class="btn sm" data-play>▶ معاينة</button>`:""}<span class="grow"></span><button class="btn sm danger" data-del>حذف</button></div>`;
    d.querySelector("[data-save]").onclick=async()=>{
      const v=k=>d.querySelector(`[data-e="${k}"]`).value.trim();
      const upd={name:(v("name")||ex.name).toUpperCase(),sets:Math.min(Math.max(num(v("sets"))||3,1),10),target_reps:v("target_reps")||null,target_rir:v("target_rir")||null,rest_sec:num(v("rest_sec")),tempo:v("tempo")||null,video_url:v("video_url")||null,notes:v("notes")||null};
      const { error } = await sb.from("program_exercises").update(upd).eq("id",ex.id); if(error) return toast(error.message); Object.assign(ex,upd); toast("✓ اتحفظ"); setupProgram(el);
    };
    d.querySelector("[data-play]")&&(d.querySelector("[data-play]").onclick=()=>openVideo(ex));
    d.querySelector("[data-del]").onclick=async()=>{ if(!confirm("حذف التمرين وكل المجموعات المسجلة له؟")) return; const { error } = await sb.from("program_exercises").delete().eq("id",ex.id); if(error) return toast(error.message); S.program=S.program.filter(e=>e.id!==ex.id); setupProgram(el); };
    const move=async dir=>{ const j=idx+dir; if(j<0||j>=exs.length) return; const a=exs[idx], b=exs[j];
      await Promise.all([sb.from("program_exercises").update({position:j}).eq("id",a.id), sb.from("program_exercises").update({position:idx}).eq("id",b.id)]);
      a.position=j; b.position=idx; S.program.sort((x,y)=>x.day_no-y.day_no||x.position-y.position); setupProgram(el); };
    d.querySelector("[data-up]").onclick=()=>move(-1); d.querySelector("[data-dn]").onclick=()=>move(1);
    list.appendChild(d);
  });
  $("#exAdd").onclick=()=>openExercisePicker(async picked=>{
    const name=String(picked||"").trim(); if(!name) return;
    const L=LEVELS[p.level]||LEVELS["متوسط"], c=isCompound(name.toUpperCase());
    const { data, error } = await sb.from("program_exercises").insert({client_id:p.id,day_no:S.day,position:exs.length,name:name.toUpperCase(),sets:3,target_reps:c?"6-10":"10-15",target_rir:c?L.rir.c:L.rir.i,rest_sec:c?L.rest.c:L.rest.i,tempo:c?L.tempo.c:L.tempo.i,day_label:dayLabel(S.day)||null}).select().single();
    if(error) return toast(error.message); S.program.push(data); toast("✓ "+name.toUpperCase()+" اتضاف"); setupProgram(el); });
  $("#tplSave")&&($("#tplSave").onclick=()=>openProgramNameSheet(p.split_name||"برنامج الكوتش", async name=>{
    const ds=[...new Set(S.program.map(e=>e.day_no))].sort((a,b)=>a-b);
    const plan=ds.map(d=>({label:dayLabel(d)||("Day "+d), ex:S.program.filter(e=>e.day_no===d).map(e=>[e.name,e.sets,e.target_reps,e.target_rir,e.rest_sec,e.tempo,e.notes,e.video_url])}));
    const { error } = await sb.from("program_templates").insert({name:name.trim(),days:ds.length,plan}); if(error) return toast(error.message); await loadCoachTemplates(); closeSheet(); toast("✓ اتحفظ كبرنامج كوتش"); }));
}
const WEEKDAYS=["الأحد","الاتنين","التلات","الأربع","الخميس","الجمعة","السبت"];
function weekEditor(host, panel){
  const p=S.client, train=[...new Set(S.program.map(e=>e.day_no))].sort((a,b)=>a-b);
  let slots=[...Array(7)].map((_,i)=>train.includes(i+1)?{t:"d",d:i+1}:{t:"r"});
  const wd=i=>p.start_date?WEEKDAYS[new Date(addDays(p.start_date,i)+"T00:00:00").getDay()]:"";
  const draw=()=>{
    host.innerHTML=`<div class="wk-list">${slots.map((s,i)=>{ const n=s.t==="d"?S.program.filter(e=>e.day_no===s.d).length:0;
      return `<div class="wk-slot ${s.t==="r"?"rest":""}" data-i="${i}"><span class="wk-grip">⠿</span><div class="wk-day"><b>${i+1}</b><small>${wd(i)}</small></div>
        <div class="wk-body">${s.t==="d"?`<b>${esc(dayLabel(s.d)||"يوم تمرين")}</b><small>${n} تمارين</small>`:`<b>😴 راحة</b><small>استشفاء</small>`}</div>
        <button class="btn sm" data-up="${i}" ${i===0?"disabled":""}>▲</button><button class="btn sm" data-dn="${i}" ${i===6?"disabled":""}>▼</button></div>`; }).join("")}</div>`;
    const swap=(i,j)=>{ [slots[i],slots[j]]=[slots[j],slots[i]]; draw(); };
    host.querySelectorAll("[data-up]").forEach(b=>b.onclick=()=>swap(+b.dataset.up,+b.dataset.up-1));
    host.querySelectorAll("[data-dn]").forEach(b=>b.onclick=()=>swap(+b.dataset.dn,+b.dataset.dn+1));
    if(window.Sortable) Sortable.create(host.querySelector(".wk-list"),{handle:".wk-grip",animation:180,ghostClass:"wk-ghost",forceFallback:true,fallbackTolerance:3,
      onEnd:()=>{ slots=[...host.querySelectorAll(".wk-slot")].map(x=>slots[+x.dataset.i]); draw(); }});
  };
  draw();
  $("#wkAuto").onclick=()=>{ const ds=slots.filter(s=>s.t==="d"), pos=DEFAULT_SLOTS[ds.length]||[]; slots=[...Array(7)].map(()=>({t:"r"})); ds.forEach((s,k)=>slots[pos[k]-1]=s); draw(); };
  $("#wkSave").onclick=async()=>{
    const moves=slots.map((s,i)=>s.t==="d"&&s.d!==i+1?{from:s.d,to:i+1}:null).filter(Boolean);
    if(!moves.length) return toast("مفيش تغيير");
    for(const m of moves){ const ids=S.program.filter(e=>e.day_no===m.from).map(e=>e.id);
      const { error } = await sb.from("program_exercises").update({day_no:m.to}).in("id",ids); if(error) return toast(error.message); }
    await refreshClient(); S.day=slots.findIndex(s=>s.t==="d")+1||1; toast("✓ اتحفظ الجدول"); setupProgram(panel);
  };
}
/* Macros typed by hand, one set per day type. The three grams are the entry;
   the calories are the 4/4/9 sum of them and update as he types, so the plan's
   numbers always agree. The card follows the same يوم تمرين / يوم راحة switcher
   as the meals: each day shows its own saved numbers, and saving or clearing
   only touches the day on screen. */
function macroDay(){ return S.planDayType==="rest"?"rest":"train"; }
function macroDraftGet(p,dt){
  S.macroDraft=S.macroDraft||{};
  if(S.macroDraft[dt]) return S.macroDraft[dt];
  const c=MACRO_COLS[dt];
  const d={P:p[c[0]]??"",C:p[c[1]]??"",F:p[c[2]]??""};
  S.macroDraft[dt]=d; return d;
}
function macroHint(p,dt,t){
  const own=dt==="rest"?hasManualMacros(p,"rest"):hasManualMacros(p,"train");
  const base="البروتين والكارب 4 سعر لكل جرام، والدهون 9.";
  if(own) return `${base} هدف ${planTypeLabel(dt)} دلوقتي: <b>${fmt(t.kcal)} kcal</b> · ب ${fmt(t.P)} · ك ${fmt(t.C)} · د ${fmt(t.F)}`;
  if(dt==="rest"&&hasManualMacros(p,"train")) return `${base} مفيش ماكروز ليوم الراحة لسه – يوم الراحة ماشي على أرقام يوم التمرين (${fmt(t.kcal)} kcal) لحد ما تكتب أرقامه وتدوس حفظ.`;
  return `${base} مفيش ماكروز محفوظة – السعرات جاية من ${p.manual_kcal?"السعرات اليدوية ("+fmt(p.manual_kcal)+" kcal)":"حسبة العميل (BMR والنشاط)"}.`;
}
function macroCardHTML(p){
  const dt=macroDay(), d=macroDraftGet(p,dt), t=targets(p,dt), lbl=planTypeLabel(dt);
  const own=dt==="rest"?hasManualMacros(p,"rest"):hasManualMacros(p,"train");
  const val=v=>v!=null&&v!==""?esc(v):"";
  return `<div class="card-h"><div class="ic acc">🧮</div><h2>ماكروز الخطة<small>لكل يوم أرقامه – اكتب البروتين والكارب والدهون، والسعرات بتتحسب لوحدها</small></h2></div>
    <div class="row" style="gap:8px;margin:0 2px 10px">${DAY_TYPES.map(([k,l])=>`<button type="button" class="chip ${dt===k?"on":""}" data-mdt="${k}" style="flex:1;min-height:44px">${l}</button>`).join("")}</div>
    <div class="grid3"><label class="f">بروتين (جم)<input id="mpP" inputmode="decimal" value="${val(d.P)}" placeholder="مثال 150"></label>
    <label class="f">كارب (جم)<input id="mpC" inputmode="decimal" value="${val(d.C)}" placeholder="مثال 220"></label>
    <label class="f">دهون (جم)<input id="mpF" inputmode="decimal" value="${val(d.F)}" placeholder="مثال 70"></label></div>
    <div id="mpTot" style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin:10px 2px 0;padding:10px 14px;border-radius:14px;background:rgba(249,115,22,.12);border:1.5px solid rgba(249,115,22,.45);font-weight:800;font-size:.95rem"></div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px"><button class="btn navy block" id="mpSave" style="white-space:nowrap">حفظ ماكروز ${lbl}</button>${own?`<button class="btn ghost block" id="mpClear" style="white-space:nowrap">مسح ماكروز ${lbl}</button>`:""}</div>
    <p class="hint" style="margin:8px 2px 0">${macroHint(p,dt,t)}</p>`;
}
/* redraw the card in place when the day changes from the meals bar or its own chips */
function syncMacroCard(p,el){
  const host=$("#mpCard"); if(!host||!p) return;
  host.innerHTML=macroCardHTML(p);
  wireMacroCard(p,el);
}
function wireMacroCard(p,el){
  const host=$("#mpCard"); if(!host) return;
  const dt=macroDay(), d=macroDraftGet(p,dt);
  window.macroCardSync=()=>syncMacroCard(p,el);
  host.querySelectorAll("[data-mdt]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.mdt; if(k===dt) return;
    S.planDayType=k; syncMacroCard(p,el);
    const chip=document.querySelector('#dtBar [data-dt="'+k+'"]');
    if(chip) chip.click(); else if(el) setupDiet(el);
  });
  const mkP=$("#mpP"), mkC=$("#mpC"), mkF=$("#mpF"), mkTot=$("#mpTot");
  if(!(mkP&&mkC&&mkF&&mkTot)) return;
  const mkCalc=()=>{ const P=num(mkP.value)||0, C=num(mkC.value)||0, F=num(mkF.value)||0, k=macroKcal(P,C,F);
    d.P=mkP.value; d.C=mkC.value; d.F=mkF.value;
    mkTot.innerHTML=`إجمالي ${planTypeLabel(dt)}: <b>${k?fmt(k):"—"}</b> kcal <small>· بروتين ${fmt(P)}×4 + كارب ${fmt(C)}×4 + دهون ${fmt(F)}×9</small>`;
    return k; };
  [mkP,mkC,mkF].forEach(i=>i.oninput=mkCalc); mkCalc();
  $("#mpSave").onclick=async()=>{ const P=num(mkP.value)||0, C=num(mkC.value)||0, F=num(mkF.value)||0;
    if(!(P>0||C>0||F>0)) return toast("اكتب البروتين أو الكارب أو الدهون الأول");
    const k=macroKcal(P,C,F), cols=MACRO_COLS[dt], upd={};
    upd[cols[0]]=P||null; upd[cols[1]]=C||null; upd[cols[2]]=F||null;
    if(dt==="train") upd.manual_kcal=k;
    const { error }=await sb.from("profiles").update(upd).eq("id",p.id);
    if(error) return toast(error.message);
    await refreshClient(); toast(`✓ اتحفظت ماكروز ${planTypeLabel(dt)} · ${fmt(k)} kcal`); if(el) setupDiet(el); };
  const mc=$("#mpClear");
  if(mc) mc.onclick=async()=>{ const cols=MACRO_COLS[dt];
    const msg=dt==="rest"?"مسح ماكروز يوم راحة؟ يوم الراحة هيرجع لأرقام يوم التمرين.":"مسح ماكروز يوم تمرين؟ الهدف هيرجع لسعرات العميل المحفوظة (أو حسبة BMR لو مفيش).";
    if(!confirm(msg)) return;
    const upd={}; cols.forEach(c=>upd[c]=null);
    const { error }=await sb.from("profiles").update(upd).eq("id",p.id);
    if(error) return toast(error.message);
    await refreshClient(); toast(`✓ اتشالت ماكروز ${planTypeLabel(dt)}`); if(el) setupDiet(el); };
}
async function setupDiet(el){
  const p=S.client, n=Math.max(1,Math.min(+p.meals_per_day||3,8));
  S.macroDraft={}; window.macroCardSync=null;
  el.innerHTML=`<div class="card" style="${p.diet_pending?"border:1.5px solid var(--acc-line,#FDBA74)":""}"><label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="dietPend" ${p.diet_pending?"checked":""} style="width:22px;height:22px;min-height:0;margin-top:2px"><span><b>النظام الغذائي لسه متعملش</b><br><small class="muted">لما تفعّلها، العميل بيشوف رسالة متحركة إن الكوتش لسه بيجهّز النظام الغذائي بدل الأكل والماكروز. الخطة بتاعتك محفوظة.</small></span></label></div>`+`<div class="card" id="mpCard">${macroCardHTML(p)}</div>`+`<div class="card"><div class="card-h"><div class="ic acc">🍽</div><h2>الوجبات<small>عددها وأسماؤها</small></h2></div>
      <div class="grid2"><label class="f">عدد الوجبات<select id="mCount">${[2,3,4,5,6].map(x=>`<option ${n===x?"selected":""}>${x}</option>`).join("")}</select></label>
      ${[...Array(n)].map((_,i)=>`<label class="f">${MEAL_ICONS[i]} اسم الوجبة ${i+1}<input data-mn="${i}" value="${esc(mealName(p,i+1))}"></label>`).join("")}</div>
      <button class="btn navy block" id="mSave">حفظ الوجبات</button></div>
    <div class="card"><div class="card-h"><div class="ic dark">📚</div><h2>قوالب الدايت<small>احفظ الخطة كقالب وطبّقها على أي عميل – مع ضبط تلقائي لسعراته</small></h2></div>
      <div id="dtList"></div>
      <div class="row" style="margin-top:8px"><button class="btn grow" id="dtSave">💾 حفظ خطة ${esc(p.full_name||"العميل")} كقالب</button></div></div>
    <p class="hint" style="margin:0 4px 10px">📋 الخطة دي بتظهر للعميل في صفحة التغذية – يقدر يعلّم على اللي أكله بضغطة ✓، ويقدر يعدّل فيها.</p>
    <div id="planHost"></div>`;
  $("#mSave").onclick=async()=>{ const names=[...el.querySelectorAll("[data-mn]")].map(i=>i.value.trim()||null);
    const { error } = await sb.from("profiles").update({meals_per_day:+$("#mCount").value, meal_names:names}).eq("id",p.id); if(error) return toast(error.message);
    await refreshClient(); toast("✓ اتحفظ"); setupDiet(el); };
  wireMacroCard(p,el);
  $("#dietPend").onchange=async e=>{ const v=e.target.checked; const { error } = await sb.from("profiles").update({diet_pending:v}).eq("id",p.id); if(error){ e.target.checked=!v; return toast(error.message); } await refreshClient(); S.tab="setup"; toast(v?"✓ النظام الغذائي مخفي عن العميل لحد ما تلغي الخيار":"✓ النظام الغذائي ظاهر للعميل"); render(); };
  $("#mCount").onchange=async()=>{ await sb.from("profiles").update({meals_per_day:+$("#mCount").value}).eq("id",p.id); await refreshClient(); setupDiet(el); };
  const tk=targets(p,macroDay()).kcal;
  $("#dtList").innerHTML=(S.dietTpl||[]).length?S.dietTpl.map(t=>`<div class="item" style="padding:9px 0"><div class="nm"><b>${esc(t.name)}</b><small>${fmt(t.kcal)} kcal · ${t.items.length} صنف · ${t.meals_per_day||"—"} وجبات</small></div>
      <button class="btn sm primary" data-dta="${t.id}">تطبيق</button><button class="x" data-dtd="${t.id}">✕</button></div>`).join(""):emptyBox("📋","مفيش قوالب لسه","احفظ أي خطة كقالب وهتلاقيها هنا جاهزة تطبقها لأي عميل.","","es-sm");
  el.querySelectorAll("[data-dta]").forEach(b=>b.onclick=async()=>{ const t=S.dietTpl.find(x=>x.id===b.dataset.dta);
    const scale=tk&&t.kcal&&Math.abs(tk-t.kcal)/t.kcal>0.03 ? confirm(`القالب ${fmt(t.kcal)} kcal وهدف العميل ${fmt(tk)} kcal.\nأضبط الكميات تلقائياً على ${fmt(tk)}؟ (إلغاء = زي ما هو)`) : false;
    if(!confirm("استبدال خطة "+planTypeLabel(S.planDayType==="rest"?"rest":"train")+" الحالية بالقالب؟")) return;
    if(await applyDietTemplate(p,t,scale?tk:null,S.planDayType==="rest"?"rest":"train")){ await refreshClient(); toast("✓ اتطبق القالب على "+planTypeLabel(S.planDayType==="rest"?"rest":"train")); setupDiet(el); } });
  el.querySelectorAll("[data-dtd]").forEach(b=>b.onclick=async()=>{ if(!confirm("حذف القالب؟")) return; await sb.from("diet_templates").delete().eq("id",b.dataset.dtd); await loadDietTemplates(); setupDiet(el); });
  $("#dtSave").onclick=async()=>{ const dTy=S.planDayType==="rest"?"rest":"train";
    const { data:items } = await sb.from("diet_plan_items").select("*").eq("client_id",p.id).eq("day_type",dTy).order("meal_no").order("position");
    if(!items?.length) return toast("خطة "+planTypeLabel(dTy)+" فاضية"); const name=prompt("اسم القالب", `${fmt(sumMacros(items).kcal)} kcal – ${planTypeLabel(dTy)} – ${p.goal||""}`); if(!name) return;
    const { error } = await sb.from("diet_templates").insert({name:name.trim(), kcal:Math.round(sumMacros(items).kcal), meals_per_day:+p.meals_per_day||3,
      items:items.map(i=>({meal_no:i.meal_no,day_type:planType(i),food_id:i.food_id,food_name:i.food_name,unit:i.unit,qty:+i.qty,kcal:+i.kcal,protein:+i.protein,carbs:+i.carbs,fat:+i.fat,notes:i.notes}))});
    if(error) return toast(error.message); await loadDietTemplates(); toast("✓ اتحفظ القالب"); setupDiet(el); };
  renderMeals($("#planHost"),{mode:"plan"});
}
function setupAccount(el){
  const p=S.client;
  el.innerHTML=`<div class="card"><div class="card-h"><div class="ic dark">📧</div><h2>الإيميل (اسم الدخول)</h2></div>
      <div class="row"><input id="newEmail" class="grow" type="email" value="${esc(p.email??"")}"><button class="btn sm navy" id="se">تغيير</button></div></div>
    <div class="card"><div class="card-h"><div class="ic dark">🔑</div><h2>كلمة السر</h2></div>
      <div class="row"><input id="newPass" class="grow" placeholder="كلمة سر جديدة" autocomplete="new-password"><button class="btn sm" id="gp">توليد</button><button class="btn sm navy" id="sp">تغيير</button></div></div>
    <div class="card"><div class="card-h"><div class="ic">⚙️</div><h2>حالة الحساب<small>${p.active?"مفعّل – العميل يقدر يدخل":"موقوف – العميل مش هيقدر يدخل"}</small></h2></div>
      <div class="row"><button class="btn grow" id="act">${p.active?"⏸ إيقاف الحساب":"▶ تفعيل الحساب"}</button><button class="btn danger grow" id="del">🗑 حذف العميل نهائياً</button></div></div>`;
  const call=async body=>{ const { data, error } = await adminCall({body}); const msg=await fnErr(error,data); if(msg){ toast(msg); return false; } return true; };
  $("#se").onclick=async()=>{ if(await call({action:"set_email",user_id:p.id,email:$("#newEmail").value.trim()})){ await refreshClient(); toast("✓ اتغيّر الإيميل"); } };
  $("#gp").onclick=()=>$("#newPass").value=genPass();
  $("#sp").onclick=async()=>{ const pw=$("#newPass").value; if(await call({action:"set_password",user_id:p.id,password:pw})){ navigator.clipboard?.writeText(pw); toast("✓ اتغيّرت واتنسخت: "+pw); } };
  $("#act").onclick=async()=>{ const { error } = await sb.from("profiles").update({active:!p.active}).eq("id",p.id); if(error) return toast(error.message); await refreshClient(); setupAccount(el); };
  $("#del").onclick=()=>deleteClientFlow(p,async()=>{ S.client=null; S.tab="clients"; await loadClients(); render(); });
}

/* Coach landing photo: the photo shown in the "مين الكوتش؟" card on the login landing.
   Shrunk on device like progress photos, stored at a fixed path in the public "assets"
   bucket so logged-out visitors can load it. Until one is uploaded, the landing keeps
   the designed avatar. Needs assets.sql run once in Supabase. */
const COACH_PHOTO_PATH="coach/photo.jpg";
function coachPhotoUrl(){ const { data }=sb.storage.from("assets").getPublicUrl(COACH_PHOTO_PATH); return data?.publicUrl||""; }
async function coachPhotoCard(host){
  if(!host) return;
  host.innerHTML=`<div class="card-h"><div class="ic">🖼️</div><h2>صورتك على صفحة الدخول<small>بتظهر في قسم "مين الكوتش؟" لكل الزوار، وتقدر تغيّرها في أي وقت</small></h2></div>
    <div class="row" style="align-items:center">
      <div id="cpPrev" style="flex:0 0 auto;width:72px;height:72px;border-radius:22px;overflow:hidden;background:linear-gradient(165deg,#3A2012,#0B1220);display:grid;place-items:center;font-size:28px">👤</div>
      <div class="grow" style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn sm navy" id="cpPick">📷 رفع / تغيير الصورة</button>
        <button class="btn sm danger" id="cpDel" style="display:none">إزالة الصورة</button>
      </div>
    </div>
    <p class="hint">الصورة بتتصغّر على جهازك قبل الرفع زي صور المتابعة، فمش بتاخد مساحة ولا باقة. ولحد ما ترفع صورة، بيظهر الشكل المعمول بدالها.</p>
    <input type="file" id="cpFile" accept="image/*" style="display:none">`;
  const prev=host.querySelector("#cpPrev"), del=host.querySelector("#cpDel"), file=host.querySelector("#cpFile");
  const showCur=()=>new Promise(res=>{ const base=coachPhotoUrl(); if(!base) return res();
    const img=new Image(); const u=base+"?v="+Math.floor(Date.now()/6e4);
    img.onload=()=>{ prev.innerHTML=`<img src="${u}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">`; del.style.display=""; res(); };
    img.onerror=()=>res(); img.src=u; });
  host.querySelector("#cpPick").onclick=()=>file.click();
  file.onchange=async()=>{ const f=file.files&&file.files[0]; file.value=""; if(!f) return;
    const btn=host.querySelector("#cpPick"); btn.disabled=true; btn.textContent="⏳ بيترفع…";
    try{ const blob=await resizeBlob(f,512);
      const { error }=await sb.storage.from("assets").upload(COACH_PHOTO_PATH,blob,{contentType:"image/jpeg",cacheControl:"300",upsert:true});
      if(error) throw error;
      toast("✓ اترفعت – هتظهر على صفحة الدخول خلال دقائق"); await showCur();
    }catch(e){ toast("تعذر رفع الصورة"); }
    btn.disabled=false; btn.textContent="📷 رفع / تغيير الصورة"; };
  del.onclick=async()=>{ if(!confirm("إزالة صورتك من صفحة الدخول؟ (هيرجع الشكل المعمول)")) return;
    const { error }=await sb.storage.from("assets").remove([COACH_PHOTO_PATH]);
    if(error) return toast("تعذر الإزالة");
    prev.innerHTML="👤"; del.style.display="none"; toast("✓ اتشالت"); };
  await showCur();
}

/* ======================================================================
   COACH: EXERCISE VIDEO LIBRARY
   ====================================================================== */
async function viewVideos(el){
  const [{ data:lib }, { data:ex }] = await Promise.all([ sb.from("exercise_videos").select("*"), sb.from("program_exercises").select("name,client_id") ]);
  const usedBy={}; (ex||[]).forEach(e=>{ const n=e.name.toUpperCase(); (usedBy[n]=usedBy[n]||new Set()).add(e.client_id); });
  const altMap=Object.fromEntries((lib||[]).map(v=>[v.name,v.alternatives||[]]));
  const names=new Set([...(ex||[]).map(e=>e.name.toUpperCase()), ...Object.values(B).flat().map(e=>e[0]), ...MOFIT_TEMPLATE.map(e=>e.name), ...(lib||[]).map(v=>v.name)]);
  const map=Object.fromEntries((lib||[]).filter(v=>v.video_url).map(v=>[v.name,v.video_url]));
  const all=[...names].sort((a,b)=>(usedBy[b]?.size||0)-(usedBy[a]?.size||0)||a.localeCompare(b)), withVid=all.filter(n=>map[n]).length;
  const used=all.filter(n=>usedBy[n]), usedVid=used.filter(n=>map[n]).length;
  el.innerHTML=`<div class="card dark"><div class="card-h"><div class="ic">🎬</div><h2>مكتبة التمارين<small>فيديو الأداء + البدائل – مرة واحدة وتظهر عند كل العملاء</small></h2></div>
      <div class="bar" style="background:rgba(255,255,255,.15)"><i style="width:${all.length?withVid/all.length*100:0}%"></i></div><p class="hint">${withVid} من ${all.length} تمرين في المكتبة ليهم فيديو</p></div>
    <div class="card" style="border:1.5px solid var(--acc-line)"><div class="card-h"><div class="ic acc">🎯</div><h2>تمارين عملائك<small>${usedVid} من ${used.length} ليهم فيديو${used.length-usedVid?` · ناقص ${used.length-usedVid}`:" · كله تمام 👌"}</small></h2></div>
      <div class="bar"><i style="width:${used.length?usedVid/used.length*100:0}%"></i></div>
      <p class="hint" style="margin:8px 0 0">ابدأ بالناقص – مرتبين حسب عدد العملاء اللي عندهم التمرين. زرار 🔎 بيفتح بحث يوتيوب، اختار الفيديو وانسخ لينكه هنا.</p></div>
    <div class="card"><div class="row vq-row" style="margin-bottom:10px"><input id="vq" class="grow" placeholder="🔍 ابحث عن تمرين"><select id="vf" style="width:auto"><option value="usedno">عملائي – بدون فيديو</option><option value="used">عملائي – الكل</option><option value="">المكتبة كلها</option><option value="no">بدون فيديو</option><option value="yes">بفيديو</option></select></div>
      <div class="row" style="margin-bottom:12px"><input id="vNew" class="grow" placeholder="+ تمرين جديد للمكتبة"><button class="btn sm navy" id="vAdd">إضافة</button></div><div id="vl"></div></div>`;
  const draw=()=>{ const q=$("#vq").value.trim().toUpperCase(), f=$("#vf").value;
    const ok=n=> f==="usedno"? usedBy[n]&&!map[n] : f==="used"? !!usedBy[n] : (!f||(f==="yes")===!!map[n]);
    const list=all.filter(n=>(!q||n.includes(q))&&ok(n)).slice(0,80);
    $("#vl").innerHTML=list.map(n=>`<div class="edit-ex" data-n="${esc(n)}"><div class="between"><b>${map[n]?"🎬":"⚪"} ${esc(n)}${usedBy[n]?` <span class="pill acc-soft">👥 ${usedBy[n].size}</span>`:""}</b><span class="row" style="gap:6px"><a class="btn sm" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(n.toLowerCase()+" exercise proper form")}" title="بحث يوتيوب">🔎</a>${map[n]?`<button class="btn sm" data-play>▶</button>`:""}</span></div>
      <div class="row" style="margin-top:6px"><input class="grow" data-url placeholder="🎬 https://youtu.be/…" value="${esc(map[n]||"")}"></div>
      <div class="row" style="margin-top:6px"><input class="grow" data-alts placeholder="⇄ بدائل (بفاصلة)" title="الافتراضي: ${esc((DEFAULT_ALTS[n]||[]).join("، ")||"لا يوجد")}" value="${esc((altMap[n]||[]).join(", "))}"><button class="btn sm primary" data-save>حفظ</button></div></div>`).join("")||emptyBox(f==="usedno"&&!q?"👌":"🔎",f==="usedno"&&!q?"كل تمارين عملائك ليها فيديو":"مفيش نتائج",f==="usedno"&&!q?"":"جرّب اسم تمرين تاني أو غيّر الفلتر.","","es-sm");
    $("#vl").querySelectorAll("[data-n]").forEach(r=>{ const n=r.dataset.n;
      r.querySelector("[data-save]").onclick=async()=>{ const url=r.querySelector("[data-url]").value.trim(), alts=r.querySelector("[data-alts]").value.split(/[,،]/).map(x=>x.trim().toUpperCase()).filter(Boolean);
        const { error } = (url||alts.length)? await sb.from("exercise_videos").upsert({name:n,video_url:url||null,alternatives:alts.length?alts:null,updated_at:new Date().toISOString()}) : await sb.from("exercise_videos").delete().eq("name",n);
        if(error) return toast(error.message); if(url) map[n]=url; else delete map[n]; altMap[n]=alts; await loadVideos(); toast("✓ اتحفظ"); draw(); };
      r.querySelector("[data-play]")&&(r.querySelector("[data-play]").onclick=()=>openVideo({name:n})); }); };
  $("#vq").oninput=draw; $("#vf").onchange=draw;
  $("#vAdd").onclick=()=>{ const n=$("#vNew").value.trim().toUpperCase(); if(!n) return; if(!all.includes(n)) all.unshift(n); $("#vq").value=n; $("#vNew").value=""; draw(); };
  draw();
}

/* ======================================================================
   COACH: FOODS
   ====================================================================== */
async function viewFoods(el){
  el.innerHTML=`<div class="card dark"><div class="card-h"><div class="ic">🍎</div><h2>قاعدة بيانات الأطعمة<small id="fc">خاصة – العملاء بيبحثوا فيها بس، مش بيشوفوها كاملة</small></h2></div></div>
    <div class="card"><input id="fq" placeholder="🔍 ابحث…"><div id="fl" style="margin-top:8px"></div></div>
    <div class="card"><div class="card-h"><div class="ic acc">➕</div><h2>صنف جديد<small>جم/مل: القيم لكل 100 · حبة/شريحة: اكتب قيم القطعة الواحدة</small></h2></div>
     <label class="f">الاسم<input id="fn"></label>
     <div class="grid2"><label class="f">الوحدة<select id="fu">${["جم","مل","حبة","شريحة","قطعة","كوب","ملعقة كبيرة","سكوب","رغيف"].map(u=>`<option>${u}</option>`).join("")}</select></label>
     <label class="f">سعرات<input id="fk" inputmode="decimal"></label><label class="f">بروتين<input id="fp" inputmode="decimal"></label>
     <label class="f">كارب<input id="fcb" inputmode="decimal"></label><label class="f">دهون<input id="ff" inputmode="decimal"></label>${[["fiber_g","ألياف (جم)"]].map(([k,l])=>`<label class="f">${l}<input data-fm="${k}" inputmode="decimal" placeholder="اختياري"></label>`).join("")}</div>
     <div class="f-sec">معادن (اختياري)</div>
     <div class="grid2">${[["sodium_mg","صوديوم (مجم)"],["potassium_mg","بوتاسيوم (مجم)"],["magnesium_mg","ماغنيسيوم (مجم)"],["iron_mg","حديد (مجم)"],["calcium_mg","كالسيوم (مجم)"],["zinc_mg","زنك (مجم)"]].map(([k,l])=>`<label class="f">${l}<input data-fm="${k}" inputmode="decimal" placeholder="اختياري"></label>`).join("")}</div>
     <p class="hint" id="fuHint"></p><button class="btn primary block" id="fAdd">إضافة</button></div>`;
  const { count } = await sb.from("foods").select("id",{count:"exact",head:true}); $("#fc").textContent=fmt(count)+" صنف · خاصة – العملاء بيبحثوا فيها بس";
  const hint=()=>{ const u=$("#fu").value; $("#fuHint").innerHTML=COUNT_UNITS(u)?`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="fone" checked style="width:auto;min-height:0"> القيم اللي كتبتها لـ ${u} واحدة</label>`:`القيم لكل 100 ${u}.`; };
  $("#fu").onchange=hint; hint();
  let timer; $("#fq").oninput=()=>{ clearTimeout(timer); timer=setTimeout(async()=>{
    const q=$("#fq").value.trim(); if(q.length<2){ $("#fl").innerHTML=""; return; }
    const { data } = await sb.from("foods").select("*").ilike("name",`%${q.replace(/[%_,()]/g," ")}%`).limit(40);
    $("#fl").innerHTML=(data||[]).map(f=>{ const u=unitInfo(f); return `<div class="food-r"><div class="fi">${u.cnt?"🍞":"⚖"}</div><div class="nm">${esc(f.name)}<small>${esc(f.category||"")} · ${u.base}: ${fmt(u.per.kcal)} kcal · ب ${fmt(u.per.P,1)} · ك ${fmt(u.per.C,1)} · د ${fmt(u.per.F,1)}${hasMinCols(f)&&hasMinData(f)?`<br>${MIN_KEYS.filter(([kk])=>f[kk]!=null).map(([kk,l,un,d])=>l.replace(/^\S+\s/,"")+" "+fmt(f[kk],d+(u.cnt?1:0))).join(" · ")}${f.mineral_source&&/تقدير/.test(f.mineral_source)?" (تقدير)":""}`:""}</small></div></div>`; }).join("")||emptyBox("🔎","مفيش نتايج","جرّب كلمة تانية، أو ضيف الصنف من زرار «صنف جديد».","","es-sm");
  },250); };
  $("#fAdd").onclick=async()=>{
    const k=$("#fone")?.checked?100:1;
    const rec={name:$("#fn").value.trim(),unit:$("#fu").value,kcal:(num($("#fk").value)||0)*k,protein:(num($("#fp").value)||0)*k,carbs:(num($("#fcb").value)||0)*k,fat:(num($("#ff").value)||0)*k,source:"الكوتش"};
    let anyMin=false; document.querySelectorAll("[data-fm]").forEach(i=>{ const x=num(i.value); if(x!=null){ rec[i.dataset.fm]=x*k; anyMin=true; } }); if(anyMin) rec.mineral_source="أدخله الكوتش";
    if(!rec.name) return toast("اكتب اسم الصنف");
    const { error } = await sb.from("foods").insert(rec); if(error) return toast(error.message); toast("✓ اتضاف"); viewFoods(el);
  };
}

boot();

/* coach-only notes live in coach_private (clients cannot read them) */
async function fillCoachNote(el,p){ const t=el.querySelector('[data-x="coach_notes"]'); if(!t) return; const { data } = await sb.from("coach_private").select("notes").eq("client_id",p.id).maybeSingle(); t.value=data?.notes||""; t.placeholder=""; }



/* Delete a client and ALL their data (auth user, profile, plans, check-ins, chat, photos). Two-step Arabic confirmation. */
function deleteClientFlow(c,done){
  if(!c) return;
  const nm=c.full_name||c.email||"العميل";
  const body=openSheet(`<div class="between"><b style="font-size:1.1rem">🗑 حذف العميل نهائياً</b><button class="btn sm ghost" data-close>✕</button></div>
    <div class="del-warn"><div class="del-ic">⚠️</div><p><b>${esc(nm)}</b></p>
    <p>هيتحذف الحساب وكل بياناته: البرامج، التسجيلات، الأكل، المتابعات، الصور، والشات.</p><p><b>مفيش رجوع.</b> لو محتاج نسخة، نزّل النسخة الاحتياطية الأول.</p></div>
    <label style="font-weight:700;display:block;margin:12px 0 6px">للتأكيد اكتب كلمة: حذف</label>
    <input id="delConf" autocomplete="off" placeholder="حذف">
    <div class="row" style="margin-top:12px"><button class="btn grow" type="button" data-close>إلغاء</button><button class="btn danger grow" type="button" id="delGo" disabled>🗑 احذف نهائياً</button></div>`);
  const inp=body.querySelector("#delConf"), go=body.querySelector("#delGo");
  inp.oninput=()=>{ go.disabled=inp.value.trim()!=="حذف"; };
  body.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeSheet());
  go.onclick=async()=>{
    if(inp.value.trim()!=="حذف") return; go.disabled=true; go.textContent="جاري الحذف…";
    const { data, error } = await adminCall({ body:{ action:"delete_client", user_id:c.id } });
    const msg=await fnErr(error,data);
    if(msg){ toast(msg); go.disabled=false; go.textContent="🗑 احذف نهائياً"; return; }
    closeSheet(); toast("✓ اتحذف "+nm+" وكل بياناته"); await done();
  };
}


/* ---------- check-in overview: all active clients at a glance (latest check-in, 5 ratings as dots, weight change) ---------- */
function ciTone(k,v){ if(v==null) return "na"; const bad=k==="stress"||k==="hunger"?v>=4:v<=2, good=k==="stress"||k==="hunger"?v<=2:v>=4; return bad?"bad":good?"good":"mid"; }
async function checkinOverviewCard(host,C){
  if(!host) return; const act=C.filter(c=>c.active); if(!act.length){ host.innerHTML=""; return; }
  const head=n=>`<div class="card-h"><div class="ic acc">📋</div><h2>متابعات العملاء<small>${n}</small></h2></div>`;
  host.innerHTML=head("بيحمّل…");
  const { data } = await sb.from("checkins").select("client_id,week,checkin_date,weight,energy,hunger,sleep,stress,adherence,reviewed_at").in("client_id",act.map(c=>c.id)).order("week",{ascending:false}).range(0,2999);
  const by={}; (data||[]).forEach(r=>(by[r.client_id]=by[r.client_id]||[]).push(r));
  const rows=act.map(c=>{ const L=by[c.id]||[], last=L[0], prev=L.find(r=>r.weight!=null&&last&&r.week<last.week&&last.weight!=null), wk=currentWeek(c), due=wk>1&&(!last||last.week<wk-1);
    const bad=last?["energy","sleep","adherence","stress","hunger"].filter(k=>ciTone(k,last[k])==="bad").length:0;
    return {c,last,wk,due,bad,dw:last&&prev?last.weight-prev.weight:null,score:(due?10:0)+bad*2+(last&&!last.reviewed_at?1:0)}; }).sort((a,b)=>b.score-a.score);
  const late=rows.filter(r=>r.due).length;
  host.innerHTML=head(late?late+" عميل متابعته ناقصة":"كله سلّم متابعته 👌")+rows.map(({c,last,wk,due,dw})=>`<div class="ciov-row" data-id="${c.id}"><div class="av">${initials(c)}</div>
    <div class="nm"><b>${esc(c.full_name||c.email)}</b><small>${seenHTML(c)}${last?`آخر متابعة: أسبوع ${last.week}${last.reviewed_at?"":" · مستنية ردك"}`:"لسه ما بعتش متابعة"}</small></div>
    <div class="ciov-dots" title="الطاقة · الجوع · النوم · التوتر · الالتزام">${last?["energy","hunger","sleep","stress","adherence"].map(k=>`<i class="d ${ciTone(k,last[k])}"></i>`).join(""):""}</div>
    <div class="ciov-w">${due?`<span class="pill acc-soft">ناقصة</span>`:dw==null?`<span class="muted">—</span>`:`<b class="num">${dw>0?"+":""}${fmt(dw,1)}</b>`}</div></div>`).join("");
  host.querySelectorAll("[data-id]").forEach(r=>r.onclick=async()=>{ const c=C.find(x=>x.id===r.dataset.id); await openClient(c); S.tab="body"; S.bodySeg="c"; S.ciWeek=Math.max(1,(by[c.id]?.[0]?.week)||currentWeek(c)); render(); window.scrollTo(0,0); });
}

/* ---------- last seen: "online now" / "last active X ago" from profiles.last_active_at (written by touchActive in core.js) ---------- */
function seenSpan(c){
  if(!c) return "";
  const id=esc(c.id||"");
  if(!c.last_active_at) return `<span class="seen none" data-seen="${id}"><i></i>لسه ما دخلش التطبيق</span>`;
  const m=Math.max(0,Math.round((Date.now()-new Date(c.last_active_at).getTime())/6e4));
  if(m<5) return `<span class="seen on" data-seen="${id}"><i></i>أونلاين دلوقتي</span>`;
  const t=m<60?m+" د":m<1440?Math.floor(m/60)+" س":Math.floor(m/1440)+" يوم";
  return `<span class="seen${m>=4320?" cold":""}" data-seen="${id}"><i></i>آخر ظهور من ${t}</span>`;
}
function seenHTML(c){ const s=seenSpan(c); return s?s+" · ":""; }
/* keep the dots live: the clients list is loaded once at login, so re-read last_active_at every 45s while the coach has the app open and update the dots in place */
(function(){ let busy=false;
  async function refreshSeen(){ try{
    if(busy||document.hidden||typeof S==="undefined"||!S.me||S.me.role!=="coach"||!S.coachClients) return; busy=true;
    const { data } = await sb.from("profiles").select("id,last_active_at").eq("role","client");
    if(data){ const m=Object.fromEntries(data.map(r=>[r.id,r.last_active_at])); S.coachClients.forEach(c=>{ if(c.id in m) c.last_active_at=m[c.id]; }); }
    document.querySelectorAll("[data-seen]").forEach(el=>{ const c=S.coachClients.find(x=>x.id===el.dataset.seen); if(!c) return; const t=document.createElement("template"); t.innerHTML=seenSpan(c); const n=t.content.firstElementChild; if(n&&n.outerHTML!==el.outerHTML) el.replaceWith(n); });
  }catch(e){} busy=false; }
  setInterval(refreshSeen,45000); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) refreshSeen(); });
})();

/* ======================================================================
   COACH: ASSISTANTS (staff accounts) — admin only.
   Default deny: an assistant account has NO client access. The coach creates,
   pauses and deletes accounts here; what assistants can do gets added later,
   per job, with server-side policies.
   ====================================================================== */
async function renderStaffCard(host){
  if(!host) return;
  if(S.assistant){ host.hidden=true; return; }
  host.hidden=false;
  host.innerHTML=`<div class="card-h"><div class="ic dark">🤝</div><h2>المساعدين<small>بيحمّل…</small></h2></div>`;
  const { data, error } = await sb.from("profiles").select("id,full_name,email,active,created_at").eq("role","assistant").order("created_at",{ascending:true});
  if(!host.isConnected) return;   /* the dashboard was re-rendered while this read was in flight: this card is gone */
  const A=data||[];
  host.innerHTML=`<div class="card-h"><div class="ic dark">🤝</div><h2>المساعدين (${A.length})<small>حسابات للي بيساعدوك لما الشغل يكبر</small></h2></div>`+
    (error?`<p class="hint">تعذر تحميل القائمة – جرّب تاني</p>`:"")+
    (A.length?A.map(a=>`<div class="item" style="padding:10px 0;border-top:1px solid rgba(148,163,184,.2)"><div class="av">${initials(a)}</div>
      <div class="nm"><b>${esc(a.full_name||a.email||"")}</b><small><span dir="ltr">${esc(a.email||"")}</span> · ${a.active?"مفعّل":"موقوف"}</small></div>
      <button class="btn sm" data-atg="${a.id}" data-on="${a.active?1:0}">${a.active?"⏸ إيقاف":"▶ تفعيل"}</button>
      <button class="btn sm danger" data-adel="${a.id}">حذف</button></div>`).join(""):`<p class="hint">لسه مفيش مساعدين. اعمل حساب لكل واحد بيساعدك – إيميل وكلمة سر خاصة بيه، وتقدر توقفه أو تمسحه في أي وقت.</p>`)+
    `<p class="hint" style="margin:10px 0 0">المساعد مش بيشوف غير العملاء اللي بتخصّصهم له – قراءة بس، من غير أي تعديل.</p>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn navy grow" id="staffAdd">+ إضافة مساعد</button><button class="btn primary grow" id="staffAssign">🧩 تخصيص العملاء</button></div>`;
  host.querySelector("#staffAdd").onclick=()=>addAssistantSheet(host);
  host.querySelector("#staffAssign").onclick=()=>viewAssign(host.parentElement);
  host.querySelectorAll("[data-atg]").forEach(b=>b.onclick=async()=>{ b.disabled=true;
    const { error } = await sb.from("profiles").update({active:b.dataset.on!=="1"}).eq("id",b.dataset.atg);
    if(error) toast(error.message); else toast(b.dataset.on==="1"?"⏸ اتوقف – مش هيقدر يدخل":"▶ اتفعّل"); renderStaffCard(host); });
  host.querySelectorAll("[data-adel]").forEach(b=>b.onclick=async()=>{ const a=A.find(x=>x.id===b.dataset.adel);
    if(!confirm(`حذف حساب المساعد ${a.full_name||a.email} نهائياً؟`)) return; b.disabled=true;
    const { data, error } = await adminCall({ body:{ action:"delete_client", user_id:a.id } });
    const msg=await fnErr(error,data); if(msg){ toast(msg); b.disabled=false; return; }
    toast("✓ اتحذف الحساب"); renderStaffCard(host); });
}
function addAssistantSheet(host){
  const body=openSheet(`<div class="between"><b style="font-size:1.1rem">مساعد جديد</b><button class="btn sm ghost" data-close>✕</button></div>
    <p class="hint">هيتعمل حساب دخول خاص بالمساعد (إيميل + كلمة سر). الحساب الجديد مش بيشوف أي بيانات عملاء – إنت اللي هتحدد شغله بعدين.</p>
    <label class="f">اسم المساعد<input id="aName"></label>
    <label class="f">الإيميل (اسم الدخول)<input id="aEmail" type="email" autocomplete="off" dir="ltr"></label>
    <label class="f">كلمة السر<div class="row"><input id="aPass" class="grow" autocomplete="new-password" value="${genPass()}" dir="ltr"><button class="btn sm" id="aGen">توليد</button></div></label>
    <p class="err" id="aErr"></p>
    <button class="btn primary block" id="aCreate">إنشاء الحساب ✓</button><div id="aDone"></div>`);
  body.querySelector("[data-close]").onclick=closeSheet;
  $("#aGen").onclick=()=>$("#aPass").value=genPass();
  $("#aCreate").onclick=async()=>{
    $("#aErr").textContent=""; const btn=$("#aCreate"); btn.disabled=true; btn.textContent="جارٍ الإنشاء…";
    const email=$("#aEmail").value.trim(), password=$("#aPass").value, full_name=$("#aName").value.trim();
    const { data, error } = await adminCall({ body:{ action:"create_client", email, password, full_name, profile:{} } });
    const msg=await fnErr(error,data);
    if(msg){ $("#aErr").textContent=msg; btn.disabled=false; btn.textContent="إنشاء الحساب ✓"; return; }
    const uid=data&&(data.user_id||data.id||(data.user&&data.user.id));
    if(!uid){ $("#aErr").textContent="اتعمل الحساب بس مقدرتش أحدده – لو ظهر كعميل امسحه وجرّب تاني."; btn.disabled=false; btn.textContent="إنشاء الحساب ✓"; return; }
    const { error:re } = await sb.from("profiles").update({role:"assistant"}).eq("id",uid);
    if(re){ $("#aErr").textContent="اتعمل حساب بس مقدرتش أحوّله لمساعد: "+re.message; btn.disabled=false; btn.textContent="إنشاء الحساب ✓"; return; }
    btn.textContent="✓ اتعمل الحساب";
    $("#aDone").innerHTML=`<div class="card" style="margin-top:12px"><b>ابعت بيانات الدخول للمساعد:</b><p style="margin:8px 0" dir="ltr">${esc(email)}<br>${esc(password)}</p><button class="btn navy block" id="aCopy">📋 انسخ البيانات</button></div>`;
    $("#aCopy").onclick=()=>{ navigator.clipboard?.writeText("دخول تطبيق MOFIT (مساعد):\n"+location.origin+"\nالإيميل: "+email+"\nكلمة السر: "+password); toast("✓ اتنسخت"); };
    renderStaffCard(host);
  };
}

/* ======================================================================
   COACH: ASSIGN CLIENTS TO ASSISTANTS
   One screen: all clients on top, a box per assistant below. Drag a client
   card into an assistant's box to assign (touch-friendly), drag a chip out
   or tap ✕ to unassign. Tap a client card for the no-drag fallback.
   Default deny: access is enforced server-side by RLS (assignment.sql).
   ====================================================================== */
async function viewAssign(el){
  const [{ data:A }, { data:G }] = await Promise.all([
    sb.from("profiles").select("id,full_name,email,active").eq("role","assistant").order("created_at"),
    sb.from("assistant_assignments").select("assistant_id,client_id") ]);
  const asg=G||[], assistants=A||[], clients=S.coachClients||[];
  el.innerHTML=`<div class="card"><div class="card-h"><div class="ic dark">🧩</div><h2>تخصيص العملاء للمساعدين<small>اسحب كارت العميل لصندوق المساعد – أو اضغط على الكارت واختار</small></h2></div>
    <button class="btn sm ghost" id="asgBack" style="margin-bottom:10px">← رجوع للعملاء</button>
    <div id="pool" data-drop="pool" style="display:flex;flex-direction:column;gap:6px;min-height:60px;padding:6px;border:1.5px dashed rgba(148,163,184,.5);border-radius:14px"></div>
    <div id="boxes" style="display:flex;flex-direction:column;gap:10px;margin-top:12px"></div></div>`;
  const pool=$("#pool"), boxes=$("#boxes");
  const assigned=id=>asg.filter(a=>a.client_id===id).map(a=>a.assistant_id);
  const inBox=(aid,cid)=>asg.some(a=>a.assistant_id===aid&&a.client_id===cid);
  const chipHTML=(c,aid)=>`<div class="qr-chip" data-chip="${c.id}" data-aid="${aid}" style="touch-action:none;cursor:grab">${esc(c.full_name||c.email)}<button class="btn sm ghost" data-un="${c.id}" data-aid="${aid}" style="padding:0 4px">✕</button></div>`;
  const cardHTML=c=>`<div class="item" data-card="${c.id}" style="padding:8px 10px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none"><div class="av">${initials(c)}</div>
    <div class="nm"><b>${esc(c.full_name||c.email||"")}</b><small>${esc(c.phone||c.email||"")}</small></div>
    <button class="btn sm navy" data-add="${c.id}">＋ لمساعد</button></div>`;
  function paint(){
    const free=clients.filter(c=>!assigned(c.id).length);
    pool.innerHTML=free.length?free.map(cardHTML).join(""):`<p class="hint" style="margin:6px">كل العملاء متوزعين على المساعدين 👌</p>`;
    boxes.innerHTML=assistants.length?assistants.map(a=>`<div data-drop="${a.id}" style="padding:10px;border:1.5px dashed rgba(148,163,184,.5);border-radius:14px">
      <div class="between" style="margin-bottom:6px"><b>🤝 ${esc(a.full_name||a.email)}</b><small class="hint">${asg.filter(x=>x.assistant_id===a.id).length} عميل</small></div>
      <div class="qr-row" style="flex-wrap:wrap;gap:6px">${asg.filter(x=>x.assistant_id===a.id).map(x=>{const c=clients.find(k=>k.id===x.client_id);return c?chipHTML(c,a.id):""}).join("")||'<small class="hint">فاضي – اسحب عميل هنا</small>'}</div></div>`).join(""):`<p class="hint">اعمل حساب مساعد الأول من كارت المساعدين.</p>`;
    wire();
  }
  async function assign(cid,aid){ if(inBox(aid,cid)) return;    const { error } = await sb.from("assistant_assignments").insert({assistant_id:aid,client_id:cid});
    if(error) toast(error.message); else { asg.push({assistant_id:aid,client_id:cid}); toast("✓ اتخصّص"); } paint(); }
  async function unassign(cid,aid){
    const { error } = await sb.from("assistant_assignments").delete().eq("assistant_id",aid).eq("client_id",cid);
    if(error) toast(error.message); else { const i=asg.findIndex(a=>a.assistant_id===aid&&a.client_id===cid); if(i>-1) asg.splice(i,1); toast("✓ اتشال"); } paint(); }
  function pickAssistant(cid){ const c=clients.find(x=>x.id===cid);
    const body=openSheet(`<div class="between"><b>ضيف «${esc(c.full_name||c.email)}» لمين؟</b><button class="btn sm ghost" data-close>✕</button></div>
      ${assistants.map(a=>`<button class="btn navy block" style="margin-top:8px" data-pick="${a.id}" ${inBox(a.id,cid)?"disabled":""}>🤝 ${esc(a.full_name||a.email)}${inBox(a.id,cid)?" ✓":""}</button>`).join("")||'<p class="hint">مفيش مساعدين لسه.</p>'}`);
    body.querySelector("[data-close]").onclick=closeSheet;
    body.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{ closeSheet(); assign(cid,b.dataset.pick); }); }
  function wire(){
    el.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>pickAssistant(b.dataset.add));
    el.querySelectorAll("[data-un]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); unassign(b.dataset.un,b.dataset.aid); });
    el.querySelectorAll("[data-card],[data-chip]").forEach(card=>{
      card.onpointerdown=e=>{
        if(e.target.closest("button")) return;
        const cid=card.dataset.card||card.dataset.chip, fromAid=card.dataset.aid||null;
        const startX=e.clientX,startY=e.clientY; let ghost=null;
        const move=ev=>{
          if(!ghost && Math.hypot(ev.clientX-startX,ev.clientY-startY)<10) return;
          if(!ghost){ ghost=card.cloneNode(true); ghost.style.cssText="position:fixed;z-index:999;opacity:.85;pointer-events:none;width:"+card.offsetWidth+"px;margin:0"; document.body.appendChild(ghost); card.style.opacity=".35"; }
          ghost.style.left=(ev.clientX-40)+"px"; ghost.style.top=(ev.clientY-24)+"px";
          el.querySelectorAll("[data-drop]").forEach(z=>z.style.borderColor="rgba(148,163,184,.5)");
          const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest("[data-drop]");
          if(over) over.style.borderColor="var(--acc,#f97316)"; };
        const up=ev=>{
          window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",up);
          const over=ghost&&document.elementFromPoint(ev.clientX,ev.clientY)?.closest("[data-drop]");
          const zone=over?over.dataset.drop:null;
          ghost&&ghost.remove(); card.style.opacity="";
          if(!zone) return;
          if(zone==="pool"){ if(fromAid) unassign(cid,fromAid); }
          else if(zone!==fromAid) assign(cid,zone); };
        window.addEventListener("pointermove",move); window.addEventListener("pointerup",up); }; });
  }
  $("#asgBack").onclick=()=>viewClients(el);
  paint();
}
