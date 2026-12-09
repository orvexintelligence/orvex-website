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
function portalLogin(value) {
  if (!/^https:\/\/billing\.stripe\.com\/p\/login\/[A-Za-z0-9_]+$/.test(value || "")) return;
  const a=document.getElementById("portalLogin");
  a.href=value; a.hidden=false;
}
async function fusionSalesAvailable() {
  if (!fusionTrustedBackend()) return false;
  try {
    const r=await fetch(fusionUrl("capabilities"),{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7000)});
    if (!r.ok) return false;
    const c=await r.json(); portalLogin(c.portal_login_url);
    return c.api_version===2 && c.guest_billing===true && c.guest_portal===true;
  } catch { return false; }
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
function fusionAccessDialog(plan=null) {
  const el=id=>document.getElementById(id);
  const dialog=el("guestAccessDialog"), code=el("accessCode"), submit=el("confirmAccess"), error=el("accessError");
  const saved=el("codeSaved"), remember=el("rememberAccess");
  const tx=fusionText;
  code.readOnly=Boolean(plan); code.value=plan ? Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("") :
    (fusionCode() || sessionStorage.getItem("fusion.pending") || "");
  el("accessTitle").textContent=plan ? plan.toUpperCase() : tx("Recupera accesso","Restore access");
  el("accessHint").textContent=plan ? tx("Salva il codice prima di pagare. Chi lo possiede puo usare il piano.","Save this code before paying. Anyone with it can use the plan.") :
    tx("Inserisci il codice salvato. Per le fatture puoi aprire il portale anche dopo la disdetta.","Enter your saved code. Billing remains available after cancellation.");
  el("savedLabel").textContent=tx("Ho salvato il codice","I saved the code");
  el("rememberLabel").textContent=tx("Ricorda su questo dispositivo privato","Remember on this private device");
  el("copyAccess").textContent=tx("Copia","Copy"); el("downloadAccess").textContent=tx("Scarica .txt","Download .txt");
  el("portalAccess").textContent=tx("Gestisci o disdici abbonamento","Manage or cancel subscription");
  el("rotateAccess").textContent=tx("Sostituisci codice","Replace code");
  el("saveControls").hidden=!plan; el("portalAccess").hidden=!!plan; el("rotateAccess").hidden=!!plan;
  const checkoutLink=el("secureCheckout"); checkoutLink.hidden=true; checkoutLink.removeAttribute("href");
  checkoutLink.textContent=tx("Apri pagamento sicuro","Open secure checkout");
  saved.checked=false; remember.checked=false; error.textContent="";
  submit.textContent=plan ? tx("Continua","Continue") : tx("Verifica","Verify");
  submit.disabled=!!plan; saved.onchange=()=>{submit.disabled=!saved.checked;};
  el("copyAccess").onclick=async()=>{try {await navigator.clipboard.writeText(code.value);} catch {code.select();}};
  el("downloadAccess").onclick=()=>{
    const blob=new Blob([["Orvex OSINT Fusion",plan || "",new Date().toISOString().slice(0,10),code.value,
      tx("Recupera accesso: inserisci questo codice sulla pagina di OSINT Fusion.","Restore access: enter this code on the OSINT Fusion page.")].join("\n")],{type:"text/plain"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="orvex-access.txt"; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  };
  el("portalAccess").onclick=()=>fusionGuestPortal(code.value.trim());
  el("rotateAccess").onclick=async()=>{
    if (!fusionTrustedBackend() || !confirm(tx("Sostituire il codice precedente?","Replace the previous code?"))) return;
    try {
      const r=await fetch(fusionUrl("billing/guest-rotate"),{method:"POST",headers:{"x-fusion-access":code.value.trim()},redirect:"error",cache:"no-store"});
      const d=await r.json(); if (!r.ok || !/^[0-9a-f]{64}$/.test(d.code)) throw new Error();
      code.value=d.code; fusionRemember(d.code,remember.checked);
      error.textContent=tx("Salva il nuovo codice ora.","Save your new code now.");
    } catch {error.textContent=tx("Sostituzione non confermata.","Replacement not confirmed.");}
  };
  submit.onclick=async()=>{
    const secret=code.value.trim(); if (!fusionTrustedBackend() || !/^[a-f0-9]{64}$/.test(secret) || (plan && !saved.checked)) return;
    submit.disabled=true;
    try {
      if (plan) {
        if (!(await fusionSalesAvailable())) throw new Error("suspended");
        sessionStorage.setItem("fusion.pending",secret);sessionStorage.setItem("fusion.rememberPending",remember.checked?"1":"0");
        const r=await fetch(BILLING_CHECKOUT_ENDPOINT,{method:"POST",cache:"no-store",redirect:"error",
          headers:{"Content-Type":"application/json","x-fusion-access":secret},
          body:JSON.stringify({plan,billing:document.querySelector(".billing-toggle .selected").dataset.billing})});
        const data=await r.json();
        if (!r.ok || new URL(data.url).origin!=="https://checkout.stripe.com") throw new Error("suspended");
        checkoutLink.href=data.url; checkoutLink.hidden=false;
        checkoutLink.onclick=()=>{sessionStorage.setItem("fusion.pollUntil",String(Date.now()+600000));setTimeout(()=>dialog.close(),0);fusionPoll();};
        submit.hidden=true; return;
      } else if (!(await fusionActivate(secret,remember.checked))) throw new Error();
      dialog.close();
    } catch(e) { error.textContent=e.message==="suspended"?tx("Acquisti temporaneamente sospesi","Purchases temporarily suspended"):
      tx("Accesso non confermato. Non ripetere il pagamento.","Access not confirmed. Do not pay again."); }
    finally {submit.disabled=false;}
  };
  submit.hidden=false;
  dialog.addEventListener("close",()=>{code.value="";submit.onclick=null;checkoutLink.removeAttribute("href");},{once:true});dialog.showModal();
}
document.getElementById("restorePurchase").addEventListener("click",()=>fusionAccessDialog());
document.getElementById("guestManage").addEventListener("click",()=>fusionGuestPortal());
window.addEventListener("DOMContentLoaded",async()=>{
  portalLogin(window.ORVEX_STRIPE_PORTAL_LOGIN_URL);
  document.getElementById("salesSuspended").hidden=await fusionSalesAvailable();
  fusionPoll();
});
window.addEventListener("focus",()=>{if(sessionStorage.getItem("fusion.pending")) fusionPoll();});
