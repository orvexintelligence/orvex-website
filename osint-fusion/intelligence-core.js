"use strict";
// Local evidence model; no network calls or identity/geolocation inference.
// One bounded, report-scoped model shared by screen and print.
function buildIntelligenceCore(input) {
  const obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const arr = v => Array.isArray(v) ? v.slice(0, 40) : [];
  const str = v => typeof v === "string" && v.trim() && !/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(v) && v.length <= 253 ? v.trim() : null;
  const host = v => {
    v = str(v)?.toLowerCase().replace(/\.$/, "");
    return v && v.split(".").every(x => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(x)) ? v : null;
  };
  const ip = v => typeof v === "string" && /^\d{1,3}(?:\.\d{1,3}){3}$/.test(v) && v.split(".").every(x => String(Number(x)) === x && Number(x) <= 255) ? v.split(".").map(Number).join(".") : null;
  function date(v) {
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(v)) return null;
    const day = Date.parse(v.slice(0,10) + "T00:00:00Z");
    return Number.isFinite(day) && Number.isFinite(Date.parse(v)) && new Date(day).toISOString().slice(0,10) === v.slice(0,10) ? v : null;
  }
  const data = obj(input), coverage = obj(data.coverage), states = obj(coverage.modules), risk = obj(data.risk);
  const observedAt = date(data.collected_at);
  const nodes = [], edges = [], timeline = [], ids = new Map(), relations = new Map();
  function node(kind, label) {
    if (!label) return null;
    const key = JSON.stringify([kind,label]);
    if (ids.has(key)) return ids.get(key);
    if (nodes.length >= 60) return null;
    const id = "n" + nodes.length;
    nodes.push({id,kind,label}); ids.set(key,id); return id;
  }
  function edge(from,to,relation,source,basis="observed") {
    if (!from || !to || from === to) return;
    const key = JSON.stringify([from,to,relation]);
    if (relations.has(key)) {
      const row = relations.get(key);
      if (!row.sources.includes(source)) row.sources.push(source);
      return;
    }
    if (edges.length >= 100) return;
    const row = {from,to,relation,sources:[source],basis,observedAt};
    edges.push(row); relations.set(key,row);
  }
  function event(value,kind,source,subject) {
    const d = date(value);
    if (!d || timeline.length >= 50 || timeline.some(e => e.date===d && e.kind===kind && e.source===source && e.subject===subject)) return;
    const future = observedAt && Date.parse(d)>Date.parse(observedAt);
    if(future && kind!=="expiration") return;
    timeline.push({date:d,kind,source,subject,phase:kind==="collection"?"observation":
      !observedAt?"undated":future?"scheduled":"historical"});
  }
  const type = str(data.entity_type);
  if(!["email","person","company","wallet","domain"].includes(type))return {
    nodes,edges,timeline,geo:[],exposures:[],factors:[],assessment:{score:null,coverage:[]}
  };
  const label = str(data[{domain:"domain",email:"email",company:"company",wallet:"wallet",person:"person"}[type]]) || str(data.entity_value);
  const root = node(type==="domain"?"domain":"target",type==="domain"?host(label):label);
  function infra(record,prefix,anchor,relation) {
    record=obj(record); const mods=obj(record.modules), domain=host(record.domain);
    if ((relation==="email_domain" && !str(record.email)?.includes("@")) || !domain || (relation==="email_domain" && host(str(record.email)?.split("@").at(-1))!==domain)) return;
    if (prefix==="domain_posture." && host(data.domain)!==domain) return;
    const d=node("domain",domain);
    if (anchor && anchor!==d) edge(anchor,d,relation,prefix?"submitted_domain":"report_domain","declared");
    for (const module of ["dns","mail_dns"]) {
      const m=obj(mods[module]);
      const status = states[prefix+module];
      if(m.ok!==true || (status!=="collected" && !(status==="failed" && m.partial===true))) continue;
      for(const [field,kind,rel] of [["a","ip","resolves_to"],["ns","domain","nameserver"],["mx","domain","mail_exchange"]]) {
        const status=obj(m.record_status), errors=obj(m.record_errors);
        if((m.partial===true && status[field]!=="ok")||Object.hasOwn(errors,field)||(Object.hasOwn(status,field)&&status[field]!=="ok")) continue;
        for(const raw of arr(m[field])) {
          const mx=typeof raw==="string"?raw.match(/^\d+\s+([^\s]+)$/):null;
          const val=field==="a"?ip(raw):field==="mx"?host(mx?.[1] || raw):host(raw);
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
  const mods=obj(data.modules);
  if(root && (type==="domain" || type==="email")) infra(data,"",root,type==="email"?"email_domain":"report_subject");
  if(type==="company" || type==="person") {
    // Infrastructure supplied alongside a person stays disconnected from their name.
    infra(mods.domain_posture,"domain_posture.",type==="company"?root:null,"submitted_domain");
  }
  if(type==="wallet" && root && str(data.chain) && data.chain===mods.wallet_profile?.chain)
    edge(root,node("chain",str(data.chain)),"declared_chain","wallet_profile","declared");
  // A person's submitted email carries its own breach record; it stays disconnected from their name.
  const nested=type==="person"?obj(mods.email_posture):null;
  const source=nested?"email_posture.breach_exposure":"breach_exposure";
  const exposure=obj(nested?obj(nested.modules).breach_exposure:mods.breach_exposure);
  const exposures=[];
  if((type==="email" && root || nested && str(nested.email)) && exposure.ok===true && states[source]==="collected") {
    const anchor=nested?node("email",str(nested.email)):root;
    for(const entry of arr(exposure.breaches)){
      const name=str(entry?.name)||str(entry?.title);
      if(!name)continue;
      const verified=entry.is_verified===true && entry.is_fabricated!==true;
      if(verified) {
        edge(anchor,node("breach",name),"listed_in",source);
        event(entry.breach_date,"breach",source,name);
      }
      if(!exposures.some(e=>e.name===name))exposures.push({name,verified,source});
    }
  }
  // Coordinates can only reference an observed infrastructure IP, never a person or address.
  const geo=[];
  if(["domain","company"].includes(type) && states.infrastructure_geo==="collected" && mods.infrastructure_geo?.ok===true){
    for(const g of arr(mods.infrastructure_geo.records)) {
      const match=nodes.find(n=>n.kind==="ip" && n.label===ip(g?.ip));
      if(!match || g.verified!==true || !str(g.source) || !date(g.observed_at) || !observedAt ||
        Date.parse(g.observed_at)>Date.parse(observedAt) || !Number.isFinite(g.lat) || Math.abs(g.lat)>90 ||
        !Number.isFinite(g.lon) || Math.abs(g.lon)>180 || geo.some(x=>x.id===match.id))continue;
      geo.push({id:match.id,label:match.label,lat:g.lat,lon:g.lon,source:str(g.source),date:g.observed_at});
    }
  }
  const factors=Object.entries(obj(risk.factors)).slice(0,40)
    .filter(([key,points])=>/^[a-z_]+\.[a-z_]+$/.test(key) && Number.isInteger(points) && points>0 && points<=100)
    .map(([key,points])=>({key,points,source:key.split(".")[0]}));
  event(data.collected_at,"collection","collected_at",str(type)||"analysis");
  timeline.sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)||a.source.localeCompare(b.source));
  return {version:2,observedAt,geo,exposures,factors,nodes,edges,timeline,assessment:{
    score:Number.isInteger(risk.risk_score)&&risk.risk_score>=0&&risk.risk_score<=100&&coverage.complete===true?risk.risk_score:null,
    complete:coverage.complete===true,
    findings:arr(risk.findings).filter(v=>typeof v==="string").map(v=>v.slice(0,600)),
    coverage:Object.entries(states).slice(0,60).filter(([k,v])=>typeof v==="string").map(([source,status])=>({source,status})),
    briefingSource:["local","openai"].includes(data.briefing_source)?data.briefing_source:"unknown"
  }};
}
function intelligenceCsv(c) {
  function cell(input) {
    const value=String(input??"").replace(/[\u0000-\u001f\u007f]/g," ");
    const safe=/^[\s\u200b-\u200f]*[=+@\-＝＋＠－]/u.test(value) ? "'"+value : value;
    return '"'+safe.replaceAll('"','""')+'"';
  }
  const names=new Map(c.nodes.map(node=>[node.id,node.label]));
  const rows=c.edges.map(e=>[names.get(e.from),e.relation,names.get(e.to),e.basis,e.sources.join(" + "),e.observedAt]);
  return ["from,relation,to,basis,sources,observed_at",...rows.map(row=>row.map(cell).join(","))].join("\r\n");
}
if(typeof module==="object"&&module.exports)module.exports={buildIntelligenceCore,intelligenceCsv};
