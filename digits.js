/* ======================================================================
   MOFIT — one numeral system everywhere (Dec 18, 2026)

   The app already prints every number it computes with Latin digits
   (fmt() → toLocaleString("en-US")), so the digits that disagreed were
   the dates and the odd formatted number rendered with the ar-EG locale,
   which switches to Arabic-Indic digits (٣٣٦ / ١٩-١١-٢٠٢٧).

   Rather than edit every call site, this pins the whole app to Latin
   digits: any "ar…" locale is asked for Latin numerals. Arabic month and
   weekday names are untouched; only the digits change.
   ====================================================================== */
(function(){
if(window.__mfDigits) return; window.__mfDigits=1;

function loc(l){
  try{
    var s=String(l==null?"":l);
    if(!/^ar(-|$)/i.test(s)) return l;
    if(/-u-nu-/.test(s)) return s;
    return s+"-u-nu-latn";
  }catch(e){ return l; }
}
function wrap(fnName){
  var p=(fnName==="toLocaleString"&&typeof Number!=="undefined")?null:null;
  return p;
}
try{
  ["toLocaleDateString","toLocaleTimeString","toLocaleString"].forEach(function(m){
    var orig=Date.prototype[m];
    if(!orig||orig.__mf) return;
    var f=function(locales,opts){
      var a=[].slice.call(arguments);
      if(a.length){ a[0]=loc(a[0]); } else { a[0]="ar-EG-u-nu-latn"; }
      return orig.apply(this,a);
    };
    f.__mf=1; Date.prototype[m]=f;
  });
}catch(e){}
try{
  var nOrig=Number.prototype.toLocaleString;
  if(nOrig&&!nOrig.__mf){
    var nf=function(locales,opts){
      var a=[].slice.call(arguments);
      if(a.length){ a[0]=loc(a[0]); } else { a[0]="ar-EG-u-nu-latn"; }
      return nOrig.apply(this,a);
    };
    nf.__mf=1; Number.prototype.toLocaleString=nf;
  }
}catch(e){}
try{
  if(window.Intl&&Intl.NumberFormat&&!Intl.NumberFormat.__mf){
    var NF=Intl.NumberFormat;
    var P=function(locales,opts){
      var a=[].slice.call(arguments);
      if(a.length){ a[0]=loc(a[0]); }
      return new NF(a[0],a[1]);
    };
    P.prototype=NF.prototype;
    P.supportedLocalesOf=NF.supportedLocalesOf;
    P.__mf=1;
    Intl.NumberFormat=P;
  }
}catch(e){}
})();
