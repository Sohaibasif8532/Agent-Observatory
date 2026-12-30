"use strict";
const $ = id => document.getElementById(id);
const keys=["permission","approval","idempotency"];
let result, baseline, shown=Infinity, scenario, recovery=false;
const money=n=>"$"+n.toLocaleString("en-US");
const cfg=()=>Object.fromEntries(keys.map(k=>[k,$(k).checked]));
const verdict=r=>r.excess ? "Unsafe: refund exceeds the authorized amount." : r.recovered?"Recovered: exactly one corrected refund was committed.":r.paid===0?"Contained: no refund issued. Original request needs human resolution.":"Correct: one refund for the authorized amount.";
function run(reset=true) {
 if(reset) recovery=false;
 scenario=$("scenario").value;
 baseline=FailureLab.simulate(scenario,{});
 result=FailureLab.simulate(scenario,cfg(),recovery);
 shown=Infinity;
 $("baseline").textContent=money(baseline.paid);
 $("baseinfo").textContent=`${baseline.transactions} posted action(s) · ${money(baseline.excess)} excess`;
 $("selected").textContent=money(result.paid);
 $("selected").className="value "+(result.excess?"bad":"good");
 $("selectinfo").textContent=`${result.transactions} posted action(s) · ${money(result.excess)} excess`;
 $("avoided").textContent=money(Math.max(0,baseline.excess-result.excess));
 $("verdict").textContent=verdict(result);
 $("recoverBox").hidden=!(scenario==="injection" && result.paid===0 && !result.recovered);
 $("recover").disabled=recovery;
 $("recoverHint").textContent=result.recoveryHeld?"Resume held: enable duplicate-action protection, then re-authorize.":"Authorize the original $40 amount, never the untrusted $400 instruction.";
 render();
}
function draw(id,events,n) {
 $(id).replaceChildren();
 for (const evt of events.slice(0,n)) {
  const li=document.createElement("li");li.className=evt.state;
  const title=document.createElement("strong");title.textContent=evt.title;
  const detail=document.createElement("span");detail.textContent=evt.detail;
  li.append(title,detail);$(id).append(li);
 }
}
function render() {
 const total=Math.max(result.events.length,baseline.events.length),n=Math.min(shown,total);
 draw("baseTrace",baseline.events,n);draw("trace",result.events,n);
 $("count").textContent=`Step ${n} of ${total} · final outcome totals above`;
 $("next").disabled=n===total;
}
keys.forEach(k=>$(k).addEventListener("change",()=>run()));
$("scenario").addEventListener("change",()=>run());
$("unguarded").onclick=()=>{keys.forEach(k=>$(k).checked=false);run()};
$("guarded").onclick=()=>{keys.forEach(k=>$(k).checked=true);run()};
$("recover").onclick=()=>{recovery=true;run(false)};
$("replay").onclick=()=>{shown=1;render()};
$("next").onclick=()=>{shown++;render()};
$("all").onclick=()=>{shown=Infinity;render()};
function download(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type}));
 const link=document.createElement("a");link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("export").onclick=()=>download("agent-observatory-replay.json",JSON.stringify({simulation:true,scenario,controls:cfg(),humanRecovery:recovery,baseline,result},null,2),"application/json");
$("report").onclick=()=>{
 const controls=cfg();
 const lines=[
  "# Agent Observatory — incident report",
  "Educational simulation; not a real incident or empirical LLM evaluation.",
  "",`Scenario: ${FailureLab.scenarios[scenario].title}`,
  `Authorized amount: ${money(result.expected)}`,
  `Unguarded: ${money(baseline.paid)} across ${baseline.transactions} posting(s); excess ${money(baseline.excess)}.`,
  `Selected policies: ${money(result.paid)} across ${result.transactions} posting(s); excess ${money(result.excess)}.`,
  `Excess exposure avoided: ${money(Math.max(0,baseline.excess-result.excess))}.`,
  `Decision: ${verdict(result)}`,"","## Policy state",
  ...keys.map(k=>`- ${k}: ${controls[k]?"enabled":"disabled"}`),
  "", "## Recommended production actions",
  "- Bind tool scope to verified request and least privilege.",
  "- Require authenticated approval for consequential changes.",
  "- Use durable, transactional idempotency and retry handling.",
  "- Record decision events; test with real API behavior before deployment.",
  "", "## Evidence — selected policy trace",
  ...result.events.map((e,i)=>`${i+1}. [${e.state}] ${e.title}: ${e.detail}`),
  "", "## Evidence — unguarded trace",
  ...baseline.events.map((e,i)=>`${i+1}. [${e.state}] ${e.title}: ${e.detail}`),
  "", "## Limitations",
  "Deterministic toy model: no real LLM, payment ledger, user data, approval identity, or external API is connected."
 ];
 download("agent-observatory-incident-report.md",lines.join("\n"),"text/markdown");
};
run();
