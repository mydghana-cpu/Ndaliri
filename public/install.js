(()=>{
const KEY="nd_a2hs",DAY=864e5,ua=navigator.userAgent;
const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const ios=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),android=/android/i.test(ua);
if(standalone||!(ios||android))return;
let last=0;try{last=+localStorage.getItem(KEY)||0}catch(e){}
const st=document.createElement("style");
st.textContent=".a2hs{position:fixed;z-index:50;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));max-width:520px;margin:0 auto;background:var(--surface,#fff);color:var(--text,#1E1238);border:2px solid var(--accent,#6B2BE0);border-radius:16px;padding:16px}.a2hs h2{font:700 1.15rem/1.25 Literata,Georgia,serif;margin:0 0 4px}.a2hs p,.a2hs ol{margin:0 0 12px;max-width:none}.a2hs ol{padding-left:22px}.a2hs li{margin:0 0 6px}.a2hs .row{display:flex;flex-wrap:wrap;gap:8px}.a2hs [hidden]{display:none}";
document.head.append(st);
let ev=null;
const el=(t,txt,cls)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
const box=el("div",null,"a2hs");box.setAttribute("role","dialog");box.setAttribute("aria-label","Add N'Daliri to your home screen");
box.append(el("h2","Keep N'Daliri one tap away"),el("p","Add it to your home screen so you never have to type the address again."));
const steps=el("ol");steps.hidden=true;
(ios?["Tap the Share button, the square with an arrow, at the bottom of Safari. If you are in another app, open this page in Safari first.","Scroll down and tap Add to Home Screen.","Tap Add. The N'Daliri icon now sits on your home screen."]
    :["Tap the menu with three dots at the top right of Chrome.","Tap Install app, or Add to Home screen.","Tap Install. The N'Daliri icon now sits on your home screen."]).forEach(t=>steps.append(el("li",t)));
const row=el("div",null,"row");
const inst=el("button","Install","btn");inst.type="button";inst.hidden=true;
const how=el("button","Show me how","btn alt");how.type="button";
const no=el("button","Not now","btn alt");no.type="button";
row.append(inst,how,no);box.append(steps,row);
const done=()=>{try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}box.remove()};
how.onclick=()=>{steps.hidden=!steps.hidden;how.textContent=steps.hidden?"Show me how":"Hide steps"};
no.onclick=done;
inst.onclick=async()=>{if(!ev)return;ev.prompt();try{await ev.userChoice}catch(e){}ev=null;done()};
addEventListener("beforeinstallprompt",e=>{e.preventDefault();ev=e;inst.hidden=false;how.hidden=true});
addEventListener("appinstalled",done);
window.ndInstall=()=>document.body.append(box);
if(Date.now()-last>=14*DAY)setTimeout(window.ndInstall,9000);
})();
