/* Self-healing update + build stamp.
   BUILD is this file's own build id. build.json always holds the newest id.
   If they differ, this copy of the file is an old cached one. The repair is to
   ask the service worker for the newer build and reload ONCE into it.
   It never unregisters the worker and never deletes a cache: wiping the offline
   shell is worse than showing a stale page, and a blank screen after a theme
   change is the worst possible moment for it. */
(function(){
  var BUILD="20261218-simple10";
  window.MOFIT_BUILD=BUILD;
  function stamp(){
    if(document.getElementById("mfBuild")||!document.body) return;
    var d=document.createElement("div"); d.id="mfBuild";
    d.textContent="build "+BUILD;
    d.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:2px;font:600 9px/1 monospace;opacity:.4;color:#9aa4b2;pointer-events:none;z-index:5;direction:ltr";
    document.body.appendChild(d);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",stamp); else stamp();
  setTimeout(stamp,2500);
  async function check(){
    try{
      var r=await fetch("build.json?cb="+Date.now(),{cache:"no-store"});
      if(!r.ok) return;
      var j=await r.json(); var latest=String(j.build||"");
      if(!latest||latest===BUILD) { try{ sessionStorage.removeItem("mfHealTried"); }catch(_){} return; }
      var tried=""; try{ tried=sessionStorage.getItem("mfHealTried")||""; }catch(_){}
      if(tried===latest) return;           /* only once per target build, no loops */
      try{ sessionStorage.setItem("mfHealTried",latest); }catch(_){}
      /* ask for the newer worker; its own activate step retires its outdated
         caches, so nothing here has to touch the cache storage at all. */
      if(navigator.serviceWorker){
        try{
          var regs=await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(function(g){ return g.update().catch(function(){}); }));
        }catch(_){}
      }
      /* one reload into the newer build. The offline shell stays where it is,
         so a slow or dropped connection still lands on the last good page. */
      location.replace(location.pathname+"?b="+latest);
    }catch(_){}
  }
  setTimeout(check,1200);
  document.addEventListener("visibilitychange",function(){ if(!document.hidden) check(); });
})();
