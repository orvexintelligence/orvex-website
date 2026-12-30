const {test}=require("node:test");
const assert=require("node:assert/strict");
const {buildIntelligenceCore:build}=require("../osint-fusion/intelligence-core.js");
const fixtures=require("./review-fixtures.cjs");
function input(type="domain"){
  const row=structuredClone(fixtures[type].osint_data);
  row.coverage={complete:true,modules:Object.fromEntries(["dns","mail_dns","rdap","domain_posture.rdap","domain_posture.dns","breach_exposure","infrastructure_geo"].map(k=>[k,"collected"]))};
  return row;
}
test("normalize and combine observations without cross-report state",()=>{
  const d=input();d.modules.rdap.nameservers=["NS.EXAMPLE.INVALID."];
  const c=build(d);
  assert.equal(c.edges.find(e=>e.relation==="nameserver").sources.length,2);
  assert.equal(c.timeline.at(-1).phase,"scheduled");
  assert.ok(c.edges.every(e=>e.observedAt===d.collected_at));
  assert.equal(build(input("person")).edges.length,0);
  assert.equal(build(input("company")).edges[0].basis,"declared");
  assert.equal(build(input("wallet")).edges[0].basis,"declared");
});
test("partial and hostile fields fail closed",()=>{
  const d=input();d.modules.dns.a=["092.0.2.1","300.1.1.2","192.0.2.1"];
  d.modules.dns.ns=["<img>"];d.modules.dns.mx=["mx.invalid"];
  d.modules.dns.partial=true;d.modules.dns.record_status={a:"ok"};
  d.coverage.modules.dns="failed";d.coverage.complete=false;
  d.modules.rdap.last_changed_date="2026-02-30";
  const c=build(d);
  assert.equal(c.assessment.score,null);
  assert.equal(c.nodes.filter(n=>n.kind==="ip").length,1);
  assert.ok(!c.timeline.some(e=>e.kind==="registry_change"));
  assert.ok(!c.edges.some(e=>e.relation==="mail_exchange"));
  d.coverage.modules.dns="not_configured";
  assert.ok(!build(d).nodes.some(n=>n.kind==="ip"));
});
test("unverified exposure never becomes fact",()=>{
  const e=input("email");assert.ok(build(e).timeline.some(x=>x.kind==="breach"));
  e.modules.breach_exposure.breaches[0].is_verified=false;
  assert.ok(!build(e).nodes.some(n=>n.kind==="breach"));
  e.coverage.modules.breach_exposure="failed";assert.equal(build(e).exposures.length,0);
});
test("fabricated exposure never becomes fact",()=>{
  const e=input("email");e.modules.breach_exposure.breaches[0].is_fabricated=true;
  const c=build(e);
  assert.ok(!c.nodes.some(n=>n.kind==="breach"));assert.ok(c.exposures.every(x=>!x.verified));
});
test("a person's verified exposure is documented against the email, not the name",()=>{
  const p=input("person"),e=fixtures.email.osint_data;
  p.modules.email_posture={ok:true,email:"user@example.invalid",modules:structuredClone(e.modules)};
  assert.equal(build(p).exposures.length,0);
  p.coverage.modules["email_posture.breach_exposure"]="collected";
  const c=build(p),edge=c.edges.find(x=>x.relation==="listed_in");
  assert.deepEqual(c.exposures.map(x=>[x.name,x.verified]),[["Sample",true],["Unproven",false]]);
  assert.equal(c.nodes.find(n=>n.id===edge.from).kind,"email");
  assert.ok(c.edges.every(x=>x.from!==c.nodes[0].id && x.to!==c.nodes[0].id));
  assert.ok(c.timeline.some(x=>x.kind==="breach" && x.source==="email_posture.breach_exposure"));
  p.coverage.modules["email_posture.breach_exposure"]="failed";
  assert.equal(build(p).exposures.length,0);
});
test("the globe is procedural and no image is distributed with it",()=>{
  const fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"../osint-fusion");
  assert.deepEqual(fs.readdirSync(path.join(root,"vendor")).sort(),[".gitattributes","LICENSE","NOTICE.md","three.module.js"]);
  for(const name of ["three-scene.js","evidence-map.js","orbital-loader.js","index.html","app.js","vendor/NOTICE.md","vendor/.gitattributes"])
    assert.doesNotMatch(fs.readFileSync(path.join(root,name),"utf8"),/earth_atmos|TextureLoader|\.jpe?g/i);
});
test("only evidence-backed infrastructure coordinates",()=>{
  const d=input(), point={ip:"192.0.2.1",verified:true,lat:10,lon:20,source:"fixture",observed_at:d.collected_at};
  d.modules.infrastructure_geo={ok:true,records:[point,{...point,ip:"192.0.2.9"}]};
  assert.equal(build(d).geo.length,1);
  point.lat=91;assert.equal(build(d).geo.length,0);
  point.lat=10;d.entity_type="person";assert.equal(build(d).geo.length,0);
});
test("CSV resists formulas, embedded delimiters and quotes",()=>{
  const {intelligenceCsv}=require("../osint-fusion/intelligence-core.js");
  const d=input();d.modules.rdap.registrar='=SUM(10,20)"';
  assert.ok(intelligenceCsv(build(d)).includes('"\'=SUM(10,20)"""'));
});

test("an incomplete return keeps observations but not point values or cross-scope attribution",()=>{
  const data=input();
  data.domain=data.entity_value="www.example.com";
  data.modules.dns={ok:true,policy_domain:"example.com",a:["192.0.2.1"],ns:["ns.example.com"],mx:["10 mail.example.com"]};
  data.modules.rdap={ok:true,query_domain:"example.com",registrar:"Registry Example"};
  data.coverage.complete=false;
  data.risk={risk_score:63,factors:{"dns.mx":5,"http.hsts":8}};
  const c=build(data);
  assert.equal(c.assessment.score,null);
  assert.equal(c.factors.length,2);
  assert.ok(c.factors.every(item=>item.points===null));
  const owner=kind=>c.nodes.find(n=>n.id===c.edges.find(e=>e.relation===kind)?.from)?.label;
  assert.equal(owner("resolves_to"),"www.example.com");
  for(const relation of ["nameserver","mail_exchange","registered_via"]) assert.equal(owner(relation),"example.com");
  data.coverage.complete=true;
  const complete=build(data);
  assert.equal(complete.assessment.score,63);
  assert.deepEqual(complete.factors.map(x=>x.points),[5,8]);
});
