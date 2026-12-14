"use strict";
// Local evidence model; no network calls or identity/geolocation inference.
// Standalone until UI integration and review.
function buildIntelligenceCore(input) {
  const obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const arr = v => Array.isArray(v) ? v.slice(0, 40) : [];
  const str = v => typeof v === "string" && v.trim() && v.length <= 253 ? v.trim() : null;
  const host = v => {
    v = str(v)?.toLowerCase().replace(/\.$/, "");
    return v && v.split(".").every(x => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x)) ? v : null;
  };
  const ip = v => typeof v === "string" && /^\d{1,3}(?:\.\d{1,3}){3}$/.test(v) && v.split(".").every(x => Number(x) <= 255) ? v.split(".").map(Number).join(".") : null;
  function date(v) {
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(v)) return null;
    const day = Date.parse(v.slice(0,10) + "T00:00:00Z");
    return Number.isFinite(day) && Number.isFinite(Date.parse(v)) && new Date(day).toISOString().slice(0,10) === v.slice(0,10) ? v : null;
  }
  const data = obj(input), coverage = obj(data.coverage), states = obj(coverage.modules), risk = obj(data.risk);
  const nodes = [], edges = [], timeline = [], ids = new Map(), relations = new Map();
  function node(kind, label) {
    if (!label) return null;
    const key = JSON.stringify([kind,label]);
    if (ids.has(key)) return ids.get(key);
    if (nodes.length >= 60) return null;
    const id = "n" + nodes.length;
    nodes.push({id,kind,label}); ids.set(key,id); return id;
  }
  function edge(from,to,relation,source) {
    if (!from || !to || from === to) return;
    const key = JSON.stringify([from,to,relation]);
    if (relations.has(key)) {
      const row = relations.get(key);
      if (!row.sources.includes(source)) row.sources.push(source);
      return;
    }
    if (edges.length >= 100) return;
    const row = {from,to,relation,sources:[source]};
    edges.push(row); relations.set(key,row);
  }
  function event(value,kind,source,subject) {
    const d = date(value);
    if (!d || timeline.length >= 50 || timeline.some(e => e.date===d && e.kind===kind && e.source===source && e.subject===subject)) return;
    timeline.push({date:d,kind,source,subject,scheduled:kind==="expiration"});
  }
  const type = data.entity_type;
  const label = str(data[{domain:"domain",email:"email",company:"company",wallet:"wallet",person:"person"}[type]]) || str(data.entity_value);
  const root = node(type==="domain"?"domain":"target",type==="domain"?host(label):label);
  function infra(record,prefix,anchor,relation) {
    record=obj(record); const mods=obj(record.modules), domain=host(record.domain);
    if (!domain) return;
    const d=node("domain",domain);
    if (anchor && anchor!==d) edge(anchor,d,relation,prefix?"submitted_domain":"report_domain");
    for (const module of ["dns","mail_dns"]) {
      const m=obj(mods[module]);
      if(m.ok!==true) continue;
      for(const [field,kind,rel] of [["a","ip","resolves_to"],["ns","domain","nameserver"],["mx","domain","mail_exchange"]]) {
        const status=obj(m.record_status), errors=obj(m.record_errors);
        if(Object.hasOwn(errors,field)||(Object.hasOwn(status,field)&&status[field]!=="ok")) continue;
        for(const raw of arr(m[field])) {
          const mx=typeof raw==="string"?raw.match(/^\d+\s+([^\s]+)$/):null;
          const val=field==="a"?ip(raw):field==="mx"?host(mx?.[1]):host(raw);
          if(val) edge(d,node(kind,val),rel,prefix+module+"."+field);
        }
      }
    }
    const rdap=obj(mods.rdap);
    if(rdap.ok===true&&states[prefix+"rdap"]==="collected") {
      edge(d,node("registrar",str(rdap.registrar)),"registered_via",prefix+"rdap.registrar");
      for(const ns of arr(rdap.nameservers))edge(d,node("domain",host(ns)),"nameserver",prefix+"rdap.nameservers");
      for(const [field,kind] of [["creation_date","registration"],["last_changed_date","registry_change"],["expiration_date","expiration"]])event(rdap[field],kind,prefix+"rdap."+field,domain);
    }
  }
  if(type==="domain"||type==="email")infra(data,"",root,type==="email"?"email_domain":"report_subject");
  if(type==="company")infra(obj(obj(data.modules).domain_posture),"domain_posture.",root,"submitted_domain");
  if(type==="wallet")edge(root,node("chain",str(data.chain)),"declared_chain","wallet_profile");
  // A person's submitted identifiers are not proof of identity or ownership.
  event(data.collected_at,"collection","collected_at",str(type)||"analysis");
  timeline.sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)||a.source.localeCompare(b.source));
  return {version:1,nodes,edges,timeline,assessment:{
    score:Number.isInteger(risk.risk_score)&&risk.risk_score>=0&&risk.risk_score<=100&&coverage.complete===true?risk.risk_score:null,
    complete:coverage.complete===true,
    findings:arr(risk.findings).filter(v=>typeof v==="string").map(v=>v.slice(0,600)),
    coverage:Object.entries(states).slice(0,60).filter(([k,v])=>typeof v==="string").map(([source,status])=>({source,status})),
    briefingSource:["local","openai"].includes(data.briefing_source)?data.briefing_source:"unknown"
  },geo:[]};
}
if(typeof module==="object"&&module.exports)module.exports={buildIntelligenceCore};
