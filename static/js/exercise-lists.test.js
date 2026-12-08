"use strict";
const assert=require("node:assert/strict");
const Registry=require("./exercise-list-registry.js"),Composer=require("./exercise-list-engine.js"),Concept=require("./exercise-list-concept-engine.js");
const ConceptV1=require("./exercise-list-concept-engine-v1.js");
const Lists=require("./exercise-list-attempts.js"),LabEngine=require("./integrated-lab-exercise-engine.js"),LabAttempts=require("./integrated-lab-attempts.js");
const Model=require("./integrated-lab-model.js"),Simulator=require("./integrated-lab-simulator.js");
const definitions={ipv4:["IPV4"],"vlan-access":["VLAN"],"trunk-8021q":["TRUNK"],routing:["GATEWAY","INTERVLAN"],"static-routing":["ROUTES"],"external-routing":["ROUTES","ICMP"],services:["DHCP","DNS"],mixed:["IPV4","VLAN","TRUNK","GATEWAY"]};
const memory=()=>{const map=new Map();return{map,getItem:key=>map.has(key)?map.get(key):null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};};
assert.equal(Registry.REGISTRY_VERSION,"2");assert.equal(Registry.BENCH_PATTERNS.filter(p=>p.curricular).length,8);assert.equal(Registry.CONCEPT_PATTERNS.length,16);
assert.equal(Registry.PATTERN_BY_ID["bench.nat-pat"].curricular,false);
assert.equal(ConceptV1.VERSION,"1");assert.equal(Concept.VERSION,"2");
assert.deepEqual(Concept.generateVersion("1","concept.arp.sequence","legacy-seed","foundations"),ConceptV1.generate("concept.arp.sequence","legacy-seed","foundations"),"versão salva v1 continua reconstruível sem regeneração v2");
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
    else correct.values[field.id]=optionsFor(field).find(option=>option.id!==expected)?.id||"invalid";}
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
  if(["concept.frame.field-reading","concept.frame.addressing","concept.switch.mac-learning","concept.switch.egress-ports","concept.delivery.received-accepted","concept.arp.table-lookup","concept.arp.responder"].includes(pattern.id)){
    const macs=[...a.evidence.matchAll(/([0-9A-F]{2}(?::[0-9A-F]{2}){5})/gi)].map(match=>match[1]);
    assert.ok(macs.length>0,`${pattern.id}: evidência deve expor MACs concretos`);
    assert.ok(macs.filter(value=>value!=="FF:FF:FF:FF:FF:FF").every(value=>(Number.parseInt(value.slice(0,2),16)&1)===0),`${pattern.id}: MACs individuais devem ser unicast; broadcast só é permitido como destino explícito`);
  }
  if(pattern.id==="concept.switch.egress-ports"){
    const destination=a.evidence.match(/Destination ([0-9A-F:]{17}|FF:FF:FF:FF:FF:FF)/)[1],options=a.interaction.fields[0].options.map(option=>option.id),table=a.evidence.split("tabela: ")[1].split(" · portas conectadas")[0];
    const known=table.includes(`${destination} →`),broadcast=destination==="FF:FF:FF:FF:FF:FF",expected=known?[table.match(new RegExp(`${destination} → (Gi0\\/\\d+)`))[1]]:options;
    const oracle={values:{egress:expected,...(a.interaction.fields.some(field=>field.id==="classification")?{classification:broadcast?"broadcast":"unicast"}:{})}};
    assert.equal(Concept.evaluate(pattern.id,seed,"intermediate",{values:{egress:expected}}).correct,true,"oracle independente: tabela conhecida usa porta aprendida; ausência/broadcast inunda sem porta de entrada");
    if(a.interaction.fields.some(field=>field.id==="classification"))assert.equal(Concept.evaluate(pattern.id,seed,"advanced",Concept._answerForTests(pattern.id,seed,"advanced")).correct,true);
  }
  if(pattern.id==="concept.delivery.received-accepted"){
    const destination=a.evidence.match(/Destination MAC ([0-9A-F:]{17})/)[1],hosts=a.visual.hosts.filter(host=>host.id!=="source"),options=a.interaction.fields[0].options.map(option=>option.id);
    const oracle={values:{received:options,accepted:hosts.filter(host=>host.mac===destination).map(host=>host.id)}};
    assert.deepEqual(oracle.values.accepted.length,1);assert.equal(Concept.evaluate(pattern.id,seed,"intermediate",oracle).correct,true,"oracle independente: hosts aceitam somente MAC de destino correspondente");
  }
  if(pattern.id==="concept.arp.responder"){
    const target=a.evidence.match(/Quem possui ([0-9.]+)[”"?]/)[1],oracle={values:{responder:a.visual.hosts.find(host=>host.ip===target).id}};
    assert.equal(Concept.evaluate(pattern.id,seed,"intermediate",oracle).correct,true,"oracle independente: IPv4 consultado identifica o respondente");
  }
  if(pattern.id==="concept.vlan.broadcast-domain"){
    const source=a.visual.hosts[0],oracle={values:{recipients:a.visual.hosts.filter(host=>host.id!==source.id&&host.vlan===source.vlan).map(host=>host.id)}};
    assert.equal(Concept.evaluate(pattern.id,seed,"intermediate",oracle).correct,true,"oracle independente: broadcast permanece na VLAN da origem");
  }
  if(pattern.id==="concept.vlan.access-membership"){
    assert.match(a.context,/Administrativo.*VLAN 10.*Financeiro.*VLAN 20/);
    const oracle={values:Object.fromEntries(a.evidence.split(" · ").map(row=>{const [,port,group]=row.match(/(Gi0\/\d+) conecta um dispositivo do setor (.+)/);return[port,group==="Administrativo"?"10":"20"];}))};
    assert.equal(Concept.evaluate(pattern.id,seed,"intermediate",oracle).correct,true,"oracle independente: VLAN deriva do requisito nominal do setor");
  }
  if(pattern.id==="concept.arp.sequence"){
    const answer=Concept._answerForTests(pattern.id,seed,"intermediate").order,display=a.interaction.fields[0].items.map(item=>item.id);
    assert.notDeepEqual(display,answer,"cartões de ordem não são apresentados já resolvidos");
    assert.deepEqual(Concept.generate(pattern.id,seed,"intermediate").interaction.fields[0].items, a.interaction.fields[0].items,"embaralhamento reproduzível por seed");
  }
  signatures.add(Composer.conceptSignature({patternId:pattern.id,definition:a}));surface.add(`${a.evidence}|${a.question}`);
  assert.throws(()=>Concept.evaluate(pattern.id,seed,"intermediate",{}),/inválida|solicitados|apresentados/);
 }assert.ok(signatures.size>1,`${pattern.id}: cenários variam entre seeds`);assert.ok(surface.size>1,`${pattern.id}: diversidade não cosmética`);}

// Matriz curta por nível suportado; as 1.600 seeds acima preservam a série histórica intermediária.
let difficultyCases=0;
for(const pattern of Registry.CONCEPT_PATTERNS)for(const difficulty of pattern.difficulties){
  const seed="dm-"+pattern.id.split(".").at(-1).slice(0,12)+"-"+difficulty;
  const instance=Concept.generate(pattern.id,seed,difficulty);
  assert.equal(instance.difficulty,difficulty,`${pattern.id}/${difficulty}: nível declarado`);
  assert.equal(instance.generatorVersion,"2",`${pattern.id}/${difficulty}: versão explícita`);
  assert.deepEqual(instance,Concept.generate(pattern.id,seed,difficulty),`${pattern.id}/${difficulty}: determinismo`);
  assert.equal(Concept.evaluate(pattern.id,seed,difficulty,Concept._answerForTests(pattern.id,seed,difficulty)).correct,true,`${pattern.id}/${difficulty}: avaliação do nível suportado`);
  assert.doesNotMatch(JSON.stringify(instance),/"(?:solution|answerKey|correctAnswer)"\s*:/,`${pattern.id}/${difficulty}: resposta não integra definição pública`);
  difficultyCases++;
}
assert.ok(difficultyCases>=Registry.CONCEPT_PATTERNS.length*2,"cada pattern conceitual deve declarar níveis realmente testados");
console.log("difficulty matrix: "+difficultyCases+" pattern/level combinations generated and evaluated");

const foundationPrefixes=new Set(),advancedPrefixes=new Set();for(let index=0;index<120;index++){
  foundationPrefixes.add(Number(Concept.generate("concept.ipv4.network-address",`difficulty-${index}`,"foundations").evidence.split("/")[1]));
  advancedPrefixes.add(Number(Concept.generate("concept.ipv4.network-address",`difficulty-${index}`,"advanced").evidence.split("/")[1]));
}
assert.ok([...foundationPrefixes].every(prefix=>prefix>=24&&prefix<=27),"Fundamentos restringe o intervalo de prefixos");
assert.ok([...advancedPrefixes].some(prefix=>prefix<24)&&[...advancedPrefixes].some(prefix=>prefix>27),"Avançado exige resolver prefixos menos familiares e mais variados");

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
const legacyConceptPlan=JSON.parse(JSON.stringify(conceptualPlan)),legacyConceptItem=legacyConceptPlan.activities[0],legacyDefinition=ConceptV1.generate(legacyConceptItem.patternId,"preserved-v1-seed",legacyConceptItem.difficulty);
legacyConceptItem.seed="preserved-v1-seed";legacyConceptItem.generatorVersion="1";legacyConceptItem.instanceSignature=Composer.conceptSignature({patternId:legacyConceptItem.patternId,definition:legacyDefinition});
const legacyConceptStorage=memory(),legacyConceptStore=Lists.create(legacyConceptStorage,{now}),legacyConceptList=legacyConceptStore.createList(legacyConceptPlan),legacyConceptActivity=legacyConceptList.activities[0];
const legacySavedAnswer=ConceptV1._answerForTests(legacyConceptActivity.patternId,legacyConceptActivity.seed,legacyConceptActivity.difficulty),legacySavedResult=legacyConceptStore.recordConceptResponse(legacyConceptList.listId,legacyConceptActivity.activityId,legacySavedAnswer);
assert.equal(legacySavedResult.verdict.correct,true);assert.equal(Lists.create(legacyConceptStorage,{now}).get(legacyConceptList.listId).activities[0].conceptProgress.complete,true,"histórico antigo permanece validável pelo gerador v1");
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
const editedAttemptState=Model.importScenario(attempt.currentScenario).state,editedGateway=Model.configureField(editedAttemptState,attempt.initialScenario.sourceId,"gateway","192.168.10.1");
assert.equal(editedGateway.error,undefined);const editedAttemptSaved=labStore.update(attempt.attemptId,Model.exportScenario(editedGateway.state),{progress:attempt.progress});
assert.equal(editedAttemptSaved.currentScenario.devices[attempt.initialScenario.sourceId].config.gateway,"192.168.10.1");
assert.equal(LabAttempts.create(storage).get(attempt.attemptId).currentScenario.devices[attempt.initialScenario.sourceId].config.gateway,"192.168.10.1","alteração feita pela interface/modelo sobrevive ao recarregamento da tentativa");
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
