// Run with: node tools/check-package-cards.cjs. Every request is intercepted.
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
  let sales=false, left=0, refuse=false, hold=null;
  await page.context().route("**/*",async route=>{
    const req=route.request(), url=new URL(req.url()), name=url.pathname;
    if(url.origin!==origin) {if(!url.hostname.startsWith("fonts.")) unexpected.push(url.hostname); return route.abort();}
    if(name==="/public-config.js")return route.fulfill({contentType:"application/javascript",body:"window.ORVEX_API_BASE_URL=location.origin;"});
    if(name==="/api/v1/capabilities"){
      if(hold)await hold;
      if(sales==="offline")return route.abort();
      return route.fulfill({json:{api_version:3,package_sales:sales}});
    }
    if(name==="/api/v1/me")return route.fulfill({json:{plan:"free",usage:{used:1-left,limit:1,remaining:left}}});
    if(name==="/api/v1/billing/checkout"){
      issued.push({body:req.postDataJSON(),valid:/^[a-f0-9]{64}$/.test(req.headers()["x-fusion-access"]||"")});
      return route.fulfill({status:refuse?503:200,json:{url:refuse?"https://invalid.invalid/":"https://checkout.stripe.com/c/pay/local-only"}});
    }
    if(req.method()!=="GET") {unexpected.push(name);return route.abort();}
    if(name.startsWith("/api/v1/"))return route.fulfill({json:{available:false}});
    const file=path.resolve(root,"."+(name==="/"?"/index.html":name));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:""});
    return route.fulfill({path:file});
  });
  const el=sel=>page.locator(sel),visible=async sel=>el(sel).waitFor({state:"visible"});
  const card=plan=>'[data-plan="'+plan+'"]';
  const pick=async plan=>{
    const area=el(plan==="pro"?".price-card.pro h3":".price-card:first-child .price strong");
    await area.scrollIntoViewIfNeeded();
    const box=await area.boundingBox();
    if(mobile)await page.touchscreen.tap(box.x+22,box.y+13);
    else await page.mouse.click(box.x+23,box.y+12);
  };
  const cancel=async()=>{await el("#guestAccessDialog [value=cancel]").click();await el("#guestAccessDialog").waitFor({state:"hidden"});};
  try {
    await page.goto(origin+"/",{waitUntil:"domcontentloaded"});
    await el('[data-lang="'+lang+'"]').click();
    await visible("#trialPackages");
    await el("#trialPackages").click();
    await page.waitForFunction(()=>location.hash==="#pricing");
    await page.evaluate(()=>document.documentElement.style.scrollBehavior="auto");
    await page.waitForFunction(()=>document.querySelector("#salesSuspended").innerText.match(/sospesi|suspended/i));
    assert.equal(await el(".choose-package:enabled").count(),2);
    assert.equal(await el(".billing-toggle [aria-pressed=true]").count(),1);
    await pick("starter"); await visible("#packageDialog[open] #retryPackage:enabled");
    assert.equal(await el("#packageTitle").innerText(),"Starter · €29");
    assert.match(await el("#packageSummary").innerText(),/100/);
    assert.equal(await el("#guestAccessDialog").isVisible(),false);
    assert.equal(await el("#accessCode").inputValue(),"");
    assert.equal(issued.length,0);
    sales="offline";await el("#retryPackage").click();
    await page.waitForFunction(()=>/Riprova|retry/.test(document.querySelector("#packageStatus").textContent));
    await el("#closePackage").click();
    await el('[data-billing="annual"]').click();
    assert.equal(await el(".price-card.pro strong").innerText(),"€590");
    sales=true;
    await pick("pro"); await visible("#guestAccessDialog[open]");
    assert.equal(await el("#accessTitle").innerText(),"Pro · €590");
    assert.match(await el("#accessSummary").innerText(),/12/);
    assert.match(await el("#accessSummary").innerText(),/500/);
    assert.equal(issued.length,0);
    assert.equal(await el("#confirmAccess").isDisabled(),true);
    await el("#codeSaved").check();
    sales=false;
    await el("#confirmAccess").click();await visible("#accessError:not(:empty)");
    assert.equal(issued.length,0);
    assert.equal(await el("#secureCheckout").getAttribute("href"),null);
    await cancel();
    for(const [plan,term,amount] of [["starter","monthly",29],["starter","annual",290],["pro","monthly",59],["pro","annual",590]]){
      await el('[data-billing="'+term+'"]').click();
      sales=true;
      await el(card(plan)).focus();await page.keyboard.press("Enter");
      await visible("#guestAccessDialog[open]");
      assert.equal((await el("#accessTitle").innerText()).split("€").pop(),String(amount));
      assert.ok(await el("#salesSuspended").isHidden());
      assert.equal(await el("#codeSaved").isChecked(),false);
      await el("#codeSaved").check();
      const n=issued.length;
      await Promise.all([el("#confirmAccess").click(),el("#secureCheckout").waitFor({state:"visible"})]);
      assert.equal(issued.length,n+1);
      assert.deepEqual(issued[n],{body:{plan,billing:term},valid:true});
      assert.equal(await el("#secureCheckout").getAttribute("href"),"https://checkout.stripe.com/c/pay/local-only");
      assert.ok(await page.evaluate(()=>document.querySelector("#guestAccessDialog").scrollWidth<=document.querySelector("#guestAccessDialog").clientWidth+1));
      await cancel();
    }
    refuse=true;
    await el(card("starter")).click();await visible("#guestAccessDialog[open]");
    await el("#codeSaved").check();await el("#confirmAccess").click();await visible("#accessError:not(:empty)");
    assert.equal(await el("#secureCheckout").getAttribute("href"),null);
    assert.ok(await el("#salesSuspended").isVisible());
    await cancel();
    let release; hold=new Promise(r=>release=r);
    await el(card("pro")).click();await visible("#packageDialog[open]");await el("#closePackage").click();
    release(); hold=null;
    await page.waitForFunction(()=>!salesCheck);
    assert.equal(await el("dialog[open]").count(),0);
    await el("#restorePurchase").click();await visible("#guestAccessDialog[open]");
    assert.ok(await el("#accessSummary").isHidden());
    assert.equal(await el("#accessCode").isEditable(),true);
    await cancel();
    left=1;
    await page.evaluate(()=>refreshAccountStatus());
    assert.ok(await el("#trialPackages").isHidden()&&await el("#dossierPackages").isHidden());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
    console.log("OK",engine,width,height,lang,": trial -> selection, closed/offline, four packages, stop, recovery");
  } catch(e) {
    console.error("Failure",engine,width,lang,errors.slice(0,3),unexpected.slice(0,3),await page.evaluate(()=>[document.documentElement.lang,document.querySelector("#trialStatus")?.innerText,document.querySelector("#salesSuspended")?.textContent,document.querySelector("dialog[open] h2")?.textContent]));
    throw e;
  } finally {await page.close();}
}
(async()=>{
  for(const name of (process.env.ENGINES||"chromium,webkit").split(",")){
    const browser=await ({chromium,webkit}[name]).launch({headless:true,...(name==="chromium"&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
    try{
      for(const size of [[1440,900,"it"],[390,844,"it"],[844,390,"en"],[320,640,"en"]])await exercise(browser,...size,name);
    } finally {await browser.close();}
  }
})().catch(err=>{console.error(err.message.slice(0,540),err.stack.split("\n").filter(l=>l.includes("check-package")).slice(-3));process.exitCode=1;});
