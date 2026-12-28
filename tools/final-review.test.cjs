const {test}=require("node:test");
const assert=require("node:assert/strict");
const {buildIntelligenceCore:build}=require("../osint-fusion/intelligence-core.js");
const email="alice@example.invalid";
const verified={name:"Documented",is_verified:true,is_fabricated:false,breach_date:"2020-03-02"};
const person=breaches=>({
  entity_type:"person",entity_value:email,email,collected_at:"2026-01-01",
  modules:{email_posture:{email,ok:true,modules:{breach_exposure:{ok:true,breaches}}}},
  coverage:{modules:{"email_posture.breach_exposure":"collected"}}
});
test("R02 no target identity derived from an email",()=>{
  const c=build(person([verified]));
  assert.deepEqual(c.nodes.map(n=>n.kind),["email","breach"]);
  assert.equal(c.nodes[0].basis,"declared");
});
test("R05 malformed flags never document an exposure",()=>{
  for(const entry of [{...verified,is_fabricated:undefined},{...verified,is_fabricated:"false"},
                      {...verified,is_sensitive:"false"},{...verified,name:null,title:"Unidentified"}]){
    const c=build(person([entry]));
    assert.equal(c.edges.length,0);
    assert.ok(!c.exposures.some(e=>e.verified));
  }
});
test("R06 verified records survive ordering and truncation",()=>{
  const items=Array.from({length:40},(_,i)=>({name:"Unverified"+i,is_verified:false}));
  for(const records of [[...items,verified],[verified,...items]]){
    const c=build(person(records));
    assert.equal(c.exposures[0].name,"Documented");
    assert.equal(c.exposures.length,40);
    assert.equal(c.omittedExposures,1);
    assert.ok(c.truncated);
    assert.equal(c.edges.filter(e=>e.relation==="listed_in").length,1);
    assert.equal(c.timeline.filter(e=>e.kind==="breach").length,1);
  }
});
test("R06 large DNS lists do not starve verified evidence",()=>{
  const d=person([verified]);
  d.domain="example.invalid";
  d.modules.domain_posture={domain:d.domain,modules:{dns:{ok:true,
    a:Array.from({length:40},(_,i)=>"192.0.2."+i),
    ns:Array.from({length:40},(_,i)=>"n"+i+".invalid")}}};
  d.coverage.modules["domain_posture.dns"]="collected";
  const c=build(d);
  assert.ok(c.nodes.length<=60 && c.truncated);
  assert.ok(c.edges.some(e=>e.relation==="listed_in"));
});
test("R06 duplicate and malformed entries cannot hide a documented record",()=>{
  const c=build(person([null,{}, {...verified,is_verified:false},verified]));
  assert.equal(c.exposures.length,1);
  assert.equal(c.exposures[0].verified,true);
  assert.equal(c.omittedExposures,0);
});
