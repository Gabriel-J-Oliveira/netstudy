"use strict";
const assert=require("node:assert/strict");
const Registry=require("./exercise-list-registry.js"),Composer=require("./exercise-list-engine.js"),Concept=require("./exercise-list-concept-engine.js");
const Lists=require("./exercise-list-attempts.js"),LabEngine=require("./integrated-lab-exercise-engine.js"),LabAttempts=require("./integrated-lab-attempts.js");
const Model=require("./integrated-lab-model.js"),Simulator=require("./integrated-lab-simulator.js");
const definitions={ipv4:["IPV4"],"vlan-access":["VLAN"],"trunk-8021q":["TRUNK"],routing:["GATEWAY","INTERVLAN"],"static-routing":["ROUTES"],"external-routing":["ROUTES","ICMP"],services:["DHCP","DNS"],mixed:["IPV4","VLAN","TRUNK","GATEWAY"]};
const memory=()=>{const map=new Map();return{map,getItem:key=>map.has(key)?map.get(key):null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};};
assert.equal(Registry.REGISTRY_VERSION,"2");assert.equal(Registry.BENCH_PATTERNS.filter(p=>p.curricular).length,8);assert.equal(Registry.CONCEPT_PATTERNS.length,16);
assert.equal(Registry.PATTERN_BY_ID["bench.nat-pat"].curricular,false);
for(const pattern of Registry.PATTERNS)for(const field of ["id","version","exerciseId","kind","contents","prerequisites","objective","reasoning","difficulties","interaction","generator","evaluator","constraints","feedback","diversitySignature","requiresBench","curricular"])assert.ok(Object.hasOwn(pattern,field),`${pattern.id}: ${field}`);

// Preserva a matriz anterior: 100 seeds por cada uma das oito famílias da bancada.
for(const[exerciseId,contents]of Object.entries(definitions)){const signatures=new Set();for(let index=0;index<100;index++){
  const seed=`exl-${exerciseId}-${index}`,instance=LabEngine.generateExercise(exerciseId,seed,{difficulty:"intermediate",mode:"bench"});assert.equal(instance.exerciseId,exerciseId);assert.equal(instance.seed,seed);assert.equal(instance.scenario.schemaVersion,Model.SCENARIO_VERSION);
  assert.deepEqual(LabEngine.generateExercise(exerciseId,seed,{difficulty:"intermediate",mode:"bench"}).scenario,instance.scenario);
  const state=Model.importScenario(instance.scenario).state,input=Model.adapt(state,instance.scenario.sourceId,instance.scenario.destinationId).input,result=Simulator.simulate(input);
  if(exerciseId==="services")assert.equal(result.status,"success");else assert.notEqual(result.status,"success");assert.equal(LabEngine.validateExercise(instance,state).complete,false);signatures.add(Composer.signature(instance.scenario));assert.ok(contents.length);}
  assert.ok(signatures.size>1,`${exerciseId}: variar dados de cenário`);}

function wrongAnswer(patternId,seed,difficulty,definition){const correct=Concept._answerForTests(patternId,seed,difficulty),interaction=definition.interaction,optionsFor=field=>field.options;
  if(interaction.type==="text"){for(const field of interaction.fields)correct.values[field.id]="203.0.113.254";return correct;}
  if(interaction.type==="order"){[correct.order[0],correct.order[1]]=[correct.order[1],correct.order[0]];return correct;}
  for(const field of interaction.fields){const expected=correct.values[field.id];if(Array.isArray(expected)){const all=optionsFor(field).map(option=>option.id);correct.values[field.id]=expected.length===all.length?[]:all;}
    else if(interaction.type==="classify"||interaction.type==="associate"||interaction.type==="select"||interaction.type==="terminal"||interaction.type==="topology")correct.values[field.id]=optionsFor(field).find(option=>option.id!==expected)?.id||"invalid";}
  return correct;}
function independentSubnet(host,prefix){const [a,b,c,d]=host.split(".").map(Number),value=(((a*256+b)*256+c)*256+d),block=2**(32-prefix),network=Math.floor(value/block)*block,broadcast=network+block-1,toIp=n=>[24,16,8,0].map(shift=>Math.floor(n/2**shift)%256).join(".");return{network:toIp(network),broadcast:toIp(broadcast),first:toIp(network+1),last:toIp(broadcast-1)};}
// 1.600 instâncias: 100 seeds por cada pattern conceitual, com oracle separado para subnetting.
for(const pattern of Registry.CONCEPT_PATTERNS){const signatures=new Set(),surface=new Set();for(let index=0;index<100;index++){
  const seed=`c${index}-${pattern.id.split(".").at(-1).slice(0,8)}`,a=Concept.generate(pattern.id,seed,"intermediate"),b=Concept.generate(pattern.id,seed,"intermediate");assert.deepEqual(a,b,`${pattern.id}/${seed}: determinismo`);assert.equal(a.generatorVersion,Concept.VERSION);assert.ok(a.question&&a.evidence&&a.interaction.fields.length);
  const response=Concept._answerForTests(pattern.id,seed,"intermediate"),verdict=Concept.evaluate(pattern.id,seed,"intermediate",response);assert.equal(verdict.correct,true,`${pattern.id}/${seed}: solução gerada`);
  const wrong=wrongAnswer(pattern.id,seed,"intermediate",a);assert.equal(Concept.evaluate(pattern.id,seed,"intermediate",wrong).correct,false,`${pattern.id}/${seed}: erro não pode passar`);
  if(pattern.id==="concept.ipv4.network-address"||pattern.id==="concept.ipv4.broadcast-range"){
    const match=a.evidence.match(/(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})/),oracle=independentSubnet(match[1],Number(match[2]));
    if(pattern.id==="concept.ipv4.network-address")assert.equal(response.values.network,oracle.network,`${pattern.id}/${seed}: network`);
    else for(const key of ["broadcast","first","last"])assert.equal(response.values[key],oracle[key],`${pattern.id}/${seed}: ${key}`);
  }
  signatures.add(Composer.conceptSignature({patternId:pattern.id,definition:a}));surface.add(`${a.evidence}|${a.question}`);
  assert.throws(()=>Concept.evaluate(pattern.id,seed,"intermediate",{}),/inválida|solicitados|apresentados/);
 }assert.ok(signatures.size>1,`${pattern.id}: cenários variam entre seeds`);assert.ok(surface.size>1,`${pattern.id}: diversidade não cosmética`);}

const diagnosticContents=[...new Set(Object.values(definitions).flat())],diagnosticConfig={contents:diagnosticContents,count:50,difficulty:"progressive",modality:"diagnostic",mode:"bench"};
const diagnosticPlan=Composer.compose(diagnosticConfig,"diagnostic-list-seed",LabEngine);assert.equal(diagnosticPlan.schemaVersion,2);assert.equal(diagnosticPlan.activities.length,50);assert.equal(new Set(diagnosticPlan.activities.map(x=>x.instanceSignature)).size,50);
assert.deepEqual(diagnosticPlan,Composer.compose(diagnosticConfig,"diagnostic-list-seed",LabEngine));assert.equal(diagnosticPlan.activities.at(-1).difficulty,"advanced");
for(const item of diagnosticPlan.activities){assert.equal(item.kind,"diagnostic");assert.equal(Object.hasOwn(item,"scenario"),false);assert.equal(Object.hasOwn(item,"solution"),false);}
assert.deepEqual(Composer.eligiblePatterns(["GATEWAY"],"diagnostic"),[]);assert.deepEqual(Composer.eligiblePatterns(["GATEWAY","INTERVLAN"],"diagnostic").map(p=>p.id),["bench.routing"]);
assert.equal(Composer.eligiblePatterns(["IPV4"],"conceptual").length,4);assert.equal(Composer.eligiblePatterns(["FRAME"],"conceptual").length,2);
assert.throws(()=>Composer.compose({...diagnosticConfig,difficulty:"foundations"},"s",LabEngine),/Fundamentos ainda não/);
assert.throws(()=>Composer.compose({...diagnosticConfig,modality:"multidisciplinary"},"s",LabEngine),/EXL-04/);
assert.throws(()=>Composer.compose({...diagnosticConfig,count:11},"s",LabEngine),/Escolha 10/);
const conceptualConfig={contents:["IPV4"],count:10,difficulty:"progressive",modality:"conceptual",mode:"bench"},conceptualPlan=Composer.compose(conceptualConfig,"concept-list-seed",LabEngine);
assert.equal(conceptualPlan.activities.length,10);assert.ok(conceptualPlan.activities.every(item=>item.kind==="conceptual"));assert.equal(conceptualPlan.activities[0].difficulty,"foundations");assert.equal(conceptualPlan.activities.at(-1).difficulty,"advanced");assert.ok(new Set(conceptualPlan.activities.map(x=>x.patternId)).size>1);
for(const modality of ["conceptual","combined"])for(const count of [10,20,30,50]){const plan=Composer.compose({contents:["IPV4","VLAN","TRUNK"],count,difficulty:"progressive",modality,mode:"bench"},`matrix-${modality}-${count}`,LabEngine);
  assert.equal(plan.activities.length,count,`${modality}/${count}: quantidade completa`);assert.equal(new Set(plan.activities.map(item=>item.instanceSignature)).size,count,`${modality}/${count}: sem duplicatas`);}
const combined=Composer.compose({contents:["IPV4","VLAN"],count:10,difficulty:"progressive",modality:"combined",mode:"bench"},"combined-seed",LabEngine);
assert.ok(combined.activities.some(x=>x.kind==="conceptual"));assert.ok(combined.activities.some(x=>x.kind==="diagnostic"));assert.ok(combined.activities.every(item=>["IPV4","VLAN"].includes(Registry.PATTERN_BY_ID[item.patternId].contents[0])));
const filtered=Composer.compose(conceptualConfig,"new-concept-list",LabEngine,{excludeInstanceSignatures:conceptualPlan.activities.slice(0,4).map(x=>x.instanceSignature)});assert.ok(filtered.activities.every(item=>!conceptualPlan.activities.slice(0,4).some(old=>old.instanceSignature===item.instanceSignature)));
assert.throws(()=>Composer.compose({...diagnosticConfig,contents:["NAT"]},"s",LabEngine),/sem cobertura|sem pattern/);
assert.throws(()=>Composer.compose(diagnosticConfig,"bounded",{generateExercise(){throw new Error("fixture");}}),/Não foi possível gerar/);
const invalid=JSON.parse(JSON.stringify(diagnosticPlan));invalid.activities[0].patternId="removed-pattern";assert.throws(()=>Lists.create(memory()).createList(invalid),/incompatível/);

const storage=memory();let listSerial=0,attemptSerial=0;const now=()=>"2026-12-07T12:00:00.000Z";
const listStore=Lists.create(storage,{idFactory:()=>`list-test-${++listSerial}`,now}),labStore=LabAttempts.create(storage,{idFactory:()=>`12345678-1234-4234-8234-${String(++attemptSerial).padStart(12,"0")}`,now});
const oldKey=Lists.LEGACY_KEY,legacyItem=diagnosticPlan.activities[0],legacy={schemaVersion:1,listId:"legacy-one",listGeneratorVersion:"1",seed:diagnosticPlan.seed,configuration:diagnosticPlan.configuration,status:"not_started",createdAt:now(),updatedAt:now(),activities:diagnosticPlan.activities.map(item=>{const value={...item};delete value.kind;delete value.conceptProgress;delete value.archivedSummary;return value;})};
storage.setItem(oldKey,JSON.stringify({schemaVersion:1,lists:[legacy]}));assert.equal(listStore.get("legacy-one").activities[0].kind,"diagnostic");assert.equal(storage.getItem(Lists.KEY),null,"leitura v1 não reescreve nem remove a chave antiga");
const migrated=listStore.createList(conceptualPlan);assert.ok(storage.getItem(Lists.KEY));assert.ok(storage.getItem(oldKey),"migração deixa a cópia v1 preservada");assert.equal(migrated.schemaVersion,2);

// Resposta conceitual: tentativas, feedback e conclusão são verificadas e retomadas por seed.
const conceptualList=listStore.createList(conceptualPlan),conceptItem=conceptualList.activities[0],conceptDefinition=Concept.generate(conceptItem.patternId,conceptItem.seed,conceptItem.difficulty);
const wrong=wrongAnswer(conceptItem.patternId,conceptItem.seed,conceptItem.difficulty,conceptDefinition),firstCheck=listStore.recordConceptResponse(conceptualList.listId,conceptItem.activityId,wrong);
assert.equal(firstCheck.verdict.correct,false);assert.equal(firstCheck.list.activities[0].status,"in_progress");
const right=Concept._answerForTests(conceptItem.patternId,conceptItem.seed,conceptItem.difficulty),secondCheck=listStore.recordConceptResponse(conceptualList.listId,conceptItem.activityId,right);
assert.equal(secondCheck.verdict.correct,true);assert.equal(secondCheck.list.activities[0].conceptProgress.attempts,2);assert.equal(secondCheck.list.activities[0].conceptProgress.firstTryCorrect,false);
const reloaded=Lists.create(storage,{now});assert.equal(reloaded.get(conceptualList.listId).activities[0].conceptProgress.history.length,2);assert.equal(reloaded.get(conceptualList.listId).activities[0].seed,conceptItem.seed);
assert.throws(()=>reloaded.updateActivity(conceptualList.listId,conceptItem.activityId,{status:"completed"}),/Use o verificador/);
reloaded.resetConcept(conceptualList.listId,conceptItem.activityId);assert.equal(reloaded.get(conceptualList.listId).activities[0].status,"pending");
assert.throws(()=>reloaded.recordConceptResponse(conceptualList.listId,conceptItem.activityId,{}),/Preencha todos/);
for(let index=0;index<14;index++)reloaded.recordConceptResponse(conceptualList.listId,conceptItem.activityId,wrong);
const boundedHistory=reloaded.get(conceptualList.listId).activities[0].conceptProgress;assert.equal(boundedHistory.attempts,14);assert.equal(boundedHistory.history.length,12);assert.equal(boundedHistory.firstTryCorrect,false);
assert.equal(Lists.create(storage,{now}).get(conceptualList.listId).activities[0].conceptProgress.attempts,14,"histórico limitado preserva total e primeira avaliação após reload");
const raw=storage.getItem(Lists.KEY);assert.doesNotMatch(raw,/correctAnswer|solution|answerKey/);

// Continuidade da bancada, isolamento do Attempt v1 e proteção de tentativas ativas.
const benchList=listStore.createList(diagnosticPlan),first=benchList.activities[0],attempt=labStore.createAttempt(first.exerciseId,first.seed,first.difficulty,first.mode);
assert.equal(Composer.signature({exerciseId:first.exerciseId,difficulty:first.difficulty,mode:first.mode,scenario:attempt.initialScenario}),first.instanceSignature);
labStore.begin(attempt.attemptId);listStore.updateActivity(benchList.listId,first.activityId,{attemptId:attempt.attemptId,status:"in_progress"});listStore.syncBenchAttempt(benchList.listId,first.activityId,labStore.get(attempt.attemptId));
assert.throws(()=>labStore.discard(attempt.attemptId),/em andamento protegida/);assert.equal(labStore.capacity().used,1);assert.equal(labStore.capacity().available,99);
const reload=Lists.create(storage,{now}),resumed=reload.get(benchList.listId).activities[0];assert.equal(resumed.attemptId,attempt.attemptId);assert.equal(resumed.seed,first.seed);assert.equal(labStore.get(attempt.attemptId).seed,first.seed);assert.equal(storage.map.has("netstudy:integrated-lab:scenarios:v1"),false);
assert.equal(reload.get("legacy-one").listGeneratorVersion,"1","migração de contrato não finge que a lista foi regenerada por v2");
assert.equal(Composer.signature({exerciseId:first.exerciseId,difficulty:first.difficulty,mode:first.mode,scenario:attempt.initialScenario}),first.instanceSignature,"assinatura de bancada v1 permanece compatível");
const orphanList=listStore.createList(diagnosticPlan),orphanItem=orphanList.activities[0],orphanAttempt=labStore.createAttempt(orphanItem.exerciseId,orphanItem.seed,orphanItem.difficulty,orphanItem.mode);
listStore.updateActivity(orphanList.listId,orphanItem.activityId,{attemptId:orphanAttempt.attemptId});labStore.discard(orphanAttempt.attemptId);
assert.throws(()=>labStore.get(orphanAttempt.attemptId),/não encontrada/);
const recovered=labStore.createAttempt(orphanItem.exerciseId,orphanItem.seed,orphanItem.difficulty,orphanItem.mode);
assert.equal(Composer.signature({exerciseId:orphanItem.exerciseId,difficulty:orphanItem.difficulty,mode:orphanItem.mode,scenario:recovered.initialScenario}),orphanItem.instanceSignature,"recuperação usa seed e definição originais");
listStore.updateActivity(orphanList.listId,orphanItem.activityId,{attemptId:recovered.attemptId,status:"in_progress"});
assert.equal(listStore.get(orphanList.listId).activities[0].status,"in_progress","reconstruir não presume conclusão");
const newVariation=labStore.newVariation(recovered.attemptId,"independent-new-seed");assert.notEqual(newVariation.attemptId,recovered.attemptId);assert.notEqual(newVariation.seed,recovered.seed);labStore.discard(newVariation.attemptId);
const archiveList=listStore.createList(diagnosticPlan),archiveItem=archiveList.activities[0],archiveAttempt=labStore.createAttempt(archiveItem.exerciseId,archiveItem.seed,archiveItem.difficulty,archiveItem.mode);
listStore.updateActivity(archiveList.listId,archiveItem.activityId,{attemptId:archiveAttempt.attemptId});
const verified={...archiveAttempt,status:"completed",completedAt:now(),checks:[{at:now(),complete:true,category:"fixture",feedback:"Verificação validada pela tentativa."}]};
listStore.syncBenchAttempt(archiveList.listId,archiveItem.activityId,verified);
listStore.archiveAttempt(archiveAttempt.attemptId,{exerciseId:archiveItem.exerciseId,seed:archiveItem.seed,generatorVersion:archiveItem.generatorVersion,completedAt:now(),checks:verified.checks});labStore.discard(archiveAttempt.attemptId);
const archived=listStore.get(archiveList.listId).activities[0];assert.equal(archived.status,"completed");assert.equal(archived.attemptId,null);assert.equal(archived.archivedSummary.checks[0].complete,true);
assert.throws(()=>Lists.create({getItem:()=>"not-json",setItem(){}}).list(),/corrompidos/);
assert.equal(storage.getItem(oldKey)!==null,true);
const blocked={getItem(){return null;},setItem(){throw new Error("quota exceeded");}};assert.throws(()=>Lists.create(blocked).createList(conceptualPlan),/armazenamento indisponível ou cheio/);
console.log("exercise lists: 8 bench + 16 concepts, 2,400 seeds, list schema v2, legacy migration, deterministic feedback and capacity protections OK");
