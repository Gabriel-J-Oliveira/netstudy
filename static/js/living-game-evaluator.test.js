const assert=require("node:assert/strict");
const Eval=require("./living-game-evaluator.js");
for(const target of ["pc-a-eth0","pc-b-eth0"]){assert.equal(Eval.endpoint("guided","plugA",target).correct,target==="pc-a-eth0");}
assert.equal(Eval.endpoint("guided","plugB","usb").correct,false);
assert.equal(Eval.endpoint("checkpoint","plugA","pc-c-eth0").correct,true);
assert.equal(Eval.phaseOneRapid(0,"ethernet-interface").correct,true);
assert.equal(Eval.phaseOneRapid(0,"power-button").correct,false);
assert.equal(Eval.phaseOneRapid(1,{pairs:{device:"purpose",interface:"connects",medium:"signals"}}).correct,true);
assert.equal(Eval.phaseOneRapid(2,"loose-connector").correct,true);
assert.equal(Eval.checkpointOneInterpretation("physical-signal").correct,true);
assert.deepEqual(Eval.protocolMessage("STATUS?"),{delivered:true,understood:true,reply:"OK",feedback:"O receptor recebeu a mensagem e a interpretou segundo a regra apresentada."});
assert.equal(Eval.protocolMessage("HELLO").delivered,true);
assert.equal(Eval.protocolMessage("HELLO").understood,false);
assert.equal(Eval.phaseTwoRapid(0,{pairs:{link:"path",protocol:"rules"}}).correct,true);
assert.equal(Eval.phaseTwoRapid(1,"rule-mismatch").correct,true);
assert.equal(Eval.phaseTwoRapid(2,{order:["request","interpret","response"]}).correct,true);
for(const [i,q] of [[0,"TEMP?"],[1,"LIVRE?"],[2,"NOME?"]])assert.equal(Eval.checkpointTwoRequest(i,q).correct,true);
assert.equal(Eval.checkpointTwoDiagnosis("shared-rule").correct,true);
console.log("living-game-evaluator: guided and varied criteria ok");
