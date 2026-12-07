/* Envelope List Attempt v1; guarda referências e não mistura cenários ou Attempt v1. */
(function (root, factory) {
  const registry=typeof module==="object"&&module.exports?require("./exercise-list-registry.js"):root.NetStudyExerciseListRegistry;
  const api=factory(root,registry);
  if(typeof module==="object"&&module.exports)module.exports=api;else root.NetStudyExerciseListAttempts=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(root,registry){
  "use strict";
  const KEY="netstudy:exercise-lists:v1",SCHEMA_VERSION=1,LIMITS=Object.freeze({lists:25,activities:50,history:25});
  const copy=value=>JSON.parse(JSON.stringify(value));
  const object=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
  const text=(value,max=120)=>typeof value==="string"&&value.length>0&&value.length<=max;
  const iso=value=>typeof value==="string"&&!Number.isNaN(Date.parse(value));
  function validateActivity(item,configuration){
    if(!object(item)||!text(item.activityId,60)||!text(item.patternId,80)||!text(item.patternVersion,20)||!text(item.exerciseId,60)||
      !text(item.generatorVersion,20)||!text(item.seed,40)||!text(item.difficulty,20)||!['bench','operational'].includes(item.mode)||
      !text(item.instanceSignature,40)||!text(item.pedagogicalSignature,120)||!['pending','in_progress','completed'].includes(item.status)||
      !(item.attemptId===null||text(item.attemptId,80))||Object.keys(item).some(k=>!['activityId','patternId','patternVersion','exerciseId','generatorVersion','seed','difficulty','mode','instanceSignature','pedagogicalSignature','status','attemptId'].includes(k)))
      throw new TypeError("Atividade salva inválida.");
    const pattern=registry.PATTERN_BY_ID[item.patternId];
    if(!pattern||!pattern.curricular||pattern.version!==item.patternVersion||pattern.exerciseId!==item.exerciseId||
      item.generatorVersion!=="1"||item.pedagogicalSignature!==pattern.diversitySignature||
      !pattern.contents.every(id=>configuration.contents.includes(id))||!pattern.difficulties.includes(item.difficulty))
      throw new TypeError("Atividade aponta para pattern, conteúdo ou versão incompatível.");
    return copy(item);
  }
  function validateList(list){
    if(!object(list)||list.schemaVersion!==SCHEMA_VERSION||!text(list.listId,80)||!text(list.listGeneratorVersion,20)||!text(list.seed,40)||
      !object(list.configuration)||!Array.isArray(list.activities)||list.activities.length<1||list.activities.length>LIMITS.activities||
      !['not_started','in_progress','completed'].includes(list.status)||!iso(list.createdAt)||!iso(list.updatedAt)||
      Object.keys(list).some(k=>!['schemaVersion','listId','listGeneratorVersion','seed','configuration','status','createdAt','updatedAt','activities'].includes(k)))
      throw new TypeError("List Attempt Schema v1 inválido.");
    const c=list.configuration;
    const available=new Set(registry.TOPICS.filter(topic=>topic.status==="available").map(topic=>topic.id));
    if(!Array.isArray(c.contents)||!c.contents.length||c.contents.length>registry.TOPICS.length||c.contents.some(x=>!text(x,60)||!available.has(x))||new Set(c.contents).size!==c.contents.length||
      ![10,20,30,50].includes(c.count)||c.count!==list.activities.length||!['foundations','intermediate','advanced','progressive'].includes(c.difficulty)||
      !['diagnostic','conceptual','multidisciplinary'].includes(c.modality)||!['bench','operational'].includes(c.mode)||
      Object.keys(c).some(k=>!['contents','count','difficulty','modality','mode'].includes(k)))throw new TypeError("Configuração salva da lista inválida.");
    const activities=list.activities.map(item=>validateActivity(item,c));
    if(new Set(activities.map(a=>a.activityId)).size!==activities.length||new Set(activities.map(a=>a.instanceSignature)).size!==activities.length)
      throw new TypeError("A lista contém IDs repetidos ou instâncias duplicadas.");
    if(activities.some(item=>item.mode!==c.mode)||
      list.status!==(activities.every(item=>item.status==="completed")?"completed":activities.some(item=>item.status!=="pending")?"in_progress":"not_started"))
      throw new TypeError("Progresso e configuração da lista são incompatíveis.");
    return {schemaVersion:SCHEMA_VERSION,listId:list.listId,listGeneratorVersion:list.listGeneratorVersion,seed:list.seed,
      configuration:{contents:[...c.contents],count:c.count,difficulty:c.difficulty,modality:c.modality,mode:c.mode},status:list.status,
      createdAt:list.createdAt,updatedAt:list.updatedAt,activities};
  }
  function create(storage,options={}){
    if(!storage||typeof storage.getItem!=="function"||typeof storage.setItem!=="function")throw new TypeError("Armazenamento de listas indisponível.");
    const now=options.now||(()=>new Date().toISOString()),idFactory=options.idFactory||(()=>`list-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`);
    function read(){const raw=storage.getItem(KEY);if(raw===null)return[];let parsed;try{parsed=JSON.parse(raw);}catch{throw new Error("Dados de listas corrompidos; conteúdo preservado sem sobrescrita.");}
      if(!object(parsed)||parsed.schemaVersion!==SCHEMA_VERSION||!Array.isArray(parsed.lists)||parsed.lists.length>LIMITS.lists||Object.keys(parsed).some(k=>!['schemaVersion','lists'].includes(k)))
        throw new Error("Versão ou estrutura de listas incompatível; dados preservados sem sobrescrita.");
      const lists=parsed.lists.map(validateList);if(new Set(lists.map(x=>x.listId)).size!==lists.length)throw new Error("IDs de listas duplicados; dados preservados.");return lists;}
  function write(lists){if(lists.length>LIMITS.lists)throw new Error("Limite de listas locais atingido; descarte uma lista antes de criar outra.");try{storage.setItem(KEY,JSON.stringify({schemaVersion:SCHEMA_VERSION,lists}));}catch(error){throw new Error(`Lista não salva; armazenamento indisponível ou cheio: ${error.message}`);}}
    function find(lists,id){const i=lists.findIndex(x=>x.listId===id);if(i<0)throw new TypeError("Lista não encontrada.");return i;}
    function get(id){const items=read();return copy(items[find(items,id)]);}
    function list(){return read().sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).map(x=>({listId:x.listId,seed:x.seed,status:x.status,updatedAt:x.updatedAt,
      count:x.activities.length,completed:x.activities.filter(a=>a.status==='completed').length,configuration:copy(x.configuration)}));}
    function createList(plan){const items=read();if(items.length>=LIMITS.lists)throw new Error("Limite de listas locais atingido.");
      const stamp=now(),listId=idFactory();if(!text(listId,80)||items.some(x=>x.listId===listId))throw new Error("ID de lista inválido ou repetido.");
      const value=validateList({schemaVersion:SCHEMA_VERSION,listId,listGeneratorVersion:plan.listGeneratorVersion,seed:plan.seed,configuration:plan.configuration,
        status:'not_started',createdAt:stamp,updatedAt:stamp,activities:plan.activities});items.push(value);write(items);return copy(value);}
    function updateActivity(listId,activityId,changes){const items=read(),index=find(items,listId),next=copy(items[index]);const item=next.activities.find(a=>a.activityId===activityId);
      if(!item)throw new TypeError("Atividade da lista não encontrada.");
      if(!object(changes)||Object.keys(changes).some(k=>!['attemptId','status'].includes(k)))throw new TypeError("Atualização da lista inválida.");
      if(Object.hasOwn(changes,'attemptId')){if(changes.attemptId!==null&&!text(changes.attemptId,80))throw new TypeError("Referência Attempt inválida.");item.attemptId=changes.attemptId;}
      if(Object.hasOwn(changes,'status')){if(!['pending','in_progress','completed'].includes(changes.status))throw new TypeError("Estado de atividade inválido.");item.status=changes.status;}
      next.status=next.activities.every(a=>a.status==='completed')?'completed':next.activities.some(a=>a.status!=='pending')?'in_progress':'not_started';next.updatedAt=now();items[index]=validateList(next);write(items);return copy(items[index]);}
    function discard(id){const items=read();items.splice(find(items,id),1);write(items);}
    return Object.freeze({KEY,SCHEMA_VERSION,LIMITS,list,get,createList,updateActivity,discard});
  }
  return Object.freeze({KEY,SCHEMA_VERSION,LIMITS,validateList,create});
});
