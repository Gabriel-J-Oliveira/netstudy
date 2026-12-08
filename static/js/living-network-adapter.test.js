const assert = require("node:assert/strict");
const Adapter = require("./living-network-adapter.js");

const tasks = Adapter.practiceDefinitions();
assert.deepEqual(tasks.map(task=>task.id),["responder","lookup","sequence"]);
assert.deepEqual(tasks.map(task=>task.patternId),[
  "concept.arp.responder","concept.arp.table-lookup","concept.arp.sequence"
]);
assert.ok(tasks.every(task=>task.seed.startsWith("living-network-arp-")&&task.definition.generatorVersion==="2"));
assert.deepEqual(Adapter.practiceDefinitions().map(task=>task.definition),tasks.map(task=>task.definition));
assert.ok(tasks.every(task=>!Object.hasOwn(task.definition,"solution")&&!Object.hasOwn(task.definition,"answerKey")));

const responder=tasks[0].definition;
const responderHost=responder.visual.hosts.find(host=>host.ip===responder.visual.targetIp);
assert.ok(responderHost);
assert.equal(Adapter.evaluatePractice("responder",{values:{responder:"not-a-host"}}).correct,false);
assert.equal(Adapter.evaluatePractice("responder",{values:{responder:responderHost.id}}).correct,true);

const lookup=tasks[1].definition;
const targetIp=lookup.evidence.match(/Destino IPv4 a resolver: ([\d.]+)/)[1];
const matchingEntry=lookup.interaction.fields[0].options.find(option=>option.label.startsWith(targetIp+" →"));
assert.ok(matchingEntry);
assert.equal(Adapter.evaluatePractice("lookup",{values:{entry:matchingEntry.id}}).correct,true);
assert.equal(Adapter.evaluatePractice("lookup",{values:{entry:"missing"}}).correct,false);

const sequence=tasks[2].definition.interaction.fields[0].items;
const rank={inspect:0,request:1,reply:2,frame:3};
const correctOrder=sequence.map(item=>item.id).sort((a,b)=>rank[a]-rank[b]);
assert.equal(Adapter.evaluatePractice("sequence",{order:correctOrder}).correct,true);
assert.throws(()=>Adapter.evaluatePractice("unknown",{}),TypeError);

const demo=Adapter.simulateFirstNetwork();
assert.equal(demo.interrupted,false);
assert.equal(demo.result.status,"success");
assert.ok(demo.result.events.some(event=>event.id==="arp-request"));
assert.ok(demo.result.events.some(event=>event.id==="arp-reply"));
assert.ok(demo.result.events.some(event=>event.id==="delivered"));
for(const event of demo.result.events){
  const targets=Adapter.targets(event);
  assert.ok(Array.isArray(targets.interfaceIds));
  assert.ok(Array.isArray(targets.connectionIds));
  assert.ok(Object.hasOwn(event,"fromId")&&Object.hasOwn(event,"toId"));
}
assert.equal(demo.result.events.at(-1).tables.arp[0].ip,demo.bench.devices["pc-b"].config.ip);

console.log("Living Network adapter: 3 famílias existentes, avaliação determinística e missão calculada pelo simulador atual aprovados.");
