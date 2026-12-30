function fusionTrustedBackend() {
  const endpoint = new URL(API_BASE_URL);
  return endpoint.origin === "https://orvex-osint-fusion-api.onrender.com" ||
    (IS_LOCAL_FRONTEND && ["127.0.0.1", "localhost"].includes(endpoint.hostname));
}
function fusionCode() {
  return sessionStorage.getItem("fusion.active") || localStorage.getItem("fusion.remembered");
}
function fusionAccessHeader() {
  const code = fusionCode();
  return code && fusionTrustedBackend() ? {"x-fusion-access":code} : {};
}
function fusionUrl(path) { return BILLING_CHECKOUT_ENDPOINT.replace(/billing\/checkout$/,path); }
function fusionText(it,en) { return currentLanguage==="it" ? it : en; }
function fusionRemember(code,remember) {
  sessionStorage.setItem("fusion.active",code);
  if (remember) localStorage.setItem("fusion.remembered",code);
  else localStorage.removeItem("fusion.remembered");
}
function savedPackages() {
  const read=s=>{try {return JSON.parse(s.getItem("fusion.packages")||"[]");}catch{return [];}};
  return [...new Map([...read(localStorage),...read(sessionStorage)].map(p=>[p.code,p])).values()];
}
function updatePackages(secret,usage,plan,remember) {
  const entry={code:secret,plan,end:usage.expires_at||null,remaining:usage.remaining};
  for(const storage of [sessionStorage,localStorage]){
    let list=[]; try{list=JSON.parse(storage.getItem("fusion.packages")||"[]");}catch{}
    list=list.filter(p=>p.code!==secret);
    if(storage===sessionStorage||remember)list.push(entry);
    storage.setItem("fusion.packages",JSON.stringify(list));
  }
}
function drawPackageChoice() {
  const select=document.getElementById("packageChoice");
  const list=savedPackages().filter(p=>!p.end||Date.parse(p.end)>Date.now()).sort((a,b)=>(Date.parse(a.end)||Infinity)-(Date.parse(b.end)||Infinity));
  select.replaceChildren();select.hidden=list.length<2;
  for(const [i,p] of list.entries()){
    const option=document.createElement("option");option.value=String(i);
    option.textContent=p.plan+" · "+(p.end?new Date(p.end).toLocaleDateString(currentLanguage):fusionText("Storico","Legacy"))+" · "+(p.remaining??"-")+
      (i===0&&p.end?fusionText(" · Scade prima"," · Expires first"):"");
    option.selected=p.code===fusionCode();select.append(option);
  }
  select.onchange=async()=>{const p=list[Number(select.value)];try {
    const remembered=JSON.parse(localStorage.getItem("fusion.packages")||"[]").some(v=>v.code===p.code);
    if(await fusionActivate(p.code,remembered))return;
  }catch{}drawPackageChoice();showToast(fusionText("Accesso non confermato","Access not confirmed"),"error");};
}
function portalLogin(value) {
  if (!/^https:\/\/billing\.stripe\.com\/p\/login\/[A-Za-z0-9_]+$/.test(value || "")) return;
  const a=document.getElementById("portalLogin");
  a.href=value; a.hidden=false;
}
// Only a positive reply from this API may reveal the recovery code / start checkout.
let packageStatus = "checking";
let packagesAvailable = false;
function packageNotice(status) {
  if (status === "checking") return fusionText("Verifica disponibilità…", "Checking availability…");
  if (status === "paused") return fusionText("Acquisti temporaneamente sospesi", "Purchases temporarily suspended");
  return fusionText("Disponibilità non verificata. Riprova tra poco.", "Could not check availability. Please retry shortly.");
}
function displayPackageSales(status) {
  packageStatus = status;
  packagesAvailable = status === "open";
  const notice = document.getElementById("salesSuspended");
  notice.hidden = packagesAvailable;
  notice.querySelector("span").textContent = packagesAvailable ? "" : packageNotice(status);
  document.querySelectorAll(".choose-package").forEach(button => {
    const name = button.closest(".price-card").querySelector("h3").textContent;
    button.textContent = (packagesAvailable ? fusionText("Scegli ", "Choose ") : fusionText("Dettagli ", "View ")) + name;
    button.disabled = false;
  });
  return packagesAvailable;
}
let salesCheck;
async function fusionSalesAvailable() {
  // Coalesce a card click with an unfinished page-load check; never cache a positive result.
  if (!salesCheck) salesCheck = checkPackageSales().then(displayPackageSales).finally(() => { salesCheck = null; });
  return salesCheck;
}
async function checkPackageSales() {
  if (!fusionTrustedBackend()) return "offline";
  try {
    const r=await fetch(fusionUrl("capabilities"),{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7000)});
    if (!r.ok) return "offline";
    const c=await r.json(); portalLogin(c.portal_login_url);
    if (c.api_version!==3 || typeof c.package_sales!=="boolean") return "offline";
    return c.package_sales ? "open" : "paused";
  } catch { return "offline"; }
}

function choosePackage(button) {
  const dialog = document.getElementById("packageDialog");
  const billing = document.querySelector(".billing-toggle .selected")?.dataset.billing;
  const plan = button.dataset.plan;
  if (dialog.open || !["starter","pro"].includes(plan) || !["monthly","annual"].includes(billing)) return;
  const card = button.closest(".price-card");
  const title = card.querySelector("h3").textContent + " · " + card.querySelector(".price strong").dataset[billing];
  const summary = t(billing==="annual" ? "year" : "month") + " · " + card.querySelector(".quota-line").textContent.trim();
  const order = Object.freeze({plan, billing, title, summary});
  const status = document.getElementById("packageStatus"), retry = document.getElementById("retryPackage");
  document.getElementById("packageTitle").textContent = title;
  document.getElementById("packageSummary").textContent = summary;
  document.getElementById("closePackage").textContent = fusionText("Chiudi", "Close");
  retry.textContent = fusionText("Ricontrolla disponibilità", "Check availability again");
  async function check() {
    retry.disabled = true;
    status.textContent = packageNotice("checking");
    const available = await fusionSalesAvailable();
    // Closing a card or moving to the other package cancels the previous intent.
    if (!dialog.open || retry.onclick !== check) return;
    if (available) {
      dialog.close();
      fusionAccessDialog(order);
      return;
    }
    status.textContent = packageNotice(packageStatus);
    retry.disabled = false;
  }
  retry.onclick = check;
  dialog.showModal();
  check();
}
async function fusionGuestPortal(secret=fusionCode()) {
  try {
    if (!fusionTrustedBackend()) throw new Error();
    const r=await fetch(fusionUrl("billing/guest-portal"),{method:"POST",headers:{"x-fusion-access":secret},redirect:"error",cache:"no-store"});
    const d=await r.json();
    if (!r.ok || new URL(d.url).origin!=="https://billing.stripe.com") throw new Error();
    location.assign(d.url);
  } catch { showToast(fusionText("Portale non disponibile. Riprova senza ripagare.","Portal unavailable. Retry without paying again."),"error"); }
}
async function fusionActivate(secret,remember) {
  if (!fusionTrustedBackend()) return false;
  const r=await fetch(ME_ENDPOINT,{headers:{"x-fusion-access":secret},cache:"no-store",redirect:"error"});
  if (!r.ok) return false;
  const data=await r.json();
  if (!["pro","starter"].includes(data.plan)) return false;
  updatePackages(secret,data.usage||{},data.plan,remember);
  fusionRemember(secret,remember); sessionStorage.removeItem("fusion.pending"); sessionStorage.removeItem("fusion.rememberPending");
  state.serverUsage={...data.usage,plan:data.plan}; renderAccountStatus(data);
  return true;
}
async function fusionPoll() {
  if (fusionPoll.running) return;
  fusionPoll.running=true;
  const deadline=Number(sessionStorage.getItem("fusion.pollUntil")) || 0;
  try {
    for(let delay=1000;Date.now()<deadline;delay=Math.min(delay*2,30000)) {
      const secret=sessionStorage.getItem("fusion.pending");
      if (!secret) break;
      try { if (await fusionActivate(secret,sessionStorage.getItem("fusion.rememberPending")==="1")) break; } catch {}
      await new Promise(resolve=>setTimeout(resolve,delay));
    }
  } finally { fusionPoll.running=false; }
}
function fusionAccessDialog(order=null) {
  const plan=order?.plan, billing=order?.billing;
  const el=id=>document.getElementById(id);
  const dialog=el("guestAccessDialog"), code=el("accessCode"), submit=el("confirmAccess"), error=el("accessError");
  const saved=el("codeSaved"), remember=el("rememberAccess");
  const tx=fusionText;
  code.readOnly=Boolean(plan); code.value=plan ? Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("") :
    (fusionCode() || sessionStorage.getItem("fusion.pending") || "");
  el("accessSummary").hidden=!plan;
  el("accessSummary").textContent=order?.summary || "";
  el("accessTitle").textContent=plan ? order.title : tx("Recupera accesso","Restore access");
  el("accessHint").textContent=plan ? tx("Salva il codice prima di pagare. Chi lo possiede può usare il piano.","Save this code before paying. Anyone with it can use the plan.") :
    tx("Inserisci il codice salvato. Se lo hai perso, contatta l’assistenza dalla casella usata per il pagamento.","Enter your saved code. If it is lost, contact support from the mailbox used for payment.");
  el("savedLabel").textContent=tx("Ho salvato il codice","I saved the code");
  el("rememberLabel").textContent=tx("Ricorda su questo dispositivo privato","Remember on this private device");
  el("copyAccess").textContent=tx("Copia","Copy"); el("downloadAccess").textContent=tx("Scarica .txt","Download .txt");
  el("portalAccess").textContent=tx("Gestisci o disdici abbonamento","Manage or cancel subscription");
  el("saveControls").hidden=!plan; el("portalAccess").hidden=true;
  const lost=el("lostAccess"), fingerprint=el("supportFingerprint");
  lost.hidden=Boolean(plan) || !crypto.subtle;
  lost.textContent=tx("Codice smarrito","Lost code");
  fingerprint.hidden=true;
  lost.onclick=async()=>{
    lost.hidden=true;
    const secret=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
    const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(secret));
    if(!dialog.open || lost.onclick!==handler)return;
    code.value=secret;code.readOnly=true;
    fingerprint.textContent="FP1:"+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
    fingerprint.hidden=false;submit.hidden=true;error.textContent="";
    el("accessHint").textContent=tx(
      "Salva il nuovo codice privato. Non inviarlo. Comunica solo l’impronta FP1 e il riferimento alla ricevuta a contact@orvexintelligence.com dalla casella originale. Conferma solo se l’impronta coincide. Codice inattivo fino alla verifica.",
      "Save the new private code. Never send it. Send only the FP1 fingerprint and receipt reference to contact@orvexintelligence.com from your original mailbox. Confirm only a matching fingerprint. Inactive until verified.");
  };
  const handler=lost.onclick;
  const checkoutLink=el("secureCheckout"); checkoutLink.hidden=true; checkoutLink.removeAttribute("href");
  checkoutLink.textContent=tx("Apri pagamento sicuro","Open secure checkout");
  saved.checked=false; remember.checked=false; error.textContent="";
  submit.textContent=plan ? tx("Continua","Continue") : tx("Verifica","Verify");
  let pending=false;
  submit.disabled=!!plan; saved.onchange=()=>{submit.disabled=pending || !saved.checked;};
  el("copyAccess").onclick=async()=>{try {await navigator.clipboard.writeText(code.value);} catch {code.select();}};
  el("downloadAccess").onclick=()=>{
    const blob=new Blob([["Orvex OSINT Fusion",plan || "",new Date().toISOString().slice(0,10),code.value,
      tx("Recupera accesso: inserisci questo codice sulla pagina di OSINT Fusion.","Restore access: enter this code on the OSINT Fusion page.")].join("\n")],{type:"text/plain"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="orvex-access.txt"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  };
  el("portalAccess").onclick=()=>fusionGuestPortal(code.value.trim());
  const attempt=submit.onclick=async()=>{
    const secret=code.value.trim(); if (!fusionTrustedBackend() || !/^[a-f0-9]{64}$/.test(secret) || (plan && !saved.checked)) return;
    if (pending) return;
    pending=true; submit.disabled=true; saved.disabled=true; remember.disabled=true; error.textContent="";
    const current=()=>dialog.open && submit.onclick===attempt;
    try {
      if (plan) {
        if (!(await fusionSalesAvailable())) throw new Error("suspended");
        if (!current()) return;
        sessionStorage.setItem("fusion.pending",secret);sessionStorage.setItem("fusion.rememberPending",remember.checked?"1":"0");
        const r=await fetch(BILLING_CHECKOUT_ENDPOINT,{method:"POST",cache:"no-store",redirect:"error",
          headers:{"Content-Type":"application/json","x-fusion-access":secret},
          body:JSON.stringify({plan,billing})});
        const data=await r.json();
        if (!current()) return;
        if (r.status===503) {displayPackageSales("paused");throw new Error("suspended");}
        if (!r.ok || new URL(data.url).origin!=="https://checkout.stripe.com") throw new Error("checkout");
        checkoutLink.href=data.url; checkoutLink.hidden=false;
        checkoutLink.onclick=()=>{sessionStorage.setItem("fusion.pollUntil",String(Date.now()+600000));setTimeout(()=>dialog.close(),0);fusionPoll();};
        submit.hidden=true; return;
      } else if (!(await fusionActivate(secret,remember.checked))) throw new Error();
      if (current()) dialog.close();
    } catch(e) {
      if (!current()) return;
      error.textContent=e.message==="suspended" ? packageNotice(packageStatus)
        : plan ? tx("Pagamento non disponibile. Riprova con lo stesso codice.","Checkout unavailable. Retry with the same code.")
        : tx("Accesso non confermato. Non ripetere il pagamento.","Access not confirmed. Do not pay again.");
    } finally {
      pending=false;
      if (current()) {
        saved.disabled=false; remember.disabled=false;
        submit.disabled=Boolean(plan && !saved.checked);
      }
    }
  };
  saved.disabled=false; remember.disabled=false; submit.hidden=false;
  dialog.addEventListener("close",()=>{if(submit.onclick!==attempt)return;code.value="";fingerprint.textContent="";lost.onclick=null;submit.onclick=null;checkoutLink.removeAttribute("href");},{once:true});dialog.showModal();
}
document.getElementById("restorePurchase").addEventListener("click",()=>fusionAccessDialog());
document.getElementById("guestManage").addEventListener("click",()=>fusionGuestPortal());
window.addEventListener("DOMContentLoaded",async()=>{
  portalLogin(window.ORVEX_STRIPE_PORTAL_LOGIN_URL);
  await fusionSalesAvailable();
  fusionPoll();
});
window.addEventListener("focus",()=>{if(sessionStorage.getItem("fusion.pending")) fusionPoll();});
