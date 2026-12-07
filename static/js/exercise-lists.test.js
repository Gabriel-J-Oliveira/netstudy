"use strict";
const assert=require("node:assert/strict");
const Registry=require("./exercise-list-registry.js");
const Composer=require("./exercise-list-engine.js");
const Lists=require("./exercise-list-attempts.js");
const LabEngine=require("./integrated-lab-exercise-engine.js");
const LabAttempts=require("./integrated-lab-attempts.js");
const Model=require("./integrated-lab-model.js");
const Simulator=require("./integrated-lab-simulator.js");
const definitions={
  ipv4:["IPV4"],"vlan-access":["VLAN"],"trunk-8021q":["TRUNK"],routing:["GATEWAY","INTERVLAN"],
  "static-routing":["ROUTES"],"external-routing":["ROUTES","ICMP"],services:["DHCP","DNS"],mixed:["IPV4","VLAN","TRUNK","GATEWAY"]
};
const memory=()=>{const map=new Map();return {map,getItem:key=>map.has(key)?map.get(key):null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};};

assert.equal(Registry.REGISTRY_VERSION,"1");
assert.equal(Registry.PATTERNS.filter(pattern=>pattern.curricular).length,8);
assert.equal(Registry.PATTERN_BY_ID["bench.nat-pat"].curricular,false);
for(const pattern of Registry.PATTERNS){
  for(const field of ["id","version","exerciseId","contents","prerequisites","objective","reasoning","difficulties","interaction","generator","evaluator","constraints","feedback","diversitySignature","requiresBench","curricular"])
    assert.ok(Object.hasOwn(pattern,field),`${pattern.id}: ${field}`);
}

// Matriz EXL: 100 seeds intermediárias por cada family/pattern gerativo da bancada.
for(const [exerciseId,contents] of Object.entries(definitions)){
  const signatures=new Set();
  for(let seed=0;seed<100;seed++){
    const instance=LabEngine.generateExercise(exerciseId,`exl-${exerciseId}-${seed}`,{difficulty:"intermediate",mode:"bench"});
    assert.equal(instance.exerciseId,exerciseId);
    assert.equal(instance.difficulty,"intermediate");
    assert.equal(instance.seed,`exl-${exerciseId}-${seed}`);
    assert.equal(instance.scenario.schemaVersion,Model.SCENARIO_VERSION);
    const repeated=LabEngine.generateExercise(exerciseId,`exl-${exerciseId}-${seed}`,{difficulty:"intermediate",mode:"bench"});
    assert.deepEqual(repeated.scenario,instance.scenario,`${exerciseId}, seed ${seed}: geração determinística`);
    const state=Model.importScenario(instance.scenario).state;
    const input=Model.adapt(state,instance.scenario.sourceId,instance.scenario.destinationId);
    assert.equal(input.error,undefined,`${exerciseId}, seed ${seed}: cenário adaptável`);
    const result=Simulator.simulate(input.input);
    if(exerciseId==="services")assert.equal(result.status,"success","o problema de aplicação mantém conectividade IP funcional");
    else assert.notEqual(result.status,"success",`${exerciseId}, seed ${seed}: problema não pode iniciar resolvido`);
    const verdict=LabEngine.validateExercise(instance,state);
    assert.equal(verdict.complete,false,`${exerciseId}, seed ${seed}: cenário inicial não conclui a atividade`);
    signatures.add(Composer.signature(instance.scenario));
  }
  assert.ok(signatures.size>1,`${exerciseId} precisa variar dados de cenário`);
  assert.ok(contents.length>0);
}

const allContents=[...new Set(Object.values(definitions).flat())];
const config={contents:allContents,count:50,difficulty:"progressive",modality:"diagnostic",mode:"bench"};
const plan=Composer.compose(config,"reproducible-list-seed",LabEngine);
assert.equal(plan.activities.length,50);
assert.equal(new Set(plan.activities.map(item=>item.instanceSignature)).size,50);
assert.deepEqual(plan,Composer.compose(config,"reproducible-list-seed",LabEngine));
assert.equal(plan.activities[0].difficulty,"intermediate");
assert.equal(plan.activities.at(-1).difficulty,"advanced");
assert.ok(new Set(plan.activities.map(item=>item.patternId)).size>1);
for(const item of plan.activities){
  assert.equal(Object.hasOwn(item,"scenario"),false);
  assert.equal(Object.hasOwn(item,"answer"),false);
  assert.equal(Object.hasOwn(item,"solution"),false);
}
const filtered=Composer.compose(config,"different-list-seed",LabEngine,{excludeInstanceSignatures:plan.activities.slice(0,4).map(item=>item.instanceSignature)});
assert.ok(filtered.activities.every(item=>!plan.activities.slice(0,4).some(previous=>previous.instanceSignature===item.instanceSignature)));
assert.deepEqual(Composer.eligiblePatterns(["GATEWAY"]),[]);
assert.deepEqual(Composer.eligiblePatterns(["GATEWAY","INTERVLAN"]).map(item=>item.id),["bench.routing"]);
assert.throws(()=>Composer.compose({...config,difficulty:"foundations"},"s",LabEngine),/Fundamentos ainda não possui/);
assert.throws(()=>Composer.compose({...config,modality:"conceptual"},"s",LabEngine),/Conceitual\/visual ainda não/);
assert.throws(()=>Composer.compose({...config,modality:"multidisciplinary"},"s",LabEngine),/multidisciplinar com Orchestrator/);
assert.throws(()=>Composer.compose({...config,count:11},"s",LabEngine),/Escolha 10, 20, 30 ou 50/);
assert.throws(()=>Composer.compose({...config,contents:["NAT"]},"s",LabEngine),/não possuem um gerador/);
assert.throws(()=>Composer.compose(config,"bounded",{generateExercise(){throw new Error("fixture");}}),/Não foi possível gerar/);
const invalidPlan=JSON.parse(JSON.stringify(plan));invalidPlan.activities[0].patternId="removed-pattern";
assert.throws(()=>Lists.create(memory()).createList(invalidPlan),/pattern, conteúdo ou versão incompatível/);

const storage=memory();let listId=0,attemptId=0;
const listStore=Lists.create(storage,{idFactory:()=>`list-test-${++listId}`,now:()=>"2026-12-07T12:00:00.000Z"});
const labStore=LabAttempts.create(storage,{idFactory:()=>`12345678-1234-4234-8234-${String(++attemptId).padStart(12,"0")}`,now:()=>"2026-12-07T12:00:00.000Z"});
const list=listStore.createList(plan);
assert.equal(storage.map.has(Lists.KEY),true);
assert.equal(storage.map.has(LabAttempts.KEY),false);
assert.equal(listStore.get(list.listId).activities.length,50);
const first=list.activities[0];
const attempt=labStore.createAttempt(first.exerciseId,first.seed,first.difficulty,first.mode);
assert.equal(Composer.signature({exerciseId:first.exerciseId,difficulty:first.difficulty,mode:first.mode,scenario:attempt.initialScenario}),first.instanceSignature,
  "Attempt v1 deve reconstruir exatamente a instância que entrou na lista");
listStore.updateActivity(list.listId,first.activityId,{attemptId:attempt.attemptId,status:"in_progress"});
const reload=Lists.create(storage,{idFactory:()=>"unused",now:()=>"2026-12-07T12:00:00.000Z"});
assert.equal(reload.get(list.listId).activities[0].attemptId,attempt.attemptId);
assert.equal(reload.get(list.listId).activities[0].seed,first.seed);
assert.equal(labStore.get(attempt.attemptId).seed,first.seed);
labStore.restart(attempt.attemptId);
assert.equal(reload.get(list.listId).activities[0].seed,first.seed);
reload.discard(list.listId);
assert.equal(reload.list().length,0);
assert.equal(labStore.get(attempt.attemptId).attemptId,attempt.attemptId,"descartar lista preserva Attempt v1");
assert.equal(storage.map.has("netstudy:integrated-lab:scenarios:v1"),false);

const corrupted=memory();corrupted.setItem(Lists.KEY,"not-json");
assert.throws(()=>Lists.create(corrupted).list(),/corrompidos/);
assert.equal(corrupted.getItem(Lists.KEY),"not-json","dados corrompidos não são sobrescritos");
const incompatible=memory();incompatible.setItem(Lists.KEY,JSON.stringify({schemaVersion:2,lists:[]}));
assert.throws(()=>Lists.create(incompatible).list(),/incompatível/);
const blocked={getItem(){return null;},setItem(){throw new Error("quota exceeded");},removeItem(){}};
assert.throws(()=>Lists.create(blocked).createList(plan),/armazenamento indisponível ou cheio/);
console.log("exercise lists: registry, 800 seeds, composição 50, persistência isolada, retomada e limites OK");
