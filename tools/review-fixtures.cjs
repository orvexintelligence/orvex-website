// Synthetic collection records. No real targets or network lookups.
const d={dns:{ok:true,a:["192.0.2.1"],ns:["ns.example.invalid"],mx:["mail.example.invalid"],spf:["v=spf1 -all"],dmarc:["v=DMARC1"]},
 http:{ok:true,https:{ok:true,final_url:"https://site.invalid"},security_headers:{server:"fixture"},page_metadata:{title:"Sample",meta_generator:"Fixture"},checks:{has_https:true,has_hsts:true}},
 rdap:{ok:true,registrar:"Fixture",nameservers:["ns.invalid"],error:"fixture note"}};
const e={identity:{email:"user@example.invalid",domain:"example.invalid",syntax_valid:true},mail_dns:d.dns,domain_http:{ok:true,has_https:true,security_headers:{server:"fixture"}},
 breach_exposure:{ok:true,configured:true,breach_count:1,breaches:[{title:"Sample record",name:"Sample",data_classes:["Email"]}]}};
const modules={domain:d,email:e,company:{company_profile:{company_name:"Fixture Ltd",vat_provided:true,domain_provided:true},domain_posture:{ok:true,modules:d},
 vat_vies:{ok:true,valid:true,vat_provided:true},registry_screening:{configured:false},sanctions_screening:{configured:false}},
 wallet:{wallet_profile:{chain:"test",address:"0x"+"1".repeat(40)},etherscan_account:{ok:true,configured:true,native_balance_eth:"1.0",recent_transactions:[]},risk_feed:{configured:false}},
 person:{identity_profile:{name:"Fixture Person"},public_links:{links:["https://example.invalid"]},domain_posture:{ok:true,modules:d},email_posture:{ok:true,modules:e}}};
module.exports=Object.fromEntries(Object.entries(modules).map(([kind,mods])=>[kind,{
 entity_value:"Synthetic "+kind,entity_type:kind,risk_score:12,summary:"SIMULAZIONE / SIMULATION: synthetic evidence, no external lookup.",
 osint_data:{entity_type:kind,entity_value:"Synthetic "+kind,modules:mods,risk:{risk_score:12,risk_level:"low",findings:["Synthetic finding"]},
 sources_cited:["synthetic"],coverage:{collected:1,applicable:1,complete:true,modules:{fixture:"collected"},
 limitations:[{code:"fixture",it:"Solo dati di prova.",en:"Fixture data only."}]}}}]));
