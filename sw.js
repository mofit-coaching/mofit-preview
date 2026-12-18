/* ======================================================================
   Mofit service worker — Workbox 7 (MIT, vendored in wb/, no CDN needed).
   - App shell precached at install (revisioned by the cache tag V)
   - Navigations: NetworkFirst, falls back to the precached shell offline
   - Same-origin + CDN static assets: StaleWhileRevalidate
   - Supabase API calls are never cached (no route matches them)
   If Workbox fails to load, the worker stays a passthrough (no caching).
   ====================================================================== */
importScripts("wb/workbox-sw.js");
const V="20261218-simple13";
const SHELL0=["fonts/Alexandria-arabic-400.woff2","fonts/Alexandria-latin-400.woff2","fonts/SairaEC-latin-600.woff2","fonts/SairaEC-latin-700.woff2","bundle.css?v=dietdays4-20261215","splash.css?v=splash1","splash.js?v=splash4","splash-base-900.webp","splash-base-1080.webp","splash-wm.webp","ironink.css?v=ironink-20261202a","ironink.js?v=20261218-simple13","vital.css?v=vital-20261203a","vital.js?v=vital-20261203a","chatpop.css?v=chatpop-20261203a","chatpop.js?v=chatpop-20261203a","cine.css?v=20261201-ghfix2","cine.js?v=20261201-ghfix2","logolife.css?v=20261201-ghfix2","logolife.js?v=20261201-ghfix2","scrollfx.js?v=20261130-scrollfx1","vendor/vendor/gsap.min.js?v=20261130-scrollfx1","vendor/vendor/ScrollTrigger.min.js?v=20261130-scrollfx1","vendor/vendor/lenis.min.js?v=20261130-scrollfx1","alive.css?v=alive-20261209b","alive.js?v=20261130-scrollfx1","graffiti.css?v=graffiti-20261209b","rolling.js","sounds.js","crop.js","ba-slider.js","instant.js","styles.css?v=qtyedit-20261209c","design.css?v=lightfix20261208","fonts.css?v=gym20261127","mofit-tokens.css?v=gym20261127","mofit-look.css?v=gym20261127","mofit-home.css?v=gym20261127","mofit-breathe.css?v=gym20261127","mofit-warn.css?v=gym20261127","mofit-contrast.css?v=gym20261127","mofit-habits.css?v=habits-20261127","logo.css?v=logointro-20261127","logo.js?v=logointro-20261127","skeleton.css?v=skellabel-20261129","skeleton.js?v=logoskel-20261127","sublock.js?v=sublock-20261127b","attract.css?v=pack-20261127","attract.js?v=pack-20261127","readiness.js?v=recoveryring-20261202","musclemap.js?v=musclemap-20261202","askstudy.js?v=askstudy-20261202","painguard.js?v=painguard-20261202","bodyblueprint.js?v=blueprint-20261202","fonts/Anton-400-latin.woff2","fonts/Changa-700-arabic.woff2","fonts/Changa-700-latin.woff2","fonts/IBMPlexSansArabic-400-arabic.woff2","fonts/IBMPlexSansArabic-400-latin.woff2","fonts/IBMPlexSansArabic-600-arabic.woff2","fonts/IBMPlexSansArabic-600-latin.woff2","fonts/IBMPlexSansArabic-700-arabic.woff2","fonts/IBMPlexSansArabic-700-latin.woff2","fonts/Outfit-600-latin.woff2","icons-anim.css?v=gym20261127","coachshell.css?v=bootfix1-20261215","dark.css?v=ghfix2-20261201","coachshell.js?v=health1-20261201","design.js?v=gym20261127","digits.js?v=20261218-simple13","motion.js?v=gym20261127","core.js?v=20261215-dietdays4","data.js?v=20261216-musclemap1","data-systems2.js?v=gym20261127","data-systems3.js?v=gym20261127","data-systems4.js?v=gym20261127","data-rehab2.js?v=gym20261127","media.js?v=gym20261127","pro.js?v=20261215-dietdays4","lab.js?v=gym20261127","anatomy.js?v=gym20261127","health.js?v=gym20261127","posing.js?v=tag2-20261210","pose-annotate.js?v=miss9-20261210","mistakes.js?v=miss9-20261210","formlab.js?v=reps1-20261209","brand.css?v=brand-20261127","brand.js?v=brand-20261127","momethod.js?v=brand-20261127","minerals.js?v=daymacros-20261215","ghealth.js?v=gym20261127","stepsboard.js?v=gym20261127","push.js?v=gym20261127","confetti.js?v=gym20261127","celebrate.js?v=gym20261127","lottie.min.js?v=gym20261127","anims.js?v=gym20261127","charts.js?v=gym20261127","exdb-data.js?v=gym20261127","exdb.js?v=webp-20261209a","receipts-data.js?v=gym20261127","receipts.js?v=gym20261127","dayjs.min.js","dayjs-relative.js","dayjs-ar.js","swiper.js","vendor/swiper-bundle.min.js","vendor/swiper-bundle.min.css","barcode.js?v=bc20261129","egyscan.js","vendor/zxing.min.js","dates.js?v=gym20261127","vcall.js","ctable.js","ccalendar.js","tour.js","plyrwrap.js","exdrag.js","lottie-star.json","lottie-dumbbell.json","icons.js?v=demin-20261209a","supps.js?v=gym20261127","foodbudget.js?v=bud20261209c","views.js?v=20261218-simple13","desk.js?v=health1-20261201","desk-rules.js?v=nutfix2","nutrition-pack.js?v=nutfix5","client-pack.js?v=nutfix3","home-calm.js?v=calm20261127","coach.js?v=20261218-simple13","coachbrain.js?v=20261215-dietdays4","twin.js?v=twin-20261127","cockpit.js?v=cockpit-20261127","progbuilder.js?v=progbuilder-20261127","signup.js?v=gym20261127","qrcode.js?v=gym20261127","invite.js?v=gym20261127","referral.js?v=gym20261127","transform.js?v=gym20261127","chat.js?v=gym20261127","aichat.js?v=gym20261127","ai.js?v=fixes1-20261211","inbox.js?v=health1-20261201","smartswap.js?v=smartswap-20261202","subs.js?v=gym20261127","screens.js?v=gym20261127","showcase.js?v=20261218-simple13","flame.js?v=speed20261128","photos.js?v=gym20261127","firstweek.js?v=gym20261127","league.js?v=gym20261127","prices.js?v=fixes1-20261211","simple.js?v=20261218-simple13","coach-results.js?v=20261218-simple13","startdate.js?v=20261218-simple13","training.js?v=bootfix1-20261215","cardio.js?v=cardio7-20261214","warmup2.js?v=warmup-20261214","export-pdf.js?v=20261215-pdfarabic1","sharecard.js?v=gym20261127","annotate.js","diet-pdf.js?v=20261215-dietdays4","fx-avatars.js","fx-rings.js","fx-spring.js","fx-tooltips.js","gallery.js","input-safety.js","install.js?v=loginfix-20261210c","popups.js","rtl.js?v=1","search.js","stepper.js","voice.js","xlsx-export.js","manifest.json","icon.svg","icon-192.png","icon-512.png","apple-touch-icon.png","icon-maskable-512.png","wow-f.css?v=wowf20261129a","wow-f.js?v=wowf20261129a","wow-c.css?v=wowc20261129a","wow-c.js?v=wowc20261129a","wow-d.css?v=wowd20261129a","wow-d.js?v=wowd20261129a","wow-b.css?v=wowb20261129b","wow-b.js?v=wowb20261129b","wow-e.css?v=wowe20261129a","wow-e.js?v=wowe20261129a","pfx.css?v=pfx20261129a","pfx-inner.js?v=pfxinner20261129a","pfx.js?v=pfx20261202b","exdb/img/Barbell_Deadlift_0.webp","404.html"];
/* First screen: what the login page and the app frame need to open with no network.
   Everything else is warmed in the background after install (see warmRest). */
const SHELL_CORE=["index.html","bundle.css?v=dietdays4-20261215","splash.css?v=splash1","splash.js?v=splash4","splash-base-900.webp","splash-base-1080.webp","splash-wm.webp","fonts/Alexandria-arabic-400.woff2","fonts/Alexandria-latin-400.woff2","fonts/SairaEC-latin-600.woff2","fonts/SairaEC-latin-700.woff2","fonts/IBMPlexSansArabic-400-arabic.woff2","fonts/IBMPlexSansArabic-400-latin.woff2","fonts/IBMPlexSansArabic-600-arabic.woff2","fonts/IBMPlexSansArabic-600-latin.woff2","fonts/IBMPlexSansArabic-700-arabic.woff2","fonts/IBMPlexSansArabic-700-latin.woff2","fonts/Changa-700-arabic.woff2","fonts/Changa-700-latin.woff2","fonts/Anton-400-latin.woff2","fonts/Outfit-600-latin.woff2","manifest.json","icon.svg","icon-192.png","icon-512.png","apple-touch-icon.png","icon-maskable-512.png","digits.js?v=20261218-simple13","motion.js?v=gym20261127","core.js?v=20261215-dietdays4","design.js?v=gym20261127","icons.js?v=demin-20261209a","data.js?v=20261216-musclemap1","views.js?v=20261218-simple13","minerals.js?v=daymacros-20261215","foodbudget.js?v=bud20261209c","coach.js?v=20261218-simple13","logo.js?v=logointro-20261127","skeleton.js?v=logoskel-20261127","sublock.js?v=sublock-20261127b"];
const SHELL_REST=SHELL0.filter(u=>SHELL_CORE.indexOf(u)<0);

/* Fill the rest of the shell in the background, a few files at a time, so a first
   visit does not pay for the whole app before the login screen can paint. */
async function warmRest(){
  try{
    const conn=self.navigator&&self.navigator.connection;
    if(conn&&(conn.saveData||/2g|3g/.test(conn.effectiveType||""))) return;
    const cache=await caches.open("mofit-static-"+V);
    for(let i=0;i<SHELL_REST.length;i+=6){
      await Promise.all(SHELL_REST.slice(i,i+6).map(async u=>{
        try{ if(await cache.match(u)) return; const r=await fetch(u); if(r&&r.ok) await cache.put(u,r.clone()); }catch(_){ }
      }));
      await new Promise(r=>setTimeout(r,250));
    }
  }catch(_){ }
}

const SHELL=SHELL_CORE;
if(self.workbox){
  const wb=self.workbox;
  wb.setConfig({modulePathPrefix:"wb/"});
  wb.precaching.precacheAndRoute(SHELL.map(u=>({url:u,revision:V})));
  wb.precaching.cleanupOutdatedCaches();
  /* /prices and /form are plain public pages, not the app: never answer them with
     the cached app shell (NetworkFirst would do exactly that on a slow first load).
     Registered before the navigation route, because routes match in order. */
  const PLAIN=/^\/(prices|form)(\/|$)/;
  wb.routing.registerRoute(({request,url})=>request.mode==="navigate"&&PLAIN.test(url.pathname),
    new wb.strategies.NetworkOnly());
  wb.routing.registerRoute(({request})=>request.mode==="navigate",
    new wb.strategies.NetworkFirst({cacheName:"mofit-pages-"+V,networkTimeoutSeconds:3}));
  /* Offline navigation with no cached page yet: answer with the precached index.html
     so the shell opens instead of the browser's offline error. */
  wb.routing.setCatchHandler(async ({event})=>{
    if(event.request.mode==="navigate"){
      if(PLAIN.test(new URL(event.request.url).pathname)) return Response.error();  /* no shell for the plain pages */
      const key=wb.precaching.getCacheKeyForURL("index.html");
      const hit=key?await caches.match(key):null;
      if(hit) return hit;
    }
    return Response.error();
  });
  wb.routing.registerRoute(({url})=>/cdn\.jsdelivr\.net\/npm\/@mediapipe\/tasks-vision@1\.2\.3\//.test(url.href)||/storage\.googleapis\.com\/mediapipe-models\/pose_landmarker\//.test(url.href),
    new wb.strategies.CacheFirst({cacheName:"mofit-pose-v1"}));
  wb.routing.registerRoute(({url,request})=>request.method==="GET"&&(url.origin===location.origin||/jsdelivr|googleapis|gstatic/.test(url.hostname)),
    new wb.strategies.StaleWhileRevalidate({cacheName:"mofit-static-"+V}));
  self.addEventListener("install",e=>self.skipWaiting());
  self.addEventListener("activate",e=>{
    e.waitUntil(warmRest());
    e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf("mofit-")===0&&k.indexOf("mofit-pose")!==0&&k.indexOf(V)===-1).map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(()=>self.clients.matchAll({type:"window"})).then(cs=>cs.forEach(c=>c.postMessage({type:"mofit-sw-activated",V:V+"-act"}))));
  });
}

/* web push: show the notification, then focus/open the app on tap */
self.addEventListener("push",e=>{
  let d={}; try{ d=e.data?e.data.json():{}; }catch(_){ }
  e.waitUntil(self.registration.showNotification(d.title||"Mofit",{
    body:d.body||"", icon:"icon-192.png", badge:"icon-192.png",
    tag:d.tag||"mofit", dir:"rtl", lang:"ar",
    data:{url:(d.url||"./")}
  }));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||"./";
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    for(const c of list){ if("focus" in c) return c.focus(); }
    return clients.openWindow(url);
  }));
});
