const {chromium}=require("playwright");
const {fork,execFileSync}=require("node:child_process");
const {once}=require("node:events");
const fs=require("node:fs/promises"),path=require("node:path"),assert=require("node:assert/strict");
const crypto=require("node:crypto");
const fixtures=require("./review-fixtures.cjs");
const root=path.join(__dirname,"..");
(async()=>{
 const source=await fs.readFile(path.join(root,"osint-fusion","index.html"),"utf8");
 assert.doesNotMatch(source,/127\.0\.0\.1|localhost|Risk score and AI memo/);
 const sha=execFileSync("git",["rev-parse","HEAD"],{cwd:root,encoding:"utf8"}).trim();
 const dirty=!!execFileSync("git",["status","--porcelain"],{cwd:root,encoding:"utf8"}).trim();
 const backend=process.env.FUSION_REVIEW_BACKEND||path.join(root,"..","fusion-api-enterprise","backend");
 const python=process.env.FUSION_REVIEW_PYTHON||path.join(root,"..","fusion-env312","Scripts","python.exe");
 const assess=`
import importlib, json, sys
from services.coverage import assess_coverage

def score(kind, data):
    mod = importlib.import_module("services.osint_" + kind)
    calculate = getattr(mod, "calculate_" + kind + "_risk")
    if kind == "company":
        score("domain", data["modules"]["domain_posture"])
    data["risk"] = calculate(data["modules"])
    return assess_coverage(data)

print(json.dumps({k:score(k,v["osint_data"]) for k,v in json.load(sys.stdin).items()}))
`;
 const assessed=JSON.parse(execFileSync(python,["-c",assess],
   {cwd:backend,input:JSON.stringify(fixtures),encoding:"utf8"}));
 for(const k of Object.keys(fixtures)) Object.assign(fixtures[k],{osint_data:assessed[k],risk_score:assessed[k].risk.risk_score});
 // The full Person report comes from the real collector, with only its providers replaced.
 const collectPerson=`
import json
from types import SimpleNamespace as Reply
from services import hibp, osint_domain, osint_email
from services.coverage import assess_coverage
from services.osint_person import collect_person_osint

dns = {"a":["192.0.2.1"],"ns":["ns.example.com"],"mx":["10 mail.example.com"],"spf":["v=spf1 -all"],"dmarc":["v=DMARC1"]}
records = [{"Name":"Documented","Title":"Documented","IsVerified":True,"IsFabricated":False,"BreachDate":"2023-02-04"},
           {"Name":"Unproven","Title":"Unproven","IsVerified":False}]
hibp.credential = lambda *a: "fixture"
hibp.budget = Reply(take=lambda *a: True)
hibp.requests = Reply(get=lambda *a, **k: Reply(status_code=200, ok=True, json=lambda: records), RequestException=OSError)
osint_email.mail_dns_check = osint_domain.dns_lookup = lambda d: dict(dns)
osint_email.domain_http_check = lambda d: {"has_https":True,"security_headers":{"hsts":"max-age=1"}}
osint_domain.http_security_check = lambda d: {"https":{"ok":True},"checks":{"has_https":True}}
osint_domain.rdap_lookup = lambda d: {"registrar":"Fixture","nameservers":["ns.example.com"],"creation_date":"2021-01-03"}
data = assess_coverage(collect_person_osint("Fixture Person | user@example.com | example.com"))
data.update(entity_value="Fixture Person", briefing_source="local")
print(json.dumps({"entity_value":"Fixture Person","entity_type":"person","risk_score":data["risk"]["risk_score"],"summary":"SIMULAZIONE / SIMULATION","osint_data":data}))
`;
 const person=JSON.parse(execFileSync(python,["-c",collectPerson],{cwd:backend,encoding:"utf8",env:{...process.env,PYTHONDONTWRITEBYTECODE:"1"}}));
 assert.equal(person.osint_data.coverage.complete,true);
 const dir=path.join(root,"..","fusion-preview-checks",sha+(dirty?"-worktree":""));
 await fs.mkdir(dir,{recursive:true});
 const preview=fork(path.join(__dirname,"preview-fusion.cjs"),[],{silent:true,env:{...process.env,FUSION_PREVIEW_PORT:"0"}});
 let browser;
 try {
 const [port]=await once(preview,"message"),origin="http://127.0.0.1:"+port;
 browser=await chromium.launch({channel:"msedge",headless:true,args:["--enable-unsafe-swiftshader"]});
 const {getDocument}=await import("pdfjs-dist/legacy/build/pdf.mjs");
 const {createCanvas}=require("@napi-rs/canvas");
 const manifest={sha,dirty,time:new Date().toISOString(),node:process.version,browser:browser.version(),reports:[],viewports:[]};
 for (const [view,w,h] of [["desktop",1440,900],["mobile",390,844],["compact",375,812],["wide-mobile",414,896]]) {
  const page=await browser.newPage({viewport:{width:w,height:h}});
  let checkoutEnabled=false,checkoutCalls=0,mode="current",pendingCode,ambiguous=false;
  const errors=[],violations=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error"&&!m.text().includes("404 (Not Found)")&&!(ambiguous&&m.text().includes("400 (Bad Request)")))errors.push(m.text());});
  await page.exposeFunction("recordCsp",kind=>violations.push(kind));
  await page.addInitScript(()=>document.addEventListener("securitypolicyviolation",e=>window.recordCsp(e.effectiveDirective)));
  await page.route("**/*",route=>{
    const u=new URL(route.request().url()),json=o=>route.fulfill({json:o});
    if(u.hostname==="fonts.googleapis.com")return route.fulfill({contentType:"text/css",body:""});
    if(u.origin!==origin)return route.abort();
    if(u.pathname.endsWith("/capabilities"))return mode==="legacy"?route.fulfill({status:404,body:""}):json({api_version:3,package_sales:checkoutEnabled,guest_portal:true});
    if(u.pathname.endsWith("/checkout")){checkoutCalls++;pendingCode=route.request().headers()["x-fusion-access"];return json({url:"https://checkout.stripe.com/c/pay/fixture"});}
    if(u.pathname.endsWith("/me") && route.request().headers()["x-fusion-access"]){
      const pro=route.request().headers()["x-fusion-access"]==="b".repeat(64);
      return json({plan:pro?"pro":"starter",usage:{kind:"package",used:1,remaining:pro?499:99,limit:pro?500:100,expires_at:pro?"2099-03-01T10:00:00Z":"2099-02-01T10:00:00Z"}});
    }
    if(ambiguous&&u.pathname.endsWith("/analyze"))return route.fulfill({status:400,json:{detail:"Identity Review input is ambiguous. Separate the fields with |"}});
    if(u.pathname==="/favicon.ico")return route.fulfill({status:204});
    return route.continue();
  });
  await page.goto(origin);
  const embedded=await page.evaluateHandle(()=>{const f=document.createElement("iframe");f.src=location.href;document.body.append(f);return f;});
  await (await embedded.asElement().contentFrame()).waitForLoadState("load");
  assert.ok(await embedded.evaluate(f=>f.contentDocument.documentElement.hidden),"Embedding must not expose the UI");
  await embedded.evaluate(f=>f.remove());
  await page.locator("#orvex3d").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1150);
  const measure=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
    const c=document.createElement("canvas");c.width=128;c.height=128;
    const ctx=c.getContext("2d");ctx.drawImage(document.querySelector("#orvex3d"),0,0,128,128);
    const a=ctx.getImageData(0,0,128,128).data;let lit=0,sum=0;
    for(let i=0;i<a.length;i+=4)if(a[i+3]>16&&a[i+2]>35){lit++;sum+=a[i+2];}
    resolve({lit,sum});
  })));
  const first=await measure();await page.waitForTimeout(400);const second=await measure();
  assert.ok(first.lit>10&&second.lit>10&&first.sum!==second.sum,"Globe blank or stationary: "+view+JSON.stringify({first,second}));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"viewport overflow: "+view);
  if(w<720)assert.ok(await page.locator(".nav-item").evaluateAll(items=>items.filter(x=>x.offsetHeight).every(x=>x.getBoundingClientRect().height>=44)),"Small mobile navigation target");
  await page.screenshot({path:path.join(dir,view+".png")});
  if(w<720){
    await page.evaluate(()=>window.scrollTo(0,0));
    for(const lang of ["it","en"]){
      await page.evaluate(lang=>applyLanguage(lang),lang);
      const visible=await page.locator(".dock .nav-item").evaluateAll(items=>items.filter(el=>{
        const b=el.getBoundingClientRect();
        return b.left>=0 && b.right<=innerWidth+1 && b.height>=44 && el.scrollWidth<=el.clientWidth+1 && document.getElementById(el.dataset.target);
      }).length);
      assert.equal(visible,4,"Navigation: "+view+" "+lang);
      await page.locator(".dock").screenshot({path:path.join(dir,view+"-nav-"+lang+".png")});
    }
  }
  for(const lang of ["it","en"]){
    await page.evaluate(lang=>applyLanguage(lang),lang);
    for(const term of ["annual","monthly"]){
      await page.locator('[data-billing="'+term+'"]').click();
      if(view==="mobile" && lang==="it")await page.locator("#pricing").screenshot({path:path.join(dir,"mobile-"+term+"-it.png")});
      const amounts=await page.locator(".price-card strong[data-monthly]").allTextContents();
      assert.deepEqual(amounts,term==="annual"?["€290","€590"]:["€29","€59"]);
      assert.equal(await page.locator(".pricing-grid .price-card").count(),2);
      assert.equal(await page.locator(".pricing-grid .price-card .access-button").count(),0);
      const suffix=await page.locator(".price-card em").allTextContents();
      assert.deepEqual(suffix,Array(2).fill(lang==="it"?(term==="annual"?"Pagamento unico · accesso per 12 mesi":"Pagamento unico · accesso per 1 mese"):(term==="annual"?"One-time payment · 12 months of access":"One-time payment · 1 month of access")));
      assert.match(await page.locator(".pricing-grid").innerText(),lang==="it"?/Briefing locale/:/Local briefing/);
    }
  }
  // On a phone the dossier shows one pane at a time.
  const pane=async name=>{if(w<720)await page.locator('[data-tab="'+name+'"]').click();};
  // N7: the full address must wrap, stay readable and be selectable at every size.
  const address=fixtures.wallet.osint_data.wallet;
  for(const lang of ["it","en"]){
    const wallet=await page.evaluate(({data,lang,address})=>{
      applyLanguage(lang);
      renderSimpleReport(data.entity_value,{...data,summary:"Wallet "+address});
      const tab=name=>innerWidth<720&&document.querySelector('[data-tab="'+name+'"]').click();
      const fits=el=>{const b=el.getBoundingClientRect();return b.width>0&&b.left>=0&&b.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1;};
      const panels=["map","memo","sources","threat"].flatMap(name=>{tab(name);
        return [...document.querySelectorAll(".panel,.verdict > *,#dnsResults *")].filter(el=>el.offsetWidth&&getComputedStyle(el).display!=="contents"&&!fits(el)).map(el=>name+" "+el.className);});
      const read=[["dossierName"],["dnsResults","sources"],["intelDetails","map"],["memo","memo"]].map(([id,name])=>{
        if(name)tab(name);
        const el=byId(id),selection=getSelection();
        selection.selectAllChildren(el);const copied=selection.toString();selection.removeAllRanges();
        return {id,fits:fits(el),full:copied.includes(address),size:parseFloat(getComputedStyle(el).fontSize)};
      });
      return {page:document.documentElement.scrollWidth,panels,read};
    },{data:fixtures.wallet,lang,address});
    assert.ok(wallet.page<=w+1,"Wallet overflow "+view+" "+lang+": "+wallet.page);
    assert.deepEqual(wallet.panels,[],"Wallet panels "+view);
    for(const item of wallet.read)assert.ok(item.fits&&item.full&&item.size>=13,"Wallet address "+view+" "+JSON.stringify(item));
    if(lang==="it")await page.locator(".dossier").screenshot({path:path.join(dir,view+"-wallet-address-it.png")});
  }
  await page.locator("#newCase").click();
  // Consent is never given for the visitor: not ticked on arrival, not remembered after use, required every time.
  await page.reload();assert.equal(await page.locator("#lawfulUseConsent").isChecked(),false);
  await page.locator("#entityInput").fill("example.invalid");await page.locator("#runSearch").click();
  await page.waitForFunction(()=>byId("toast").textContent.includes("lawful-use")||byId("toast").textContent.includes("uso lecito"));
  assert.ok(!await page.locator("body.has-live-report").count());assert.equal(await page.evaluate(()=>state.analyzing),false);
  // N1: an ambiguous identity asks for a correction and leaves the allowance alone.
  ambiguous=true;
  for(const lang of ["it","en"]){
    const before=await page.evaluate(lang=>{applyLanguage(lang);byId("toast").textContent="";return JSON.stringify([state.serverUsage,Object.entries(localStorage).filter(([k])=>!k.startsWith("ORVEX_LEGAL")).sort()]);},lang);
    await page.locator("#entityType").selectOption({label:"Identity Review"});
    await page.locator("#entityInput").fill("Mario a@example.com b@example.com");
    await page.locator("#lawfulUseConsent").check();await page.locator("#runSearch").click();
    await page.waitForFunction(text=>byId("toast").textContent.includes(text),lang==="it"?"Nessuna analisi consumata":"ambiguous");
    assert.ok(!await page.locator("body.has-live-report").count());
    assert.equal(await page.evaluate(()=>JSON.stringify([state.serverUsage,Object.entries(localStorage).filter(([k])=>!k.startsWith("ORVEX_LEGAL")).sort()])),before,"Allowance changed "+view);
    const toast=await page.locator("#toast").boundingBox();
    assert.ok(toast.x>=0&&toast.x+toast.width<=w+1,"Toast outside "+view);
    if(lang==="it")await page.screenshot({path:path.join(dir,view+"-identity-correction-it.png")});
  }
  ambiguous=false;
  manifest.viewports.push({view,w,h,first,second});
  if(view==="desktop"||view==="mobile"){
   mode="legacy";await page.locator('[data-plan="starter"]').click();
   await page.waitForFunction(()=>document.querySelector("#toast").textContent.match(/sospesi|suspended/i));
   assert.equal(checkoutCalls,0); mode="current";checkoutEnabled=true;
   await page.locator('[data-plan="starter"]').click();await page.locator("#guestAccessDialog").waitFor();
   assert.ok(await page.locator("#confirmAccess").isDisabled());
   await page.locator("#copyAccess").click();
   const download=page.waitForEvent("download");await page.locator("#downloadAccess").click();assert.equal((await download).suggestedFilename(),"orvex-access.txt");
   await page.locator("#codeSaved").check();await page.locator("#confirmAccess").click();
   await page.locator("#secureCheckout").waitFor();assert.equal(checkoutCalls,1);assert.equal(pendingCode.length,64);
   await page.locator("#guestAccessDialog button[value=cancel]").click();
   for(const letter of ["a","b"]){
     await page.locator("#restorePurchase").click();await page.locator("#accessCode").fill(letter.repeat(64));
     await page.locator("#confirmAccess").click();await page.locator("#guestAccessDialog").waitFor({state:"hidden"});
   }
   assert.equal(await page.locator("#packageChoice option").count(),2);
   await page.locator("#packageChoice").selectOption("0");
   await page.waitForFunction(()=>document.querySelector("#guestPlanUsage").textContent.includes("99")&&!document.querySelector("#guestPlanUsage").textContent.includes("499"));
   assert.ok(await page.locator("#guestManage").isHidden());
   assert.equal(await page.evaluate(()=>localStorage.getItem("fusion.packages")), "[]");
   await page.evaluate(()=>fusionAccessDialog());
   await page.locator("#lostAccess").click();
   await page.locator("#supportFingerprint").waitFor();
   const generated=await page.locator("#accessCode").inputValue();
   assert.match(generated,/^[0-9a-f]{64}$/);
   assert.equal(await page.locator("#supportFingerprint").textContent(),"FP1:"+crypto.createHash("sha256").update(generated).digest("hex"));
   await page.keyboard.press("Escape");
   await page.waitForFunction(()=>!document.getElementById("accessCode").value);
   await page.locator("#entityInput").fill("example.invalid");await page.locator("#lawfulUseConsent").check();await page.locator("#runSearch").click();
   await page.waitForSelector("body.has-live-report");await page.reload();await page.waitForSelector("body.has-live-report");
   await page.locator("#newCase").click();assert.equal(await page.evaluate(()=>sessionStorage.getItem("ORVEX_LAST_ANALYSIS_REPORT")),null);
   for(const [kind,data] of Object.entries(fixtures))for(const lang of ["en","it"]){
    await page.evaluate(({data,kind,lang})=>{
     applyLanguage(lang);renderSimpleReport(data.entity_value,data);
     const report=state.lastAnalysis;
     const probe='<fusion-probe data-fusion-probe="1">sample</fusion-probe>';
     function fuzz(v){return typeof v==="string"?v+probe:Array.isArray(v)?v.map(fuzz):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fuzz(x)])):v;}
     const inspect=r=>{const doc=new DOMParser().parseFromString(buildReportHtml(r),"text/html");
      if(doc.querySelector("fusion-probe,[data-fusion-probe],script,[onload],[onerror]"))throw Error("Unsafe report: "+kind);
      if(!doc.querySelector('meta[http-equiv="Content-Security-Policy"]'))throw Error("Missing CSP");};
     const mutated=fuzz(report);inspect(mutated);mutated.entityType=kind;inspect(mutated);
     document.getElementById("fusionPrintFrame")?.remove();
    },{data,kind,lang});
    if(kind==="domain"){
      assert.match(await page.locator("#intelThreat").innerText(),/http\.csp\s*\+8/);
      await pane("map");
      for(const fmt of ["Json","Csv"]){
        const downloaded=page.waitForEvent("download");
        await page.locator("#intel"+fmt).click();
        assert.equal((await downloaded).suggestedFilename(),"orvex-evidence."+fmt.toLowerCase());
      }
      await page.locator("#intelIn").click();
      await page.locator("#intelFilter").selectOption("ip");
      assert.match(await page.locator("#intelDetails").innerText(),/192\.0\.2\.1/);
      await page.locator("#intelTable").click();
      assert.equal(await page.locator("#graph tbody tr").count(),1);
      await page.locator("#intelMap").click();
      await page.locator("#intelFilter").selectOption("");
      await page.locator("#intelReset").click();
      await page.locator("#graph .node").nth(1).click({force:true});
      assert.equal(await page.locator('#graph .node[aria-pressed="true"]').count(),1);
      await page.locator(".graph-panel").screenshot({path:path.join(dir,view+"-graph-"+lang+".png")});
      await page.evaluate(data=>{
        data.coverage.modules.infrastructure_geo="collected";
        data.modules.infrastructure_geo={ok:true,records:[{verified:true,ip:"192.0.2.1",lat:10,lon:20,source:"fixture",observed_at:data.collected_at}]};
        intelView.render(data);
      },data.osint_data);
      await pane("sources");await page.locator("#intelGeo button").click();
      assert.ok(await page.locator("#graph").isVisible(),"Infrastructure point must open the map");
      assert.match(await page.locator("#intelDetails").innerText(),/192\.0\.2\.1/);
      await page.evaluate(()=>intelView.render(state.lastAnalysis.osintData));
      assert.equal(await page.locator("#intelGeo button").count(),0);
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Report overflow "+kind+" "+view);
    if(kind==="person")assert.match(await page.locator("#memo").innerText(),lang==="it"?/Solo dati forniti/:/User-provided data only/);
    await page.locator("#exportReportSearch:visible, #exportReportInline:visible, #exportReport:visible").first().click();
    const frame=page.locator("#fusionPrintFrame");
    assert.equal(await frame.getAttribute("sandbox"),"allow-same-origin allow-modals");
    await frame.contentFrame().locator("body h1").first().waitFor({state:"attached"});
    const html=await frame.evaluate(f=>f.contentDocument.documentElement.outerHTML);
    assert.match(html,/Orvex Analyst/);
    if(kind==="domain")assert.match(html,/http\.csp \+8/);
    if(kind==="wallet"){assert.match(html,/1 POL/);assert.doesNotMatch(html,/\d ETH|First Seen/);}
    if(kind==="email")assert.match(html,lang==="it"?/Unproven record · non verificato/:/Unproven record · unverified/);
    if(kind==="person")assert.match(html,lang==="it"?/Solo dati forniti/:/User-provided data only/);
    const name=[view,kind,lang].join("-"),printer=await browser.newPage({viewport:{width:w,height:h}});
    await printer.setContent(html);const bytes=await printer.pdf({preferCSSPageSize:true,printBackground:true,path:path.join(dir,name+".pdf")});await printer.close();
    const loading=getDocument({data:new Uint8Array(bytes),useSystemFonts:true});const pdf=await loading.promise;let pages=pdf.numPages;
    for(let n=1;n<=pages;n++){const p=await pdf.getPage(n);const vp=p.getViewport({scale:.8});
     const canvas=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height));await p.render({canvas,canvasContext:canvas.getContext("2d"),viewport:vp}).promise;
     assert.ok((await p.getTextContent()).items.length>0,"Empty page "+name+":"+n);
     await fs.writeFile(path.join(dir,name+"-"+n+".png"),canvas.toBuffer("image/png"));p.cleanup();}
    await loading.destroy();manifest.reports.push({name,pages,sha256:crypto.createHash("sha256").update(bytes).digest("hex")});
   }
   for(const lang of ["en","it"]){
    const limits=await page.evaluate(({person,lang,wallet})=>{
      applyLanguage(lang);
      const data=person.osint_data, breaches=data.modules.email_posture.modules.breach_exposure.breaches;
      const verified=breaches[0];
      breaches.splice(0,2,...Array.from({length:40},(_,i)=>({name:"Unverified"+i,is_verified:true})),verified);
      renderSimpleReport(person.entity_value,person);
      const partial=buildReportHtml(state.lastAnalysis), timeline=byId("timeline").textContent;
      const graph=byId("intelLegend").textContent, documented=breachSummary({breaches}).documented.length;
      const account=wallet.osint_data.modules.etherscan_account;
      Object.assign(account,{ok:false,partial:true,balance_verified:false,native_balance:null});
      wallet.osint_data.coverage.complete=false;
      renderSimpleReport(wallet.entity_value,wallet);
      return {partial,timeline,graph,documented,walletHtml:buildReportHtml(state.lastAnalysis),
        walletUI:byId("httpResults").textContent,score:byId("riskScore").textContent};
    },{person,lang,wallet:fixtures.wallet});
    const note=lang==="it"?/omessi: 1/:/omitted: 1/;
    for(const text of [limits.partial,limits.timeline,limits.graph])assert.match(text,note);
    assert.match(limits.timeline,/Documented/);
    assert.equal(limits.documented,1);
    for(const text of [limits.walletHtml,limits.walletUI]){
      assert.doesNotMatch(text,/0 POL/);
      assert.match(text,lang==="it"?/Dati incompleti/:/Incomplete data/);
    }
    assert.equal(limits.score,"n/a");
    const report=await page.evaluate(({person,lang})=>{
      applyLanguage(lang);renderSimpleReport(person.entity_value,person);return buildReportHtml(state.lastAnalysis);
    },{person,lang});
    for(const panel of ["#httpResults","#rdapResults"]){
      assert.match(await page.locator(panel).textContent(),lang==="it"?/Raccolto/:/Collected/);
      assert.doesNotMatch(await page.locator(panel).textContent(),/Gap|Dato mancante/);
    }
    assert.doesNotMatch(report,/>(?:Gap|Dato mancante)</);assert.match(report,/Documented · email_posture\.breach_exposure/);
    const details=await page.locator("#intelDetails").textContent();
    assert.match(details,/user@example.com/);
    assert.match(details,/Documented/);
    assert.doesNotMatch(details,/Fixture Person/);
    assert.ok(await page.locator('#graph button[title="Documented"]').evaluate(button=>{
      const b=button.getBoundingClientRect(),g=button.closest("#graph").getBoundingClientRect();
      return b.left>=g.left && b.right<=g.right && b.top>=g.top && b.bottom<=g.bottom;
    }),"Verified exposure outside graph at "+view);
    const threat=await page.locator("#intelThreat").textContent();
    assert.match(threat,/Documented · email_posture\.breach_exposure/);
    assert.match(threat,lang==="it"?/Unproven · Non verificato/:/Unproven · Unverified/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Person evidence overflow "+view);
    if(lang==="it")for(const [name,panel] of [["threat","#intelThreat"],["graph",".graph-panel"]]){
      await pane(name==="graph"?"map":name);
      await page.locator(panel).screenshot({path:path.join(dir,view+"-person-evidence-"+name+"-it.png")});
    }
   }
   await page.evaluate(()=>exportProfessionalPdf());
   assert.equal(await page.locator("#fusionPrintFrame").getAttribute("sandbox"),"allow-same-origin allow-modals");
  }
  if(view==="compact"){
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.addInitScript(()=>{Object.defineProperty(window,"WebGL2RenderingContext",{value:undefined});});
    await page.reload();
    await page.waitForSelector("body.no-webgl");
    assert.ok(await page.locator("#runSearch").isVisible());
  }
  assert.deepEqual(errors,[],view+": "+JSON.stringify(errors));assert.deepEqual(violations,[]);await page.close();
 }
 assert.equal(manifest.reports.length,20);
 manifest.images={};
 for(const file of (await fs.readdir(dir)).filter(n=>n.endsWith(".png")).sort())
   manifest.images[file]=crypto.createHash("sha256").update(await fs.readFile(path.join(dir,file))).digest("hex");
 await fs.writeFile(path.join(dir,"manifest.json"),JSON.stringify(manifest,null,2));
 console.log("PASS: 4 viewports; 20 PDFs plus per-page PNG; both languages; DOM and browser checks. "+dir);
 }finally{if(browser)await browser.close();preview.kill();}
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
