function fusionAccessHeader() {
  const code = sessionStorage.getItem("fusion.active");
  return code && fusionTrustedBackend() ? {"x-fusion-access": code} : {};
}

function fusionTrustedBackend() {
  const endpoint = new URL(API_BASE_URL);
  return endpoint.origin === "https://orvex-osint-fusion-api.onrender.com" ||
    (IS_LOCAL_FRONTEND && ["127.0.0.1", "localhost"].includes(endpoint.hostname));
}

function fusionAccessDialog(plan = null) {
  const dialog = document.getElementById("guestAccessDialog");
  const code = document.getElementById("accessCode");
  const submit = document.getElementById("confirmAccess");
  const error = document.getElementById("accessError");
  const it = currentLanguage === "it";
  const known = sessionStorage.getItem("fusion.active") || sessionStorage.getItem("fusion.pending");
  code.readOnly = Boolean(plan);
  code.value = plan ? known || Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("") : (known || "");
  document.getElementById("accessTitle").textContent = plan ? (it ? "Accesso " : "Access: ") + plan : (it ? "Recupera accesso" : "Restore access");
  document.getElementById("accessHint").textContent = plan
    ? (it ? "Conserva questo codice prima di pagare. Chi lo possiede puo usare il piano." : "Keep this code before paying. Anyone with it can use the plan.")
    : (it ? "Inserisci il codice salvato al momento dell'acquisto." : "Enter the recovery code saved before checkout.");
  error.textContent = "";
  submit.textContent = plan ? (it ? "Codice salvato: continua" : "Code saved: continue") : (it ? "Verifica" : "Verify");
  submit.onclick = async () => {
    const secret = code.value.trim();
    if (!fusionTrustedBackend() || !/^[0-9a-f]{64}$/.test(secret)) {
      error.textContent = it ? "Codice o destinazione non validi." : "Invalid code or destination.";
      return;
    }
    let tab;
    submit.disabled = true;
    try {
      if (plan) {
        tab = window.open("about:blank", "_blank");
        if (!tab) throw new Error();
        tab.opener = null;
        sessionStorage.setItem("fusion.pending", secret);
      }
      const options = {method: plan ? "POST" : "GET", cache: "no-store", redirect: "error",
        headers: {"Content-Type": "application/json", "x-fusion-access": secret}};
      if (plan) options.body = JSON.stringify({plan, billing: document.querySelector(".billing-toggle .selected").dataset.billing});
      const response = await fetch(plan ? BILLING_CHECKOUT_ENDPOINT : ME_ENDPOINT, options);
      const data = await response.json();
      if (!response.ok) throw new Error();
      if (plan) {
        if (new URL(data.url).origin !== "https://checkout.stripe.com") throw new Error();
        tab.location.replace(data.url);
      } else {
        if (!["pro", "starter"].includes(data.plan)) throw new Error();
        sessionStorage.setItem("fusion.active", secret);
        sessionStorage.removeItem("fusion.pending");
        state.serverUsage = {...data.usage, plan: data.plan};
        renderAccountStatus(data);
      }
      dialog.close();
    } catch {
      tab?.close();
      error.textContent = it ? "Verifica non riuscita. Non ripetere il pagamento: controlla il codice e riprova." : "Verification unavailable. Do not pay again: check the code and retry.";
    } finally { submit.disabled = false; }
  };
  dialog.addEventListener("close", () => { code.value = ""; submit.onclick = null; }, {once: true});
  dialog.showModal();
}

document.getElementById("restorePurchase").addEventListener("click", () => fusionAccessDialog());
window.addEventListener("focus", async () => {
  const code = sessionStorage.getItem("fusion.pending");
  if (!code || !fusionTrustedBackend()) return;
  try {
    const r = await fetch(ME_ENDPOINT, {headers: {"x-fusion-access": code}, cache: "no-store", redirect: "error"});
    if (!r.ok) return;
    const data = await r.json();
    if (!["starter", "pro"].includes(data.plan)) return;
    sessionStorage.setItem("fusion.active", code);
    sessionStorage.removeItem("fusion.pending");
    state.serverUsage = {...data.usage, plan: data.plan};
    renderAccountStatus(data);
  } catch { /* The recovery code remains usable after temporary outages. */ }
});
