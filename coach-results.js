/* ======================================================================
   MOFIT — client results (نتايج العملاء)

   Coach side: one card in the dashboard to upload a client's result -
   before/after photos, numbers and the client's own words - each with an
   explicit consent switch.

   Public side: the landing page reads the same table and shows ONLY rows
   where consent = true. With nothing uploaded it shows a deliberate empty
   state, never placeholder numbers, invented quotes or stock photos.

   Table: public.client_results   (see results.sql)
   Bucket: results (public read, coach-only write)
   ====================================================================== */
(function(){
if(window.__mfResults) return; window.__mfResults=1;

const BUCKET="results";

/* shrink a photo on the phone/computer before upload (same idea as the app's other photos) */
function shrink(file,max=1100,q=.84){
  return new Promise((res,rej)=>{
    const img=new Image(), url=URL.createObjectURL(file);
    img.onload=()=>{
      try{
        const s=Math.min(1,max/Math.max(img.width,img.height));
        const c=document.createElement("canvas");
        c.width=Math.round(img.width*s); c.height=Math.round(img.height*s);
        c.getContext("2d").drawImage(img,0,0,c.width,c.height);
        c.toBlob(b=>{ URL.revokeObjectURL(url); b?res(b):rej(new Error("compress")); },"image/jpeg",q);
      }catch(e){ URL.revokeObjectURL(url); rej(e); }
    };
    img.onerror=()=>{ URL.revokeObjectURL(url); rej(new Error("read")); };
    img.src=url;
  });
}

async function uploadPhoto(file,clientId,side){
  const blob=await shrink(file);
  const path=`${clientId||"coach"}/${Date.now()}-${side}.jpg`;
  const { error }=await sb.storage.from(BUCKET).upload(path,blob,{contentType:"image/jpeg",upsert:false});
  if(error) throw new Error(error.message);
  const { data }=sb.storage.from(BUCKET).getPublicUrl(path);
  return (data&&data.publicUrl)||"";
}

function pubUrl(path){ if(!path) return ""; if(/^https?:/.test(path)) return path; const { data }=sb.storage.from(BUCKET).getPublicUrl(path); return (data&&data.publicUrl)||""; }

/* ---------- coach card ---------- */
window.mofitResultsCard=async function(host){
  if(!host) return;
  const C=(typeof S!=="undefined"&&S.coachClients)||[];
  host.innerHTML=`<div class="card-h"><div class="ic acc">🏅</div><h2>نتايج العملاء<small>اللي بتضيفه هنا مش بيظهر على الموقع غير لما تعلّم عليه "العميل موافق"</small></h2></div>
    <div id="resForm"></div><div id="resList" style="margin-top:14px"><p class="hint">بنحمّل النتايج...</p></div>`;

  const opts=C.map(c=>`<option value="${c.id}">${esc(c.full_name||c.email)}</option>`).join("");
  host.querySelector("#resForm").innerHTML=`
    <div class="grid2">
      <label class="f">العميل<select id="rClient">${opts||`<option value="">—</option>`}</select></label>
      <label class="f">الاسم اللي يظهر على الموقع<input id="rLabel" placeholder="الاسم الأول بس" maxlength="24"></label>
      <label class="f">السطر اللي تحت الصورة (اختياري)<input id="rStat" placeholder="مثال: −12 كجم في 12 أسبوع" maxlength="60"></label>
      <label class="f">صورة قبل<input id="rBefore" type="file" accept="image/*"></label>
      <label class="f">صورة بعد<input id="rAfter" type="file" accept="image/*"></label>
    </div>
    <label class="f">أرقام (اختياري، لحد 3)<div id="rNums"></div><button type="button" class="btn sm ghost" id="rAddNum" style="margin-top:6px">+ ضيف رقم</button></label>
    <label class="f">كلام العميل نفسه (اختياري)<textarea id="rQuote" rows="3" maxlength="300" placeholder="اكتب كلامه بالحرف"></textarea></label>
    <label class="f" style="display:flex;gap:10px;align-items:flex-start;background:rgba(255,107,26,.08);border:1px solid rgba(255,146,72,.3);border-radius:14px;padding:12px">
      <input id="rConsent" type="checkbox" style="width:22px;height:22px;flex:none;margin-top:2px">
      <span><b style="display:block;margin-bottom:4px">العميل موافق إن النتيجة دي تتنشر على الموقع</b><small class="muted">النتيجة بتتحفظ عندك في اللوحة على طول. من غير الموافقة دي مش هتظهر على الموقع ولا لأي حد.</small></span>
    </label>
    <button class="btn primary block" id="rSave" style="margin-top:12px">💾 احفظ النتيجة</button>`;

  const numsBox=host.querySelector("#rNums");
  const addNum=()=>{
    if(numsBox.children.length>=3) return;
    const d=document.createElement("div");
    d.className="grid2"; d.style.marginTop="6px";
    d.innerHTML=`<input placeholder="اللي اتغيّر (مثال: الوزن)" class="rn-l"><input placeholder="الرقم (مثال: −12 كجم)" class="rn-v">`;
    numsBox.appendChild(d);
  };
  host.querySelector("#rAddNum").onclick=addNum; addNum();

  host.querySelector("#rSave").onclick=async e=>{
    const b=e.currentTarget, sel=host.querySelector("#rClient");
    const clientId=sel.value||null;
    const cl=C.find(x=>x.id===clientId);
    const label=(host.querySelector("#rLabel").value||"").trim()||((cl&&(cl.full_name||"").split(" ")[0])||"");
    const stat=(host.querySelector("#rStat").value||"").trim();
    const quote=(host.querySelector("#rQuote").value||"").trim();
    const consent=host.querySelector("#rConsent").checked;
    const before=host.querySelector("#rBefore").files[0], after=host.querySelector("#rAfter").files[0];
    const numbers=[...numsBox.querySelectorAll(".rn-l")].map((inp,i)=>{
      const v=(numsBox.querySelectorAll(".rn-v")[i].value||"").trim(), l=(inp.value||"").trim();
      return l&&v?{l,v}:null;
    }).filter(Boolean);
    if(!before&&!after&&!numbers.length&&!quote) return toast("ضيف صورة أو رقم أو كلام العميل الأول");
    if(consent&&!label) return toast("اكتب الاسم اللي يظهر على الموقع");
    b.disabled=true; b.textContent="بيحفظ...";
    try{
      let before_url=null, after_url=null;
      if(before) before_url=await uploadPhoto(before,clientId,"before");
      if(after) after_url=await uploadPhoto(after,clientId,"after");
      const kind=(before_url||after_url)?"photo":(numbers.length?"numbers":"quote");
      const { error }=await sb.from("client_results").insert({client_id:clientId,label,kind,before_url,after_url,stat:stat||null,numbers:numbers.length?numbers:null,quote:quote||null,consent});
      if(error) throw new Error(error.message);
      toast(consent?"✓ اتحفظت وهتظهر على الموقع":"✓ اتحفظت – مخفية لحد ما تعلّم الموافقة");
      b.disabled=false; b.textContent="💾 احفظ النتيجة";
      ["#rLabel","#rStat","#rQuote"].forEach(s=>{const el=host.querySelector(s); if(el) el.value="";});
      host.querySelector("#rConsent").checked=false;
      host.querySelector("#rBefore").value=""; host.querySelector("#rAfter").value="";
      numsBox.innerHTML=""; addNum();
      drawList();
    }catch(err){ b.disabled=false; b.textContent="💾 احفظ النتيجة"; toast("مش اتحفظ: "+err.message); }
  };

  async function drawList(){
    const box=host.querySelector("#resList"); if(!box) return;
    const { data, error }=await sb.from("client_results").select("*").order("created_at",{ascending:false});
    if(error){ box.innerHTML=`<p class="hint">تعذر تحميل النتايج: ${esc(error.message)}</p>`; return; }
    const rows=data||[];
    if(!rows.length){ box.innerHTML=`<p class="hint">لسه مفيش نتايج. أول نتيجة بتضيفها هنا هي أول حاجة حقيقية تظهر على الموقع.</p>`; return; }
    box.innerHTML=rows.map(r=>{
      const b=pubUrl(r.before_url), a=pubUrl(r.after_url);
      return `<div class="item" data-rid="${r.id}" style="align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.08)">
        ${(b||a)?`<div style="display:flex;gap:6px;flex:none">${b?`<img src="${esc(b)}" alt="" style="width:46px;height:58px;object-fit:cover;border-radius:10px">`:""}${a?`<img src="${esc(a)}" alt="" style="width:46px;height:58px;object-fit:cover;border-radius:10px">`:""}</div>`:`<div style="width:46px;text-align:center;font-size:22px">${r.kind==="numbers"?"🔢":"💬"}</div>`}
        <div class="nm" style="flex:1"><b>${esc(r.label||"—")}${r.stat?` · <span class="muted">${esc(r.stat)}</span>`:""}</b>
          <small>${(r.numbers||[]).map(n=>esc(n.l+": "+n.v)).join(" · ")||""}${r.quote?` · «${esc(String(r.quote).slice(0,60))}»`:""}</small></div>
        <button type="button" class="btn sm ${r.consent?"primary":"ghost"}" data-consent="${r.id}" data-on="${r.consent?1:0}" style="flex:none">${r.consent?"✓ موافق":"مش موافق"}</button>
        <button type="button" class="x" data-rdel="${r.id}" aria-label="حذف">✕</button></div>`;
    }).join("");
    box.querySelectorAll("[data-consent]").forEach(btn=>btn.onclick=async()=>{
      const on=btn.dataset.on!=="1";
      const { error }=await sb.from("client_results").update({consent:on}).eq("id",btn.dataset.consent);
      if(error) return toast(error.message);
      toast(on?"✓ هتظهر على الموقع":"✓ اتشالت من الموقع");
      drawList();
    });
    box.querySelectorAll("[data-rdel]").forEach(btn=>btn.onclick=async()=>{
      if(!confirm("تحذف النتيجة دي؟ (الصور بتتشال معاها)")) return;
      const row=rows.find(r=>r.id===btn.dataset.rdel);
      const paths=[row&&row.before_url,row&&row.after_url].filter(Boolean).map(u=>String(u).split("/object/public/"+BUCKET+"/")[1]).filter(Boolean);
      if(paths.length) await sb.storage.from(BUCKET).remove(paths).catch(()=>{});
      const { error }=await sb.from("client_results").delete().eq("id",btn.dataset.rdel);
      if(error) return toast(error.message);
      toast("✓ اتحذفت"); drawList();
    });
  }
  drawList();
};

/* ---------- public: the consented results, read by the landing page ---------- */
window.mofitLoadResults=async function(){
  try{
    if(typeof sb==="undefined"||!sb) return [];
    const { data, error }=await sb.from("client_results").select("*").eq("consent",true).order("sort").order("created_at",{ascending:false});
    if(error) return [];
    return (data||[]).map(r=>({...r,before_url:pubUrl(r.before_url),after_url:pubUrl(r.after_url)}));
  }catch(e){ return []; }
};
window.mofitResultUrl=pubUrl;
})();
