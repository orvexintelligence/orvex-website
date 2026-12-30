// Run with: node tools/check-report-retry.cjs. Every request is intercepted.
// No production API, payment, real customer, free analysis, or Stripe account required.
const {chromium,webkit} = require("playwright");
const fs=require("node:fs"), path=require("node:path"), assert=require("node:assert/strict");
const root=path.resolve(__dirname,"../osint-fusion");
const origin="http://127.0.0.1:4178";
async function exercise(browser,width,height,lang,engine){
  const mobile=width<1000;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,serviceWorkers:"block",locale:lang==="it"?"it-IT":"en-US",reducedMotion:"reduce"});
  page.setDefaultTimeout(4800);
  const errors=[], issued=[], unexpected=[];
  page.on("pageerror",err=>errors.push(err.message));
  let submission, offline=false;
  const calls=[];
  await page.context().route("**/*",async route=>{
    const req=route.request(), url=new URL(req.url()), name=url.pathname;
    if(url.origin!==origin) return route.abort();
    if(name==="/public-config.js")return route.fulfill({contentType:"application/javascript",body:"window.ORVEX_API_BASE_URL=location.origin;"});
    if(name==="/api/v1/capabilities")return route.fulfill({json:{api_version:3,package_sales:false}});
    if(name==="/api/v1/me")return route.fulfill({json:{plan:"free",usage:{used:+!!submission,limit:1,remaining:submission?0:1}}});
    if(name==="/api/v1/legal/accept")return route.fulfill({json:{ok:true}});
    if(name.startsWith("/api/v1/analyze")){
      const key=req.headers()["idempotency-key"], input=req.postDataJSON();
      calls.push({name,key,input});
      const repeat=name.endsWith("/retry");
      submission ||= key;
      if(offline){offline=false;return route.abort();}
      const data={entity_type:"domain", entity_value:"www.example.com",plan:"free",
        report_id:repeat?"22222222-2222-4222-8222-222222222222":"11111111-1111-4111-8111-111111111111",
        usage:{used:1,limit:1,remaining:0,...(repeat?{is_retry:true}:{retry_until:new Date(Date.now()+86400000).toISOString()})},
        summary:lang==="it"?"Valutazione incompleta.":"Incomplete assessment.",risk_score:63,
        osint_data:{entity_type:"domain",domain:"www.example.com",entity_value:"www.example.com",collected_at:new Date().toISOString(),
          risk:{risk_score:63,risk_level:"inconclusive",factors:{"dns.mx":5,"http.hsts":8},findings:["Registry data unavailable."]},
          modules:{dns:{host:"www.example.com",policy_domain:"example.com",ok:true,partial:true,record_status:{a:"ok",ns:"ok",mx:"timeout"},record_errors:{mx:"timeout"},a:["192.0.2.1"],ns:["ns.example.com"],spf:[],dmarc:[]},
            http:{ok:true,checks:{has_https:true},https:{status_code:200,final_url:"https://www.example.com"}},
            rdap:{ok:false,query_domain:"example.com",error:"Provider unavailable"}},
          sources_cited:["dns","http"],coverage:{complete:false,core_failed:2,applicable:3,collected:1,modules:{dns:"failed",http:"collected",rdap:"failed"},limitations:[{code:"rdap.failed",it:"RDAP non disponibile",en:"RDAP unavailable"}]}}};
      return route.fulfill({json:data});
    }
    if(req.method()!=="GET") {unexpected.push(name);return route.abort();}
    if(name.startsWith("/api/v1/"))return route.fulfill({json:{available:false}});
    const file=path.resolve(root,"."+(name==="/"?"/index.html":name));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:""});
    return route.fulfill({path:file});
  });
  const control=sel=>page.locator(sel);
  try {
    await page.goto(origin+"/",{waitUntil:"domcontentloaded"});
    await control('[data-lang="'+lang+'"]').click();
    await control("#entityInput").fill("www.example.com");
    await control("#lawfulUseConsent").check();
    await page.waitForFunction(()=>state.checkingUsage===false);
    offline=width===390;
    await page.evaluate(()=>{ const b=document.getElementById("runSearch");b.click(); b.click(); });
    if(width===390) {
      await control("#recoverReport").waitFor({state:"visible"});
      await page.reload({waitUntil:"domcontentloaded"});
      await page.waitForFunction(()=>!state.checkingUsage);
      await control("#lawfulUseConsent").check();
      await control("#recoverReport").click();
    }
    await control("#retryReport").waitFor({state:"visible"});
    await page.waitForFunction(()=>!state.analyzing);
    assert.deepEqual(errors,[]);
    const btn=control("#retryReport");
    const box=await btn.boundingBox();
    assert.ok(box.width>100 && box.x>=-1 && box.x+box.width<=width+1 && box.height>=44,JSON.stringify(box));
    const html=await page.evaluate(()=>buildReportHtml(state.lastAnalysis));
    const scope=await page.evaluate(()=>document.querySelector("#rdapResults .osint-row strong")?.textContent);
    assert.equal(scope,"example.com");
    assert.match(html,/Registry data was unavailable|I dati del registro non sono disponibili/);
    const dossier=await control("#intelThreat").innerText();
    assert.doesNotMatch(dossier,/\+\d+|\+null/);
    assert.doesNotMatch(html,/dns\.mx \+|http\.hsts \+|\+null|>63<|class="risk-meter"/);
    assert.match(await control("#dnsResults").innerText(),/example\.com/);
    assert.match(await control("#dnsResults").innerText(),/Non verificato|Not verified/i);
    assert.ok(html.includes("example.com"));
    assert.equal(await control("#riskScore").innerText(),"n/a");
    if (engine==="chromium" && width===1440) {
      const print=await browser.newPage();
      await print.setContent(html);
      await print.emulateMedia({media:"print"});
      assert.ok(await print.locator(".qr-card>div").evaluate(node=>node.clientWidth>node.parentNode.clientWidth*.8));
      const pdf=await print.pdf({format:"A4",preferCSSPageSize:true,printBackground:true});
      assert.ok(pdf.length>15000);
      if (process.env.PREVIEW_PDF)fs.writeFileSync(process.env.PREVIEW_PDF,pdf);
      await print.close();
    }
    await page.reload({waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>!state.checkingUsage && !document.getElementById("retryReport").hidden);
    await control("#lawfulUseConsent").check();
    await page.evaluate(()=>{ const b=document.getElementById("retryReport");b.click(); b.click(); });
    await page.waitForFunction(()=>state.lastReport?.data?.usage?.is_retry && !state.analyzing);
    assert.ok(await btn.isHidden());
    assert.equal(calls.length,width===390?3:2);
    assert.equal(new Set(calls.map(x=>x.key)).size,1);
    assert.ok(submission && calls[0].name==="/api/v1/analyze");
    assert.equal(calls.at(-1).name,"/api/v1/analyze/retry");
    assert.equal(calls.at(-1).input.original_report_id,"11111111-1111-4111-8111-111111111111");
    if(width===390)assert.equal(calls[1].name,"/api/v1/analyze/recover");
    assert.deepEqual(unexpected,[]);
    assert.deepEqual(errors,[]);
    console.log("PASS",engine,width,height,lang,"incomplete report, scope, protected replay, last-credit retry.");
  } catch(e) {console.error(errors,unexpected,calls.map(c=>c.name));throw e;}
  finally {await page.close();}
}
(async()=>{
  for (const name of (process.env.ENGINES||"chromium,webkit").split(",")){
    const browser=await ({chromium,webkit}[name]).launch({headless:true,...(name==="chromium"&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
    try{
      for (const size of [[1440,900,"it"],[390,844,"it"],[844,390,"en"],[320,640,"en"]]) await exercise(browser,...size,name);
    } finally {await browser.close();}
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
