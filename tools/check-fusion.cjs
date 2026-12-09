const {chromium} = require("playwright");
const {PNG} = require("pngjs");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

(async () => {
  const dir = path.resolve(process.env.FUSION_ARTIFACTS || "../fusion-preview-checks");
  fs.mkdirSync(dir,{recursive:true});
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || "msedge",headless:true,
    args:["--enable-unsafe-swiftshader"]});
  try {
    for (const [view,width,height] of [["desktop",1440,900],["mobile",390,844]]) {
      const page = await browser.newPage({viewport:{width,height}});
      const errors = [];
      page.on("pageerror", e => errors.push(e.name+": "+e.message));
      await page.route("**/*",route => {
        const url = new URL(route.request().url());
        return (url.origin === "http://127.0.0.1:4178" || url.hostname === "cdn.jsdelivr.net" && url.pathname === "/npm/three@0.165.0/build/three.module.js")
          ? route.continue() : route.abort();
      });
      await page.goto("http://127.0.0.1:4178",{waitUntil:"domcontentloaded"});
      assert.equal(await page.locator(".kpi-grid").isVisible(), false);
      await page.locator("#orvex3d").scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      const pixels = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => {
        const el=document.querySelector("#orvex3d"), c=document.createElement("canvas");
        c.width=128; c.height=128;
        const ctx=c.getContext("2d"); ctx.drawImage(el,0,0,128,128);
        const px=ctx.getImageData(0,0,128,128).data;
        let lit=0, sum=0; for(let i=0;i<px.length;i+=4) if(px[i+3]>16 && px[i+2]>35) {lit++;sum+=px[i+2];}
        resolve({lit,sum});
      })));
      const first=await pixels(); await page.waitForTimeout(400); const second=await pixels();
      await page.screenshot({path:path.join(dir,view+".png")});
      const screen=PNG.sync.read(fs.readFileSync(path.join(dir,view+".png"))); assert.equal(screen.width,width);
      await page.locator("#entityInput").fill("example.invalid");
      await page.locator("#lawfulUseConsent").check();
      await page.locator("#runSearch").click();
      await page.waitForSelector("body.has-live-report",{timeout:12000});
      const report=await page.evaluate(() => buildReportHtml(state.lastAnalysis));
      const printer=await browser.newPage({viewport:{width,height}});
      await printer.setContent(report);
      await printer.pdf({path:path.join(dir,view+".pdf"),preferCSSPageSize:true});
      await printer.close();
      await page.locator("#restorePurchase").click();
      assert.equal(await page.locator("#guestAccessDialog").isVisible(),true);
      console.log(view,JSON.stringify({first,second,errors}));
      assert.deepEqual(errors,[]);
      assert.ok(first.lit>10 && second.lit>10 && first.sum!==second.sum,"Globe must render and move");
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(err=>{console.error(err.message); process.exitCode=1;});
