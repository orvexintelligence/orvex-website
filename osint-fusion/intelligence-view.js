"use strict";
// All report text enters markup through escapeHtml; no active source links.
const intelView = (() => {
  const count = list => String(list.length).padStart(2,"0");
  const names = {
    registration:"Registrazione",registry_change:"Aggiornamento RDAP",expiration:"Scadenza",
    breach:"Violazione",collection:"Raccolta",historical:"Storico",scheduled:"Previsto",
    observation:"Osservazione",undated:"Riferimento assente",observed:"Osservato",declared:"Dichiarato",
    listed_in:"Presente in",registered_via:"Registrar",mail_exchange:"Server MX",nameserver:"Nameserver",
    resolves_to:"Record A",declared_chain:"Rete indicata",submitted_domain:"Dominio indicato",email_domain:"Dominio email",
    target:"Soggetto",email:"Email",domain:"Dominio",ip:"IP",chain:"Rete",registrar:"Registrar"
  };
  const word = k => fusionText(names[k] || k,k.replaceAll("_"," "));
  const label = (core,id) => core.nodes.find(n=>n.id===id)?.label || "";
  const relation = (c,e) => [label(c,e.from),word(e.relation),label(c,e.to),word(e.basis),e.sources.join(" + "),e.observedAt||"n/a"];
  function threat(c) {
    const t=fusionText;
    const checks=c.assessment.coverage;
    const absent=c.factors.filter(f=>/^(dns|mail_dns|http|domain_http)\./.test(f.key)
      && checks.some(m=>m.source===f.source && m.status==="collected"));
    const potential=c.factors.filter(f=>!absent.includes(f) && !f.key.startsWith("breach_exposure."));
    const groups=[
      [t("Fonti con risposta","Confirmed collection"),checks.filter(x=>x.status==="collected").map(x=>x.source)],
      [t("Controlli non rilevati","Controls not detected"),absent.map(x=>x.key)],
      [t("Segnali da valutare","Potential anomalies"),[...potential.map(x=>x.key),...c.exposures.filter(x=>!x.verified).map(x=>x.name+" · "+t("Non verificato","Unverified"))]],
      [t("Verifiche non completate","Checks not completed"),checks.filter(x=>!["collected","local_check","not_applicable"].includes(x.status)).map(x=>x.source+" · "+x.status)],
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
      escapeHtml(c.factors.map(x=>x.key+" +"+x.points).join(" · ")||t("Contributi non disponibili","No contributions available"))+'</p>';
  }
  function limitNote(c) {
    if(!c.truncated)return "";
    return fusionText("Vista parziale: limite di visualizzazione raggiunto.","Partial view: display limit reached.")+
      (c.omittedExposures?fusionText(" Record di esposizione omessi: "," Exposure records omitted: ")+c.omittedExposures:"");
  }
  function chronology(c) {
    return c.timeline.map(e=>'<article class="event"><time>'+escapeHtml(e.date)+'</time><div><strong>'+
      escapeHtml(word(e.kind)+" · "+word(e.phase))+'</strong><p>'+escapeHtml(e.subject+" / "+e.source)+'</p></div></article>').join("") ||
      escapeHtml(fusionText("Nessuna data verificabile","No verifiable dates"));
  }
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
    byId("timeline").innerHTML=escapeHtml(limitNote(c))+chronology(c);
    byId("intelThreat").innerHTML=explanation(c)+ '<div class="intel-groups">'+threat(c)+'</div>';
    const graph=byId("graph"), details=byId("intelDetails"), filters=byId("intelFilter");
    const kinds=[...new Set(c.nodes.map(n=>n.kind))];
    filters.replaceChildren(new Option(t("Tutti i tipi","All types"),""));
    for(const k of kinds) filters.add(new Option(word(k),k));
    byId("intelLegend").textContent=t("Linea continua: osservato · tratteggio: dichiarato","Solid: observed · dashed: declared")+" "+limitNote(c);
    const documented=c.edges.find(e=>e.relation==="listed_in");
    let scale=null, table=false, selected=documented?.from ?? c.nodes[0]?.id;
    const select=id=>{
      selected=id;
      graph.querySelectorAll("[data-node]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.node===id));
      const rows=c.edges.filter(e=>e.from===id || e.to===id);
      details.replaceChildren();
      const title=document.createElement("strong");
      title.textContent=label(c,id)+" · "+count(rows);
      details.append(title);
      for(const row of rows){
        const p=document.createElement("p");
        p.textContent=relation(c,row).join(" / ");
        details.append(p);
      }
      if(!rows.length)details.append(document.createElement("br"),t("Nessuna relazione documentata","No documented relations"));
    };
    function draw(){
      const matching=id=>!filters.value || c.nodes.find(n=>n.id===id)?.kind===filters.value;
      const edges=c.edges.filter(e=>matching(e.from)||matching(e.to));
      const nodes=c.nodes.filter(n=>matching(n.id)||edges.some(e=>[e.from,e.to].includes(n.id)));
      byId("intelMap").classList.toggle("selected",!table);
      byId("intelTable").classList.toggle("selected",table);
      for(const id of ["intelIn","intelOut","intelReset"]) byId(id).disabled=table;
      graph.replaceChildren();
      if(table){
        const el=document.createElement("table");
        const header=el.createTHead().insertRow();
        for(const txt of (currentLanguage==="it"?["Da","Relazione","A","Tipo","Fonte","Data"]:["From","Relation","To","Basis","Source","Date"])){
          const th=document.createElement("th"); th.textContent=txt;header.append(th);
        }
        const body=el.createTBody();
        for(const edge of edges){
          const tr=body.insertRow();
          for(const cell of relation(c,edge)) tr.insertCell().textContent=cell;
        }
        graph.append(el);
      }else{
        const stage=document.createElement("div");
        stage.className="intel-stage";
        const coords=new Map(), buckets=[[],[],[]];
        // Keep the submitted name isolated without pushing the verified email pair off screen.
        if(data.entity_type==="person" && documented){
          for(const n of nodes){
            if(n.kind==="target")continue;
            buckets[edges.some(e=>e.to===n.id)?2:1].push(n);
          }
          buckets[1].push(...nodes.filter(n=>n.kind==="target"));
        }else{
          nodes.forEach(n=>buckets[n.id==="n0"?0:edges.some(e=>e.from===n.id)?1:2].push(n));
        }
        const columns=buckets.filter(b=>b.length);
        const w=Math.max(1,columns.length)*192, h=Math.max(292,...columns.map(b=>b.length*80));
        columns.forEach((b,i)=>b.forEach((n,j)=>coords.set(n.id,[96+i*192,h*(j+.5)/b.length])));
        const fit=Math.max(.7,Math.min(1,(graph.clientWidth-4)/w));
        scale=scale??fit;
        const size=()=>{stage.style.width=w*scale+"px";stage.style.height=h*scale+"px";stage.style.setProperty("--zoom",scale);};
        size();
        const ns="http://www.w3.org/2000/svg", svg=document.createElementNS(ns,"svg");
        svg.setAttribute("viewBox","0 0 "+w+" "+h);stage.append(svg);
        for(const e of edges){
          const line=document.createElementNS(ns,"line");
          const [x1,y1]=coords.get(e.from),[x2,y2]=coords.get(e.to);
          for(const [k,v] of Object.entries({x1,y1,x2,y2}))line.setAttribute(k,v);
          if(e.basis==="declared")line.setAttribute("stroke-dasharray","5 5");
          svg.append(line);
        }
        for(const n of nodes){
          const b=document.createElement("button"),[x,y]=coords.get(n.id);
          b.type="button";b.dataset.node=n.id;b.title=n.label;
          b.style.left=x/w*100+"%";b.style.top=y/h*100+"%";
          const caption=document.createElement("small");caption.textContent=word(n.kind);
          b.append(caption,n.label);b.onclick=()=>select(n.id);stage.append(b);
        }
        graph.append(stage);
        const zoom=d=>{scale=d?Math.min(2,Math.max(.7,scale+d)):fit;size();center();};
        const center=()=>{graph.scrollLeft=0;graph.scrollTop=(stage.offsetHeight-graph.clientHeight)/2;};
        byId("intelIn").onclick=()=>zoom(.15);byId("intelOut").onclick=()=>zoom(-.15);byId("intelReset").onclick=()=>zoom(0);
        center();
      }
      select(nodes.some(n=>n.id===selected)?selected:nodes[0]?.id);
    }
    graph.onpointerdown=e=>{
      if(e.pointerType!=="mouse" || e.target.closest("button") || table)return;
      const x=e.clientX+graph.scrollLeft, y=e.clientY+graph.scrollTop;
      graph.setPointerCapture(e.pointerId);
      graph.onpointermove=m=>{graph.scrollTo(x-m.clientX,y-m.clientY);};
      graph.onlostpointercapture=()=>{graph.onpointermove=null;};
    };
    byId("intelTable").onclick=()=>{table=true;draw();};
    byId("intelMap").onclick=()=>{table=false;draw();};
    filters.onchange=()=>{scale=null;selected=c.nodes.find(n=>n.kind===filters.value)?.id;draw();};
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
      graph.querySelector('[aria-pressed="true"]')?.scrollIntoView({block:"center",inline:"center"});
    }
    setMarkers(c.geo,focus);
  }
  function setMarkers(records,focus) {
    const canvas=byId("orvex3d");
    canvas.fusionMarkers={records,focus};
    canvas.dispatchEvent(new Event("fusion-markers"));
  }
  return {render,print,clear:()=>{
    setMarkers([],null);
    for(const id of ["intelGeo","intelDetails","intelThreat","timeline","graph"])byId(id).replaceChildren();
    for(const id of ["intelIn","intelOut","intelReset","intelMap","intelTable","intelJson","intelCsv"])byId(id).onclick=null;
    byId("intelFilter").onchange=null;
    byId("graph").onpointerdown=null;
  }};
})();
