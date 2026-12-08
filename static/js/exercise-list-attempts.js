/* List Attempt v2: versiona modalidade conceitual e migra v1 sem apagar a chave antiga. */
(function(root,factory){
  const registry=typeof module==="object"&&module.exports?require("./exercise-list-registry.js"):root.NetStudyExerciseListRegistry;
  const concepts=typeof module==="object"&&module.exports?require("./exercise-list-concept-engine.js"):root.NetStudyExerciseListConceptEngine;
  const api=factory(root,registry,concepts);
  if(typeof module==="object"&&module.exports)module.exports=api;else root.NetStudyExerciseListAttempts=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(root,registry,concepts){
  "use strict";
  const KEY="netstudy:exercise-lists:v2",LEGACY_KEY="netstudy:exercise-lists:v1",SCHEMA_VERSION=2,LIMITS=Object.freeze({lists:25,activities:50,history:25,responseHistory:12,conceptAttempts:10000});
  const copy=value=>JSON.parse(JSON.stringify(value)),object=value=>value!==null&&typeof value==="object"&&!Array.isArray(value),text=(value,max=256)=>typeof value==="string"&&value.length<=max,iso=value=>typeof value==="string"&&!Number.isNaN(Date.parse(value));
  function responseShape(value,depth=0){if(depth>4)return false;if(value===null||typeof value==="boolean")return true;if(typeof value==="string")return value.length<=256;if(typeof value==="number")return Number.isFinite(value);if(Array.isArray(value))return value.length<=40&&value.every(item=>responseShape(item,depth+1));return object(value)&&Object.keys(value).length<=20&&Object.entries(value).every(([key,item])=>key.length<=60&&responseShape(item,depth+1));}
  function validateConceptProgress(progress,item){
    if(progress===null)return null;
    if(!object(progress)||!Number.isInteger(progress.attempts)||progress.attempts<1||progress.attempts>LIMITS.conceptAttempts||typeof progress.complete!=="boolean"||
      !(progress.firstTryCorrect===null||typeof progress.firstTryCorrect==="boolean")||!Array.isArray(progress.history)||
      progress.history.length!==Math.min(progress.attempts,LIMITS.responseHistory)||Object.keys(progress).some(k=>!['attempts','complete','firstTryCorrect','history'].includes(k)))throw new TypeError("Progresso conceitual inválido.");
    const pattern=registry.PATTERN_BY_ID[item.patternId],seen=[];
    const history=progress.history.map(row=>{
      if(!object(row)||!iso(row.at)||typeof row.correct!=="boolean"||!responseShape(row.response)||!text(row.feedback,1000)||Object.keys(row).some(k=>!['at','correct','response','feedback'].includes(k)))throw new TypeError("Histórico conceitual inválido.");
      const result=concepts.evaluateVersion(item.generatorVersion,item.patternId,item.seed,item.difficulty,row.response);
      if(result.correct!==row.correct||result.feedback!==row.feedback)throw new TypeError("Avaliação conceitual salva não corresponde à seed/versão; dados preservados sem alteração.");
      seen.push(row.correct);return copy(row);
    });
    const complete=seen.at(-1)===true,firstTryCorrect=seen[0]===true;
    if(progress.complete!==complete||progress.firstTryCorrect!==firstTryCorrect)throw new TypeError("Estado de conclusão conceitual não corresponde ao histórico avaliado.");
    return{attempts:progress.attempts,complete,firstTryCorrect,history};
  }
  function validateArchive(value,item){
    if(value===null)return null;
    if(!object(value)||!text(value.attemptId,100)||(item.attemptId!==null&&value.attemptId!==item.attemptId)||value.exerciseId!==item.exerciseId||value.seed!==item.seed||value.generatorVersion!==item.generatorVersion||!iso(value.completedAt)||!Array.isArray(value.checks)||value.checks.length>40||value.checks.some(row=>!object(row)||!iso(row.at)||typeof row.complete!=="boolean"||!text(row.category,100)||!text(row.feedback,2000))||Object.keys(value).some(k=>!['attemptId','exerciseId','seed','generatorVersion','completedAt','checks'].includes(k)))throw new TypeError("Resumo arquivado inválido.");
    return copy(value);
  }
  function validateActivity(raw,configuration,version=2){
    if(!object(raw))throw new TypeError("Atividade salva inválida.");
    const pattern=registry.PATTERN_BY_ID[raw.patternId],kind=raw.kind||pattern?.kind;
    const allowedV1=['activityId','patternId','patternVersion','exerciseId','generatorVersion','seed','difficulty','mode','instanceSignature','pedagogicalSignature','status','attemptId'];
    const allowedV2=[...allowedV1,'kind','conceptProgress','archivedSummary'];
    if(!['diagnostic','conceptual'].includes(kind)||!text(raw.activityId,60)||!text(raw.patternId,100)||!text(raw.patternVersion,20)||!text(raw.exerciseId,100)||
      !text(raw.generatorVersion,20)||!text(raw.seed,40)||!text(raw.difficulty,20)||!['bench','operational'].includes(raw.mode)||!text(raw.instanceSignature,48)||
      !text(raw.pedagogicalSignature,120)||!['pending','in_progress','completed'].includes(raw.status)||!(raw.attemptId===null||text(raw.attemptId,100))||
      Object.keys(raw).some(k=>!(version===1?allowedV1:allowedV2).includes(k)))throw new TypeError("Atividade salva inválida.");
    if(!pattern||!pattern.curricular||pattern.kind!==kind||pattern.version!==raw.patternVersion||pattern.exerciseId!==raw.exerciseId||
      !(kind==="conceptual"?["1",concepts.VERSION].includes(raw.generatorVersion):raw.generatorVersion==="1")||raw.pedagogicalSignature!==pattern.diversitySignature||!pattern.contents.every(id=>configuration.contents.includes(id))||!pattern.difficulties.includes(raw.difficulty))
      throw new TypeError("Atividade aponta para pattern, conteúdo ou versão incompatível.");
    if(kind==="conceptual"&&raw.attemptId!==null||kind==="diagnostic"&&(raw.conceptProgress??null)!==null)throw new TypeError("Tentativa incompatível com o tipo do pattern.");
    const activity={activityId:raw.activityId,patternId:raw.patternId,patternVersion:raw.patternVersion,exerciseId:raw.exerciseId,generatorVersion:raw.generatorVersion,
      kind,seed:raw.seed,difficulty:raw.difficulty,mode:raw.mode,instanceSignature:raw.instanceSignature,pedagogicalSignature:raw.pedagogicalSignature,status:raw.status,
      attemptId:raw.attemptId,conceptProgress:version===1?null:validateConceptProgress(raw.conceptProgress??null,raw),archivedSummary:version===1?null:validateArchive(raw.archivedSummary??null,raw)};
    if(activity.archivedSummary&&activity.attemptId!==null)throw new TypeError("Tentativa arquivada ainda possui referência operacional ativa.");
    if(kind==="conceptual"&&activity.status==="completed"&&!activity.conceptProgress?.complete||kind==="conceptual"&&activity.conceptProgress?.complete&&activity.status!=="completed")throw new TypeError("Conclusão conceitual sem histórico válido.");
    if(kind==="diagnostic"&&activity.status==="completed"&&activity.attemptId===null&&!activity.archivedSummary)throw new TypeError("Conclusão diagnóstica sem tentativa verificada ou resumo arquivado.");
    return activity;
  }
  function validateList(list,version=2){
    if(!object(list)||list.schemaVersion!==version||!text(list.listId,100)||!text(list.listGeneratorVersion,20)||!text(list.seed,40)||!object(list.configuration)||!Array.isArray(list.activities)||
      list.activities.length<1||list.activities.length>LIMITS.activities||!['not_started','in_progress','completed'].includes(list.status)||!iso(list.createdAt)||!iso(list.updatedAt)||
      Object.keys(list).some(k=>!['schemaVersion','listId','listGeneratorVersion','seed','configuration','status','createdAt','updatedAt','activities'].includes(k)))throw new TypeError(`List Attempt Schema v${version} inválido.`);
    const c=list.configuration,available=new Set(registry.TOPICS.map(topic=>topic.id));
    if(!Array.isArray(c.contents)||!c.contents.length||c.contents.length>registry.TOPICS.length||c.contents.some(x=>!text(x,60)||!available.has(x))||new Set(c.contents).size!==c.contents.length||
      ![10,20,30,50].includes(c.count)||c.count!==list.activities.length||!['foundations','intermediate','advanced','progressive'].includes(c.difficulty)||
      !['diagnostic','conceptual','combined','multidisciplinary'].includes(c.modality)||!['bench','operational'].includes(c.mode)||Object.keys(c).some(k=>!['contents','count','difficulty','modality','mode'].includes(k)))throw new TypeError("Configuração salva da lista inválida.");
    const activities=list.activities.map(item=>validateActivity(item,c,version));
    if(new Set(activities.map(a=>a.activityId)).size!==activities.length||new Set(activities.map(a=>a.instanceSignature)).size!==activities.length)throw new TypeError("A lista contém IDs repetidos ou instâncias duplicadas.");
    const status=activities.every(a=>a.status==="completed")?"completed":activities.some(a=>a.status!=="pending")?"in_progress":"not_started";
    if(activities.some(item=>item.mode!==c.mode)||list.status!==status)throw new TypeError("Progresso e configuração da lista são incompatíveis.");
    return{schemaVersion:2,listId:list.listId,listGeneratorVersion:list.listGeneratorVersion,seed:list.seed,configuration:{contents:[...c.contents],count:c.count,difficulty:c.difficulty,modality:c.modality,mode:c.mode},
      status:list.status,createdAt:list.createdAt,updatedAt:list.updatedAt,activities};
  }
  function upgradeV1(list){const checked=validateList(list,1);return validateList({...checked,schemaVersion:2,activities:checked.activities.map(item=>({...item,kind:"diagnostic",conceptProgress:null,archivedSummary:null}))},2);}
  function create(storage,options={}){
    if(!storage||typeof storage.getItem!=="function"||typeof storage.setItem!=="function")throw new TypeError("Armazenamento de listas indisponível.");
    const now=options.now||(()=>new Date().toISOString()),idFactory=options.idFactory||(()=>`list-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`);
    function readKey(key,version){let raw;try{raw=storage.getItem(key);}catch(error){throw new Error(`Não foi possível ler listas locais: ${error.message}`);}if(raw===null)return null;let parsed;
      try{parsed=JSON.parse(raw);}catch{throw new Error("Dados de listas corrompidos; conteúdo preservado sem sobrescrita.");}
      if(!object(parsed)||parsed.schemaVersion!==version||!Array.isArray(parsed.lists)||parsed.lists.length>LIMITS.lists||Object.keys(parsed).some(k=>!['schemaVersion','lists'].includes(k)))throw new Error(`Versão ou estrutura de listas v${version} incompatível; dados preservados sem sobrescrita.`);
      const lists=parsed.lists.map(list=>version===1?upgradeV1(list):validateList(list,2));if(new Set(lists.map(item=>item.listId)).size!==lists.length)throw new Error("IDs de listas duplicados; dados preservados.");return lists;}
    function read(){return readKey(KEY,2)??readKey(LEGACY_KEY,1)??[];}
    function write(lists){if(lists.length>LIMITS.lists)throw new Error("Limite de listas locais atingido; descarte ou arquive uma lista antes de criar outra.");try{storage.setItem(KEY,JSON.stringify({schemaVersion:2,lists}));}catch(error){throw new Error(`Lista não salva; armazenamento indisponível ou cheio: ${error.message}`);}}
    function find(items,id){const index=items.findIndex(item=>item.listId===id);if(index<0)throw new TypeError("Lista não encontrada.");return index;}
    function get(id){const items=read();return copy(items[find(items,id)]);}
    function list(){return read().sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).map(x=>({listId:x.listId,seed:x.seed,status:x.status,updatedAt:x.updatedAt,count:x.activities.length,
      completed:x.activities.filter(a=>a.status==="completed").length,configuration:copy(x.configuration)}));}
    function createList(plan){const items=read();if(items.length>=LIMITS.lists)throw new Error("Limite de listas locais atingido.");const stamp=now(),listId=idFactory();
      if(!text(listId,100)||items.some(item=>item.listId===listId))throw new Error("ID de lista inválido ou repetido.");
      const value=validateList({schemaVersion:2,listId,listGeneratorVersion:plan.listGeneratorVersion,seed:plan.seed,configuration:plan.configuration,status:"not_started",createdAt:stamp,updatedAt:stamp,
        activities:plan.activities.map(item=>({...item,kind:item.kind||registry.PATTERN_BY_ID[item.patternId].kind,conceptProgress:null,archivedSummary:null}))});items.push(value);write(items);return copy(value);}
    function updateActivity(listId,activityId,changes){const items=read(),index=find(items,listId),next=copy(items[index]),item=next.activities.find(row=>row.activityId===activityId);if(!item)throw new TypeError("Atividade da lista não encontrada.");
      if(!object(changes)||Object.keys(changes).some(k=>!['attemptId','status','archivedSummary'].includes(k)))throw new TypeError("Atualização da lista inválida.");
      if(Object.hasOwn(changes,"attemptId")){if(changes.attemptId!==null&&!text(changes.attemptId,100))throw new TypeError("Referência Attempt inválida.");item.attemptId=changes.attemptId;}
      if(Object.hasOwn(changes,"status")){if(!['pending','in_progress'].includes(changes.status))throw new TypeError("Use o verificador da tentativa para concluir uma atividade diagnóstica.");item.status=changes.status;}
      if(Object.hasOwn(changes,"archivedSummary")){item.archivedSummary=changes.archivedSummary===null?null:validateArchive(changes.archivedSummary,item);}
      next.status=next.activities.every(a=>a.status==="completed")?"completed":next.activities.some(a=>a.status!=="pending")?"in_progress":"not_started";next.updatedAt=now();items[index]=validateList(next,2);write(items);return copy(items[index]);}
    function syncBenchAttempt(listId,activityId,attempt){const items=read(),index=find(items,listId),next=copy(items[index]),item=next.activities.find(row=>row.activityId===activityId);
      if(!item||item.kind!=="diagnostic"||!attempt||attempt.attemptId!==item.attemptId||attempt.exerciseId!==item.exerciseId||attempt.generatorVersion!==item.generatorVersion||attempt.seed!==item.seed||attempt.difficulty!==item.difficulty||attempt.mode!==item.mode||!['not_started','in_progress','completed'].includes(attempt.status))throw new TypeError("Tentativa não corresponde à atividade diagnóstica salva.");
      item.status=attempt.status==="completed"?"completed":attempt.status==="in_progress"?"in_progress":"pending";next.status=next.activities.every(a=>a.status==="completed")?"completed":next.activities.some(a=>a.status!=="pending")?"in_progress":"not_started";
      next.updatedAt=now();items[index]=validateList(next,2);write(items);return copy(items[index]);}
    function recordConceptResponse(listId,activityId,response){const items=read(),index=find(items,listId),next=copy(items[index]),item=next.activities.find(row=>row.activityId===activityId);
      if(!item||item.kind!=="conceptual")throw new TypeError("Atividade conceitual não encontrada.");if(!concepts)throw new Error("Gerador conceitual incompatível.");
      if(item.status==="completed")throw new Error("Atividade já concluída; use Rever ou reinicie a lista para uma nova tentativa.");
      const verdict=concepts.evaluateVersion(item.generatorVersion,item.patternId,item.seed,item.difficulty,response),all=[...(item.conceptProgress?.history||[]),{at:now(),correct:verdict.correct,response:copy(response),feedback:verdict.feedback}];
      const history=all.length>LIMITS.responseHistory?[all[0],...all.slice(-(LIMITS.responseHistory-1))]:all,attemptCount=(item.conceptProgress?.attempts||0)+1;
      item.conceptProgress={attempts:attemptCount,complete:verdict.correct,firstTryCorrect:item.conceptProgress?.firstTryCorrect??verdict.correct,history};item.status=verdict.correct?"completed":"in_progress";
      next.status=next.activities.every(a=>a.status==="completed")?"completed":"in_progress";next.updatedAt=now();items[index]=validateList(next,2);write(items);return{list:copy(items[index]),verdict};}
    function resetActivity(listId,activityId){const items=read(),index=find(items,listId),next=copy(items[index]),item=next.activities.find(row=>row.activityId===activityId);
      if(!item)throw new TypeError("Atividade da lista não encontrada.");item.conceptProgress=null;item.archivedSummary=null;item.status=item.attemptId?"in_progress":"pending";
      next.status=next.activities.some(a=>a.status!=="pending")?"in_progress":"not_started";next.updatedAt=now();items[index]=validateList(next,2);write(items);return copy(items[index]);}
    function resetConcept(listId,activityId){const items=read(),index=find(items,listId),next=copy(items[index]),item=next.activities.find(row=>row.activityId===activityId);
      if(!item||item.kind!=="conceptual")throw new TypeError("Atividade conceitual não encontrada.");item.conceptProgress=null;item.status="pending";next.status=next.activities.some(a=>a.status!=="pending")?"in_progress":"not_started";next.updatedAt=now();items[index]=validateList(next,2);write(items);return copy(items[index]);}
    function archiveAttempt(attemptId,summary){const items=read(),matches=[];for(const list of items)for(const item of list.activities)if(item.attemptId===attemptId)matches.push({list,item});
      if(!matches.length)throw new Error("Tentativa não está vinculada a uma lista; use o gerenciamento de tentativas antigas.");
      const checked=validateArchive({...summary,attemptId,exerciseId:matches[0].item.exerciseId,seed:matches[0].item.seed,generatorVersion:matches[0].item.generatorVersion},matches[0].item);
      for(const {list,item} of matches){if(item.status!=="completed")throw new Error("Somente tentativas concluídas podem ser arquivadas.");item.attemptId=null;item.archivedSummary=checked;}
      for(const list of items){list.updatedAt=now();validateList(list,2);}write(items);return matches.length;}
    function discard(id){const items=read();items.splice(find(items,id),1);write(items);}
    return Object.freeze({KEY,LEGACY_KEY,SCHEMA_VERSION,LIMITS,validateList,upgradeV1,list,get,createList,updateActivity,syncBenchAttempt,recordConceptResponse,resetConcept,resetActivity,archiveAttempt,discard});
  }
  return Object.freeze({KEY,LEGACY_KEY,SCHEMA_VERSION,LIMITS,validateList,upgradeV1,create});
});
