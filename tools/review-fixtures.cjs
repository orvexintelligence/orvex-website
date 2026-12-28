// Synthetic collection records. No real targets or network lookups.
const d={dns:{ok:true,a:["192.0.2.1"],ns:["ns.example.invalid"],mx:["10 mail.example.invalid"],spf:["v=spf1 -all"],dmarc:["v=DMARC1"]},
 http:{ok:true,https:{ok:true,final_url:"https://site.invalid"},security_headers:{server:"fixture"},page_metadata:{title:"Sample",meta_generator:"Fixture"},checks:{has_https:true,has_hsts:true,has_content_security_policy:false,has_x_frame_options:true,has_x_content_type_options:true}},
 rdap:{ok:true,creation_date:"2021-01-03",last_changed_date:"2025-01-02",expiration_date:"2028-01-03",registrar:"Fixture",nameservers:["ns.invalid"],error:"fixture note"}};
const e={identity:{email:"user@example.invalid",domain:"example.invalid",syntax_valid:true},mail_dns:d.dns,domain_http:{ok:true,has_https:true,security_headers:{server:"fixture"}},
 breach_exposure:{ok:true,configured:true,breach_count:1,breaches:[{title:"Sample record",name:"Sample",breach_date:"2023-02-04",is_verified:true,is_fabricated:false,data_classes:["Email"]},{title:"Unproven record",name:"Unproven",is_verified:false,data_classes:["Passwords"]}]}};
// The app always reports the submitted address: its length matters for the layout.
const named=kind=>kind==="wallet"?"0x"+"1".repeat(40)+" | polygon":"Synthetic "+kind;
const modules={domain:d,email:e,company:{company_profile:{company_name:"Fixture Ltd",has_legal_suffix:true,vat_provided:true,domain_provided:true},domain_posture:{ok:true,domain:"example.invalid",modules:d},
 vat_vies:{ok:true,valid:true,vat_provided:true},registry_screening:{configured:false},sanctions_screening:{configured:false}},
 wallet:{wallet_profile:{ok:true,format_valid:true,chain:"polygon",chain_id:"137",address:"0x"+"1".repeat(40)},etherscan_account:{ok:true,configured:true,balance_verified:true,transaction_count_sample:2,native_balance:1,native_symbol:"POL",oldest_in_sample:"2026-11-01T10:00:00Z",newest_in_sample:"2026-11-30T10:00:00Z",recent_transactions:[{timestamp_iso:"2026-11-30T10:00:00Z"},{timestamp_iso:"2026-11-01T10:00:00Z"}]},risk_feed:{configured:false}},
 person:{identity_profile:{ok:true,name:"Fixture Person",name_basis:"declared"},public_links:{links:[]}}};
module.exports=Object.fromEntries(Object.entries(modules).map(([kind,mods])=>[kind,{
 entity_value:named(kind),entity_type:kind,risk_score:12,summary:"SIMULAZIONE / SIMULATION: synthetic evidence, no external lookup.",
 osint_data:{entity_type:kind,collected_at:"2026-12-01T10:00:00Z",
 ...(kind==="person"?{person:"Fixture Person"}:kind==="wallet"?{wallet:mods.wallet_profile.address,chain:"polygon"}:
 {domain:"example.invalid",...(kind==="email"?{email:"user@example.invalid"}:{})}),entity_value:named(kind),modules:mods,risk:{risk_score:12,risk_level:"low",findings:["Synthetic finding"]},
 briefing_source:"local"}}]));
