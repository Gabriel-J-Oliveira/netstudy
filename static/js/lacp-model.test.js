const test = require("node:test");
const assert = require("node:assert/strict");
const model = require("./lacp-model.js");

test("fluxo único permanece em um membro e capacidade nominal não é somada ao fluxo", () => {
  const group = model.createGroup();
  const result = model.distribute(group, [{id:"flow-a", key:"pc-a-web"}], "single");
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

test("active/passive inicia LACP e passive/passive não", () => {
  assert.equal(model.createGroup({modeA:"active",modeB:"passive"}).state, "up");
  const passive = model.createGroup({modeA:"passive",modeB:"passive"});
  assert.equal(passive.negotiationStarted, false);
  assert.equal(passive.state, "down");
  assert.equal(passive.reason, "passive-passive");
});

test("membro incompatível não entra no grupo, sem supor que VLAN é validada pelo LACP", () => {
  const group = model.createGroup({members:[
    {id:"m1"},
    {id:"m2",local:{key:2},remote:{key:1}},
  ]});
  assert.deepEqual(group.selectedMemberIds, ["m1"]);
  assert.equal(group.nominalCapacityMbpsPerDirection, 1000);
  assert.equal(group.members[1].compatible, false);
});

test("falha parcial reduz capacidade e mantém link lógico; falha total derruba o grupo; restore recupera", () => {
  const group = model.createGroup();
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
});

test("limita fluxos apresentados e entradas de membros", () => {
  const group = model.createGroup({members:Array.from({length:10}, (_, i) => ({id:`m${i}`}))});
  assert.equal(group.members.length, 2);
  assert.equal(model.distribute(group, Array.from({length:40}, (_, i) => ({id:String(i)}))).flows.length, 16);
});
