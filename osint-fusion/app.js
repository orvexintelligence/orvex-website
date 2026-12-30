const IS_LOCAL_FRONTEND = ["127.0.0.1", "localhost"].includes(window.location.hostname);
const DEFAULT_PUBLIC_API_BASE_URL = "https://orvex-osint-fusion-api.onrender.com";
const trustedFragments = new WeakMap();

function safeSavedApiBaseUrl() {
  let saved = "";
  try {
    saved = localStorage.getItem("ORVEX_API_BASE_URL") || "";
  } catch {
    saved = "";
  }
  if (!saved) return "";
  if (IS_LOCAL_FRONTEND) return saved;

  try {
    const savedUrl = new URL(saved);
    const allowedHosts = new Set(["orvex-osint-fusion-api.onrender.com"]);
    return allowedHosts.has(savedUrl.hostname) ? savedUrl.origin : "";
  } catch {
    return "";
  }
}

const API_BASE_URL =
  window.ORVEX_API_BASE_URL ||
  safeSavedApiBaseUrl() ||
  (IS_LOCAL_FRONTEND ? "http://127.0.0.1:8000" : DEFAULT_PUBLIC_API_BASE_URL);
const ANALYZE_ENDPOINT = API_BASE_URL.endsWith("/api/v1/analyze")
  ? API_BASE_URL
  : `${API_BASE_URL.replace(/\/$/, "")}/api/v1/analyze`;
const CASES_ENDPOINT = `${API_BASE_URL.replace(/\/$/, "")}/api/v1/cases`;
const ME_ENDPOINT = `${API_BASE_URL.replace(/\/$/, "")}/api/v1/me`;
const SESSION_LOCATION_ENDPOINT = `${API_BASE_URL.replace(/\/$/, "")}/api/v1/session/location`;
const LEGAL_ACCEPT_ENDPOINT = `${API_BASE_URL.replace(/\/$/, "")}/api/v1/legal/accept`;
const BILLING_CHECKOUT_ENDPOINT = `${API_BASE_URL.replace(/\/$/, "")}/api/v1/billing/checkout`;
const BILLING_PORTAL_ENDPOINT = `${API_BASE_URL.replace(/\/$/, "")}/api/v1/billing/portal`;
const FREE_ANALYSIS_LIMIT = 1;
const PASSWORD_RESET_COOLDOWN_SECONDS = 60;
const FREE_ANALYSIS_COUNT_KEY = "ORVEX_FREE_ANALYSIS_COUNT";
const LAST_ANALYSIS_KEY = "ORVEX_LAST_ANALYSIS_REPORT";
const CLIENT_ID_KEY = "ORVEX_CLIENT_ID";
const LEGAL_ACCEPTANCE_KEY = "ORVEX_LEGAL_ACCEPTED_2026_06_19";
const DEBUG_ENABLED = false;
const BASE_TO_IT = {
  "Open-source signals, turned into risk intelligence.": "Segnali pubblici, trasformati in intelligence del rischio.",
  "Domains, emails, companies, wallets and identities, with every finding tied to the source that proves it.":
    "Domini, email, aziende, wallet e identità: ogni riscontro è collegato alla fonte che lo dimostra.",
  "Identity": "Identità",
  "Dossier": "Dossier",
  "Dossier sections": "Sezioni del dossier",
  "Packages": "Pacchetti",
  "Package": "Pacchetto",
  "Primary": "Principale",
  "Sections": "Sezioni",
  "Language selector": "Scelta della lingua",
  "Restore access": "Recupera accesso",
  "Official domain": "Dominio ufficiale",
  "EU VAT number": "Partita IVA UE",
  "Lawful OSINT use only": "Solo uso OSINT lecito",
  "Required before analysis": "Necessario prima dell'analisi",
  "I accept": "Accetto",
  "and": "e",
  "Privacy": "Privacy",
  "Terms": "Termini",
  "Acceptable Use": "Uso accettabile",
  "Contacting the service": "Connessione al servizio",
  "Reading public sources": "Lettura delle fonti pubbliche",
  "Preparing the briefing": "Preparazione del briefing",
  "Dossier ready": "Dossier pronto",
  "Dated events": "Eventi datati",
  "Memo": "Memo",
  "Risk": "Rischio",
  "Evidence map": "Mappa delle evidenze",
  "Timeline": "Linea del tempo",
  "Source status": "Stato delle fonti",
  "Needs human review before any decision.": "Richiede revisione umana prima di ogni decisione.",
  "Choose how much intelligence you need.": "Scegli quanta intelligence ti serve.",
  "analyses per monthly period": "analisi per ogni periodo mensile",
  "12 months, save 16.7%": "12 mesi, risparmi il 16,7%",
  "Lawful OSINT only": "Solo OSINT lecito",
  "Lawful use": "Uso lecito",
  "One free scan, no registration required.": "Una scansione gratuita, senza registrazione obbligatoria.",
  "Scope and terms agreed by quotation": "Ambito e condizioni definiti su preventivo",
  "View packages": "Vedi pacchetti",
  "Checking availability…": "Verifica disponibilità…",
  "Manage or cancel subscription": "Gestisci o disdici abbonamento",
  "Restore purchased access": "Recupera accesso acquistato",
  "Source coverage": "Copertura delle fonti",
  "ORBITAL VIEW": "VISTA ORBITALE",
  "On request": "Su preventivo",
  "Orvex Intelligence Platform": "Piattaforma Orvex Intelligence",
  "OSINT Fusion for domain risk intelligence": "OSINT Fusion per intelligence sul rischio domini",
  "ORVEX INTELLIGENCE ENGINE": "MOTORE ORVEX INTELLIGENCE",
  "ORVEX / OSINT FUSION": "ORVEX / OSINT FUSION",
  "PUBLIC-SOURCE RISK INTELLIGENCE": "INTELLIGENCE DEL RISCHIO DA FONTI PUBBLICHE",
  "Domain trust map": "Mappa fiducia dominio",
  "Live OSINT checks for DNS, RDAP, HTTP security posture, AI risk briefing, and branded PDF reports.":
    "Controlli OSINT reali su DNS, RDAP, postura HTTP, briefing AI e report PDF brandizzati.",
  "Global risk intelligence": "Intelligence globale del rischio",
  "Operational intelligence": "Intelligence operativa",
  "Turn public signals into defensible domain, identity, company, and wallet risk decisions.":
    "Trasforma i segnali pubblici in valutazioni documentate del rischio per domini, identità, aziende e wallet.",
  "Transform fragmented public data into explainable risk intelligence for domains, identities, companies, and digital assets.":
    "Trasforma dati pubblici frammentati in intelligence del rischio spiegabile per domini, identità, aziende e asset digitali.",
  "Correlate public signals across domains, identities, companies, and digital assets with explainable risk scoring and audit-ready reports.":
    "Correli segnali pubblici su domini, identità, aziende e asset digitali con punteggi di rischio spiegabili e report pronti per audit.",
  "Transform open-source signals into executive-grade risk intelligence for domains, identities, companies, and wallets with defensible scoring and evidence-ready reports.":
    "Trasforma segnali open-source in intelligence del rischio di livello executive per domini, identità, aziende e wallet, con scoring difendibile e report pronti come evidenza.",
  "SOURCES": "FONTI",
  "Live OSINT": "OSINT live",
  "OUTPUT": "RISULTATO",
  "Risk memo": "Memo rischio",
  "CONTROL": "CONTROLLO",
  "Audit ready": "Pronto audit",
  "LIVE SIGNAL MAP": "MAPPA SEGNALI LIVE",
  "Session location": "Località sessione",
  "Session locality verified": "Località sessione verificata",
  "Unavailable": "Non disponibile",
  "Local network": "Rete locale",
  "Approximate city and country from the connection IP. No GPS tracking.":
    "Città e Paese approssimativi ricavati dall'IP di connessione. Nessun tracciamento GPS.",
  "Entity lookup": "Ricerca entità",
  "Company": "Azienda",
  "Email - Identity Shield": "Email - Identity Shield",
  "Wallet": "Wallet",
  "Identity Review": "Identity Review",
  "Run analysis": "Avvia analisi",
  "Stop": "Stop",
  "System status:": "Stato sistema:",
  "Confidence": "Affidabilità",
  "Diagnostic trace": "Traccia diagnostica",
  "Analysis response": "Risposta analisi",
  "Endpoint": "Endpoint",
  "Status HTTP": "Stato HTTP",
  "JS Error": "Errore JS",
  "Export PDF": "Esporta PDF",
  "Request access": "Richiedi accesso",
  "100 analyses per monthly period": "100 analisi per ogni periodo mensile",
  "500 analyses per monthly period": "500 analisi per ogni periodo mensile",
  "One-time payment. No automatic renewal or rollover.": "Pagamento unico. Nessun rinnovo automatico o cumulo delle analisi.",
  "Sign in": "Accedi",
  "Sign in / Create account": "Accedi / Crea account",
  "Create new account": "Crea nuovo account",
  "Sign out": "Esci",
  "Account": "Account",
  "Client dashboard": "Dashboard cliente",
  "Account & subscription": "Account e abbonamento",
  "Current plan": "Piano attuale",
  "No active subscription": "Nessun abbonamento attivo",
  "Usage": "Utilizzo",
  "Billing": "Fatturazione",
  "View plans": "Vedi piani",
  "Refresh": "Aggiorna",
  "Create an account to save cases and activate a plan.": "Crea un account per salvare i casi e attivare un piano.",
  "One free live scan included": "Una analisi live gratuita inclusa",
  "Choose Starter or Pro to activate paid access.": "Scegli Starter o Pro per attivare l'accesso a pagamento.",
  "Orvex account": "Account Orvex",
  "Access OSINT Fusion": "Accesso a OSINT Fusion",
  "Email": "Email",
  "Password": "Password",
  "Forgot password?": "Password dimenticata?",
  "Back to sign in": "Torna al login",
  "Full name": "Nome completo",
  "Company": "Azienda",
  "Create an account to save investigations, track usage, and activate paid plans.":
    "Crea un account per salvare indagini, monitorare utilizzo e attivare piani a pagamento.",
  "New case": "Nuovo caso",
  "Overview": "Panoramica",
  "Analyze": "Analizza",
  "Pricing": "Prezzi",
  "Dashboard": "Dashboard",
  "Cases": "Casi",
  "Investigations": "Indagini",
  "Sources": "Fonti",
  "Audit Log": "Registro audit",
  "Case history": "Storico casi",
  "Saved investigations": "Indagini salvate",
  "DNS intelligence": "Intelligence DNS",
  "Resolution & mail posture": "Risoluzione e postura email",
  "HTTP/S security": "Sicurezza HTTP/S",
  "Headers & transport": "Header e trasporto",
  "RDAP registry": "Registro RDAP",
  "Registration data": "Dati registrazione",
  "Live modules": "Moduli attivi",
  "Linked signals": "Segnali collegati",
  "Risk score": "Punteggio rischio",
  "Sources checked": "Fonti controllate",
  "Current dossier": "Dossier corrente",
  "Relationship graph": "Grafo relazioni",
  "Entity network": "Rete entità",
  "Analyst timeline": "Timeline analista",
  "Signals and events": "Segnali ed eventi",
  "Risk model": "Modello rischio",
  "Indicators": "Indicatori",
  "Report preview": "Anteprima report",
  "Briefing memo": "Memo briefing",
  "Compliance": "Compliance",
  "Audit trail": "Traccia audit",
  "Map": "Mappa",
  "Table": "Tabella",
  "Commercial access": "Accesso commerciale",
  "Plans for OSINT Fusion": "Piani per OSINT Fusion",
  "Start with domain risk reports, then scale into monitoring, team workflows, and API access.":
    "Parti dai report rischio dominio, poi scala verso monitoraggio, workflow team e accesso API.",
  "1 month": "1 mese",
  "12 months - save 16.7%": "12 mesi - risparmi il 16,7%",
  "For solo analysts and early validation.": "Per analisti singoli e prime validazioni.",
  "Domain OSINT analysis": "Analisi OSINT domini",
  "Local briefing; AI analysis when available": "Briefing locale; elaborazione AI se disponibile",
  "PDF export": "Esportazione PDF",
  "Saved case history": "Storico casi salvato",
  "For teams that need supplier and domain due diligence.": "Per team che fanno due diligence su fornitori e domini.",
  "Everything in Starter": "Tutto in Starter",
  "Saved cases with Supabase": "Casi salvati con Supabase",
  "For security teams, compliance, and vendor risk workflows.":
    "Per security team, compliance e workflow vendor risk.",
  "Team dashboard": "Dashboard team",
  "Domain Watch integration": "Integrazione Domain Watch",
  "API access roadmap": "Roadmap accesso API",
  "Custom onboarding": "Onboarding personalizzato",
  "Activate": "Attiva",
  "Contact me": "Contattami",
  "Custom": "Su richiesta",
  "/ analyst": "/ analista",
  "One-time payment · 1 month of access": "Pagamento unico · accesso per 1 mese",
  "One-time payment · 12 months of access": "Pagamento unico · accesso per 12 mesi",
  "Recovery code": "Codice di recupero",
  "Close": "Chiudi",
  "Domain": "Dominio",
  "Legal OK": "Uso lecito",
  "Required before analysis: lawful OSINT use only. By checking Legal OK you accept Privacy Policy, Terms, and Acceptable Use Policy.":
    "Necessario prima dell'analisi: solo uso OSINT lecito. Selezionando Uso lecito accetti Privacy Policy, Termini e Acceptable Use Policy.",
  "Source coverage": "Copertura delle fonti",
  "Updated per scan": "Aggiornati a ogni analisi",
  "Threat Intelligence Center": "Centro Threat Intelligence",
  "Entity type": "Tipo di entità",
  "Official company domain": "Dominio ufficiale dell'azienda",
  "Company VAT number": "Partita IVA dell'azienda",
  "Entity relationship graph": "Grafo delle relazioni",
  "Billing options": "Durata del pacchetto",
  "Filter": "Filtra",
  "Zoom out": "Riduci",
  "Zoom in": "Ingrandisci",
  "Reset zoom": "Ripristina zoom",
  "Export JSON": "Esporta JSON",
  "Export CSV": "Esporta CSV",
  "Company name": "Nome dell'azienda",
  "official-domain.com": "dominio-ufficiale.it",
  "e.g. IT12345678901": "es. IT12345678901",
  "name@company.com": "nome@azienda.it",
  "Name | email@domain.com | domain.com | public link": "Nome | email@dominio.it | dominio.it | link pubblico",
  "Run an analysis to populate DNS records.": "Avvia un'analisi per popolare i record DNS.",
  "Run an analysis to inspect HTTP security headers.": "Avvia un'analisi per ispezionare gli header HTTP.",
  "Run an analysis to inspect RDAP registration data.": "Avvia un'analisi per ispezionare i dati RDAP.",
  "Run an analysis to populate saved investigations.": "Avvia un'analisi per popolare le indagini salvate.",
  "Report package prepared": "Pacchetto report preparato",
  "Backend response received": "Risposta backend ricevuta",
  "Entity rendered": "Entità renderizzata",
  "Risk findings": "Finding di rischio",
  "Source capture": "Acquisizione fonti",
  "Model review": "Revisione modello",
  "Report draft": "Bozza report",
  "Analyst guidance": "Guida analista",
  "Recommendations": "Raccomandazioni",
  "Run an analysis to generate operational recommendations.": "Avvia un'analisi per generare raccomandazioni operative.",
  "OSINT Fusion provides lawful open-source intelligence and security posture analysis. It does not perform unauthorized access, exploitation, surveillance, or private-data collection.":
    "OSINT Fusion fornisce analisi OSINT lecita e postura di sicurezza. Non esegue accessi non autorizzati, exploit, sorveglianza o raccolta di dati privati.",
  "I confirm lawful OSINT use only and accept the Privacy Policy, Terms, and Acceptable Use Policy.":
    "Confermo l'uso OSINT lecito e accetto Privacy Policy, Termini e Acceptable Use Policy.",
  "Legal protection": "Protezione legale",
  "Lawful OSINT operating terms": "Condizioni operative OSINT lecite",
  "Orvex OSINT Fusion is provided for lawful cybersecurity, supplier due diligence, fraud-risk review, compliance support, and defensive intelligence workflows only. Reports are analytical outputs from public sources and third-party providers; they are not legal proof, private investigation reports, surveillance services, or automated decisions.":
    "Orvex OSINT Fusion è fornito solo per cybersecurity lecita, due diligence fornitori, revisione rischio frode, supporto compliance e workflow di intelligence difensiva. I report sono output analitici da fonti pubbliche e provider terzi; non sono prove legali, investigazioni private, servizi di sorveglianza o decisioni automatizzate.",
  "Orvex OSINT Fusion is provided for lawful cybersecurity, supplier due diligence, fraud-risk review, compliance support, and defensive intelligence workflows only. Reports are analytical outputs from public sources and third-party providers; they are not legal proof, private investigation reports, surveillance services, automated decisions, legal advice, credit decisions, employment screening, or a substitute for human verification. Users are responsible for having a lawful basis, authorization, and compliance with applicable privacy, data-protection, cybersecurity, and platform-use laws before running any analysis.":
    "Orvex OSINT Fusion è fornito solo per cybersecurity lecita, due diligence fornitori, revisione rischio frode, supporto compliance e workflow di intelligence difensiva. I report sono output analitici da fonti pubbliche e provider terzi; non sono prove legali, investigazioni private, servizi di sorveglianza, decisioni automatizzate, consulenza legale, decisioni creditizie, screening lavorativo o sostituti della verifica umana. Gli utenti sono responsabili di avere una base giuridica, autorizzazione e conformità alle leggi applicabili su privacy, protezione dati, cybersecurity e uso delle piattaforme prima di avviare analisi.",
  "Privacy Policy": "Privacy Policy",
  "Explains account data, audit logs, IP addresses, reports, payment processors, retention, and user rights.":
    "Spiega dati account, audit log, indirizzi IP, report, processori di pagamento, conservazione e diritti utente.",
  "Explains account data, audit logs, IP addresses, OSINT reports, third-party providers, payment processors, retention, security controls, and user privacy rights.":
    "Spiega dati account, audit log, indirizzi IP, report OSINT, provider terzi, processori di pagamento, conservazione, controlli di sicurezza e diritti privacy degli utenti.",
  "Terms and Conditions": "Termini e condizioni",
  "Defines subscription access, acceptable use, limitations, refunds, service availability, and liability limits.":
    "Definisce accesso abbonamento, uso accettabile, limiti, rimborsi, disponibilità servizio e limiti di responsabilità.",
  "Defines subscription access, payment renewal, cancellation, acceptable use, service availability, report limitations, refunds, and liability limits.":
    "Definisce accesso all'abbonamento, rinnovo pagamenti, cancellazione, uso accettabile, disponibilità del servizio, limiti dei report, rimborsi e limiti di responsabilità.",
  "Acceptable Use Policy": "Acceptable Use Policy",
  "Prohibits stalking, doxxing, harassment, unauthorized access, exploitation, illegal profiling, and misuse of personal data.":
    "Vieta stalking, doxxing, molestie, accessi non autorizzati, exploit, profilazione illecita e abuso di dati personali.",
  "Prohibits stalking, doxxing, harassment, unauthorized access, exploitation, credential abuse, unlawful profiling, surveillance, and misuse of personal data.":
    "Vieta stalking, doxxing, molestie, accessi non autorizzati, exploit, abuso di credenziali, profilazione illecita, sorveglianza e uso improprio di dati personali.",
  "Report Disclaimer": "Disclaimer report",
  "Requires human review and source verification before operational, legal, HR, credit, or compliance decisions.":
    "Richiede revisione umana e verifica delle fonti prima di decisioni operative, legali, HR, credito o compliance."
  ,
  "Requires human review, source verification, and professional judgment before operational, legal, HR, credit, security, or compliance decisions.":
    "Richiede revisione umana, verifica delle fonti e giudizio professionale prima di decisioni operative, legali, HR, creditizie, di sicurezza o compliance."
};
const I18N = {
  en: {
    runAnalysis: "Run analysis",
    analyzing: "Analyzing...",
    activate: "Activate",
    contactMe: "Contact me",
    annual: "12-month package selected",
    monthly: "1-month package selected",
    year: "One-time payment · 12 months of access",
    month: "One-time payment · 1 month of access",
    invalidDomain: "Enter a valid domain before running analysis",
    reportRendered: "Dossier ready",
    newCase: "Ready for a new analysis",
    stripeMissing: "Stripe payment link is not configured yet for this plan.",
    stripeOpening: "Opening secure Stripe checkout",
    noActiveAnalysis: "No active analysis to stop",
    stopped: "Analysis stopped. You can start a new search.",
    trialUsed: "Free analysis used",
    trialLimit: "Free scan used. Choose a 1-month or 12-month Starter or Pro package to continue."
  },
  it: {
    runAnalysis: "Avvia analisi",
    analyzing: "Analisi in corso...",
    activate: "Attiva",
    contactMe: "Contattami",
    annual: "Pacchetto da 12 mesi selezionato",
    monthly: "Pacchetto da 1 mese selezionato",
    year: "Pagamento unico · accesso per 12 mesi",
    month: "Pagamento unico · accesso per 1 mese",
    invalidDomain: "Inserisci un dominio valido prima di avviare l'analisi",
    reportRendered: "Dossier pronto",
    newCase: "Pronto per una nuova analisi",
    stripeMissing: "Il link di pagamento Stripe non è ancora configurato per questo piano.",
    stripeOpening: "Apro il checkout sicuro Stripe",
    noActiveAnalysis: "Nessuna analisi attiva da fermare",
    stopped: "Analisi fermata. Puoi avviare una nuova ricerca.",
    trialUsed: "Analisi gratuita usata",
    trialLimit: "Analisi gratuita usata. Scegli un pacchetto Starter o Pro da 1 o 12 mesi per continuare."
  }
};
let currentLanguage = localStorage.getItem("ORVEX_LANG") || "en";

function t(key) {
  return I18N[currentLanguage]?.[key] || I18N.en[key] || key;
}

const state = {
  analyzing: false,
  lastReportId: null,
  lastCaseId: null,
  progressTimer: null,
  progressValue: 0,
  progressLabel: "Standby",
  lastReport: null,
  toastTimer: null,
  activeController: null,
  lastAnalysis: null,
  authUser: null,
  authSession: null,
  authMode: "signin",
  accountData: null,
  serverUsage: null,
  checkingUsage: true,
  requestPending: false,
  passwordResetCooldownTimer: null,
  passwordResetCooldownRemaining: 0
};

const byId = (id) => document.getElementById(id);
const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const supabaseClient = null;

function hasSupabaseBrowserConfig() {
  return false;
}

function ensureSupabaseConfigPanel() {
  return null;
}

function revealSupabaseConfigPanel() {
  const panel = ensureSupabaseConfigPanel();
  if (!panel || !DEBUG_ENABLED) return;
  populateSupabaseConfigFields();
  panel.hidden = false;
  byId("supabaseUrlInput")?.focus();
}

function getClientId() {
  let clientId = localStorage.getItem(CLIENT_ID_KEY);
  if (!clientId) {
    clientId = crypto.randomUUID ? crypto.randomUUID() : `client-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(CLIENT_ID_KEY, clientId);
  }
  return clientId;
}

// Consent is given by hand on every visit: it is never remembered or ticked for the visitor.
function legalAccepted() {
  return byId("lawfulUseConsent")?.checked === true;
}

async function authHeaders(extra = {}) {
  const headers = {
    "Accept": "application/json",
    "x-orvex-client-id": getClientId(),
    ...extra
  };
  if (legalAccepted()) headers["x-orvex-legal-accepted"] = "true";

  const token = state.authSession?.access_token;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function riskLabel(score) {
  if (score >= 80) return "High risk";
  if (score >= 60) return "Elevated risk";
  if (score >= 35) return "Moderate risk";
  return "Low risk";
}

function normalizeDomain(value) {
  return value.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0].split("?")[0];
}

function selectedEntityType() {
  const raw = byId("entityType")?.value || "domain";
  if (raw.toLowerCase().includes("company")) return "company";
  if (raw.toLowerCase().includes("wallet")) return "wallet";
  if (raw.toLowerCase().includes("person") || raw.toLowerCase().includes("identity review")) return "person";
  return raw.toLowerCase().includes("email") ? "email" : "domain";
}

function currentEntityInputValue(entityType = selectedEntityType()) {
  const mainValue = byId("entityInput")?.value || "";
  if (entityType !== "company") return mainValue;

  const companyName = mainValue.trim();
  const companyDomain = byId("companyDomainInput")?.value?.trim() || "";
  const vatField = byId("companyVatInput")?.value?.trim() || "";
  const companyVat = normalizeVatInput(vatField);
  if (vatField && !/^[A-Z]{2}(?=[A-Z0-9]*[0-9])[A-Z0-9]{8,12}$/.test(companyVat)) return "";
  if (companyDomain && !/^(?:https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,63}(?:\/[^\s|]*)?$/i.test(companyDomain)) return "";
  return [companyName, companyDomain, companyVat].filter(Boolean).join(" | ");
}

function normalizeVatInput(value) {
  const cleaned = value.trim().toUpperCase();
  if (!/^[A-Z0-9 -]*$/.test(cleaned)) return "";
  const compact = cleaned.replace(/[ -]/g, "");
  if (/^\d{11}$/.test(compact)) return `IT${compact}`;
  return compact;
}

function normalizeEntityValue(value, entityType) {
  if (entityType === "email") return value.trim().toLowerCase();
  if (entityType === "company") return value.trim().replace(/\s+/g, " ");
  if (entityType === "wallet") return value.trim();
  if (entityType === "person") return value.trim().replace(/\s+/g, " ");
  return normalizeDomain(value);
}

function isValidEntity(value, entityType) {
  if (entityType === "email") return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value);
  if (entityType === "company") {
    const trimmed = value.trim();
    return trimmed.length >= 2 || /^[A-Z]{2}[A-Z0-9]{8,12}$/i.test(trimmed) || /^\d{11}$/.test(trimmed);
  }
  if (entityType === "wallet") return /^0x[a-fA-F0-9]{40}(?:\s*\|\s*[a-zA-Z0-9_-]+)?$/.test(value.trim());
  if (entityType === "person") return value.trim().length >= 2;
  return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(value);
}

function entityValidationMessage(entityType) {
  if (entityType === "company") return fusionText("Controlla nome, dominio e partita IVA nei rispettivi campi.","Check the company name, domain and VAT number in their respective fields.");
  if (entityType === "wallet") return "Enter a valid EVM wallet address before running analysis";
  if (entityType === "person") return "Enter a name, email, domain, or public link for Identity Review";
  return entityType === "email"
    ? "Enter a valid email address before running analysis"
    : t("invalidDomain");
}

function renderRiskScore(score) {
  const value = Number.isInteger(score) ? Math.max(0, Math.min(100, score)) : null;
  byId("riskScore").textContent = value ?? "n/a";
  byId("riskOrb").className = "dial " + (value === null ? "unknown" : value >= 80 ? "high" : value >= 60 ? "elevated" : value >= 35 ? "moderate" : "low");
  const from = 0.75 * Math.PI, span = 1.5 * Math.PI;
  const at = (angle, radius) => `${(100 + radius * Math.cos(angle)).toFixed(2)} ${(100 + radius * Math.sin(angle)).toFixed(2)}`;
  const arc = (end, kind) => `<path class="${kind}" d="M${at(from, 78)}A78 78 0 ${end - from > Math.PI ? 1 : 0} 1 ${at(end, 78)}"/>`;
  let ticks = "";
  for (let i = 0; i <= 50; i += 1) {
    const angle = from + span * i / 50;
    ticks += `<path class="tick${value !== null && i * 2 <= value ? " on" : ""}" d="M${at(angle, 97)}L${at(angle, i % 10 ? 92 : 88)}"/>`;
  }
  const end = from + span * (value || 0) / 100;
  byId("riskDial").innerHTML = `<svg viewBox="0 0 200 200">${ticks}${arc(from + span, "rail")}${value ? arc(end, "glow") + arc(end, "level") : ""}</svg>`;
}

// The search, the running scan and the dossier share one planet: the stage tells it which moment this is.
function showStage(name) {
  if (document.body.dataset.state === name) return;
  document.body.dataset.state = name;
  window.dispatchEvent(new Event("fusion-stage"));
}

function setAnalysisState(active) {
  state.analyzing = active;
  const runButton = byId("runSearch");
  document.body.classList.toggle("analysis-active", active);
  if (runButton) {
    runButton.classList.toggle("loading", active);
    runButton.textContent = active ? t("analyzing") : t("runAnalysis");
    runButton.disabled = active;
  }
  document.querySelector(".memo")?.classList.toggle("updating", active);
  document.querySelector(".dossier")?.classList.toggle("updating", active);
  try {
    window.dispatchEvent(new CustomEvent("orvex-analysis-state", { detail: { active } }));
  } catch (error) {
    console.warn("Orvex 3D state event skipped:", error);
  }
}

function forceResetLoading() {
  state.analyzing = false;
  showStage("home");
  document.body.classList.remove("analysis-active");
  const runButton = byId("runSearch");
  if (runButton) {
    runButton.classList.remove("loading");
    runButton.textContent = t("runAnalysis");
    runButton.disabled = false;
  }
  document.querySelector(".memo")?.classList.remove("updating");
  document.querySelector(".dossier")?.classList.remove("updating");
  try {
    window.dispatchEvent(new CustomEvent("orvex-analysis-state", { detail: { active: false } }));
  } catch (error) {
    console.warn("Orvex 3D reset event skipped:", error);
  }
}

function startProgress() {
  stopProgress(false);
  state.progressValue = 5;
  updateProgress(5, "Contacting backend");
  byId("analysisProgress")?.classList.add("active");
  byId("analysisProgress")?.setAttribute("aria-hidden", "false");

  state.progressTimer = window.setInterval(() => {
    const current = state.progressValue;
    let next = 90;
    let label = "Awaiting backend response";

    if (current < 25) {
      next = current + 4;
      label = "Contacting backend";
    } else if (current < 68) {
      next = current + 2;
      label = "Reading public sources";
    } else if (current < 90) {
      next = current + 1;
      label = "Generating intelligence briefing";
    }

    updateProgress(next, label);
  }, 850);
}

function completeProgress() {
  // Stop the estimate first: a late tick would pull the finished bar back to 90%.
  stopProgress(true);
  updateProgress(100, "Report ready");
}

function stopProgress(keepComplete) {
  if (state.progressTimer) {
    window.clearInterval(state.progressTimer);
    state.progressTimer = null;
  }

  if (!keepComplete) {
    updateProgress(0, "Standby");
    byId("analysisProgress")?.classList.remove("active");
    byId("analysisProgress")?.setAttribute("aria-hidden", "true");
  }
}

function updateProgress(value, label) {
  state.progressValue = Math.max(0, Math.min(100, Math.round(value)));
  const percent = byId("progressPercent");
  const sign = document.createElement("span");
  sign.textContent = "%";
  percent.replaceChildren(String(state.progressValue), sign);
  const labelEl = byId("progressLabel");
  if (labelEl.textContent !== uiText(label)) labelEl.textContent = uiText(label);
  const step = state.progressValue >= 100 ? 4 : state.progressValue >= 68 ? 2 : state.progressValue >= 25 ? 1 : 0;
  [...byId("progressSteps").children].forEach((item, index) => {
    item.className = index < step ? "done" : index === step ? "now" : "";
  });
  state.progressLabel = label;
  byId("analysisProgress")?.classList.toggle("done", state.progressValue === 100);
}

function setStopButton(active) {
  const stopButton = byId("stopAnalysis");
  if (!stopButton) return;
  stopButton.classList.toggle("active", active);
  stopButton.disabled = false;
}

function stopActiveAnalysis() {
  if (!state.activeController && !state.analyzing) {
    showToast(t("noActiveAnalysis"));
    setDebug({
      endpoint: "http://127.0.0.1:8000/api/v1/analyze",
      status: "idle",
      error: "-",
      raw: { state: "idle", message: t("noActiveAnalysis") }
    });
    return;
  }

  if (state.activeController) {
    state.activeController.abort();
  }
  state.activeController = null;
  setStopButton(false);
  stopProgress(false);
  forceResetLoading();
  setDebug({
    endpoint: "http://127.0.0.1:8000/api/v1/analyze",
    status: "stopped",
    error: "User stopped the analysis",
    raw: { state: "stopped_by_user" }
  });
  showToast(t("stopped"));
}

async function parseBackendJson(response) {
  const rawText = await response.text();
  if (!rawText.trim()) {
    return {};
  }

  try {
    return JSON.parse(rawText);
  } catch (error) {
    showToast(fusionText("Analisi non riuscita: risposta non valida", "Analysis failed: invalid response"), "error");
    if (DEBUG_ENABLED) {
      byId("apiStatus").classList.add("error");
      byId("apiTarget").textContent = "invalid JSON response";
    }
    throw new SyntaxError(`Invalid backend JSON: ${rawText.slice(0, 180)}`);
  }
}

function readBackendError(payload, status) {
  if (!payload || typeof payload !== "object") return `Backend returned ${status}`;
  if (typeof payload.detail === "string" && payload.detail.startsWith("Identity Review input is ambiguous"))
    return fusionText("Nome ed email non sono distinguibili con certezza. Nessuna analisi consumata. Separa i campi con | e indica una sola email, ad esempio: Nome Cognome | nome@example.com", payload.detail);
  const allowance = {
    "Analysis allowance reached": ["Analisi disponibili esaurite per questo periodo.", "No analyses left for this period."],
    "Package not currently valid": ["Pacchetto scaduto. Non ci sono rinnovi automatici.", "Package expired. There is no automatic renewal."],
    "Entitlement suspended": ["Accesso sospeso. Contatta l’assistenza.", "Access suspended. Contact support."]
  }[payload.detail];
  if (allowance) return fusionText(...allowance);
  if (typeof payload.detail === "string") return payload.detail;
  if (Array.isArray(payload.detail)) return payload.detail.map((item) => item.msg || JSON.stringify(item)).join("; ");
  if (payload.detail && typeof payload.detail === "object") return payload.detail.message || JSON.stringify(payload.detail);
  if (typeof payload.error === "string") return payload.error;
  if (typeof payload.message === "string") return payload.message;
  return `Backend returned ${status}`;
}

async function handleCheckoutReturn() {
  const params = new URLSearchParams(window.location.search);
  const checkout = params.get("checkout");
  if (!checkout) return;

  if (checkout === "cancelled") {
    showToast(fusionText("Pagamento annullato. Nessun addebito. Puoi scegliere un pacchetto quando vuoi.","Checkout cancelled. No charge was made. You can choose a package when ready."), "error");
    document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (checkout === "success") {
    showToast(fusionText("Torna alla scheda originale o scegli Recupera accesso con il codice salvato.","Return to the original tab or restore access with your saved code."));
    fusionAccessDialog();
    document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  params.delete("checkout");
  const nextQuery = params.toString();
  const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ""}${window.location.hash || ""}`;
  window.history.replaceState({}, "", nextUrl);
}

function showToast(message, type = "info") {
  const toast = byId("toast");
  toast.textContent = uiText(message);
  toast.classList.toggle("error", type === "error");
  toast.classList.add("show");
  // An earlier notice must not close this one, and a long text stays long enough to be read.
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove("show"),
    Math.min(8000, Math.max(type === "error" ? 4200 : 2200, toast.textContent.length * 55)));
}

const IT_TO_BASE = Object.fromEntries(Object.entries(BASE_TO_IT).map(([en, it]) => [it, en]));
const textSources = new WeakMap();

// Each text remembers its English source, so two English texts may share one Italian wording.
function staticText(owner, slot, value, lang) {
  const current = value.trim().replace(/\s+/g, " ");
  const known = textSources.get(owner)?.[slot];
  const english = known && [known, BASE_TO_IT[known]].includes(current) ? known
    : Object.hasOwn(BASE_TO_IT, current) ? current : IT_TO_BASE[current];
  if (!english) return null;
  textSources.set(owner, { ...textSources.get(owner), [slot]: english });
  const wanted = lang === "it" ? BASE_TO_IT[english] : english;
  return wanted === current ? null : wanted;
}

function translateStaticText(lang) {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (["SCRIPT", "STYLE", "PRE", "TEXTAREA"].includes(parent.tagName)) return NodeFilter.FILTER_REJECT;
      if (parent.closest("#debugRaw")) return NodeFilter.FILTER_REJECT;
      return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });

  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const translated = staticText(node, "text", node.nodeValue, lang);
    if (translated) node.nodeValue = node.nodeValue.replace(node.nodeValue.trim(), () => translated);
  });
  translateAttributes(lang);
}

function translateAttributes(lang) {
  for (const name of ["title", "aria-label", "placeholder"]) {
    document.querySelectorAll(`[${name}]`).forEach((element) => {
      const translated = staticText(element, name, element.getAttribute(name), lang);
      if (translated) element.setAttribute(name, translated);
    });
  }
}

function updateLegalCopy(lang) {
  const copy = {
    en: {
      legalNoticeBadge:
        "Lawful use notice",
      legalIntro:
        "Use only for lawful cybersecurity, supplier due diligence, fraud-risk review, compliance, and defensive intelligence.",
      legalReviewNote:
        "Reports are analytical OSINT briefings from public/configured sources. They require human review before operational, legal, security, credit, HR, or compliance decisions.",
      legalPrivacyDesc:
        "Explains account data, audit logs, IP addresses, OSINT reports, third-party providers, payment processors, retention, security controls, and user privacy rights.",
      legalTermsDesc:
        "Covers one-time packages, historical subscriptions, acceptable use, availability, report limitations and refunds.",
      legalUseDesc:
        "Prohibits stalking, doxxing, harassment, unauthorized access, exploitation, credential abuse, unlawful profiling, surveillance, and misuse of personal data.",
      legalDisclaimerDesc:
        "Requires human review, source verification, and professional judgment before operational, legal, HR, credit, security, or compliance decisions."
    },
    it: {
      legalNoticeBadge:
        "Avviso uso lecito",
      legalIntro:
        "Usa la piattaforma solo per cybersecurity lecita, due diligence fornitori, rischio frode, compliance e intelligence difensiva.",
      legalReviewNote:
        "I report sono briefing OSINT analitici da fonti pubbliche/configurate e richiedono revisione umana prima di decisioni operative, legali, sicurezza, credito, HR o compliance.",
      legalPrivacyDesc:
        "Spiega dati account, audit log, indirizzi IP, report OSINT, provider terzi, processori di pagamento, conservazione, controlli di sicurezza e diritti privacy degli utenti.",
      legalTermsDesc:
        "Descrive pacchetti a pagamento unico, abbonamenti storici, uso consentito, disponibilità, limiti dei report e rimborsi.",
      legalUseDesc:
        "Vieta stalking, doxxing, molestie, accessi non autorizzati, exploit, abuso di credenziali, profilazione illecita, sorveglianza e uso improprio di dati personali.",
      legalDisclaimerDesc:
        "Richiede revisione umana, verifica delle fonti e giudizio professionale prima di decisioni operative, legali, HR, creditizie, di sicurezza o compliance."
    }
  };
  Object.entries(copy[lang === "it" ? "it" : "en"]).forEach(([id, text]) => {
    const element = byId(id);
    if (element) element.textContent = text;
  });
}

function applyLanguage(lang) {
  currentLanguage = lang === "it" ? "it" : "en";
  localStorage.setItem("ORVEX_LANG", currentLanguage);
  document.documentElement.lang = currentLanguage;
  document.title =
    currentLanguage === "it"
      ? "Orvex OSINT Fusion | Console intelligence"
      : "Orvex OSINT Fusion | Intelligence Console";
  translateStaticText(currentLanguage);
  updateLegalCopy(currentLanguage);

  document.querySelectorAll(".language-switch button").forEach((button) => {
    button.classList.toggle("selected", button.dataset.lang === currentLanguage);
    button.setAttribute("aria-pressed", button.dataset.lang === currentLanguage);
  });
  displayPackageSales(packageStatus);
  const runButton = byId("runSearch");
  if (runButton && !state.analyzing) runButton.textContent = t("runAnalysis");
  renderRecovery();
  const selectedBilling = document.querySelector(".billing-toggle .selected")?.dataset.billing || "monthly";
  updateBilling(selectedBilling, false);
  if (byId("authModal")) setAuthMode(state.authMode);
  updateProgress(state.progressValue, state.progressLabel);
  if (state.lastAnalysis && state.lastReport) {
    const { generatedAt } = state.lastAnalysis;
    renderSimpleReport(state.lastReport.inputDomain, state.lastReport.data);
    state.lastAnalysis.generatedAt = generatedAt;
  } else if (state.lastAnalysis) intelView.render(state.lastAnalysis.osintData);
  if (state.accountData && fusionCode()) renderAccountStatus(state.accountData);
  renderTrialStatus();
  window.dispatchEvent(new Event("fusion-language"));
}

function setupLanguageSwitch() {
  document.querySelectorAll(".language-switch button").forEach((button) => {
    button.addEventListener("click", () => applyLanguage(button.dataset.lang || "en"));
  });
}

async function openBillingManagement() {
  if (fusionAccessHeader()["x-fusion-access"]) return fusionGuestPortal();
  const plan = state.accountData?.plan || "free";
  if (plan === "free" || !state.accountData?.subscription) {
    document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  try {
    const response = await fetch(BILLING_PORTAL_ENDPOINT, {
      method: "POST",
      cache: "no-store",
      headers: await authHeaders()
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.url) {
      throw new Error(data?.detail || "Billing management is unavailable.");
    }
    if (new URL(data.url).origin !== "https://billing.stripe.com") throw new Error("Invalid portal");
    window.open(data.url, "_blank", "noopener,noreferrer");
  } catch (error) {
    showToast(`Billing error: ${error.message}`, "error");
  }
}

function setupStripeButtons() {
  document.querySelectorAll(".choose-package").forEach((button) => {
    button.addEventListener("click", () => choosePackage(button));
  });
  byId("restoreTop").addEventListener("click", () => fusionAccessDialog());
  byId("quotaChip").addEventListener("click", () => byId("guestPlanSummary").scrollIntoView({ behavior: "smooth", block: "center" }));
}

async function refreshAccountStatus() {
  state.checkingUsage = true;
  renderTrialStatus();
  if (supabaseClient) {
    const { data } = await supabaseClient.auth.getSession();
    state.authSession = data?.session || null;
    state.authUser = data?.session?.user || null;
  }

  try {
    const response = await fetch(ME_ENDPOINT, {
      signal: AbortSignal.timeout(10000),
      redirect: "error",
      method: "GET",
      cache: "no-store",
      headers: await authHeaders(fusionAccessHeader())
    });
    if (response.ok) {
      const data = await response.json();
      state.serverUsage = data.usage ? { ...data.usage, plan: data.plan || "free" } : null;
      renderAccountStatus(data);
      await refreshSessionLocation(Boolean(data.authenticated || state.authUser));
      return data;
    }
  } catch {
    // Account status is advisory locally; analysis still shows explicit backend errors.
  }
  state.serverUsage = null;
  renderAccountStatus({
    authenticated: Boolean(state.authUser),
    email: state.authUser?.email || null,
    plan: "local",
    usage: null
  });
  await refreshSessionLocation(Boolean(state.authUser));
  return null;
}

function renderSessionLocation(data = null, authenticated = false) {
  const chip = byId("sessionLocation");
  const accountLocation = byId("accountLocation");
  const accountLocationNote = byId("accountLocationNote");

  let label = "";
  if (data?.available && !data?.local) {
    let country = data.country_code || "";
    try {
      country = new Intl.DisplayNames([currentLanguage === "it" ? "it" : "en"], { type: "region" }).of(country) || country;
    } catch {
      // Keep the ISO country code when Intl.DisplayNames is unavailable.
    }
    label = [data.city, data.region, country].filter(Boolean).join(", ");
  }

  if (chip) {
    chip.textContent = label;
    chip.hidden = !label;
  }
  if (accountLocation) accountLocation.textContent = label;
  if (accountLocationNote) {
    accountLocationNote.textContent = currentLanguage === "it"
      ? "Città e Paese approssimativi ricavati dall'IP di connessione. Nessun tracciamento GPS."
      : "Approximate city and country from the connection IP. No GPS tracking.";
  }
}

async function refreshSessionLocation(authenticated = Boolean(state.authUser)) {
  if (!authenticated) {
    renderSessionLocation(null, false);
    return;
  }
  try {
    const response = await fetch(SESSION_LOCATION_ENDPOINT, {
      method: "GET",
      cache: "no-store",
      headers: await authHeaders()
    });
    if (!response.ok) throw new Error("Location lookup unavailable");
    renderSessionLocation(await response.json(), true);
  } catch {
    renderSessionLocation(null, true);
  }
}

function renderAccountStatus(data = {}) {
  const guestPaid=Boolean(fusionCode() && ["pro","starter"].includes(data.plan));
  byId("guestPlanSummary").hidden=!guestPaid;
  byId("quotaChip").hidden=!guestPaid;
  byId("restoreTop").hidden=guestPaid;
  if (guestPaid) {
    const {used,limit,remaining}=data.usage||{};
    byId("quotaChip").textContent=(data.plan==="pro"?"Pro":"Starter")+" · "+(remaining??"-")+fusionText(" residue"," left");
    byId("guestPlanBar").style.width=(limit>0?Math.min(100,100*used/limit):0)+"%";
    byId("guestPlanName").textContent="OSINT Fusion "+data.plan.charAt(0).toUpperCase()+data.plan.slice(1);
    byId("guestPlanUsage").textContent=fusionText("Analisi utilizzate: ","Analyses used: ")+(data.usage?.used ?? "-")+" / "+(data.usage?.limit ?? "-")+
      fusionText(" · Residue: "," · Remaining: ")+(data.usage?.remaining??"-")+
      (data.usage?.expires_at?fusionText(" · Scadenza: "," · Expires: ")+new Date(data.usage.expires_at).toLocaleString(currentLanguage,{dateStyle:"medium",timeStyle:"short"}):"");
    byId("guestManage").hidden=data.usage?.kind==="package";
    drawPackageChoice();
  }
  const status = byId("authStatus");
  const signIn = byId("signInButton");
  const createTop = byId("createAccountTopButton");
  const signOut = byId("signOutButton");
  const accountEmail = byId("accountEmail");
  const accountState = byId("accountState");
  const accountPlan = byId("accountPlan");
  const accountSubscription = byId("accountSubscription");
  const accountUsage = byId("accountUsage");
  const accountRemaining = byId("accountRemaining");
  const accountNextBilling = byId("accountNextBilling");
  const accountCreateButton = byId("accountCreateButton");
  const accountManagePlan = byId("accountManagePlan");

  const plan = data.plan || "free";
  const authenticated = Boolean(data.authenticated || state.authUser);
  const email = data.email || state.authUser?.email || null;
  const usage = data.usage ? ` · ${data.usage.used}/${data.usage.limit} scans` : "";
  const subscription = data.subscription || null;
  state.accountData = data;
  state.checkingUsage = false;
  renderTrialStatus();

  if (status) {
    status.hidden = !authenticated;
    status.textContent = authenticated ? `${email || "Signed in"} · ${plan}${usage}` : "";
  }
  if (signIn) signIn.hidden = Boolean(data.authenticated || state.authUser);
  if (createTop) createTop.hidden = Boolean(data.authenticated || state.authUser);
  if (signOut) signOut.hidden = !Boolean(data.authenticated || state.authUser);
  if (accountEmail) accountEmail.textContent = email || "";
  if (accountState) {
    accountState.textContent = authenticated
      ? "Signed in. Investigations and plan status are tied to this account."
      : "Create an account to save cases and activate a plan.";
  }
  if (accountPlan) accountPlan.textContent = plan.charAt(0).toUpperCase() + plan.slice(1);
  if (accountManagePlan) {
    accountManagePlan.textContent = subscription
      ? (currentLanguage === "it" ? "Gestisci fatturazione" : "Manage billing")
      : (currentLanguage === "it" ? "Vedi piani" : "View plans");
  }
  if (accountSubscription) {
    accountSubscription.textContent = subscription
      ? `${subscription.status || "active"} · ${subscription.plan_code || plan}`
      : "No active subscription";
  }
  if (accountUsage) {
    accountUsage.textContent = data.usage ? `${data.usage.used} / ${data.usage.limit} scans` : `${getFreeAnalysisCount()} / ${FREE_ANALYSIS_LIMIT} scans`;
  }
  if (accountRemaining) {
    accountRemaining.textContent = data.usage
      ? `${data.usage.remaining} remaining on ${plan}`
      : `${Math.max(0, FREE_ANALYSIS_LIMIT - getFreeAnalysisCount())} remaining on free trial`;
  }
  if (accountNextBilling) {
    accountNextBilling.textContent = subscription?.current_period_end
      ? `Renews or ends ${new Date(subscription.current_period_end).toLocaleDateString()}`
      : "Choose Starter or Pro to activate paid access.";
  }
  if (!authenticated && ["starter","pro"].includes(plan) && fusionCode()) {
    if (accountCreateButton) accountCreateButton.hidden=true;
    if (accountManagePlan) accountManagePlan.textContent=fusionText("Gestisci abbonamento","Manage subscription");
    if (accountState) accountState.textContent=fusionText("Accesso con codice, senza account.","Code-based access, no account required.");
    if (accountSubscription) accountSubscription.textContent=plan;
    if (accountNextBilling) accountNextBilling.textContent=fusionText("Consulta le fatture nel portale Stripe.","View invoices in the Stripe portal.");
    return;
  }
  if (accountCreateButton) {
    accountCreateButton.textContent = authenticated ? "Account connected" : "Create new account";
    accountCreateButton.disabled = authenticated;
  }
}

function setAuthMode(mode) {
  state.authMode = mode === "signup" ? "signup" : mode === "forgot" ? "forgot" : mode === "recovery" ? "recovery" : "signin";
  const isForgot = state.authMode === "forgot";
  const isRecovery = state.authMode === "recovery";
  document.querySelector(".auth-tabs")?.toggleAttribute("hidden", isForgot || isRecovery);
  byId("signupFields")?.toggleAttribute("hidden", state.authMode !== "signup");
  byId("forgotPassword")?.toggleAttribute("hidden", state.authMode !== "signin");
  byId("backToSignIn")?.toggleAttribute("hidden", !(isForgot || isRecovery));
  byId("resendConfirmation")?.toggleAttribute("hidden", state.authMode !== "signin");
  byId("authPasswordLabel")?.toggleAttribute("hidden", isForgot);
  const emailInput = byId("authEmail");
  if (emailInput) {
    emailInput.disabled = isRecovery;
    emailInput.required = !isRecovery;
    emailInput.placeholder = isRecovery ? "Password recovery session" : "you@company.com";
  }
  const passwordInput = byId("authPassword");
  if (passwordInput) {
    passwordInput.autocomplete = state.authMode === "signin" ? "current-password" : "new-password";
    passwordInput.placeholder = isRecovery ? "New password" : "Minimum 6 characters";
    passwordInput.required = !isForgot;
    if (isForgot) passwordInput.value = "";
  }
  byId("authSubmit").textContent = isForgot
    ? (currentLanguage === "it" ? "Invia email recupero" : "Send recovery email")
    : isRecovery
    ? (currentLanguage === "it" ? "Aggiorna password" : "Update password")
    : state.authMode === "signup"
    ? (currentLanguage === "it" ? "Crea nuovo account" : "Create new account")
    : (currentLanguage === "it" ? "Accedi" : "Sign in");
  byId("authTitle").textContent = isForgot
    ? (currentLanguage === "it" ? "Recupera password" : "Recover password")
    : isRecovery
    ? (currentLanguage === "it" ? "Imposta nuova password" : "Set a new password")
    : state.authMode === "signup"
    ? (currentLanguage === "it" ? "Crea il tuo account Orvex" : "Create your Orvex account")
    : (currentLanguage === "it" ? "Accesso a OSINT Fusion" : "Access OSINT Fusion");
  byId("authNote").textContent =
    isForgot
      ? (currentLanguage === "it"
        ? "Inserisci il tuo indirizzo email. Ti invieremo un link sicuro per reimpostare la password."
        : "Enter your email address. We will send a secure link to reset your password.")
      : isRecovery
      ? (currentLanguage === "it"
        ? "Inserisci una nuova password per completare il recupero account."
        : "Enter a new password to complete account recovery.")
      : state.authMode === "signup"
      ? (currentLanguage === "it"
        ? "Il tuo account collega indagini salvate, utilizzo e abbonamenti."
        : "Your account lets Orvex connect saved investigations, usage, and future subscriptions.")
      : (currentLanguage === "it"
        ? "Accedi per recuperare indagini salvate e stato dell'abbonamento."
        : "Sign in to recover your saved investigations and subscription status.");
  document.querySelectorAll("[data-auth-mode]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.authMode === state.authMode);
    button.disabled = isRecovery;
  });
  const error = byId("authError");
  if (error) error.textContent = "";
  updatePasswordResetCooldownButton();
}

function openAuthModal(mode = "signin") {
  if (!supabaseClient) {
    showToast("Account login is disabled for this launch. Use Stripe checkout to activate access.", "error");
    return;
  }
  setAuthMode(mode);
  const modal = byId("authModal");
  if (!modal) return;
  modal.hidden = false;
  window.setTimeout(() => byId("authEmail")?.focus(), 60);
}

function closeAuthModal() {
  const modal = byId("authModal");
  if (modal) modal.hidden = true;
}

async function upsertUserProfile(user, fullName = "", companyName = "") {
  if (!supabaseClient || !user?.id) return;
  try {
    await supabaseClient.from("user_profiles").upsert({
      user_id: user.id,
      email: user.email || "",
      full_name: fullName || user.user_metadata?.full_name || "",
      company_name: companyName || user.user_metadata?.company_name || "",
      updated_at: new Date().toISOString()
    });
  } catch {
    // Profile creation is optional; Auth and backend account status still work.
  }
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  if (!supabaseClient) return;
  const email = byId("authEmail")?.value.trim();
  const password = byId("authPassword")?.value;
  const fullName = byId("authFullName")?.value.trim() || "";
  const companyName = byId("authCompany")?.value.trim() || "";
  const errorEl = byId("authError");
  const submit = byId("authSubmit");
  if (errorEl) errorEl.textContent = "";
  if (state.authMode === "forgot") {
    await sendPasswordResetEmail();
    return;
  }
  if (state.authMode === "recovery") {
    if (!password || password.length < 6) {
      if (errorEl) {
        errorEl.textContent = currentLanguage === "it"
          ? "Inserisci una nuova password di almeno 6 caratteri."
          : "Enter a new password with at least 6 characters.";
      }
      return;
    }
    if (submit) submit.disabled = true;
    const result = await supabaseClient.auth.updateUser({ password });
    if (submit) submit.disabled = false;
    if (result.error) {
      if (errorEl) errorEl.textContent = result.error.message;
      showToast(`Password update error: ${result.error.message}`, "error");
      return;
    }
    showToast(currentLanguage === "it" ? "Password aggiornata. Puoi continuare." : "Password updated. You can continue.");
    closeAuthModal();
    setAuthMode("signin");
    await refreshAccountStatus();
    return;
  }
  if (!email || !password) {
    if (errorEl) errorEl.textContent = "Email and password are required.";
    return;
  }
  if (submit) submit.disabled = true;

  const result =
    state.authMode === "signup"
      ? await supabaseClient.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}${window.location.pathname}`,
            data: { full_name: fullName, company_name: companyName }
          }
        })
      : await supabaseClient.auth.signInWithPassword({ email, password });

  if (submit) submit.disabled = false;
  if (result.error) {
    if (errorEl) errorEl.textContent = result.error.message;
    showToast(`Account error: ${result.error.message}`, "error");
    return;
  }

  if (result.data?.user) await upsertUserProfile(result.data.user, fullName, companyName);
  await refreshAccountStatus();
  closeAuthModal();
  showToast(state.authMode === "signup" && !result.data?.session ? "Account created. Check your email to confirm access." : "Account connected");
}

async function resendConfirmationEmail() {
  if (!supabaseClient) return;
  const email = byId("authEmail")?.value.trim();
  const errorEl = byId("authError");
  if (!email) {
    if (errorEl) errorEl.textContent = currentLanguage === "it" ? "Inserisci prima la tua email." : "Insert your email first.";
    return;
  }
  const result = await supabaseClient.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${window.location.origin}${window.location.pathname}` }
  });
  if (result.error) {
    if (errorEl) errorEl.textContent = result.error.message;
    showToast(`Confirmation email failed: ${result.error.message}`, "error");
    return;
  }
  if (errorEl) {
    errorEl.textContent = currentLanguage === "it"
      ? "Email di conferma inviata. Controlla posta in arrivo e spam."
      : "Confirmation email sent. Check inbox and spam.";
  }
  showToast(currentLanguage === "it" ? "Email di conferma inviata" : "Confirmation email sent");
}

function updatePasswordResetCooldownButton() {
  const submit = byId("authSubmit");
  if (!submit || state.authMode !== "forgot") return;
  const remaining = Math.max(0, state.passwordResetCooldownRemaining || 0);
  if (remaining > 0) {
    submit.disabled = true;
    submit.textContent = currentLanguage === "it"
      ? `Riprova tra ${remaining}s`
      : `Retry in ${remaining}s`;
  } else {
    submit.disabled = false;
    submit.textContent = currentLanguage === "it" ? "Invia email recupero" : "Send recovery email";
  }
}

function startPasswordResetCooldown(seconds = PASSWORD_RESET_COOLDOWN_SECONDS) {
  window.clearInterval(state.passwordResetCooldownTimer);
  state.passwordResetCooldownRemaining = seconds;
  updatePasswordResetCooldownButton();
  state.passwordResetCooldownTimer = window.setInterval(() => {
    state.passwordResetCooldownRemaining = Math.max(0, state.passwordResetCooldownRemaining - 1);
    updatePasswordResetCooldownButton();
    if (state.passwordResetCooldownRemaining <= 0) {
      window.clearInterval(state.passwordResetCooldownTimer);
      state.passwordResetCooldownTimer = null;
    }
  }, 1000);
}

async function sendPasswordResetEmail() {
  if (!supabaseClient) return;
  if (state.passwordResetCooldownRemaining > 0) {
    updatePasswordResetCooldownButton();
    return;
  }
  const email = byId("authEmail")?.value.trim();
  const errorEl = byId("authError");
  const submit = byId("authSubmit");
  if (errorEl) errorEl.textContent = "";
  if (!email) {
    if (errorEl) errorEl.textContent = currentLanguage === "it" ? "Inserisci prima la tua email." : "Insert your email first.";
    return;
  }
  if (submit) {
    submit.disabled = true;
    submit.textContent = currentLanguage === "it" ? "Invio in corso..." : "Sending...";
  }
  const result = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}${window.location.pathname}`
  });
  if (result.error) {
    const isRateLimit = String(result.error.message || "").toLowerCase().includes("rate limit");
    if (errorEl) {
      errorEl.textContent = isRateLimit
        ? (currentLanguage === "it"
          ? "Troppe richieste email. Attendi un minuto prima di riprovare."
          : "Too many email requests. Wait one minute before trying again.")
        : result.error.message;
    }
    startPasswordResetCooldown();
    showToast(`Password reset error: ${result.error.message}`, "error");
    return;
  }
  if (errorEl) {
    errorEl.textContent = currentLanguage === "it"
      ? "Controlla la tua email per reimpostare la password."
      : "Check your email to reset your password.";
  }
  showToast(currentLanguage === "it" ? "Email recupero password inviata" : "Password reset email sent");
  startPasswordResetCooldown();
}

async function signInOrCreateAccount() {
  openAuthModal("signin");
}

async function signOutAccount() {
  if (supabaseClient) await supabaseClient.auth.signOut();
  state.authSession = null;
  state.authUser = null;
  await refreshAccountStatus();
  showToast("Signed out");
}

function populateSupabaseConfigFields() {
  const panel = DEBUG_ENABLED ? ensureSupabaseConfigPanel() : byId("supabaseConfigPanel");
  if (panel) panel.hidden = !DEBUG_ENABLED;
  const urlInput = byId("supabaseUrlInput");
  const anonInput = byId("supabaseAnonInput");
  const note = byId("supabaseConfigNote");
  const currentUrl = window.ORVEX_SUPABASE_URL || localStorage.getItem("ORVEX_SUPABASE_URL") || "";
  const currentAnon = window.ORVEX_SUPABASE_ANON_KEY || localStorage.getItem("ORVEX_SUPABASE_ANON_KEY") || "";
  if (urlInput) urlInput.value = currentUrl;
  if (anonInput) anonInput.value = currentAnon;
  if (note) {
    note.textContent = currentUrl && currentAnon
      ? "Supabase config found. Save again only if you changed project keys."
      : "Only paste the anon public key here. Never paste the service role key in the browser.";
  }
}

function saveSupabaseConfig() {
  const url = byId("supabaseUrlInput")?.value.trim() || "";
  const anonKey = byId("supabaseAnonInput")?.value.trim() || "";
  const note = byId("supabaseConfigNote");
  if (!url || !anonKey) {
    if (note) note.textContent = "Authentication settings are required.";
    showToast("Authentication settings are required.", "error");
    return;
  }
  if (!/^https:\/\/.+\.supabase\.co\/?$/.test(url)) {
    if (note) note.textContent = "Authentication settings are invalid.";
    showToast("Invalid authentication settings.", "error");
    return;
  }
  localStorage.setItem("ORVEX_SUPABASE_URL", url.replace(/\/$/, ""));
  localStorage.setItem("ORVEX_SUPABASE_ANON_KEY", anonKey);
  if (note) note.textContent = "Saved. Reloading OSINT Fusion...";
  showToast("Supabase config saved. Reloading...");
  window.setTimeout(() => window.location.reload(), 650);
}

function clearSupabaseConfig() {
  localStorage.removeItem("ORVEX_SUPABASE_URL");
  localStorage.removeItem("ORVEX_SUPABASE_ANON_KEY");
  populateSupabaseConfigFields();
  showToast("Supabase config cleared");
  window.setTimeout(() => window.location.reload(), 650);
}

function setupAuthControls() {
  byId("signInButton")?.addEventListener("click", signInOrCreateAccount);
  byId("createAccountTopButton")?.addEventListener("click", () => openAuthModal("signup"));
  byId("signOutButton")?.addEventListener("click", signOutAccount);
  populateSupabaseConfigFields();
  if (DEBUG_ENABLED) {
    byId("saveSupabaseConfig")?.addEventListener("click", saveSupabaseConfig);
    byId("clearSupabaseConfig")?.addEventListener("click", clearSupabaseConfig);
  }
  byId("accountCreateButton")?.addEventListener("click", () => openAuthModal("signup"));
  byId("accountRefresh")?.addEventListener("click", () => refreshAccountStatus());
  byId("accountManagePlan")?.addEventListener("click", openBillingManagement);
  byId("authClose")?.addEventListener("click", closeAuthModal);
  byId("forgotPassword")?.addEventListener("click", () => setAuthMode("forgot"));
  byId("backToSignIn")?.addEventListener("click", () => setAuthMode("signin"));
  byId("resendConfirmation")?.addEventListener("click", resendConfirmationEmail);
  byId("authModal")?.addEventListener("click", (event) => {
    if (event.target?.id === "authModal") closeAuthModal();
  });
  byId("authForm")?.addEventListener("submit", handleAuthSubmit);
  document.querySelectorAll("[data-auth-mode]").forEach((button) => {
    button.addEventListener("click", () => setAuthMode(button.dataset.authMode || "signin"));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !byId("authModal")?.hidden) closeAuthModal();
  });
  if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange((_event, session) => {
      state.authSession = session || null;
      state.authUser = session?.user || null;
      if (_event === "PASSWORD_RECOVERY") {
        window.setTimeout(() => openAuthModal("recovery"), 50);
      }
      refreshAccountStatus();
    });
  }
  localStorage.removeItem(LEGAL_ACCEPTANCE_KEY); // Earlier versions remembered it.
  byId("lawfulUseConsent").checked = false;
  byId("lawfulUseConsent").addEventListener("change", () => byId("legalGuard").classList.remove("needed"));
  refreshAccountStatus();
}

async function persistLegalAcceptance(signal) {
  if (!legalAccepted()) {
    throw new Error("You must accept the lawful-use, privacy, and terms confirmation before running analysis.");
  }

  const response = await fetch(LEGAL_ACCEPT_ENDPOINT, {
    signal,
    method: "POST",
    cache: "no-store",
    headers: await authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      document_version: "2026-06-19",
      accepted_terms: true,
      accepted_privacy: true,
      accepted_lawful_use: true
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.detail || "Could not record legal acceptance.");
  }
  if (state.authUser && data.persistence === "pending_schema") {
    throw new Error("Legal acceptance could not be stored. Please contact support.");
  }
}

function updateBilling(mode, notify = true) {
  document.querySelectorAll(".price-card strong").forEach((price) => {
    price.textContent = price.dataset[mode] || price.dataset.monthly || price.textContent;
  });
  document.querySelectorAll(".price-card em").forEach((suffix) => {
    suffix.textContent = mode === "annual" ? t("year") : t("month");
  });
  if (notify) showToast(mode === "annual" ? t("annual") : t("monthly"));
}

function getFreeAnalysisCount() {
  try {
    const value = Number(localStorage.getItem(FREE_ANALYSIS_COUNT_KEY) || "0");
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  } catch { return 0; }
}

function remainingScans(usage) {
  if (Number.isInteger(usage?.remaining)) return Math.max(0, usage.remaining);
  if (Number.isInteger(usage?.limit) && Number.isInteger(usage?.used)) {
    return Math.max(0, usage.limit - usage.used);
  }
  return null;
}

function isFreeVisitor() {
  const plan = state.serverUsage?.plan || state.accountData?.plan || "free";
  if (state.serverUsage?.plan === "free") return true;
  return !fusionCode() && ["free", "local"].includes(plan);
}

function hasReachedFreeAnalysisLimit() {
  if (!isFreeVisitor()) return false;
  const left = remainingScans(state.serverUsage);
  return left !== null ? left === 0 : getFreeAnalysisCount() >= FREE_ANALYSIS_LIMIT;
}

function renderTrialStatus() {
  const status = byId("trialStatus"), note = byId("trialCount");
  const left = remainingScans(state.serverUsage);
  status.hidden = !isFreeVisitor();
  const exhausted = !state.checkingUsage && hasReachedFreeAnalysisLimit();
  byId("trialPackages").hidden = byId("dossierPackages").hidden = !exhausted;
  if (status.hidden) return;
  if (state.checkingUsage) {
    note.textContent = fusionText("Verifica della quota…", "Checking quota…");
  } else if (hasReachedFreeAnalysisLimit()) {
    note.textContent = t("trialUsed") + (left === 0 && state.serverUsage.limit > 0
      ? " · 0 / " + state.serverUsage.limit : "");
  } else if (left === null) {
    note.textContent = fusionText("Quota non verificata", "Quota not verified");
  } else {
    const limit = state.serverUsage.limit;
    const quota = Number.isInteger(limit) ? left + " / " + limit : String(left);
    note.textContent = fusionText("Piano gratuito · Analisi disponibili: ", "Free plan · Analyses available: ") + quota;
  }
}

function recordFreeAnalysis(responseData = null) {
  if (!isFreeVisitor()) return;
  const left = remainingScans(state.serverUsage);
  if (remainingScans(responseData?.usage) === null && left !== null) {
    state.serverUsage = { ...state.serverUsage, remaining: Math.max(0, left - 1) };
  }
  const remaining = remainingScans(state.serverUsage);
  const nextCount = remaining === null
    ? getFreeAnalysisCount() + 1
    : Math.max(0, FREE_ANALYSIS_LIMIT - remaining);
  try { localStorage.setItem(FREE_ANALYSIS_COUNT_KEY, String(nextCount)); } catch { /* The server still checks usage. */ }
}

function showUpgradeRequired() {
  const message = packagesAvailable
    ? t("trialLimit")
    : t("trialUsed") + " · " + byId("salesSuspended").textContent.trim();
  showToast(message, "error");
  setDebug({
    endpoint: "trial gate", status: "quota exhausted", error: message,
    raw: { remaining: 0, sales_available: packagesAvailable }
  });
  byId("pricing")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

setupSimpleAnalyzeButton();
setupLanguageSwitch();
setupStripeButtons();
setupAuthControls();
// Reports are session-scoped. Never persist new reports in local storage.
byId("debugPanel")?.toggleAttribute("hidden", !DEBUG_ENABLED);
byId("apiStatus")?.toggleAttribute("hidden", !DEBUG_ENABLED);
byId("stopAnalysis")?.addEventListener("click", stopActiveAnalysis);
byId("entityInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") simpleAnalyze();
});
byId("companyDomainInput")?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") simpleAnalyze();
});
byId("companyVatInput")?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") simpleAnalyze();
});
// The field and the running scan name what is being looked up.
const SOURCE_STEPS = {
  domain: ["Lettura di DNS, HTTP/S e RDAP", "Reading DNS, HTTP/S and RDAP"],
  email: ["Lettura di DNS email, HTTPS e violazioni note", "Reading mail DNS, HTTPS and known breaches"],
  company: ["Lettura di VIES, registro e dominio", "Reading VIES, registry and domain"],
  wallet: ["Lettura dell'attività on-chain", "Reading on-chain activity"],
  person: ["Lettura dei riferimenti forniti", "Reading the references provided"]
};
function nameEntityField(entityType = selectedEntityType()) {
  const names = { domain: ["Dominio", "Domain"], email: ["Email", "Email"], company: ["Azienda", "Company"], wallet: ["Wallet", "Wallet"], person: ["Identità", "Identity"] };
  byId("entityLabel").textContent = fusionText(...names[entityType]);
  byId("progressSources").textContent = fusionText(...SOURCE_STEPS[entityType]);
}
window.addEventListener("fusion-language", () => nameEntityField());
byId("entityType")?.addEventListener("change", () => {
  const input = byId("entityInput");
  const companyDomainInput = byId("companyDomainInput");
  const companyVatInput = byId("companyVatInput");
  const row = input?.closest(".input-row");
  if (!input) return;
  const entityType = selectedEntityType();
  nameEntityField(entityType);
  row?.classList.toggle("company-mode", entityType === "company");
  if (companyDomainInput) companyDomainInput.hidden = entityType !== "company";
  if (companyVatInput) companyVatInput.hidden = entityType !== "company";

  if (entityType === "email") {
    input.value = input.value.includes("@") ? input.value : "";
    input.placeholder = "name@company.com";
  } else if (entityType === "company") {
    const parts = input.value.split("|").map((item) => item.trim()).filter(Boolean);
    const currentDomain = parts.length===1 && /^(?:https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,63}(?:\/\S*)?$/i.test(parts[0]) ? normalizeDomain(parts[0]) : "";
    input.value = currentDomain ? "" : parts[0] || "";
    input.placeholder = "Company name";
    if (companyDomainInput) {
      companyDomainInput.value = parts[1] || currentDomain || "";
      companyDomainInput.placeholder = "official-domain.com";
    }
    if (companyVatInput) {
      companyVatInput.value = parts[2] || "";
      companyVatInput.placeholder = "e.g. IT12345678901";
    }
  } else if (entityType === "wallet") {
    if (companyDomainInput) companyDomainInput.value = "";
    if (companyVatInput) companyVatInput.value = "";
    input.value = "";
    input.placeholder = "0x...";
  } else if (entityType === "person") {
    if (companyDomainInput) companyDomainInput.value = "";
    if (companyVatInput) companyVatInput.value = "";
    input.value = "";
    input.placeholder = "Name | email@domain.com | domain.com | public link";
  } else {
    if (companyDomainInput) companyDomainInput.value = "";
    if (companyVatInput) companyVatInput.value = "";
    input.value = input.value.includes("@") || !input.value.includes(".") ? "" : input.value;
    input.placeholder = "example.com";
  }
  translateAttributes(currentLanguage);
});
setupPdfExportButtons();
byId("refreshCases")?.addEventListener("click", loadCaseHistory);
byId("newCase").addEventListener("click", () => {
  byId("entityInput").value = "";
  state.lastCaseId = null;
  state.lastReportId = null;
  state.lastAnalysis = null;
  state.lastReport = null;
  stopProgress(false);
  intelView.clear();
  reportSubmission = null;
  try { sessionStorage.removeItem(LAST_ANALYSIS_KEY); } catch { /* cleared in memory */ }
  clearTimeout(retryTimer);
  byId("retryReport").hidden=true;
  document.body.classList.remove("has-live-report");
  updatePdfExportButtons(false);
  byId("analyze").scrollIntoView({ block: "start" });
  byId("entityInput").focus({ preventScroll: true });
  showToast(t("newCase"));
});

document.querySelectorAll(".nav-item, .nav-home").forEach((item) => {
  item.addEventListener("click", () => {
    const wanted = item.dataset.target || "analyze";
    // The dossier and its sources exist only after an analysis.
    const empty = ["cases", "sources"].includes(wanted) && !document.body.classList.contains("has-live-report");
    if (empty) {
      byId("entityInput").focus({ preventScroll: true });
      showToast(fusionText("Avvia un'analisi per aprire il dossier.", "Run an analysis to open the dossier."));
    }
    if (wanted === "sources" && !empty) document.querySelector('[data-tab="sources"]').click();
    document.getElementById(empty ? "analyze" : wanted).scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

document.querySelectorAll(".billing-toggle button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".billing-toggle button").forEach((item) => {
      item.classList.toggle("selected", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
    updateBilling(button.dataset.billing || "monthly");
  });
});

// Keep a single unfinished submission in this tab, never in localStorage. An
// uncertain outcome can only be read back; it cannot start a second paid job.
const PENDING_SUBMISSION = LAST_ANALYSIS_KEY + ":pending";
let pendingSubmission = readSubmission(PENDING_SUBMISSION);
let reportSubmission = null;
function readSubmission(name) {
  try {
    const item = JSON.parse(sessionStorage.getItem(name));
    if (item?.mode==="recover" && item.key && item.input?.entity_type && item.input?.entity_value && item.until > Date.now()) return item;
    sessionStorage.removeItem(name);
  } catch { /* Still support protected submissions in memory. */ }
  return null;
}
function rememberSubmission(item) {
  pendingSubmission = item;
  try {
    if (item) sessionStorage.setItem(PENDING_SUBMISSION,JSON.stringify(item));
    else sessionStorage.removeItem(PENDING_SUBMISSION);
  } catch { /* The same key is still available while this page stays open. */ }
  renderRecovery();
}
function renderRecovery() {
  const box=byId("pendingRecovery");
  box.hidden=!pendingSubmission || state.requestPending;
  if (box.hidden) return;
  byId("pendingNote").textContent=fusionText(
    "Risposta non ricevuta. Puoi recuperare il risultato senza consumare un’altra analisi.",
    "No response received. Recover the result without using another analysis.");
  byId("recoverReport").textContent=fusionText("Recupera risultato","Recover result");
  byId("forgetPending").textContent=fusionText("Chiudi","Dismiss");
}
let retryTimer;
function syncRetry(data) {
  clearTimeout(retryTimer);
  const button=byId("retryReport");
  const until=Date.parse(data?.usage?.retry_until);
  button.hidden=!(reportSubmission && reportSubmission.reportId===data?.report_id &&
    !data?.usage?.is_retry && until>Date.now());
  if (button.hidden) return;
  retryTimer=setTimeout(()=>syncRetry(state.lastReport?.data),Math.min(86400000,until-Date.now()+100));
  const when = new Date(until).toLocaleString(currentLanguage,{dateStyle:"short",timeStyle:"short"});
  button.textContent=fusionText("Riprova gratis · entro il ","Retry free · until ")+when;
}
function resumeAnalysis(task) {
  if (!task || !["recover","retry"].includes(task.mode) || state.requestPending || state.analyzing) return;
  if (!legalAccepted()) {
    byId("legalGuard").classList.add("needed");
    byId("lawfulUseConsent").focus();
    showToast(fusionText("Conferma l’uso lecito, poi riprova dal pulsante dedicato.",
                        "Confirm lawful use, then use the dedicated button."),"error");
    return;
  }
  simpleAnalyze(task);
}
byId("retryReport").addEventListener("click",()=>{
  syncRetry(state.lastReport?.data);
  if (!byId("retryReport").hidden) resumeAnalysis({...reportSubmission,mode:"retry"});
});
byId("recoverReport").addEventListener("click",()=>resumeAnalysis(pendingSubmission));
byId("forgetPending").addEventListener("click",()=>rememberSubmission(null));

applyLanguage(currentLanguage);
renderRecovery();
try {
  const saved = JSON.parse(sessionStorage.getItem(LAST_ANALYSIS_KEY));
  if (saved?.osint_data) {
    reportSubmission = saved.submission;
    delete saved.submission;
    if (pendingSubmission?.key===reportSubmission?.key) rememberSubmission(null);
    renderSimpleReport(saved.entity_value,saved);
  }
} catch { /* An incomplete session cannot restore a report. */ }
handleCheckoutReturn();
loadCaseHistory();

function setupSimpleAnalyzeButton() {
  const oldButton = byId("runSearch");
  if (!oldButton) return;

  const cleanButton = oldButton.cloneNode(true);
  cleanButton.textContent = t("runAnalysis");
  cleanButton.classList.remove("loading");
  cleanButton.disabled = false;
  oldButton.replaceWith(cleanButton);
  cleanButton.addEventListener("click", () => simpleAnalyze());
}

async function simpleAnalyze(task = null) {
  if (state.requestPending || state.analyzing) return;
  const button = byId("runSearch");
  const retry=task?.mode==="retry";
  const recover=task?.mode==="recover";
  const endpoint = ANALYZE_ENDPOINT + (retry ? "/retry" : recover ? "/recover" : "");
  if (task && (!task.input?.entity_type || !task.input?.entity_value || !task.key || !["retry","recover"].includes(task.mode))) {
    showToast(fusionText("Richiesta originale non disponibile.","Original submission unavailable."),"error");
    return;
  }
  const entityType = task?.input.entity_type || selectedEntityType();
  const entityValue = task?.input.entity_value || normalizeEntityValue(currentEntityInputValue(entityType), entityType);
  const input = task?.input || {entity_type:entityType, entity_value:entityValue, language:currentLanguage};
  if (!task && pendingSubmission) {
    renderRecovery();
    showToast(byId("pendingNote").textContent);
    byId("recoverReport").focus();
    return;
  }
  if (recover && task.until <= Date.now()) {
    rememberSubmission(null);
    showToast(fusionText("Recupero scaduto. Verifica prima la cronologia.", "Recovery expired. Check your history first."));
    return;
  }
  setDebug({
    endpoint,
    status: "pending",
    error: "-",
    raw: { state: "request_started", entity_type: entityType, entity_value: entityValue }
  });

  if (!task && !isValidEntity(entityValue, entityType)) {
    setDebug({
      endpoint,
      status: "-",
      error: "Invalid entity",
      raw: { error: "Invalid entity", entity_type: entityType, entity_value: entityValue }
    });
    showToast(entityValidationMessage(entityType), "error");
    return;
  }

  if (state.checkingUsage) {
    showToast(fusionText("Verifica della quota in corso. Riprova tra poco.", "Checking quota. Please try again shortly."));
    return;
  }
  if (!task && hasReachedFreeAnalysisLimit()) {
    showUpgradeRequired();
    return;
  }

  // The consent request is part of the same single submission, including Enter.
  state.requestPending = true;
  if (button) {
    button.textContent = t("analyzing");
    button.disabled = true;
    button.classList.add("loading");
  }
  state.analyzing = true;
  const startedAt = Date.now();
  const controller = new AbortController();
  state.activeController = controller;
  const timeoutId = window.setTimeout(() => {
    controller.abort();
  }, 120000);

  try {
    try {
      await persistLegalAcceptance(controller.signal);
    } catch (legalError) {
      showToast(legalError.name === "AbortError"
        ? fusionText("Tempo scaduto. Riprova.", "Request timed out. Please retry.")
        : legalError.message, "error");
      if (!legalAccepted()) {
        byId("legalGuard").classList.add("needed");
        byId("lawfulUseConsent").focus();
      }
      return;
    }

    document.body.classList.add("analysis-active");
    window.scrollTo({ top: 0, behavior: "instant" });
    showStage("scan");
    setStopButton(true);
    startProgress();

    if (DEBUG_ENABLED) console.log("Analyze request started", { endpoint, entity_type: entityType, entity_value: entityValue });
    const key = task?.key || crypto.randomUUID();
    const headers = await authHeaders({
      ...fusionAccessHeader(), "Idempotency-Key":key, "Content-Type":"application/json"
    });
    if (!task) rememberSubmission({mode:"recover",key,input,until:Date.now()+900000});
    else renderRecovery();
    const response = await fetch(endpoint, {
      method: "POST",
      mode: "cors",
      cache: "no-store",
      signal: controller.signal,
      redirect: "error",
      headers,
      body: JSON.stringify(retry ? {...input,original_report_id:task.reportId} : input)
    });

    const elapsedMs = Date.now() - startedAt;
    setDebug({
      endpoint,
      status: `${response.status} ${response.statusText || ""}`.trim(),
      error: "-",
      raw: { state: "response_received", elapsed_ms: elapsedMs }
    });

    let data;
    try {
      data = await response.json();
    } catch (parseError) {
      throw new Error(`JSON parse failed: ${parseError.message}`);
    }

    if (DEBUG_ENABLED) console.log("Analyze response", data);
    setDebug({
      endpoint,
      status: `${response.status} ${response.statusText}`,
      error: response.ok ? "-" : "HTTP error",
      raw: { elapsed_ms: elapsedMs, response: data }
    });

    if (!response.ok) {
      if (!task && [400,401,402,403,422,429].includes(response.status)) rememberSubmission(null);
      if (task && response.status===409) {
        throw new Error(retry ? fusionText("La ripetizione gratuita è già in corso o non è più disponibile. Nessuna analisi scalata.",
          "Free retry already in progress or unavailable. No additional quota used.") :
          fusionText("Risultato non ancora disponibile o recupero scaduto. Controlla la cronologia.",
          "Result not available yet or recovery expired. Check your history."));
      }
      if (!task && isFreeVisitor() && (response.status === 402 || data?.detail === "Analysis allowance reached")) {
        state.serverUsage = { ...state.serverUsage, plan: "free", remaining: 0 };
        renderTrialStatus();
        stopProgress(false);
        showStage("home");
        showUpgradeRequired();
        return;
      }
      throw new Error(readBackendError(data, response.status));
    }

    reportSubmission = data.report_id && data.usage?.retry_until && !retry ? {key,input,reportId:data.report_id} : null;
    renderSimpleReport(entityValue, data);
    try { sessionStorage.setItem(LAST_ANALYSIS_KEY,JSON.stringify({...data,submission:reportSubmission})); } catch { /* Export still works in this view. */ }
    if (!retry) rememberSubmission(null);
    const plan = data.plan || state.serverUsage?.plan || state.accountData?.plan || "free";
    if (remainingScans(data.usage) !== null) {
      state.serverUsage = { ...data.usage, plan };
    } else if (plan !== state.serverUsage?.plan) {
      state.serverUsage = { plan };
    }
    if (!task) recordFreeAnalysis(data);
    if (!isFreeVisitor() && data.usage) {
      renderAccountStatus({ ...state.accountData, plan, usage: data.usage });
    } else {
      renderTrialStatus();
    }
    loadCaseHistory();
    completeProgress();
    openDossier();
    const usageText = hasReachedFreeAnalysisLimit() ? ` · ${t("trialUsed")}` : "";
    if (task) refreshAccountStatus();
    showToast(retry ? fusionText("Dossier aggiornato senza scalare analisi.", "Dossier updated without using another analysis.") : t("reportRendered")+usageText);
  } catch (error) {
    console.warn("Analysis unavailable");
    const message =
      error.name === "AbortError"
        ? uiText("Analysis stopped or timed out before the backend response completed.")
        : error.message === "Failed to fetch" || error.message.includes("NetworkError")
          ? (currentLanguage === "it" ? "Servizio temporaneamente non disponibile. Riprova tra un minuto." : "Service temporarily unavailable. Please retry in a minute.")
        : error.message;
    setDebug({
      endpoint,
      status: "request failed",
      error: message,
      raw: { error: message, elapsed_ms: Date.now() - startedAt }
    });
    showToast(fusionText("Analisi non riuscita: ", "Analysis failed: ") + uiText(message), "error");
    stopProgress(false);
    showStage("home");
    if (retry && state.lastReport) openDossier();
  } finally {
    window.clearTimeout(timeoutId);
    state.requestPending = false;
    renderRecovery();
    state.activeController = null;
    setStopButton(false);
    if (button) {
      button.textContent = t("runAnalysis");
      button.disabled = false;
      button.classList.remove("loading");
    }
    state.analyzing = false;
    document.body.classList.remove("analysis-active");
    if (state.progressValue < 100) {
      stopProgress(false);
    }
  }
}

// The finished scan stays readable for a moment, then the planet makes room for the dossier.
function openDossier() {
  window.setTimeout(() => {
    if (state.analyzing || !state.lastAnalysis) return;
    showStage("home");
    byId("cases").scrollIntoView({ behavior: "instant", block: "start" });
    byId("dossierName").focus({ preventScroll: true });
  }, 900);
}

function normalizeFindingText(item) {
  const text = String(item || "").trim();
  if (!text) return "";
  if (/rdap/i.test(text) && /(failed|error|not found|404)/i.test(text)) {
    return "Registry data was not returned by the RDAP provider; treat this as a collection gap, not a negative finding.";
  }
  if (/missing hsts/i.test(text)) return "HSTS is not currently detected on the web surface.";
  if (/missing content-security-policy/i.test(text)) return "Content-Security-Policy is not currently detected on the web surface.";
  if (/missing x-frame-options/i.test(text)) return "X-Frame-Options or an equivalent frame-ancestors policy is not currently detected.";
  if (/missing x-content-type-options/i.test(text)) return "X-Content-Type-Options is not currently detected.";
  return text;
}

// Only records verified by the source, and not fabricated, count as exposure.
function breachSummary(breach) {
  const records = Array.isArray(breach?.breaches) ? breach.breaches : [];
  const documented = records.filter(documentedExposure);
  return {
    records, documented, unverified: records.length - documented.length,
    title: item => (item?.title || item?.name || "n/a") + (documented.includes(item) ? "" : fusionText(" · non verificato", " · unverified")),
    classes: [...new Set(documented.flatMap(item => item.data_classes || []))]
  };
}

function walletBalance(account) {
  if(account.balance_verified!==true || !Number.isFinite(account.native_balance) ||
     account.native_balance<0 || !["ETH","POL","BNB"].includes(account.native_symbol))return "n/a";
  return account.native_balance+" "+account.native_symbol;
}

function walletStatus(account, badge) {
  if(!account.configured)return badge(fusionText("Non configurato","Not configured"),"warn");
  if(account.partial)return badge(fusionText("Dati incompleti","Incomplete data"),"warn");
  return account.ok ? badge("OK") : badge(fusionText("Fonte indisponibile","Source unavailable"),"warn");
}

function buildCustomerFindings(entityType, modules, findings) {
  const output = [];
  const add = (item) => {
    const text = normalizeFindingText(item);
    if (text && !output.includes(text)) output.push(text);
  };

  if (entityType === "domain") {
    const dns = modules.dns || {};
    const http = modules.http || {};
    const rdap = modules.rdap || {};
    if (http.ok && http.checks?.has_https) add("HTTPS is available and the target responded successfully.");
    if (dns.ok && !dns.partial && dns.spf?.length && dns.dmarc?.length) add("SPF and DMARC records are present for mail authentication.");
    if (http.page_metadata?.html_language) add(`Page metadata detected language: ${http.page_metadata.html_language}.`);
    if (modules.rdap && !rdap.ok) add("Registry information is unavailable; this is a collection gap.");
  }

  if (entityType === "email") {
    const identity = modules.identity || {};
    const breach = modules.breach_exposure || {};
    if (identity.syntax_valid) add("Email syntax is valid.");
    const { records, documented } = breachSummary(breach);
    if (breach.ok && documented.length) add(`Breach intelligence detected ${documented.length} exposure record(s).`);
    if (breach.ok && !records.length) add("No breach exposure was returned by the configured breach intelligence source.");
  }

  if (entityType === "company") {
    const profile = modules.company_profile || {};
    const vat = modules.vat_vies || {};
    if (profile.company_name) add(`Company profile parsed as ${profile.company_name}.`);
    if (vat.ok && vat.vat_provided && vat.valid === true) add("VAT validation returned a valid result.");
    if (modules.domain_posture?.ok) add("Technical checks ran on the submitted domain.");
  }

  if (entityType === "wallet") {
    const account = modules.etherscan_account || {};
    if (account.ok) add("On-chain account data was collected through the configured blockchain source.");
    if (account.configured && !account.ok) add("On-chain lookup was attempted but did not return complete account data.");
  }

  if (entityType === "person") {
    add("Identity Review uses only user-provided/public technical context and does not verify legal identity ownership.");
  }

  (findings || []).forEach(add);
  return output.slice(0, 6);
}

function renderBulletList(items, emptyText) {
  const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];
  if (!safeItems.length) return `<li>${escapeHtml(uiText(emptyText))}</li>`;
  return safeItems.map((item) => `<li>${escapeHtml(uiText(item))}</li>`).join("");
}

function renderSimpleReport(inputDomain, data) {
  state.lastReport = { inputDomain, data };
  const score = buildIntelligenceCore(data?.osint_data).assessment.score;
  const summary = data?.summary || uiText("Backend returned 200 OK, but no summary field was provided.");
  const entityType = data?.entity_type || data?.osint_data?.entity_type || selectedEntityType();
  const osintDomain = data?.osint_data?.domain || data?.osint_data?.wallet || data?.entity_value || inputDomain;
  const displayEntity = data?.entity_value || data?.osint_data?.email || data?.osint_data?.wallet || inputDomain;
  const osintModules = data?.osint_data?.modules || {};
  const findings = data?.osint_data?.risk?.findings || [];
  const customerFindings = buildCustomerFindings(entityType, osintModules, findings);
  const reportDraft = {
    inputDomain,
    entityType,
    entityValue: displayEntity,
    riskScore: data?.osint_data?.coverage?.complete ? score : null,
    summary,
    osintDomain,
    osintData: data?.osint_data || {},
    caseId: data?.case_id || null,
    reportId: data?.report_id || null,
    generatedAt: new Date().toISOString()
  };
  const recommendations = buildRecommendations(reportDraft, osintModules, findings);
  state.lastAnalysis = {
    ...reportDraft,
    customerFindings,
    recommendations
  };
  updatePdfExportButtons(true, true);
  document.body.classList.add("has-live-report");

  renderRiskScore(score ?? "n/a");
  byId("dossierName").textContent = displayEntity;
  byId("dossierName").classList.toggle("long", displayEntity.length > 24);
  byId("dossierKind").textContent = fusionText(...({
    domain: ["Dossier dominio", "Domain dossier"], email: ["Dossier email · Identity Shield", "Email dossier · Identity Shield"],
    company: ["Dossier azienda", "Company dossier"], wallet: ["Dossier wallet", "Wallet dossier"], person: ["Identity Review", "Identity Review"]
  }[entityType] || ["Dossier", "Dossier"]));
  byId("dossierSummary").textContent = verdictText(reportDraft.osintData.coverage, findings);
  syncRetry(data);
  const author = { local: ["Briefing locale", "Local briefing"], openai: ["AI Analyst", "AI Analyst"] }[reportDraft.osintData.briefing_source];
  byId("briefingSource").hidden = !author;
  if (author) byId("briefingSource").textContent = fusionText(...author);

  byId("memo").innerHTML = `
    <h4>${fusionText("Sintesi", "Executive summary")}</h4>
    <p class="summary">${escapeHtml(summary)}</p>
    <h4>${fusionText("Cosa abbiamo rilevato", "What we found")}</h4>
    <ul class="found">${findingsHtml(customerFindings, findings)}</ul>
    <h4>${fusionText("Cosa fare", "What to do")}</h4>
    <ol class="todo">${renderBulletList(recommendations, "Maintain periodic monitoring and preserve source snapshots.")}</ol>
  `;

  byId("indicators").innerHTML = Object.entries(reportDraft.osintData.coverage?.modules || {})
    .map(([name, status]) => rowHtml(moduleName(name), moduleState(status))).join("");
  byId("memo").insertAdjacentHTML("beforeend",limitationsHtml(reportDraft.osintData,currentLanguage));

  renderLiveKpis(score);
  intelView.render(reportDraft.osintData);
  renderLiveAudit(entityType, displayEntity, score, data?.report_id || null);
  renderOsintPanels(osintDomain, data?.osint_data || {});
  window.dispatchEvent(new Event("fusion-report"));
}

// One sentence from coverage and findings only; the full briefing stays in the memo.
function verdictText(coverage, findings) {
  if (coverage?.complete !== true) {
    return fusionText(
      `Controlli principali completati: ${coverage?.collected ?? 0} su ${coverage?.applicable ?? 0}. Il rischio resta indeterminato finché le fonti mancanti non rispondono.`,
      `Core checks completed: ${coverage?.collected ?? 0} of ${coverage?.applicable ?? 0}. The risk stays undetermined until the missing sources answer.`);
  }
  findings = findings.filter(isFlagged);
  const done = fusionText("I controlli principali sono completi.", "All core checks are complete.");
  if (!findings.length) return done + fusionText(" Nessun punto da esaminare nelle fonti consultate.", " Nothing to review in the sources consulted.");
  if (findings.length === 1) return done + fusionText(" Un punto da esaminare: ", " One point to review: ") + uiText(normalizeFindingText(findings[0]));
  return done + fusionText(` ${findings.length} punti da esaminare.`, ` ${findings.length} points to review.`);
}

// A service that is not offered is a limit of the report, not a point against the entity.
const isFlagged = text => !/not configured|unverified|^No public links/i.test(text);

// Green marks only what a source confirmed, amber what a risk rule or source flagged; everything else is context.
function findingsHtml(items, findings) {
  if (!items.length) return renderBulletList([], "No deterministic findings returned.");
  const flagged = new Set(findings.filter(isFlagged).map(normalizeFindingText));
  const confirmed = /^(HTTPS is available|SPF and DMARC|Email syntax is valid|No breach exposure was returned|VAT validation returned a valid|On-chain account data was collected)/;
  return items.map(text => `<li class="${flagged.has(text) || /^Breach intelligence detected/.test(text) ? "warn" : confirmed.test(text) ? "ok" : ""}">${escapeHtml(uiText(text))}</li>`).join("");
}

function entityTypeName(type) {
  const names = { domain: "dominio", email: "email", company: "azienda", wallet: "wallet", person: "persona" };
  return currentLanguage === "it" && Object.hasOwn(names, type) ? names[type] : type;
}

function renderLiveKpis(score) {
  const { coverage } = state.lastAnalysis.osintData;
  const complete = coverage?.complete === true && score !== null;
  if (!complete) renderRiskScore("n/a");
  byId("riskScoreLabel").textContent = complete ? uiText(riskLabel(score)) : fusionText("Valutazione incompleta", "Incomplete assessment");
  const total = document.createElement("i");
  total.textContent = "/" + (coverage?.applicable ?? "-");
  byId("sourceCount").replaceChildren(String(coverage?.collected ?? "-"), total);
}

function renderLiveAudit(entityType, entityValue, score, reportId) {
  const osint = state.lastAnalysis.osintData;
  const collected = new Date(osint.collected_at || NaN);
  const items = [...(Number.isNaN(collected.getTime()) ? [] : [["Collected on", collected.toLocaleString(currentLanguage === "it" ? "it-IT" : "en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" }) + " UTC"]]),
    ["Source coverage", (osint.sources_cited || []).map(moduleName).join(", ") || "No external evidence"],
    ["Assessment", osint.coverage?.complete ? riskLabel(score) : "Evidence incomplete"],
    ["Report", reportId ? "Saved" : "Not persisted"]];
  byId("audit").innerHTML = items.map(([title, body]) => `<li><strong>${escapeHtml(uiText(title))}</strong> <span>${escapeHtml(uiText(body))}</span></li>`).join("");
}

function renderOsintPanels(domain, osintData) {
  const modules = osintData.modules || {};
  if ((osintData.entity_type || "").toLowerCase() === "email") {
    setOsintPanelTitles([
      ["Identity Shield", "Email profile"],
      ["Mail DNS posture", "MX / SPF / DMARC"],
      ["Breach exposure", "Orvex Breach Intelligence"]
    ]);
    renderEmailPanels(osintData.email || domain, modules);
    return;
  }
  if ((osintData.entity_type || "").toLowerCase() === "company") {
    setOsintPanelTitles([
      ["Company profile", "Entity input"],
      ["Domain posture", "Web / DNS / RDAP"],
      ["Business coverage", "Registry / sanctions"]
    ]);
    renderCompanyPanels(osintData.company || domain, modules);
    return;
  }
  if ((osintData.entity_type || "").toLowerCase() === "wallet") {
    setOsintPanelTitles([
      ["Wallet profile", "Address format"],
      ["On-chain activity", "Balance / transactions"],
      ["Risk coverage", "Abuse / sanctions feed"]
    ]);
    renderWalletPanels(osintData.wallet || domain, modules);
    return;
  }
  if ((osintData.entity_type || "").toLowerCase() === "person") {
    setOsintPanelTitles([
      ["Identity Review", "User-provided fields"],
      ["Email posture", "Identity Shield subset"],
      ["Context coverage", "Domain / public links"]
    ]);
    renderPersonPanels(osintData.person || osintData.email || domain, modules);
    return;
  }
  setOsintPanelTitles([
    ["DNS intelligence", "Resolution & mail posture"],
    ["HTTP/S security", "Headers & transport"],
    ["RDAP registry", "Registration data"]
  ]);
  renderDnsPanel(modules.dns || {});
  renderHttpPanel(modules.http || {});
  renderRdapPanel(domain, modules.rdap || {});
}

function setOsintPanelTitles(items) {
  document.querySelectorAll(".osint-card").forEach((card, index) => {
    const [eyebrow, heading] = items[index] || [];
    if (eyebrow) card.querySelector("h3").textContent = uiText(eyebrow);
    if (heading) card.querySelector(".eyebrow").textContent = uiText(heading);
  });
}

function renderEmailPanels(email, modules) {
  renderIdentityPanel(modules.identity || {});
  renderMailDnsPanel(modules.mail_dns || {});
  renderBreachExposurePanel(email, modules.breach_exposure || {});
}

function renderCompanyPanels(company, modules) {
  renderCompanyProfilePanel(company, modules.company_profile || {});
  renderCompanyDomainPanel(modules.domain_posture || {});
  renderCompanyCompliancePanel(modules.registry_screening || {}, modules.sanctions_screening || {}, modules.vat_vies || {});
}

function renderWalletPanels(wallet, modules) {
  renderWalletProfilePanel(wallet, modules.wallet_profile || {});
  renderWalletActivityPanel(modules.etherscan_account || {});
  renderWalletRiskPanel(modules.risk_feed || {});
}

function renderWalletProfilePanel(wallet, profile) {
  const rows = [];
  if (!profile.ok) {
    rows.push(rowHtml("Status", badgeHtml("Failed", "fail")));
    rows.push(rowHtml("Error", profile.error || "Wallet profile module did not return data."));
  } else {
    rows.push(rowHtml("Address", profile.address || wallet));
    rows.push(rowHtml("Format", profile.format || "n/a"));
    rows.push(rowHtml("Chain", profile.chain || "n/a"));
    rows.push(rowHtml("Chain ID", profile.chain_id || "n/a"));
    rows.push(rowHtml("Checksum", profile.checksum_verified ? badgeHtml("Verified") : badgeHtml("Not enforced", "warn")));
  }
  byId("dnsResults").innerHTML = rows.join("");
}

function renderWalletActivityPanel(account) {
  const rows = [];
  rows.push(rowHtml("Provider", account.provider || "Etherscan V2"));
  rows.push(rowHtml("Status", walletStatus(account,badgeHtml)));
  rows.push(rowHtml("Balance", walletBalance(account)));
  if (account.configured && account.ok) {
    rows.push(rowHtml("Tx sample", String(account.transaction_count_sample ?? "n/a")));
    rows.push(rowHtml("Oldest in sample", account.oldest_in_sample || "n/a"));
    rows.push(rowHtml("Newest in sample", account.newest_in_sample || "n/a"));
  }
  rows.push(rowHtml("Note", account.note || account.error || "n/a"));
  byId("httpResults").innerHTML = rows.join("");
}

function renderWalletRiskPanel(riskFeed) {
  const rows = [];
  rows.push(rowHtml("Risk feed", riskFeed.configured ? badgeHtml("Configured") : badgeHtml("Not offered", "warn")));
  rows.push(rowHtml("Provider", riskFeed.provider || "Wallet risk feed"));
  rows.push(rowHtml("Coverage", riskFeed.configured ? "Sanctions / abuse screening" : "Not covered by this report"));
  rows.push(rowHtml("Note", riskFeed.note || riskFeed.error || "n/a"));
  byId("rdapResults").innerHTML = rows.join("");
}

function postureScore(posture) {
  // Subsets may have no independent coverage. Never infer it from their parent's score.
  return posture?.coverage?.complete===true && Number.isInteger(posture.risk?.risk_score)
    ? String(posture.risk.risk_score)+"/100" : fusionText("Indeterminato","Undetermined");
}

function renderPersonPanels(person, modules) {
  renderPersonProfilePanel(person, modules.identity_profile || {});
  renderPersonEmailPanel(modules.email_posture || {});
  renderPersonContextPanel(modules.domain_posture || {}, modules.public_links || {});
}

function renderPersonProfilePanel(person, profile) {
  const rows = [];
  if (!profile.ok) {
    rows.push(rowHtml("Status", badgeHtml("Failed", "fail")));
    rows.push(rowHtml("Error", profile.error || "Identity profile module did not return data."));
  } else {
    rows.push(rowHtml(fusionText("Nome dichiarato","Declared name"), profile.name_basis==="declared" ? profile.name : "n/a"));
    rows.push(rowHtml("Email", profile.email || "Not provided"));
    rows.push(rowHtml("Domain", profile.domain || "Not provided"));
    rows.push(rowHtml("Private data", profile.private_data_collected ? badgeHtml("Collected", "fail") : badgeHtml("No")));
  }
  byId("dnsResults").innerHTML = rows.join("");
}

function renderPersonEmailPanel(emailPosture) {
  const rows = [];
  rows.push(rowHtml("Status", emailPosture.ok ? badgeHtml("Collected") : badgeHtml("Gap", "warn")));
  if (emailPosture.ok) {
    const identity = emailPosture.modules?.identity || {};
    const breach = emailPosture.modules?.breach_exposure || {};
    rows.push(rowHtml("Email", identity.email || emailPosture.email || "n/a"));
    rows.push(rowHtml("Domain", identity.domain || emailPosture.domain || "n/a"));
    rows.push(rowHtml("Breaches", breach.ok ? String(breachSummary(breach).documented.length) : "n/a"));
    rows.push(rowHtml("Risk", postureScore(emailPosture)));
  } else {
    rows.push(rowHtml("Note", emailPosture.note || emailPosture.error || "Add an email to enable this check."));
  }
  byId("httpResults").innerHTML = rows.join("");
}

function renderPersonContextPanel(domainPosture, publicLinks) {
  const rows = [];
  rows.push(rowHtml("Domain posture", domainPosture.ok ? badgeHtml("Collected") : badgeHtml("Gap", "warn")));
  if (domainPosture.ok) {
    rows.push(rowHtml("Domain risk", postureScore(domainPosture)));
    rows.push(rowHtml("HTTPS", observedBadge(domainPosture.modules?.http,domainPosture.modules?.http?.checks?.has_https,"","Confirmed")));
  }
  rows.push(rowHtml("Public links", String(publicLinks.links_provided || 0)));
  rows.push(rowHtml("Link list", formatList(publicLinks.links)));
  rows.push(rowHtml("Note", publicLinks.note || domainPosture.note || domainPosture.error || "n/a"));
  byId("rdapResults").innerHTML = rows.join("");
}

function renderCompanyProfilePanel(company, profile) {
  const rows = [];
  if (!profile.ok) {
    rows.push(rowHtml("Status", badgeHtml("Failed", "fail")));
    rows.push(rowHtml("Error", profile.error || "Company profile module did not return data."));
  } else {
    rows.push(rowHtml("Company", profile.company_name || company));
    rows.push(rowHtml("Domain", profile.domain || "Not provided"));
    rows.push(rowHtml("VAT / P.IVA", profile.vat_number || "Not provided"));
    rows.push(rowHtml("Legal suffix", profile.has_legal_suffix ? badgeHtml("Detected") : badgeHtml("Not detected", "warn")));
    rows.push(rowHtml("Suffixes", formatList(profile.legal_suffixes_detected)));
  }
  byId("dnsResults").innerHTML = rows.join("");
}

function renderCompanyDomainPanel(domainPosture) {
  const rows = [];
  if (!domainPosture.ok) {
    rows.push(rowHtml("Status", badgeHtml("Gap", "warn")));
    rows.push(rowHtml("Error", domainPosture.error || "Official domain was not provided."));
  } else {
    const modules = domainPosture.modules || {};
    const http = modules.http || {};
    const dns = modules.dns || {};
    rows.push(rowHtml("Domain risk", postureScore(domainPosture)));
    rows.push(rowHtml("A records", dnsListValue(dns,"a",formatList)));
    rows.push(rowHtml("HTTPS", observedBadge(http,http.checks?.has_https,"","Confirmed")));
    rows.push(rowHtml("HSTS", observedBadge(http,http.checks?.has_hsts,"","Present")));
    rows.push(rowHtml("DMARC", observedBadge(dns,dns.dmarc?.length,"dmarc","Present")));
  }
  byId("httpResults").innerHTML = rows.join("");
}

function renderCompanyCompliancePanel(registry, sanctions, vatVies = {}) {
  const rows = [];
  rows.push(rowHtml("VIES VAT", vatVies.vat_provided ? (vatVies.ok ? (vatVies.valid ? badgeHtml("Valid") : badgeHtml("Invalid", "fail")) : badgeHtml("Unavailable", "warn")) : badgeHtml("Not provided", "warn")));
  if (vatVies.vat_provided) {
    rows.push(rowHtml("VAT number", vatVies.vat_number || "n/a"));
    rows.push(rowHtml("VIES name", vatVies.name || "n/a"));
    rows.push(rowHtml("Request date", vatVies.request_date || "n/a"));
  }
  rows.push(rowHtml("Registry", registry.configured ? (registry.ok ? badgeHtml("Matched") : badgeHtml("Not verified", "warn")) : badgeHtml("Not configured", "warn")));
  rows.push(rowHtml("Provider", registry.provider || "n/a"));
  if (registry.configured) {
    rows.push(rowHtml("Matches", String(registry.match_count ?? 0)));
    rows.push(rowHtml("Best match", registry.best_match?.name || "n/a"));
    rows.push(rowHtml("Jurisdiction", registry.best_match?.jurisdiction_code || "n/a"));
    rows.push(rowHtml("Status", registry.best_match?.current_status || "n/a"));
  }
  rows.push(rowHtml("Sanctions", sanctions.configured ? badgeHtml("Configured") : badgeHtml("Not offered", "warn")));
  rows.push(rowHtml("Registry note", registry.note || registry.error || "n/a"));
  rows.push(rowHtml("Sanctions note", sanctions.note || sanctions.error || "n/a"));
  byId("rdapResults").innerHTML = rows.join("");
}

function renderIdentityPanel(identity) {
  const rows = [];
  if (!identity.ok) {
    rows.push(rowHtml("Status", badgeHtml("Failed", "fail")));
    rows.push(rowHtml("Error", identity.error || "Identity module did not return data."));
  } else {
    rows.push(rowHtml("Email", identity.email || "n/a"));
    rows.push(rowHtml("Domain", identity.domain || "n/a"));
    rows.push(rowHtml("Role mailbox", identity.is_role_account ? badgeHtml("Yes", "warn") : badgeHtml("No")));
    rows.push(rowHtml("Disposable", identity.is_disposable_domain ? badgeHtml("Detected", "fail") : badgeHtml("No")));
    rows.push(rowHtml("Plus tag", identity.has_plus_tag ? badgeHtml("Present", "warn") : badgeHtml("No")));
  }
  byId("dnsResults").innerHTML = rows.join("");
}

function renderMailDnsPanel(mailDns) {
  const rows = [];
  if (!mailDns.ok) {
    rows.push(rowHtml("Status", badgeHtml("Failed", "fail")));
    rows.push(rowHtml("Error", mailDns.error || "Mail DNS module did not return data."));
  } else {
    rows.push(rowHtml("MX", formatList(mailDns.mx)));
    rows.push(rowHtml("A", formatList(mailDns.a)));
    rows.push(rowHtml("SPF", observedBadge(mailDns,mailDns.spf?.length,"spf","Present")));
    rows.push(rowHtml("DMARC", observedBadge(mailDns,mailDns.dmarc?.length,"dmarc","Present")));
  }
  byId("httpResults").innerHTML = rows.join("");
}

function renderEmailDomainPanel(email, domainHttp) {
  const rows = [];
  if (!domainHttp.ok) {
    rows.push(rowHtml("Status", badgeHtml("Gap", "warn")));
    rows.push(rowHtml("Email", email));
    rows.push(rowHtml("Error", domainHttp.error || "Domain HTTPS module did not return data."));
  } else {
    rows.push(rowHtml("Code", domainHttp.status_code ?? "n/a"));
    rows.push(rowHtml("Final URL", domainHttp.final_url || "n/a"));
    rows.push(rowHtml("HTTPS", observedBadge(domainHttp,domainHttp.has_https,"","Confirmed")));
    rows.push(rowHtml("HSTS", observedBadge(domainHttp,domainHttp.security_headers?.hsts,"","Present")));
    rows.push(rowHtml("CSP", observedBadge(domainHttp,domainHttp.security_headers?.content_security_policy,"","Present")));
    if (domainHttp.security_headers?.server) rows.push(rowHtml("Server", domainHttp.security_headers.server));
  }
  byId("rdapResults").innerHTML = rows.join("");
}

function renderBreachExposurePanel(email, breachExposure) {
  const rows = [];
  if (!breachExposure.configured) {
    rows.push(rowHtml("Status", badgeHtml("Not configured", "warn")));
    rows.push(rowHtml("Provider", "Orvex Breach Intelligence"));
    rows.push(rowHtml("Note", "Configure the breach intelligence provider in the backend .env to enable exposure checks."));
  } else if (!breachExposure.ok) {
    rows.push(rowHtml("Status", badgeHtml("Failed", "fail")));
    rows.push(rowHtml("Provider", "Orvex Breach Intelligence"));
    rows.push(rowHtml("Error", breachExposure.error || "Breach intelligence module did not return data."));
  } else {
    const { records, documented, unverified, title, classes } = breachSummary(breachExposure);
    rows.push(rowHtml("Email", email));
    rows.push(rowHtml("Breaches", documented.length ? badgeHtml(String(documented.length), "fail") : badgeHtml("0")));
    if (unverified) rows.push(rowHtml("Unverified", String(unverified)));
    rows.push(rowHtml("Top records", records.length ? htmlLines([...documented, ...records.filter(item => !documented.includes(item))].slice(0,5).map(title)) : "No breach records returned"));
    rows.push(rowHtml("Data classes", formatList(classes.slice(0, 10))));
  }
  byId("rdapResults").innerHTML = rows.join("");
}

function dnsListValue(dns,key,format) {
  if (!dns?.ok || dns.record_errors?.[key] || (dns.partial && !dns.record_status?.[key])) {
    return fusionText("Non verificato","Not verified");
  }
  return dns[key]?.length ? format(dns[key]) : fusionText("Non rilevato","Not detected");
}

function dnsScope(dns) {
  if (!dns.host || !dns.policy_domain) return [];
  return [
    [fusionText("Host · A","Host · A"),dns.host],
    [fusionText("Dominio · MX, NS, SPF, DMARC","Domain · MX, NS, SPF, DMARC"),dns.policy_domain]
  ];
}

function renderDnsPanel(dns) {
  const rows = dnsScope(dns).map(pair=>rowHtml(...pair));
  if (!dns.ok) {
    rows.push(rowHtml("Status", badgeHtml("Failed", "fail")));
    rows.push(rowHtml("Error", dns.error || "DNS module did not return data."));
  } else {
    rows.push(rowHtml("A", dnsListValue(dns,"a",formatList)));
    rows.push(rowHtml("MX", dnsListValue(dns,"mx",formatList)));
    rows.push(rowHtml("NS", dnsListValue(dns,"ns",formatList)));
    rows.push(rowHtml("SPF", observedBadge(dns,dns.spf?.length,"spf","Present")));
    rows.push(rowHtml("DMARC", observedBadge(dns,dns.dmarc?.length,"dmarc","Present")));
  }
  byId("dnsResults").innerHTML = rows.join("");
}

function renderHttpPanel(http) {
  const checks = http.checks || {};
  const https = http.https || {};
  const headers = http.security_headers || {};
  const page = http.page_metadata || {};
  const rows = [];
  if (!http.ok) {
    rows.push(rowHtml("Status", badgeHtml("Failed", "fail")));
    rows.push(rowHtml("Error", http.error || "HTTP module did not return data."));
  } else {
    rows.push(rowHtml("Code", https.status_code ?? http.http?.status_code ?? "n/a"));
    rows.push(rowHtml("Final URL", https.final_url || http.http?.final_url || "n/a"));
    rows.push(rowHtml("HTTPS", observedBadge(http,checks.has_https,"","Confirmed")));
    rows.push(rowHtml("HSTS", observedBadge(http,checks.has_hsts,"","Present")));
    rows.push(rowHtml("CSP", observedBadge(http,checks.has_content_security_policy,"","Present")));
    rows.push(rowHtml("X-Frame", observedBadge(http,checks.has_x_frame_options,"","Present")));
    rows.push(rowHtml("X-Content", observedBadge(http,checks.has_x_content_type_options,"","Present")));
    if (headers.server) rows.push(rowHtml("Server", headers.server));
    rows.push(rowHtml("HTML lang", page.html_language || badgeHtml("Not declared", "warn")));
    if (page.title) rows.push(rowHtml("Page title", page.title));
    if (page.meta_generator) rows.push(rowHtml("Generator", page.meta_generator));
    if (page.ok) {
      rows.push(rowHtml("CSS / JS", `${page.stylesheet_count ?? 0} CSS · ${page.script_count ?? 0} JS`));
    }
  }
  byId("httpResults").innerHTML = rows.join("");
}

function renderRdapPanel(domain, rdap) {
  const rows = [rowHtml(fusionText("Dominio interrogato","Queried domain"),rdap.query_domain || domain)];
  if (!rdap.ok) {
    rows.push(rowHtml("Status", badgeHtml("Provider gap", "warn")));
    rows.push(rowHtml("Interpretation", "Registry data was not returned by the RDAP provider. This is a collection gap, not a negative finding."));
    rows.push(rowHtml("Next action", "Verify registration details through registrar WHOIS or national registry sources when needed."));
    if (rdap.error) rows.push(rowHtml("Provider note", rdap.error));
  } else {
    rows.push(rowHtml("Registrar", rdap.registrar || "n/a"));
    rows.push(rowHtml("Created", rdap.creation_date || "n/a"));
    rows.push(rowHtml("Expires", rdap.expiration_date || "n/a"));
    rows.push(rowHtml("Age days", rdap.domain_age_days ?? "n/a"));
    rows.push(rowHtml("Status", formatList(rdap.status)));
    rows.push(rowHtml("Nameservers", formatList(rdap.nameservers)));
  }
  byId("rdapResults").innerHTML = rows.join("");
}

// Only our own notes are translated: names, titles and records keep the wording of their source.
const NOTE_ROWS = new Set(["error", "note", "coverage", "interpretation", "next action", "provider note", "registry note", "sanctions note"]);
function noteValue(label, value) {
  return NOTE_ROWS.has(label.toLowerCase()) || ["Not provided", "No breach records returned", "Wallet risk feed"].includes(value) ? uiText(value) : value;
}
function rowHtml(label, value) {
  const content = trustedFragments.get(value) ?? escapeHtml(String(noteValue(label, value) ?? ""));
  return `<div class="osint-row"><span>${escapeHtml(uiText(label))}</span><strong>${content}</strong></div>`;
}

function badgeHtml(label, tone = "") {
  const fragment = {};
  trustedFragments.set(fragment, `<span class="badge ${escapeHtml(tone)}">${escapeHtml(uiText(label))}</span>`);
  return fragment;
}

function formatList(values) {
  if (!Array.isArray(values) || values.length === 0) return "n/a";
  return values.slice(0, 8).join(", ");
}

function pdfExportButtons() {
  return ["exportReportSearch"]
    .map((id) => byId(id))
    .filter(Boolean);
}

function setupPdfExportButtons() {
  pdfExportButtons().forEach((button) => {
    button.addEventListener("click", exportProfessionalPdf);
  });
  updatePdfExportButtons(Boolean(state.lastAnalysis));
}

function updatePdfExportButtons(hasReport = Boolean(state.lastAnalysis), pulse = false) {
  pdfExportButtons().forEach((button) => {
    button.disabled = !hasReport;
    if (button.id === "exportReportSearch") {
      button.hidden = !hasReport;
      button.classList.toggle("is-ready", Boolean(hasReport && pulse));
      if (hasReport && pulse) {
        window.setTimeout(() => button.classList.remove("is-ready"), 3000);
      }
    }
  });
}

function exportProfessionalPdf() {
  const report = state.lastAnalysis;
  if (!report) {
    updatePdfExportButtons(false);
    showToast("No report available to export. Run one analysis first.", "error");
    return;
  }

  const html = buildReportHtml(report);
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    window.open(url, "_blank", "noopener,noreferrer");
    setTimeout(() => URL.revokeObjectURL(url), 120000);
    showToast(currentLanguage === "it" ? "Condividi → Stampa" : "Share → Print");
    return;
  }
  document.getElementById("fusionPrintFrame")?.remove();
  const frame = document.createElement("iframe");
  frame.id = "fusionPrintFrame";
  frame.className = "print-frame";
  frame.setAttribute("sandbox", "allow-same-origin allow-modals");
  frame.title = "Report PDF";
  frame.onload = () => { frame.contentWindow.focus(); frame.contentWindow.print(); };
  frame.srcdoc = html;
  document.body.append(frame);
}


function limitationsHtml(osint,lang) {
  const limits=osint.coverage?.limitations || [];
  if (!limits.length) return "";
  return '<section><h2>'+ (lang==="it"?"Limitazioni investigative":"Investigative limitations") +
    '</h2><ul>'+limits.map(item=>'<li>'+escapeHtml(String(item[lang] || item.en || item.code).replace(/conformita\b/, "conformità"))+'</li>').join("")+'</ul></section>';
}

function buildReportHtml(report) {
  const osint = report.osintData || {};
  const modules = osint.modules || {};
  const dns = modules.dns || {};
  const http = modules.http || {};
  const rdap = modules.rdap || {};
  if (osint.coverage?.complete!==true) report={...report,riskScore:null};
  const pdfLang = currentLanguage === "it" ? "it" : "en";
  const pdfText = getPdfText(pdfLang);
  const reportType = (report.entityType || osint.entity_type || "").toLowerCase();
  const isEmailReport = reportType === "email";
  const isCompanyReport = reportType === "company";
  const isWalletReport = reportType === "wallet";
  const isPersonReport = reportType === "person";
  const findings = osint.risk?.findings || [];
  const customerFindings = report.customerFindings?.length ? report.customerFindings : buildCustomerFindings(reportType || "domain", modules, findings);
  const recommendations = report.recommendations?.length ? report.recommendations : buildRecommendations(report, modules, findings);
  const riskLevel = osint.risk?.risk_level || riskLabel(report.riskScore);
  const reportTitle = isEmailReport
    ? pdfText.emailReport
    : isCompanyReport
    ? pdfText.companyReport
    : isWalletReport
    ? pdfText.walletReport
    : isPersonReport
    ? pdfText.personReport
    : pdfText.domainReport;
  const generatedAt = new Date(report.generatedAt).toLocaleString();
  const sourceCount = Array.isArray(osint.sources_cited) ? osint.sources_cited.length : 0;
  const sourceConfidence = osint.coverage ? `${osint.coverage.collected} / ${osint.coverage.applicable}` : pdfText.limited;
  const classification = pdfText.classification;
  const reportPurpose = isEmailReport
    ? pdfText.emailPurpose
    : isCompanyReport
    ? pdfText.companyPurpose
    : isWalletReport
    ? pdfText.walletPurpose
    : isPersonReport
    ? pdfText.personPurpose
    : pdfText.domainPurpose;
  const productUrl = "https://orvexintelligence.com/osint-fusion";
  const officialUrl = "https://orvexintelligence.com";
  const contactEmail = "contact@orvexintelligence.com";

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
    <title>Orvex Intelligence Report - ${escapeHtml(report.entityValue)}</title>
    <style>
      @page { size: A4; margin: 14mm 10mm; @bottom-right { content: counter(page) " / " counter(pages); font: 9pt Arial; } }
      * { box-sizing: border-box; }
      html {
        margin: 0;
        padding: 0;
        background: #ffffff;
      }
      body {
        margin: 0;
        padding: 0;
        background: #ffffff;
        color: #c8d8e8;
        font-family: Inter, Arial, sans-serif;
        line-height: 1.38;
      }
      .report {
        width: 100%;
        max-width: none;
        margin: 0 auto;
        background: #080c14;
      }
      .masthead {
        position: relative;
        overflow: hidden;
        border: 1px solid #1e2d42;
        background:
          linear-gradient(135deg, rgba(42, 127, 255, 0.18), transparent 38%),
          linear-gradient(180deg, #101828, #080c14);
        border-radius: 12px;
        padding: 18px;
        margin-bottom: 12px;
        display: flex;
        justify-content: space-between;
        gap: 18px;
        break-inside: avoid;
      }
      .masthead::after {
        content: none;
      }
      .masthead > * { position: relative; z-index: 1; }
      .brand {
        font-family: "Courier New", monospace;
        color: #2a7fff;
        font-weight: 800;
        letter-spacing: 0.08em;
        font-size: 13px;
        text-transform: uppercase;
      }
      .classification {
        display: inline-block;
        margin-top: 12px;
        border: 1px solid rgba(239,140,0,0.45);
        color: #ffc266;
        background: rgba(239,140,0,0.12);
        border-radius: 6px;
        padding: 6px 10px;
        font-family: "Courier New", monospace;
        font-size: 11px;
        font-weight: 700;
      }
      h1, h2, h3 {
        margin: 0;
        color: #c8d8e8;
      }
      h1 {
        font-family: "Courier New", monospace;
        font-size: 28px;
        line-height: 1.05;
        margin-top: 8px;
        text-transform: uppercase;
      }
      h2 {
        font-family: "Courier New", monospace;
        font-size: 16px;
        margin-bottom: 10px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .meta {
        text-align: right;
        font-family: "Courier New", monospace;
        font-size: 11px;
        color: #90a7bf;
      }
      .product-line {
        margin-top: 12px;
        color: #7a92aa;
        max-width: 520px;
      }
      .product-link {
        color: #00b8d9;
        font-family: "Courier New", monospace;
        font-size: 12px;
        margin-top: 12px;
      }
      .summary-grid {
        display: grid;
        grid-template-columns: 180px 1fr;
        gap: 12px;
        margin-bottom: 12px;
        break-inside: avoid;
      }
      .control-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        margin: 12px 0;
        break-inside: avoid;
      }
      .control-card {
        border: 1px solid rgba(42,127,255,0.24);
        background: rgba(16,24,40,0.62);
        border-radius: 8px;
        padding: 9px;
      }
      .control-card span {
        display: block;
        color: #90a7bf;
        font-family: "Courier New", monospace;
        font-size: 10px;
        text-transform: uppercase;
        margin-bottom: 5px;
      }
      .control-card strong {
        color: #c8d8e8;
        font-family: "Courier New", monospace;
        font-size: 13px;
      }
      .risk-box {
        border: 1px solid rgba(42,127,255,0.32);
        border-radius: 8px;
        padding: 12px;
        background: rgba(16,24,40,0.82);
      }
      .risk-score {
        font-family: "Courier New", monospace;
        font-size: 40px;
        font-weight: 800;
        color: ${report.riskScore >= 80 ? "#e53935" : report.riskScore >= 60 ? "#ef8c00" : "#2a7fff"};
      }
      .risk-label {
        font-family: "Courier New", monospace;
        color: #90a7bf;
        text-transform: uppercase;
        font-size: 12px;
      }
      .risk-meter {
        position: relative;
        height: 9px;
        margin-top: 10px;
        overflow: hidden;
        border: 1px solid rgba(42,127,255,0.3);
        border-radius: 999px;
        background: #050a12;
      }
      .risk-meter i {
        display: block;
        width: ${Math.max(2, Math.min(100, Number(report.riskScore) || 0))}%;
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(90deg, #2a7fff, #00b8d9, #ef8c00);
        box-shadow: 0 0 16px rgba(0,184,217,0.45);
      }
      .memo {
        border: 1px solid rgba(42,127,255,0.32);
        border-radius: 8px;
        padding: 12px;
        background: rgba(16,24,40,0.72);
      }
      .memo p { margin-bottom: 0; }
      .disclaimer {
        border-color: rgba(239,140,0,0.34);
        background: rgba(239,140,0,0.08);
      }
      .disclaimer p {
        margin: 0;
        color: #d7c4a7;
        font-size: 12px;
      }
      .section {
        break-inside: auto;
        page-break-inside: auto;
        border: 1px solid rgba(42,127,255,0.24);
        background: rgba(16,24,40,0.58);
        border-radius: 10px;
        padding: 12px;
        margin-top: 10px;
      }
      .section + .section {
        padding-top: 12px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
      }
      th, td {
        text-align: left;
        vertical-align: top;
        border-bottom: 1px solid rgba(122,146,170,0.22);
        padding: 6px 6px;
        word-break: break-word;
      }
      th {
        width: 150px;
        color: #90a7bf;
        font-family: "Courier New", monospace;
        text-transform: uppercase;
        font-size: 11px;
      }
      .badge {
        display: inline-block;
        border-radius: 999px;
        padding: 3px 8px;
        background: rgba(42,127,255,0.18);
        color: #2a7fff;
        font-family: "Courier New", monospace;
        font-size: 11px;
      }
      .badge.warn { background: rgba(239,140,0,0.18); color: #ef8c00; }
      .badge.fail { background: rgba(229,57,53,0.18); color: #ff8a8a; }
      .findings {
        margin: 0;
        padding-left: 18px;
      }
      .recommendations {
        display: grid;
        gap: 8px;
        margin: 0;
        padding-left: 18px;
      }
      .split-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .mini-card {
        border: 1px solid rgba(42,127,255,0.22);
        background: rgba(8,12,20,0.52);
        border-radius: 8px;
        padding: 10px;
        min-height: 80px;
      }
      .mini-card span {
        display: block;
        color: #90a7bf;
        font-family: "Courier New", monospace;
        font-size: 10px;
        text-transform: uppercase;
        margin-bottom: 5px;
      }
      .mini-card strong {
        color: #c8d8e8;
        font-family: "Courier New", monospace;
        font-size: 13px;
      }
      .mini-card p {
        margin: 6px 0 0;
        color: #90a7bf;
        font-size: 11px;
      }
      .source-matrix {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
      }
      .source-tile {
        border: 1px solid rgba(42,127,255,0.24);
        background: linear-gradient(180deg, rgba(42,127,255,0.09), rgba(8,12,20,0.56));
        border-radius: 8px;
        padding: 9px;
      }
      .source-tile span,
      .source-tile strong {
        display: block;
        font-family: "Courier New", monospace;
      }
      .source-tile span {
        color: #90a7bf;
        font-size: 10px;
        text-transform: uppercase;
      }
      .source-tile strong {
        margin-top: 5px;
        color: #00b8d9;
        font-size: 12px;
      }
      .qr-card {
        display: grid;
        grid-template-columns: minmax(0,1fr);
        overflow-wrap: anywhere;
        break-inside: avoid;
        gap: 16px;
        align-items: center;
        border: 1px solid rgba(42,127,255,0.28);
        background: rgba(8,12,20,0.72);
        border-radius: 10px;
        padding: 14px;
        margin-top: 16px;
      }
      .qr-card img {
        width: 132px;
        height: 132px;
        background: #ffffff;
        border-radius: 8px;
      }
      .qr-card strong {
        display: block;
        color: #00b8d9;
        font-family: "Courier New", monospace;
        margin-bottom: 6px;
      }
      .appendix {
        white-space: normal;
        word-break: break-word;
        font-size: 12px;
        background: rgba(8,12,20,0.75);
        border: 1px solid rgba(42,127,255,0.22);
        border-radius: 8px;
        padding: 12px;
      }
      .footer {
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid rgba(42,127,255,0.28);
        font-family: "Courier New", monospace;
        color: #90a7bf;
        font-size: 10px;
        break-inside: avoid;
      }
      a { color: #00b8d9; text-decoration: none; }
      .report { overflow-wrap: anywhere; }
      @media screen and (max-width: 600px) {
        .masthead { display: block; }
        .report :is(.grid,.control-grid,.coverage-grid) { grid-template-columns: 1fr; }
      }
      @media print {
        .report, .report * { background: white !important; color: #172534 !important; text-shadow: none !important; box-shadow: none !important; }
        .report h2 { break-after: avoid; }
        .report tr, .report li, .report .intel-item, .report .footer { break-inside: avoid; }
        .report p { orphans: 3; widows: 3; }
        .report .qr-card > div { min-width: 0; width: 100%; }
        .report a { color: #164b68 !important; }
        html, body {
          width: auto;
          min-height: 0;
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }
        .masthead::after {
          content: none !important;
          display: none !important;
        }
        .report > *:last-child {
          margin-bottom: 0 !important;
        }
      }
    </style>
  </head>
  <body>
    <main class="report">
      <header class="masthead">
        <div>
          <div class="brand">ORVEX / INTEL</div>
          <h1>OSINT Fusion<br>${escapeHtml(reportTitle)}</h1>
          <div class="product-line">${escapeHtml(pdfText.productLine(reportPurpose))}</div>
          <div class="classification">${escapeHtml(classification)}</div>
          <div class="product-link">${escapeHtml(productUrl)}</div>
        </div>
        <div class="meta">
          <div>${escapeHtml(pdfText.entity)}: ${escapeHtml(report.entityValue)}</div>
          <div>${escapeHtml(pdfText.entityType)}: ${escapeHtml(report.entityType || osint.entity_type || "domain")}</div>
          <div>${escapeHtml(pdfText.osintDomain)}: ${escapeHtml(report.osintDomain)}</div>
          <div>${escapeHtml(pdfText.generated)}: ${escapeHtml(generatedAt)}</div>
          <div>CASE ID: ${escapeHtml(report.caseId || "local / not persisted")}</div>
          <div>REPORT ID: ${escapeHtml(report.reportId || "local / not persisted")}</div>
          <div>${escapeHtml(pdfText.source)}: ${escapeHtml(officialUrl)}</div>
        </div>
      </header>

      <section class="control-grid">
        <div class="control-card"><span>${escapeHtml(pdfText.reportClass)}</span><strong>${escapeHtml(reportTitle)}</strong></div>
        <div class="control-card"><span>${escapeHtml(pdfText.sourceConfidence)}</span><strong>${escapeHtml(sourceConfidence)}</strong></div>
        <div class="control-card"><span>${escapeHtml(pdfText.sourcesCited)}</span><strong>${sourceCount}</strong></div>
        <div class="control-card"><span>${escapeHtml(pdfText.reviewStatus)}</span><strong>${escapeHtml(pdfText.humanReview)}</strong></div>
      </section>

      <section class="summary-grid">
        <div class="risk-box">
          <div class="risk-label">${escapeHtml(pdfText.riskScore)}</div>
          <div class="risk-score">${Number.isInteger(report.riskScore) ? report.riskScore : "n/a"}</div>
          <div class="risk-label">${Number.isInteger(report.riskScore) && osint.coverage?.complete ? escapeHtml(localizeRiskLevel(riskLevel, pdfLang)) : (pdfLang === "it" ? "Valutazione incompleta" : "Incomplete assessment")}</div>
          ${Number.isInteger(report.riskScore) && osint.coverage?.complete ? '<div class="risk-meter"><i></i></div>' : ''}
        </div>
        <div class="memo">
          <h2>${escapeHtml(pdfText.executiveBriefing)}${osint.briefing_source==="local"?(currentLanguage==="it"?" · Locale":" · Local"):""}</h2>
          <p>${escapeHtml(report.summary)}</p>
        </div>
      </section>

      <section class="section">
        <h2>${escapeHtml(pdfText.collectionCoverage)}</h2>
        ${buildSourceMatrixHtml(osint, modules, pdfText)}
      </section>

      <section class="section">
        <h2>${escapeHtml(pdfText.deterministicFindings)}</h2>
        ${customerFindings.length ? `<ul class="findings">${customerFindings.map((item) => `<li>${escapeHtml(localizePdfSentence(item, pdfLang))}</li>`).join("")}</ul>` : `<p>${escapeHtml(pdfText.noFindings)}</p>`}
      </section>

      <section class="section">
        <h2>${escapeHtml(pdfText.recommendedActions)}</h2>
        <ul class="recommendations">
          ${recommendations.map((item) => `<li>${escapeHtml(localizePdfSentence(item, pdfLang))}</li>`).join("")}
        </ul>
      </section>

      <section class="section disclaimer">
        <h2>${escapeHtml(pdfText.reportDisclaimer)}</h2>
        <p>${escapeHtml(pdfText.disclaimer)}</p>
      </section>

      ${intelView.print(osint)}
      ${limitationsHtml(osint,pdfLang)}
      ${buildEvidenceSections(report, modules, pdfText)}

      <section class="section">
        <h2>${escapeHtml(pdfText.technicalAppendix)}</h2>
        <div class="appendix">${buildTechnicalAppendixHtml(osint, modules, pdfText)}</div>
      </section>

      <section class="section">
        <h2>Orvex OSINT Fusion</h2>
        <div class="qr-card">
          <div>
            <a href="${productUrl}">${escapeHtml(productUrl)}</a>
            <p>${escapeHtml(pdfText.generatedBy(contactEmail))}</p>
          </div>
        </div>
      </section>

      <footer class="footer">
        ${escapeHtml(pdfText.footer(productUrl, officialUrl, contactEmail))}
      </footer>
    </main>
  </body>
</html>`;
}

function reportTable(rows) {
  return `<table>${rows
    .map(([label, value]) => `<tr><th>${escapeHtml(uiText(label))}</th><td>${trustedFragments.get(value) ?? escapeHtml(String(noteValue(label, value) ?? "n/a"))}</td></tr>`)
    .join("")}</table>`;
}

function getPdfText(lang = "en") {
  if (lang === "it") {
    return {
      domainReport: "Report rischio dominio",
      emailReport: "Report rischio email",
      companyReport: "Report due diligence aziendale",
      walletReport: "Report rischio wallet",
      personReport: "Report revisione identità",
      high: "Alta",
      medium: "Media",
      limited: "Limitata",
      classification: "OSINT LECITO / REVISIONE CLIENTE",
      domainPurpose: "Due diligence dominio",
      emailPurpose: "Analisi identità email ed esposizione a violazioni",
      companyPurpose: "Due diligence rischio azienda/fornitore",
      walletPurpose: "Revisione wallet ed esposizione blockchain",
      personPurpose: "Revisione identità da contesto fornito dall'utente",
      productLine: (purpose) => `Software di cyber intelligence e consulenza enterprise security. ${purpose} generata da Orvex OSINT Fusion.`,
      entity: "ENTITÀ",
      entityType: "TIPO ENTITÀ",
      osintDomain: "DOMINIO OSINT",
      generated: "GENERATO",
      source: "FONTE",
      reportClass: "Classe report",
      sourceConfidence: "Copertura dei controlli",
      sourcesCited: "Fonti citate",
      reviewStatus: "Stato revisione",
      humanReview: "Revisione umana richiesta",
      riskScore: "Punteggio rischio",
      executiveBriefing: "Briefing esecutivo",
      collectionCoverage: "Copertura raccolta",
      deterministicFindings: "Riscontri delle regole",
      recommendedActions: "Azioni consigliate",
      reportDisclaimer: "Disclaimer report",
      disclaimer: "Questo report è un briefing analitico OSINT generato da fonti pubbliche e segnali di provider configurati. Non è prova legale, output investigativo privato, sorveglianza, credit scoring, screening lavorativo o decisione compliance automatizzata. Azioni operative, legali, HR, creditizie, di sicurezza e compliance richiedono revisione umana, verifica delle fonti e giudizio professionale.",
      technicalAppendix: "Appendice tecnica",
      noFindings: "Nessun riscontro restituito dalle regole.",
      scanAccess: "Scansiona per accedere a Orvex OSINT Fusion",
      generatedBy: (email) => `Generato da Orvex Intelligence. Per consulenza enterprise security, incident response e servizi di cyber intelligence, contatta ${email}.`,
      footer: (productUrl, officialUrl, email) => `Generato da Orvex OSINT Fusion - ${productUrl} - ${officialUrl} - ${email} - Report OSINT lecito da fonti pubbliche.`,
      modules: "Moduli",
      sources: "Fonti",
      collected: "Raccolto",
      noModuleList: "Nessuna lista moduli restituita",
      noCitations: "Nessuna citazione restituita",
      timestampNote: "Timestamp dalla pipeline di raccolta OSINT",
      dnsMail: "DNS / Mail",
      httpSecurity: "Sicurezza HTTP",
      registryCompliance: "Registro / Compliance",
      collectedStatus: "Raccolto",
      gapStatus: "Dato mancante",
      partialCollected: "Parziale / raccolto",
      dnsNoteOk: "Evidenze disponibili su risoluzione e autenticazione mail.",
      dnsNoteGap: "Nessuna evidenza DNS/mail restituita.",
      httpNoteOk: "Postura trasporto e header web disponibile.",
      httpNoteGap: "Nessuna evidenza sicurezza HTTP restituita.",
      registryNoteOk: "Copertura registry, RDAP, VAT o compliance presente.",
      registryNoteGap: "Nessuna copertura registry/compliance restituita.",
      modulesExecuted: "Moduli eseguiti",
      rawEvidence: "Evidenza raw",
      rawEvidenceNote: "Conservata nel record caso dell'applicazione/database. Il PDF cliente sintetizza l'evidenza raw per evitare pagine di stampa sovradimensionate.",
      identityShield: "Identity Shield",
      mailDnsPosture: "Postura DNS mail",
      breachExposure: "Esposizione a violazioni",
      domainHttpsPosture: "Postura HTTPS dominio",
      companyProfile: "Profilo azienda",
      domainPosture: "Postura dominio",
      complianceCoverage: "Copertura compliance",
      walletProfile: "Profilo wallet",
      onchainAccount: "Account on-chain",
      riskCoverage: "Copertura rischio",
      identityReview: "Revisione identità",
      emailDomainContext: "Contesto email/dominio",
      dnsIntelligence: "Intelligence DNS",
      httpsSecurity: "Sicurezza HTTP/S",
      rdapRegistry: "Registro RDAP"
    };
  }
  return {
    domainReport: "Domain Risk Report",
    emailReport: "Email Risk Report",
    companyReport: "Company Due Diligence Report",
    walletReport: "Wallet Risk Report",
    personReport: "Identity Review Report",
    high: "High",
    medium: "Medium",
    limited: "Limited",
    classification: "LAWFUL OSINT / CLIENT REVIEW",
    domainPurpose: "Domain due-diligence",
    emailPurpose: "Email identity and breach exposure analysis",
    companyPurpose: "Company/vendor risk due diligence",
    walletPurpose: "Wallet and blockchain exposure review",
    personPurpose: "User-provided identity context review",
    productLine: (purpose) => `Cyber Intelligence Software & Enterprise Security Consulting. ${purpose} generated by Orvex OSINT Fusion.`,
    entity: "ENTITY",
    entityType: "ENTITY TYPE",
    osintDomain: "OSINT DOMAIN",
    generated: "GENERATED",
    source: "SOURCE",
    reportClass: "Report Class",
    sourceConfidence: "Check coverage",
    sourcesCited: "Sources Cited",
    reviewStatus: "Review Status",
    humanReview: "Human Review Required",
    riskScore: "Risk score",
    executiveBriefing: "Executive Briefing",
    collectionCoverage: "Collection Coverage",
    deterministicFindings: "Deterministic Findings",
    recommendedActions: "Recommended Actions",
    reportDisclaimer: "Report Disclaimer",
    disclaimer: "This report is an analytical OSINT briefing generated from public-source and configured third-party signals. It is not legal proof, private investigation output, surveillance, credit scoring, employment screening, or an automated compliance decision. Operational, legal, HR, credit, security, and compliance actions require human review, source verification, and professional judgment.",
    technicalAppendix: "Technical Appendix",
    noFindings: "No deterministic findings returned.",
    scanAccess: "Scan to access Orvex OSINT Fusion",
    generatedBy: (email) => `Generated by Orvex Intelligence. For enterprise security consulting, incident response, and cyber intelligence services, contact ${email}.`,
    footer: (productUrl, officialUrl, email) => `Generated by Orvex OSINT Fusion - ${productUrl} - ${officialUrl} - ${email} - Lawful public-source intelligence report.`,
    modules: "Modules",
    sources: "Sources",
    collected: "Collected",
    noModuleList: "No module list returned",
    noCitations: "No citations returned",
    timestampNote: "Timestamp from OSINT collection pipeline",
    dnsMail: "DNS / Mail",
    httpSecurity: "HTTP Security",
    registryCompliance: "Registry / Compliance",
    collectedStatus: "Collected",
    gapStatus: "Gap",
    partialCollected: "Partial / Collected",
    dnsNoteOk: "Resolution and mail-authentication evidence available.",
    dnsNoteGap: "No DNS/mail posture evidence returned.",
    httpNoteOk: "Transport and web-header posture available.",
    httpNoteGap: "No HTTP security evidence returned.",
    registryNoteOk: "Registry, RDAP, VAT, or compliance coverage present.",
    registryNoteGap: "No registry/compliance coverage returned.",
    modulesExecuted: "Modules Executed",
    rawEvidence: "Raw Evidence",
    rawEvidenceNote: "Retained in the application/database case record. The client PDF summarizes raw evidence to prevent oversized print pages.",
    identityShield: "Identity Shield",
    mailDnsPosture: "Mail DNS Posture",
    breachExposure: "Breach Exposure",
    domainHttpsPosture: "Domain HTTPS Posture",
    companyProfile: "Company Profile",
    domainPosture: "Domain Posture",
    complianceCoverage: "Compliance Coverage",
    walletProfile: "Wallet Profile",
    onchainAccount: "On-chain Account",
    riskCoverage: "Risk Coverage",
    identityReview: "Identity Review",
    emailDomainContext: "Email / Domain Context",
    dnsIntelligence: "DNS Intelligence",
    httpsSecurity: "HTTP/S Security",
    rdapRegistry: "RDAP Registry"
  };
}

function localizeRiskLevel(value, lang = "en") {
  if (lang !== "it") return value;
  const normalized = String(value || "").toLowerCase();
  if (normalized.includes("high")) return "Rischio alto";
  if (normalized.includes("elevated")) return "Rischio elevato";
  if (normalized.includes("moderate")) return "Rischio moderato";
  if (normalized.includes("low")) return "Rischio basso";
  return value;
}

function localizePdfSentence(value, lang = "en") {
  return lang === "it" ? resultToItalian(String(value || "")) : value;
}

function buildSourceMatrixHtml(osint, modules, text = getPdfText("en")) {
  const moduleNames = Object.keys(modules || {});
  const sources = Array.isArray(osint.sources_cited) ? osint.sources_cited : [];
  const sourceTiles = [
    [text.modules, moduleNames.length || "n/a", moduleNames.slice(0, 8).join(" / ") || text.noModuleList],
    [text.sources, sources.length || "n/a", sources.slice(0, 8).join(" / ") || text.noCitations],
    [text.collected, osint.collected_at ? new Date(osint.collected_at).toLocaleString() : "n/a", text.timestampNote]
  ];

  const labels = {
    collected: text.collectedStatus, failed: text.gapStatus, rate_limited: fusionText("Limite raggiunto","Rate limited"),
    not_configured: fusionText("Non configurata","Not configured"), not_applicable: fusionText("Non applicabile","Not applicable"),
    not_offered: fusionText("Non inclusa","Not offered"),local_check: fusionText("Controllo locale","Local check")
  };
  const coverageCards = Object.entries(osint.coverage?.modules || {}).map(([name,status])=>
    [moduleName(name),Object.hasOwn(labels,status)?labels[status]:text.gapStatus,""]);

  return `
    <div class="source-matrix">
      ${sourceTiles
        .map(([label, value, note]) => `<div class="source-tile"><span>${escapeHtml(label)}</span><strong>${escapeHtml(String(value))}</strong><p>${escapeHtml(note)}</p></div>`)
        .join("")}
    </div>
    <div class="split-grid" style="margin-top:10px;">
      ${coverageCards
        .map(([label, value, note]) => `<div class="mini-card"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><p>${escapeHtml(note)}</p></div>`)
        .join("")}
    </div>
  `;
}

function buildTechnicalAppendixHtml(osint, modules, text = getPdfText("en")) {
  const moduleNames = Object.keys(modules || {});
  const sources = Array.isArray(osint.sources_cited) ? osint.sources_cited : [];
  return `
    ${reportTable([
      ["Entity", osint.entity_value || osint.email || osint.domain || "n/a"],
      [text.entityType, osint.entity_type || "domain"],
      [text.collected, osint.collected_at ? escapeHtml(new Date(osint.collected_at).toLocaleString()) : "n/a"],
      [text.modulesExecuted, htmlLines(moduleNames)],
      [text.sourcesCited, htmlLines(sources)],
      [text.rawEvidence, text.rawEvidenceNote]
    ])}
  `;
}

function buildEvidenceSections(report, modules, text = getPdfText("en")) {
  const isEmailReport = (report.entityType || "").toLowerCase() === "email";
  const isCompanyReport = (report.entityType || "").toLowerCase() === "company";
  const isWalletReport = (report.entityType || "").toLowerCase() === "wallet";
  const isPersonReport = (report.entityType || "").toLowerCase() === "person";
  if (isEmailReport) {
    const identity = modules.identity || {};
    const mailDns = modules.mail_dns || {};
    const domainHttp = modules.domain_http || {};
    const breach = modules.breach_exposure || {};
    const { records, documented, unverified, title, classes } = breachSummary(breach);
    return `
      <section class="section">
        <h2>${escapeHtml(text.identityShield)}</h2>
        ${reportTable([
          ["Email", identity.email || report.entityValue || "n/a"],
          ["Domain", identity.domain || "n/a"],
          ["Syntax", identity.syntax_valid ? badgePlain("Valid syntax") : badgePlain("Invalid", "fail")],
          ["Role Mailbox", identity.is_role_account ? badgePlain("Yes", "warn") : badgePlain("No")],
          ["Disposable", identity.is_disposable_domain ? badgePlain("Detected", "fail") : badgePlain("No")],
          ["Consumer Provider", identity.is_consumer_email_domain ? badgePlain("Yes", "warn") : badgePlain("No")],
          ["Mailbox Exists", identity.mailbox_existence_verified ? badgePlain("Verified") : badgePlain("Not verified", "warn")],
          ["Ownership", identity.ownership_verified ? badgePlain("Verified") : badgePlain("Not verified", "warn")]
        ])}
      </section>

      <section class="section">
        <h2>${escapeHtml(text.mailDnsPosture)}</h2>
        ${reportTable([
          ["MX Records", formatPlainList(mailDns.mx)],
          ["A Records", formatPlainList(mailDns.a)],
          ["SPF", observedBadge(mailDns,mailDns.spf?.length,"spf","Present")],
          ["DMARC", observedBadge(mailDns,mailDns.dmarc?.length,"dmarc","Present")],
          ["Module Status", mailDns.ok ? badgePlain("OK") : badgePlain("Failed", "fail")]
        ])}
      </section>

      <section class="section">
        <h2>${escapeHtml(text.breachExposure)}</h2>
        ${reportTable([
          ["Source", "Have I Been Pwned"],
          ["Module Status", !breach.configured ? badgePlain("Not configured", "warn") : breach.ok ? badgePlain("OK") : badgePlain("Failed", "fail")],
          ["Breach Count", breach.ok ? String(documented.length) : "n/a"],
          ["Unverified Records", breach.ok ? String(unverified) : "n/a"],
          ["Top Breaches", htmlLines([...documented, ...records.filter(item => !documented.includes(item))].slice(0, 8).map(title))],
          ["Data Classes", formatPlainList(classes)],
          ["Error", breach.error || "n/a"]
        ])}
      </section>

      <section class="section">
        <h2>${escapeHtml(text.domainHttpsPosture)}</h2>
        ${reportTable([
          ["Status Code", domainHttp.status_code ?? "n/a"],
          ["Final URL", domainHttp.final_url || "n/a"],
          ["HTTPS", observedBadge(domainHttp,domainHttp.has_https,"","Confirmed")],
          ["HSTS", observedBadge(domainHttp,domainHttp.security_headers?.hsts,"","Present")],
          ["CSP", observedBadge(domainHttp,domainHttp.security_headers?.content_security_policy,"","Present")],
          ["Server", domainHttp.security_headers?.server || "n/a"]
        ])}
      </section>
    `;
  }

  if (isCompanyReport) {
    const profile = modules.company_profile || {};
    const domainPosture = modules.domain_posture || {};
    const vatVies = modules.vat_vies || {};
    const registry = modules.registry_screening || {};
    const sanctions = modules.sanctions_screening || {};
    const domainModules = domainPosture.modules || {};
    return `
      <section class="section">
        <h2>${escapeHtml(text.companyProfile)}</h2>
        ${reportTable([
          ["Company", profile.company_name || report.entityValue || "n/a"],
          ["Official Domain", profile.domain || "Not provided"],
          ["VAT / P.IVA", profile.vat_number || "Not provided"],
          ["Legal Suffix", profile.has_legal_suffix ? badgePlain("Detected") : badgePlain("Not detected", "warn")],
          ["Suffixes", formatPlainList(profile.legal_suffixes_detected)]
        ])}
      </section>

      <section class="section">
        <h2>${escapeHtml(text.domainPosture)}</h2>
        ${reportTable([
          ["Module Status", domainPosture.ok ? badgePlain("OK") : badgePlain("Collection Gap", "warn")],
          ["Domain Risk", postureScore(domainPosture)],
          ["A Records", formatPlainList(domainModules.dns?.a)],
          ["MX Records", formatPlainList(domainModules.dns?.mx)],
          ["HTTPS", observedBadge(domainModules.http,domainModules.http?.checks?.has_https,"","Confirmed")],
          ["DMARC", observedBadge(domainModules.dns,domainModules.dns?.dmarc?.length,"dmarc","Present")],
          ["RDAP Registrar", domainModules.rdap?.registrar || "n/a"],
          ["Error", domainPosture.error || "n/a"]
        ])}
      </section>

      <section class="section">
        <h2>${escapeHtml(text.complianceCoverage)}</h2>
        ${reportTable([
          ["VIES VAT", vatVies.vat_provided ? (vatVies.ok ? (vatVies.valid ? badgePlain("Valid") : badgePlain("Invalid", "fail")) : badgePlain("Unavailable", "warn")) : badgePlain("Not provided", "warn")],
          ["VIES Name", vatVies.name || "n/a"],
          ["VIES Request Date", vatVies.request_date || "n/a"],
          ["Registry Verification", registry.configured ? (registry.ok ? badgePlain("Matched") : badgePlain("Not verified", "warn")) : badgePlain("Not configured", "warn")],
          ["Registry Provider", registry.provider || "n/a"],
          ["Registry Matches", registry.match_count ?? "n/a"],
          ["Best Registry Match", registry.best_match?.name || "n/a"],
          ["Jurisdiction", registry.best_match?.jurisdiction_code || "n/a"],
          ["Registry Status", registry.best_match?.current_status || "n/a"],
          ["Sanctions Screening", sanctions.configured ? badgePlain("Configured") : badgePlain("Not offered", "warn")],
          ["Registry Note", registry.note || registry.error || "n/a"],
          ["Sanctions Note", sanctions.note || sanctions.error || "n/a"]
        ])}
      </section>
    `;
  }

  if (isWalletReport) {
    const profile = modules.wallet_profile || {};
    const account = modules.etherscan_account || {};
    const riskFeed = modules.risk_feed || {};
    return `
      <section class="section">
        <h2>${escapeHtml(text.walletProfile)}</h2>
        ${reportTable([
          ["Address", profile.address || report.entityValue || "n/a"],
          ["Format", profile.format || "n/a"],
          ["Chain", profile.chain || "n/a"],
          ["Chain ID", profile.chain_id || "n/a"],
          ["Checksum", profile.checksum_verified ? badgePlain("Verified") : badgePlain("Not enforced", "warn")]
        ])}
      </section>

      <section class="section">
        <h2>${escapeHtml(text.onchainAccount)}</h2>
        ${reportTable([
          ["Provider", account.provider || "Etherscan V2"],
          ["Module Status", walletStatus(account,badgePlain)],
          ["Native Balance", walletBalance(account)],
          ["Transaction Sample", account.transaction_count_sample ?? "n/a"],
          ["Oldest in Sample", account.oldest_in_sample || "n/a"],
          ["Newest in Sample", account.newest_in_sample || "n/a"],
          ["Error", account.error || "n/a"]
        ])}
      </section>

      <section class="section">
        <h2>${escapeHtml(text.riskCoverage)}</h2>
        ${reportTable([
          ["Risk Feed", riskFeed.configured ? badgePlain("Configured") : badgePlain("Not offered", "warn")],
          ["Provider", riskFeed.provider || "Wallet risk feed"],
          ["Coverage", riskFeed.configured ? "Sanctions / abuse screening" : "Not covered by this report"],
          ["Note", riskFeed.note || riskFeed.error || "n/a"]
        ])}
      </section>
    `;
  }

  if (isPersonReport) {
    const profile = modules.identity_profile || {};
    const emailPosture = modules.email_posture || {};
    const domainPosture = modules.domain_posture || {};
    const publicLinks = modules.public_links || {};
    return `
      <section class="section">
        <h2>${escapeHtml(text.identityReview)}</h2>
        ${reportTable([
          [fusionText("Nome dichiarato","Declared name"), profile.name_basis==="declared" ? profile.name : "n/a"],
          ["Email", profile.email || "Not provided"],
          ["Domain", profile.domain || "Not provided"],
          ["Private Data", profile.private_data_collected ? badgePlain("Collected", "fail") : badgePlain("No")]
        ])}
      </section>

      <section class="section">
        <h2>${escapeHtml(text.emailDomainContext)}</h2>
        ${reportTable([
          ["Email Posture", emailPosture.ok ? badgePlain("Collected") : badgePlain("Gap", "warn")],
          ["Email Risk", postureScore(emailPosture)],
          ["Domain Posture", domainPosture.ok ? badgePlain("Collected") : badgePlain("Gap", "warn")],
          ["Domain Risk", postureScore(domainPosture)],
          ["Public Links", publicLinks.links_provided ?? 0],
          ["Link List", formatPlainList(publicLinks.links)]
        ])}
      </section>
    `;
  }

  const dns = modules.dns || {};
  const http = modules.http || {};
  const rdap = modules.rdap || {};
  return `
      <section class="section">
        <h2>${escapeHtml(text.dnsIntelligence)}</h2>
        ${reportTable([
          ...dnsScope(dns),
          ["A Records", dnsListValue(dns,"a",formatPlainList)],
          ["MX Records", dnsListValue(dns,"mx",formatPlainList)],
          ["NS Records", dnsListValue(dns,"ns",formatPlainList)],
          ["SPF", observedBadge(dns,dns.spf?.length,"spf","Present")],
          ["DMARC", observedBadge(dns,dns.dmarc?.length,"dmarc","Present")],
          ["Module Status", dns.partial || Object.keys(dns.record_errors||{}).length ? badgePlain(fusionText("Parziale","Partial"),"warn") : dns.ok ? badgePlain("OK") : badgePlain("Failed", "fail")]
        ])}
      </section>

      <section class="section">
        <h2>${escapeHtml(text.httpsSecurity)}</h2>
        ${reportTable([
          ["Status Code", http.https?.status_code ?? http.http?.status_code ?? "n/a"],
          ["Final URL", http.https?.final_url || http.http?.final_url || "n/a"],
          ["HTTPS", observedBadge(http,http.checks?.has_https,"","Confirmed")],
          ["HSTS", observedBadge(http,http.checks?.has_hsts,"","Present")],
          ["CSP", observedBadge(http,http.checks?.has_content_security_policy,"","Present")],
          ["X-Frame-Options", observedBadge(http,http.checks?.has_x_frame_options,"","Present")],
          ["X-Content-Type-Options", observedBadge(http,http.checks?.has_x_content_type_options,"","Present")],
          ["Server", http.security_headers?.server || "n/a"]
        ])}
      </section>

      <section class="section">
        <h2>${escapeHtml(text.rdapRegistry)}</h2>
        ${reportTable([
          [fusionText("Dominio interrogato","Queried domain"), rdap.query_domain || report.osintDomain],
          ["Module Status", rdap.ok ? badgePlain("OK") : badgePlain("Collection Gap", "warn")],
          ["Registrar", rdap.registrar || "n/a"],
          ["Created", rdap.creation_date || "n/a"],
          ["Expires", rdap.expiration_date || "n/a"],
          ["Age Days", rdap.domain_age_days ?? "n/a"],
          ["Status", formatPlainList(rdap.status)],
          ["Nameservers", formatPlainList(rdap.nameservers)],
          ["Error", rdap.error || "n/a"]
        ])}
      </section>
    `;
}

function buildRecommendations(report, modules, findings) {
  if (report.osintData?.coverage?.complete !== true) {
    const advice = [fusionText("Verificare le fonti non disponibili prima di prendere decisioni.","Verify unavailable sources independently before making decisions.")];
    if (modules.rdap && !modules.rdap.ok) advice.push(fusionText(
      "I dati del registro non sono disponibili. Non significa che il dominio non sia registrato.",
      "Registry data was unavailable. This does not mean the domain is unregistered."));
    return advice;
  }
  const recommendations = [];
  const isEmailReport = (report.entityType || "").toLowerCase() === "email";
  const isCompanyReport = (report.entityType || "").toLowerCase() === "company";
  const isWalletReport = (report.entityType || "").toLowerCase() === "wallet";
  const isPersonReport = (report.entityType || "").toLowerCase() === "person";
  if (isEmailReport) {
    const identity = modules.identity || {};
    const mailDns = modules.mail_dns || {};
    const domainHttp = modules.domain_http || {};
    const breach = modules.breach_exposure || {};
    if (!breach.configured) recommendations.push("Configure HIBP_API_KEY server-side to enable breach exposure checks.");
    if (breach.ok && breachSummary(breach).documented.length) recommendations.push("Prioritize credential rotation and MFA review for accounts tied to this email address.");
    if (identity.is_consumer_email_domain) recommendations.push("Treat consumer mailbox providers as weaker evidence for corporate identity unless independently verified.");
    if (identity.is_disposable_domain) recommendations.push("Reject or manually review disposable email addresses in onboarding and vendor workflows.");
    if (identity.is_role_account) recommendations.push("Confirm ownership and business context before trusting role-based mailboxes.");
    if (!mailDns.spf?.length) recommendations.push("Publish an SPF record for the email domain.");
    if (!mailDns.dmarc?.length) recommendations.push("Publish and monitor a DMARC record for the email domain.");
    if (!domainHttp.security_headers?.hsts) recommendations.push("Enable HSTS on the email domain's web surface where applicable.");
    if (findings.length) recommendations.push("Track findings in the case file and preserve source snapshots for auditability.");
    if (!recommendations.length) recommendations.push("Maintain periodic monitoring for breach exposure, MX, SPF, DMARC, and domain posture changes.");
    return recommendations.slice(0, 8);
  }

  if (isCompanyReport) {
    const profile = modules.company_profile || {};
    const domainPosture = modules.domain_posture || {};
    const vatVies = modules.vat_vies || {};
    const registry = modules.registry_screening || {};
    const sanctions = modules.sanctions_screening || {};
    const domainModules = domainPosture.modules || {};
    if (!profile.domain_provided) recommendations.push("Add the official company domain to improve web, DNS, and RDAP due-diligence coverage.");
    if (!profile.vat_provided) recommendations.push("Add an EU VAT number to enable VIES validation for European company due diligence.");
    if (vatVies.vat_provided && vatVies.ok && vatVies.valid === false) recommendations.push("Treat invalid VIES VAT status as an escalation item before vendor onboarding.");
    if (vatVies.vat_provided && !vatVies.ok) recommendations.push("Repeat VIES VAT validation because the EU service may be temporarily unavailable.");
    if (!profile.has_legal_suffix) recommendations.push("Manually verify the legal entity name and jurisdiction because no legal suffix was detected.");
    if (!registry.configured) recommendations.push("Connect a corporate registry provider before relying on this report for legal entity verification.");
    if (!sanctions.configured) recommendations.push("Connect a licensed sanctions/PEP provider before using this report for compliance clearance.");
    if (domainPosture.ok && !domainModules.http?.checks?.has_hsts) recommendations.push("Review web security posture and enable HSTS on the official domain where applicable.");
    if (domainPosture.ok && !domainModules.dns?.dmarc?.length) recommendations.push("Publish or strengthen DMARC for the official company domain.");
    if (report.riskScore >= 50) recommendations.push("Escalate this company for analyst review before vendor onboarding or trust approval.");
    if (findings.length) recommendations.push("Preserve findings and source snapshots in the case file for auditability.");
    if (!recommendations.length) recommendations.push("Maintain periodic monitoring for company domain, registry, and compliance status changes.");
    return recommendations.slice(0, 8);
  }

  if (isWalletReport) {
    const account = modules.etherscan_account || {};
    const riskFeed = modules.risk_feed || {};
    if (!account.configured) recommendations.push("Add ETHERSCAN_API_KEY server-side to enable balance and transaction checks.");
    if (account.configured && !account.ok) recommendations.push("Repeat Etherscan lookup because account activity collection failed.");
    if (!riskFeed.configured) recommendations.push("Connect a licensed wallet risk-feed provider before making sanctions, scam, mixer, or illicit-finance conclusions.");
    if (report.riskScore >= 50) recommendations.push("Escalate this wallet for analyst review before accepting crypto payments or assigning trust.");
    if (findings.length) recommendations.push("Preserve wallet findings and source snapshots in the case file for auditability.");
    if (!recommendations.length) recommendations.push("Maintain periodic monitoring for wallet activity, counterparty exposure, and risk-feed changes.");
    return recommendations.slice(0, 8);
  }

  if (isPersonReport) {
    const profile = modules.identity_profile || {};
    if (!profile.email) recommendations.push("Add an email address to enable Identity Shield checks.");
    if (!profile.domain) recommendations.push("Add an affiliated domain to enable domain posture checks.");
    if (!modules.public_links?.links_provided) recommendations.push("Add user-provided public links when relevant to improve review context.");
    recommendations.push("Do not treat this report as identity ownership verification without independent user-provided evidence.");
    if (findings.length) recommendations.push("Preserve identity-review findings and user-provided source context for auditability.");
    return recommendations.slice(0, 8);
  }

  const dns = modules.dns || {};
  const http = modules.http || {};
  const rdap = modules.rdap || {};
  if (!http.checks?.has_hsts) recommendations.push("Enable HSTS to enforce HTTPS transport and reduce downgrade risk.");
  if (!http.checks?.has_content_security_policy) recommendations.push("Deploy a Content-Security-Policy tailored to the application to reduce script injection exposure.");
  if (!http.checks?.has_x_frame_options) recommendations.push("Add X-Frame-Options or CSP frame-ancestors to reduce clickjacking exposure.");
  if (!http.checks?.has_x_content_type_options) recommendations.push("Add X-Content-Type-Options: nosniff to prevent MIME type confusion.");
  if (!dns.spf?.length) recommendations.push("Publish an SPF record for mail sender authorization.");
  if (!dns.dmarc?.length) recommendations.push("Publish a DMARC record and monitor reports before enforcement.");
  if (!rdap.ok) recommendations.push("Verify registration data through registrar WHOIS or national registry sources to close the collection gap.");
  if (report.riskScore >= 60) recommendations.push("Escalate this domain for analyst review before vendor, brand, or operational trust is assigned.");
  if (findings.length) recommendations.push("Track deterministic findings in the case file and preserve source snapshots for auditability.");
  if (!recommendations.length) {
    recommendations.push("Maintain periodic monitoring for DNS, certificate, RDAP, and HTTP security posture changes.");
  }
  return recommendations.slice(0, 8);
}

function formatPlainList(values) {
  if (!Array.isArray(values) || values.length === 0) return "n/a";
  return htmlLines(values.slice(0, 10));
}

function htmlLines(values) {
  if (!values.length) return "n/a";
  const fragment = {};
  trustedFragments.set(fragment, values.map(v => escapeHtml(String(v))).join("<br>"));
  return fragment;
}

function observedBadge(module, present, record, positive) {
  if (!module?.ok || (record && module.record_errors?.[record])) return badgeHtml(fusionText("Non verificato","Not verified"),"warn");
  return present ? badgeHtml(positive) : badgeHtml(fusionText("Non rilevato","Not detected"),"warn");
}

function badgePlain(label, tone = "") {
  return badgeHtml(label, tone);
}

function setDebug({ endpoint, status, raw, error }) {
  if (!DEBUG_ENABLED) return;
  const endpointEl = byId("debugEndpoint");
  const statusEl = byId("debugStatus");
  const errorEl = byId("debugError");
  const rawEl = byId("debugRaw");

  if (endpointEl) endpointEl.textContent = endpoint || "-";
  if (statusEl) statusEl.textContent = status || "-";
  if (errorEl) errorEl.textContent = error || "-";
  if (rawEl) rawEl.textContent = JSON.stringify(raw ?? {}, null, 2);
}

async function loadCaseHistory() {
  const container = byId("caseHistory");
  if (!container) return;
  container.innerHTML = `<div class="empty-state">Loading saved investigations...</div>`;

  try {
    const response = await fetch(`${CASES_ENDPOINT}?limit=12`, {
      method: "GET",
      cache: "no-store",
      headers: await authHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.detail || data?.error || `HTTP ${response.status}`);
    renderCaseHistory(data.cases || [], data.supabase || "unknown");
  } catch (error) {
    container.innerHTML = `<div class="empty-state">Case history unavailable: ${escapeHtml(error.message)}</div>`;
  }
}

function renderCaseHistory(items, supabaseStatus) {
  const container = byId("caseHistory");
  if (!container) return;
  if (supabaseStatus === "disabled") {
    container.innerHTML = `<div class="empty-state">Supabase is disabled. Set DISABLE_SUPABASE=false and configure Supabase keys to persist cases.</div>`;
    return;
  }
  if (!items.length) {
    container.innerHTML = `<div class="empty-state">No saved investigations yet. Run an analysis to create the first case.</div>`;
    return;
  }
  container.innerHTML = items
    .map((item) => {
      const createdAt = item.created_at ? new Date(item.created_at).toLocaleString() : "n/a";
      return `
        <button class="case-item" type="button" data-case-id="${escapeHtml(item.id || "")}" data-entity-value="${escapeHtml(item.entity_value || "")}">
          <div>
            <strong>${escapeHtml(item.entity_value || "unknown")}</strong>
            <time>${escapeHtml(createdAt)}</time>
          </div>
          <span class="case-type">${escapeHtml(item.entity_type || "entity")}</span>
          <!-- Case rows alone cannot establish source coverage. -->
        </button>
      `;
    })
    .join("");

  container.querySelectorAll(".case-item").forEach((button) => {
    button.addEventListener("click", () => loadSavedCaseReport(button.dataset.caseId || ""));
  });
}

async function loadSavedCaseReport(caseId) {
  if (!caseId) return;
  setDebug({
    endpoint: `${CASES_ENDPOINT}/${caseId}/reports`,
    status: "pending",
    error: "-",
    raw: { state: "loading_saved_report", case_id: caseId }
  });

  try {
    const response = await fetch(`${CASES_ENDPOINT}/${encodeURIComponent(caseId)}/reports?limit=1`, {
      method: "GET",
      cache: "no-store",
      headers: await authHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.detail || data?.error || `HTTP ${response.status}`);

    const report = (data.reports || [])[0];
    if (!report) throw new Error("No report found for this case");

    const content = report.content_json || {};
    const osintData = content.osint || {};
    const entityValue = content.entity_value || osintData.email || osintData.domain || "saved entity";
    const payload = {
      entity_value: entityValue,
      entity_type: content.entity_type || osintData.entity_type || "domain",
      case_id: report.case_id,
      report_id: report.id,
      risk_score: content.risk_score ?? osintData.risk?.risk_score ?? "n/a",
      summary: report.ai_summary || content.summary || "Saved report loaded from Supabase.",
      osint_data: osintData
    };

    renderSimpleReport(entityValue, payload);
    setDebug({
      endpoint: `${CASES_ENDPOINT}/${caseId}/reports`,
      status: `${response.status} ${response.statusText || ""}`.trim(),
      error: "-",
      raw: { state: "saved_report_loaded", report: payload }
    });
    showToast("Saved report loaded");
  } catch (error) {
    setDebug({
      endpoint: `${CASES_ENDPOINT}/${caseId}/reports`,
      status: "request failed",
      error: error.message,
      raw: { error: error.message, case_id: caseId }
    });
    showToast(`Could not load saved report: ${error.message}`, "error");
  }
}
