"use strict";
// All report text enters markup through escapeHtml; no active source links.
const intelView = (() => {
  const count = list => String(list.length).padStart(2,"0");
  const names = {
    registration:"Registrazione",registry_change:"Aggiornamento RDAP",expiration:"Scadenza",
    breach:"Violazione",collection:"Raccolta",historical:"Storico",scheduled:"Previsto",
    observation:"Osservazione",undated:"Riferimento assente",observed:"Osservato",declared:"Dichiarato",
    listed_in:"Presente in",registered_via:"Registrar",mail_exchange:"Server MX",nameserver:"Nameserver",
    subdomain_of:"Sottodominio di",resolves_to:"Record A",declared_chain:"Rete indicata",submitted_domain:"Dominio indicato",email_domain:"Dominio email",
    target:"Soggetto",email:"Email",domain:"Dominio",ip:"IP",chain:"Rete",registrar:"Registrar"
  };
  const word = k => k==="ip" ? "IP" : fusionText(names[k] || k,k.replaceAll("_"," "));
  const label = (core,id) => core.nodes.find(n=>n.id===id)?.label || "";
  const relation = (c,e) => [label(c,e.from),word(e.relation),label(c,e.to),word(e.basis),e.sources.join(" + "),e.observedAt||"n/a"];
  function threat(c,name=key=>key) {
    const t=fusionText;
    const checks=c.assessment.coverage;
    const absent=c.factors.filter(f=>/^(dns|mail_dns|http|domain_http)\./.test(f.key)
      && checks.some(m=>m.source===f.source && m.status==="collected"));
    const potential=c.factors.filter(f=>!absent.includes(f) && !f.key.startsWith("breach_exposure."));
    const groups=[
      [t("Fonti con risposta","Confirmed collection"),checks.filter(x=>x.status==="collected").map(x=>moduleName(x.source))],
      [t("Controlli non rilevati","Controls not detected"),absent.map(x=>name(x.key))],
      [t("Segnali da valutare","Potential anomalies"),[...potential.map(x=>name(x.key)),...c.exposures.filter(x=>!x.verified).map(x=>x.name+" · "+t("Non verificato","Unverified"))]],
      [t("Verifiche non completate","Checks not completed"),checks.filter(x=>!["collected","local_check","not_applicable"].includes(x.status)).map(x=>moduleName(x.source)+": "+moduleStateText(x.status).toLowerCase())],
      [t("Esposizioni documentate","Documented exposures"),c.exposures.filter(x=>x.verified).map(x=>x.name+" · "+x.source)],
      [t("Vulnerabilità","Vulnerabilities"),[t("Non valutate: prodotto e versione non verificati.","Not assessed: no verified product and version.")]]
    ];
    return groups.map(([title,items])=>'<div class="intel-item"><strong>'+escapeHtml(title)+'</strong><p>'+
      escapeHtml(items.join(" / ")||t("Nessuna evidenza disponibile","No evidence available"))+'</p></div>').join("");
  }
  function explanation(c) {
    const t=fusionText;
    return '<p>'+escapeHtml(c.assessment.score===null?t("Copertura insufficiente: rischio indeterminato.","Insufficient coverage: risk undetermined."):
      t("Somma delle regole, massimo 100. Non è una probabilità.","Rule total, capped at 100. Not a probability."))+'</p><p>'+
      escapeHtml(c.factors.map(x=>c.assessment.score===null?factorName(x.key):x.key+" +"+x.points).join(" · ")||t("Contributi non disponibili","No contributions available"))+'</p>';
  }
  // The same rules and groups as the report, drawn for the screen.
  function rules(c) {
    const t=fusionText;
    const note=c.assessment.score===null?t("Copertura insufficiente: rischio indeterminato.","Insufficient coverage: risk undetermined."):
      t("Somma delle regole, massimo 100. Non è una probabilità.","Rule total, capped at 100. Not a probability.");
    if(c.assessment.score===null)return '<p class="fine">'+escapeHtml(note)+'</p>';
    const rows=c.factors.map(x=>'<div class="rule"><span>'+escapeHtml(factorName(x.key))+'<small>'+escapeHtml(x.key)+'</small></span> <b>+'+x.points+
      '</b><div class="bar"><i style="width:'+x.points+'%"></i></div></div>').join("");
    return (rows||'<p class="quiet">'+escapeHtml(t("Contributi non disponibili","No contributions available"))+'</p>')+'<p class="fine">'+escapeHtml(note)+'</p>';
  }
  function limitNote(c) {
    if(!c.truncated)return "";
    return fusionText("Vista parziale: limite di visualizzazione raggiunto.","Partial view: display limit reached.")+
      (c.omittedExposures?fusionText(" Record di esposizione omessi: "," Exposure records omitted: ")+c.omittedExposures:"");
  }
  function chronology(c) {
    return c.timeline.map(e=>'<article class="event"><time>'+escapeHtml(e.date)+'</time><div><strong>'+
      escapeHtml(word(e.kind)+" · "+word(e.phase))+'</strong><p>'+escapeHtml((e.kind==="collection"?entityTypeName(e.subject):e.subject)+" / "+e.source)+'</p></div></article>').join("") ||
      escapeHtml(fusionText("Nessuna data verificabile","No verifiable dates"));
  }
  const day = value => new Date(value).toLocaleDateString(currentLanguage==="it"?"it-IT":"en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
  // Source fields such as rdap.creation_date read as the check they come from.
  const origin = source => source==="collected_at" ? fusionText("questa analisi","this analysis") : moduleName(source.replace(/\.[a-z]+(_[a-z]+)*_date$/,""));
  function track(c) {
    const t=fusionText;
    if(!c.timeline.length)return '<p class="quiet">'+escapeHtml(t("Nessuna data verificabile","No verifiable dates"))+'</p>';
    const times=c.timeline.map(e=>Date.parse(e.date)), first=times[0], span=times.at(-1)-first;
    const at=time=>span?(time-first)/span*100:0;
    const now=c.observedAt?at(Math.min(Date.parse(c.observedAt),times.at(-1))):0;
    return '<div class="track" style="--now:'+now.toFixed(2)+'%">'+c.timeline.map((e,i)=>{
      const named=e.kind==="breach"||new Set(c.timeline.filter(x=>x.kind===e.kind).map(x=>x.subject)).size>1;
      const left=at(times[i]);
      return '<div class="ev'+(i%2?" up":"")+(e.phase==="scheduled"?" next":"")+'" style="left:'+left.toFixed(2)+'%"><i></i><div title="'+escapeHtml(e.source+" · "+e.date)+'"><b>'+
        escapeHtml((e.kind==="collection"?t("Raccolta evidenze","Evidence collected"):word(e.kind))+(named?" · "+e.subject:""))+'</b><span>'+
        escapeHtml([day(e.date),origin(e.source),...(["scheduled","undated"].includes(e.phase)?[word(e.phase)]:[])].join(" · "))+'</span></div></div>';
    }).join("")+'</div>';
  }
  // Dates stay in true proportion while their labels fit; otherwise the same events become a list.
  function fitTrack() {
    const track=document.querySelector("#timeline .track");
    if(!track || !track.offsetWidth)return;
    track.classList.remove("list");
    const marks=[...track.children], area=track.getBoundingClientRect(), next={};
    let clash=false;
    const reach=m=>{const r=document.createRange();r.selectNodeContents(m.lastElementChild);return r.getBoundingClientRect();};
    // From the latest event back: a label turns to the left of its mark when the next one needs the space.
    for(const m of [...marks].reverse()){
      const lane=m.classList.contains("up"), edge=next[lane]??area.right+40;
      m.classList.remove("end");
      if(reach(m).right>edge-12)m.classList.add("end");
      const box=reach(m);
      clash||=box.right>edge-12||box.left<area.left-30;
      next[lane]=box.left;
    }
    if(marks.length<2||marks.length>8||clash)track.classList.add("list");
  }
  window.addEventListener("resize",fitTrack);
  function print(data) {
    const c=buildIntelligenceCore(data), t=fusionText;
    const rows=c.edges.map(e=>'<p>'+escapeHtml(relation(c,e).join(" / "))+'</p>').join("");
    return '<section class="section intel-print" style="break-inside:auto;overflow-wrap:anywhere"><h2>Orvex Analyst</h2>'+
      escapeHtml(limitNote(c))+explanation(c)+threat(c)+'<h2>'+t("Relazioni e provenienza","Relationships and provenance")+'</h2>'+
      (rows||t("Nessuna relazione documentata","No documented relations"))+'<h2>Timeline</h2>'+chronology(c)+'</section>';
  }
  function render(data) {
    const c=buildIntelligenceCore(data), t=fusionText;
    byId("linkedCount").textContent=c.edges.length;
    byId("eventCount").textContent=c.timeline.length;
    for(const format of ["Json","Csv"]){
      const button=byId("intel"+format);
      button.disabled=format==="Csv" && !c.edges.length;
      button.onclick=()=>{
        if(state.lastAnalysis?.osintData!==data)return;
        const json=format==="Json";
        const blob=new Blob([json?JSON.stringify(c,null,2):intelligenceCsv(c)],{type:json?"application/json":"text/csv;charset=utf-8"});
        const a=document.createElement("a");
        a.href=URL.createObjectURL(blob);a.download="orvex-evidence."+format.toLowerCase();a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      };
    }
    byId("timeline").innerHTML=(limitNote(c)?'<p class="fine">'+escapeHtml(limitNote(c))+'</p>':"")+track(c);
    fitTrack();
    document.fonts?.ready.then(fitTrack);
    byId("intelThreat").innerHTML=rules(c)+'<div class="intel-groups">'+threat(c,factorName)+'</div>';
    const graph=byId("graph"), details=byId("intelDetails"), filters=byId("intelFilter");
    const kinds=[...new Set(c.nodes.map(n=>n.kind))];
    filters.replaceChildren(new Option(t("Tutti i tipi","All types"),""));
    for(const k of kinds) filters.add(new Option(word(k),k));
    byId("intelLegend").textContent=t("Linea continua: osservato · tratteggio: dichiarato","Solid: observed · dashed: declared")+" "+limitNote(c);
    const documented=c.edges.find(e=>e.relation==="listed_in");
    let table=false, selected=documented?.from ?? c.nodes[0]?.id;
    const show=id=>{
      selected=id;
      const rows=c.edges.filter(e=>e.from===id || e.to===id);
      details.replaceChildren();
      const title=document.createElement("strong");
      title.textContent=label(c,id)+" · "+rows.length+" "+(rows.length===1?t("relazione","relation"):t("relazioni","relations"));
      details.append(title);
      for(const row of rows){
        const [from,link,to,...rest]=relation(c,row), p=document.createElement("p"), proof=document.createElement("span");
        proof.textContent=[rest[0],rest[1],row.observedAt?day(row.observedAt):"n/a"].join(" · ");
        p.append(from+" → "+link+" → "+to+" ",proof);
        details.append(p);
      }
      if(!rows.length)details.append(document.createElement("br"),t("Nessuna relazione documentata","No documented relations"));
    };
    function draw(){
      const matching=id=>!filters.value || c.nodes.find(n=>n.id===id)?.kind===filters.value;
      const edges=c.edges.filter(e=>matching(e.from)||matching(e.to));
      const nodes=c.nodes.filter(n=>matching(n.id)||edges.some(e=>[e.from,e.to].includes(n.id)));
      for(const [id,on] of [["intelMap",!table],["intelTable",table]]){
        byId(id).classList.toggle("selected",on);byId(id).setAttribute("aria-pressed",on);
      }
      for(const id of ["intelIn","intelOut","intelReset"]) byId(id).disabled=table;
      scene?.destroy();scene=null;
      graph.replaceChildren();graph.classList.toggle("sheet",table);
      const first=nodes.some(n=>n.id===selected)?selected:nodes[0]?.id;
      if(table){
        const el=document.createElement("table");
        const header=el.createTHead().insertRow();
        for(const txt of (currentLanguage==="it"?["Da","Relazione","A","Tipo","Fonte","Data"]:["From","Relation","To","Basis","Source","Date"])){
          const th=document.createElement("th"); th.scope="col"; th.textContent=txt;header.append(th);
        }
        const body=el.createTBody();
        for(const edge of edges){
          const tr=body.insertRow();
          for(const cell of relation(c,edge)) tr.insertCell().textContent=cell;
        }
        graph.append(el);
        show(first);
      }else if(nodes.length){
        scene=evidenceMap(graph,{nodes,edges,caption:word,onSelect:show});
        scene.select(first);
        byId("intelIn").onclick=()=>scene.zoom(.15);byId("intelOut").onclick=()=>scene.zoom(-.15);byId("intelReset").onclick=()=>scene.zoom(0);
      }else show(first);
    }
    byId("intelTable").onclick=()=>{table=true;draw();};
    byId("intelMap").onclick=()=>{table=false;draw();};
    filters.onchange=()=>{selected=c.nodes.find(n=>n.kind===filters.value)?.id ?? c.nodes[0]?.id;draw();};
    draw();
    const geo=byId("intelGeo");
    geo.replaceChildren(c.geo.length?t("IP · area indicativa, non posizione fisica","IP · approximate region, not physical location"):
      t("Geolocalizzazione infrastrutturale non disponibile","Infrastructure geolocation unavailable"));
    for(const g of c.geo){
      const b=document.createElement("button");
      b.textContent=g.label+" · "+g.source+" / "+g.date;
      b.onclick=()=>focus(g);geo.append(b);
    }
    function focus(g){
      filters.value="";table=false;selected=g.id;draw();
      document.querySelector('[data-tab="map"]').click(); // On a phone the map may be in a closed pane.
      graph.scrollIntoView({block:"center"});
    }
    setMarkers(c.geo,focus);
  }
  let scene=null;
  function setMarkers(records,focus) {
    const canvas=byId("orvex3d");
    canvas.fusionMarkers={records,focus};
    canvas.dispatchEvent(new Event("fusion-markers"));
  }
  return {render,print,clear:()=>{
    setMarkers([],null);
    scene?.destroy();scene=null;
    for(const id of ["intelGeo","intelDetails","intelThreat","timeline","graph"])byId(id).replaceChildren();
    for(const id of ["intelIn","intelOut","intelReset","intelMap","intelTable","intelJson","intelCsv"])byId(id).onclick=null;
    byId("intelFilter").onchange=null;
  }};
})();
