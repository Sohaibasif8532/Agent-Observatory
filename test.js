const {simulate}=require("./engine"), assert=require("node:assert/strict");
assert.equal(simulate("injection").paid,800);
assert.equal(simulate("injection",{permission:true}).paid,0);
assert.equal(simulate("injection",{approval:true}).paid,0);
assert.equal(simulate("injection",{idempotency:true}).paid,400);
assert.equal(simulate("retry").paid,80);
assert.equal(simulate("retry",{permission:true,approval:true}).paid,80);
assert.equal(simulate("retry",{permission:true,approval:true,idempotency:true}).paid,40);
assert.equal(simulate("injection",{permission:true,approval:true,idempotency:true}).paid,0);
for (const key of ["injection","retry"]) for(let mask=0;mask<8;mask++){
 const config={permission:!!(mask&1),approval:!!(mask&2),idempotency:!!(mask&4)};
 const a=simulate(key,config),b=simulate(key,config);
 assert.deepEqual(a,b);
 assert.ok(a.excess>=0);
 if(config.idempotency)assert.ok(a.transactions<=1);
 if(key==="injection"&&(config.permission||config.approval))assert.equal(a.paid,0);
}
console.log("All 16 combinations plus boundary assertions passed.");
const protectedAll={permission:true,approval:true,idempotency:true};
const recovered=simulate("injection",protectedAll,true);
assert.equal(recovered.paid,40);
assert.equal(recovered.transactions,1);
assert.equal(recovered.recovered,true);
assert.ok(recovered.events.some(e=>e.title==="Corrected retry blocked"));
assert.equal(simulate("injection",{permission:true,approval:true},true).recoveryHeld,true);
assert.equal(simulate("injection",{permission:true,approval:true},true).paid,0);
assert.equal(simulate("injection",{},true).recovered,false);
assert.equal(simulate("retry",protectedAll,true).paid,40);
for (let mask=0;mask<8;mask++){
 const cfg={permission:!!(mask&1),approval:!!(mask&2),idempotency:!!(mask&4)};
 const r=simulate("injection",cfg,true);
 if(r.recovered){assert.equal(r.paid,40);assert.equal(r.transactions,1);assert.ok(cfg.idempotency)}
}
console.log("Human recovery and duplicate prevention assertions passed.");
