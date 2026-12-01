const test = require("node:test");
const assert = require("node:assert/strict");
const model = require("./lacp-model.js");

test("chaves numéricas diferentes entre sistemas formam grupo quando as associações de parceiro são coerentes", () => {
  const group = model.createGroup({
    systemA:{id:"SW-ADM",key:101}, systemB:{id:"SW-DC",key:44},
  });
  assert.equal(group.state, "up");
  assert.deepEqual(group.selectedMemberIds, ["member-1","member-2"]);
  assert.equal(group.members[0].local.key, 101);
  assert.equal(group.members[0].remote.key, 44);
  assert.equal(group.members[0].local.partnerKey, 44);
  assert.equal(group.members[0].remote.partnerKey, 101);
});

test("exclui membro cuja chave destoa do grupo local sem exigir igualdade numérica entre os switches", () => {
  const group = model.createGroup({systemA:{key:10},systemB:{key:20},members:[
    {id:"m1"}, {id:"m2",local:{key:11}},
  ]});
  assert.deepEqual(group.selectedMemberIds, ["m1"]);
  assert.equal(group.nominalCapacityMbpsPerDirection, 1000);
  assert.equal(group.members[1].compatible, false);
  assert.ok(group.members[1].compatibilityReasons.includes("local-group-key-mismatch"));
});

test("recusa associação de parceiro inconsistente em vez de inferir o outro sistema pelo texto", () => {
  const group = model.createGroup({members:[
    {id:"m1"}, {id:"m2",remote:{partnerSystemId:"SW-UNKNOWN"}},
  ]});
  assert.deepEqual(group.selectedMemberIds, ["m1"]);
  assert.ok(group.members[1].compatibilityReasons.includes("remote-partner-association-mismatch"));
  assert.ok(group.members[1].compatibilityReasons.includes("partner-system-mismatch"));
});

test("Active + Active e Active + Passive podem negociar; Passive + Passive não inicia", () => {
  assert.equal(model.createGroup({modeA:"active",modeB:"active"}).state, "up");
  assert.equal(model.createGroup({modeA:"active",modeB:"passive"}).state, "up");
  const passive = model.createGroup({modeA:"passive",modeB:"passive"});
  assert.equal(passive.negotiationStarted, false);
  assert.equal(passive.state, "down");
  assert.equal(passive.reason, "passive-passive");
});

test("incompatibilidade de velocidade também deixa o membro fora do grupo", () => {
  const group = model.createGroup({members:[
    {id:"m1"}, {id:"m2",remote:{speed:100}},
  ]});
  assert.deepEqual(group.selectedMemberIds, ["m1"]);
  assert.ok(group.members[1].compatibilityReasons.includes("speed-mismatch"));
});

test("fluxo único permanece em um membro e capacidade nominal do grupo não vira velocidade garantida", () => {
  const group = model.createGroup();
  const result = model.distribute(group, [{id:"flow-a",key:"pc-a-web"}], "single");
  assert.equal(group.nominalCapacityMbpsPerDirection, 2000);
  assert.equal(result.flows[0].memberId, "member-1");
  assert.equal(result.flows.length, 1);
});

test("fluxos podem distribuir ou colidir de forma determinística", () => {
  const group = model.createGroup();
  const flows = [{id:"a"},{id:"b"},{id:"c"}];
  assert.deepEqual(model.distribute(group, flows, "balanced").flows.map((flow) => flow.memberId), ["member-1","member-2","member-1"]);
  assert.deepEqual(model.distribute(group, flows, "collision").flows.map((flow) => flow.memberId), ["member-1","member-1","member-1"]);
});

test("falha parcial reduz capacidade; falha total interrompe grupo; restore preserva compatibilidade", () => {
  const group = model.createGroup({systemA:{key:5},systemB:{key:17}});
  const partial = model.failMember(group, "member-1");
  assert.equal(partial.state, "up");
  assert.equal(partial.nominalCapacityMbpsPerDirection, 1000);
  assert.equal(partial.stpView, "one-logical-link");
  const total = model.failMember(partial, "member-2");
  assert.equal(total.state, "down");
  assert.equal(total.stpView, "no-link");
  const restored = model.restore(total);
  assert.equal(restored.state, "up");
  assert.equal(restored.nominalCapacityMbpsPerDirection, 2000);
  assert.equal(restored.members[1].remote.key, 17);
});

test("limita membros e fluxos apresentados", () => {
  const group = model.createGroup({members:Array.from({length:10}, (_, i) => ({id:`m${i}`}))});
  assert.equal(group.members.length, model.MAX_MEMBERS);
  assert.equal(model.distribute(group, Array.from({length:40}, (_, i) => ({id:String(i)}))).flows.length, model.MAX_FLOWS);
});
