const test = require("node:test");
const assert = require("node:assert/strict");
const model = require("./spanning-tree-checkpoint-model.js");
const questions = [
  {kind:"edge-choice", concept:"redundância", values:["a","b","c"]},
  {kind:"field-match", concept:"BPDU", rows:[{id:"sender"},{id:"root"}], choices:["switch que enviou","bridge raiz"], solution:{sender:"switch que enviou",root:"bridge raiz"}},
  {kind:"switch-choice", concept:"eleição", values:["SW-A","SW-B","SW-C"], solution:"SW-C"},
  {kind:"path-choice", concept:"custo", values:["via-B","via-C"], solution:"via-C"},
  {kind:"role-match", concept:"papéis", rows:[{id:"root"},{id:"segment"}], choices:["Root Port","Designated Port"], solution:{root:"Root Port",segment:"Designated Port"}},
  {kind:"state-match", concept:"estados", rows:[{id:"learn"}], choices:["Learning","Forwarding"], solution:{learn:"Learning"}},
  {kind:"path-choice", concept:"RSTP", values:["active","alternate"], solution:"alternate"},
  {kind:"ordering", concept:"Proposal/Agreement", items:[{id:"proposal"},{id:"sync"},{id:"agreement"}], solution:["proposal","sync","agreement"]},
  {kind:"role-match", concept:"Alternate/Backup", rows:[{id:"a"},{id:"b"}], choices:["Alternate Port","Backup Port"], solution:{a:"Alternate Port",b:"Backup Port"}},
  {kind:"vlan-match", concept:"MSTP", rows:[{id:"v10"},{id:"v20"}], choices:["MSTI 1","MSTI 2"], solution:{v10:"MSTI 1",v20:"MSTI 2"}},
  {kind:"multi-select", concept:"instâncias MSTP", values:["MSTI 1","MSTI 2"], solution:["MSTI 1"]},
  {kind:"ticket-match", concept:"proteções", rows:[{id:"edge"},{id:"bpdu"}], choices:["Edge / PortFast","BPDU Guard"], solution:{edge:"Edge / PortFast",bpdu:"BPDU Guard"}}
];
const responses = ["b", {sender:"switch que enviou",root:"bridge raiz"}, "SW-C", "via-C", {root:"Root Port",segment:"Designated Port"}, {learn:"Learning"}, "alternate", ["proposal","sync","agreement"], {a:"Alternate Port",b:"Backup Port"}, {v10:"MSTI 1",v20:"MSTI 2"}, ["MSTI 1"], {edge:"Edge / PortFast",bpdu:"BPDU Guard"}];

test("respostas estruturadas são avaliadas por interação e não aceitam campos ausentes ou extras", () => {
  questions.forEach((question, index) => assert.equal(model.matches(question, responses[index]), true, question.kind));
  assert.equal(model.matches(questions[1], {sender:"switch que enviou"}), false);
  assert.equal(model.matches(questions[1], {sender:"switch que enviou",root:"bridge raiz",extra:"x"}), false);
  assert.equal(model.matches(questions[7], ["sync","proposal","agreement"]), false);
  assert.equal(model.matches(questions[10], ["MSTI 1","MSTI 2"]), false);
  assert.equal(model.matches(questions[0], "distrator"), false);
});

test("a recuperação volta à primeira situação sem resposta válida e rejeita conclusão falsa", () => {
  const saved = {index:11,completed:true,responses,missedConcepts:["BPDU","conceito inventado","BPDU"],incorrectAttempts:[0,2,0]};
  const verified = model.restore(saved, questions);
  assert.equal(verified.index, 11);
  assert.equal(verified.completed, true);
  assert.deepEqual(verified.responses, responses);
  assert.deepEqual(verified.missedConcepts, ["BPDU"]);
  assert.deepEqual(verified.incorrectAttempts.slice(0,3), [0,2,0]);
  assert.equal(verified.incorrectAttempts.length, questions.length);
  assert.equal(model.restore({index:5,completed:true,responses:[]}, questions).completed, false);
  assert.equal(model.restore({index:99,responses:[],missedConcepts:["fora"]}, questions).index, 0);
  assert.deepEqual(model.restore(null, questions).responses, []);

  const interrupted = model.restore({index:11,responses:responses.slice(0,3)}, questions);
  assert.equal(interrupted.index, 3, "a resposta válida seguinte deve prevalecer sobre um cursor obsoleto no final");
  assert.equal(interrupted.responses[2], responses[2]);
  const invalidPrior = [...responses]; invalidPrior[4] = {root:"Root Port"};
  assert.equal(model.restore({index:11,responses:invalidPrior}, questions).index, 4);
  assert.equal(model.restore({index:0,responses,completed:false}, questions).index, 11, "com tudo respondido corretamente, a última situação permite confirmar a conclusão");

  const legacy = model.migrateLegacy({index:12,completed:true,missedConcepts:["BPDU"]}, questions);
  assert.equal(legacy.index, 0, "o índice antigo não deve saltar respostas sem comprovação");
  assert.equal(legacy.completed, false);
  assert.equal(legacy.legacyCompleted, true);
  assert.deepEqual(legacy.missedConcepts, ["BPDU"]);
  const legacyPartial = model.migrateLegacy({index:11,responses:responses.slice(0,2),missedConcepts:["BPDU"]}, questions);
  assert.equal(legacyPartial.index, 2);
});
