"use strict";
(() => {
  const root=document.querySelector("[data-exercise-list-ui]");
  const Registry=window.NetStudyExerciseListRegistry,Composer=window.NetStudyExerciseListEngine;
  const ListAttempts=window.NetStudyExerciseListAttempts,LabAttempts=window.NetStudyLabAttempts,LabEngine=window.NetStudyLabExerciseEngine;
  if(!root||!Registry||!Composer||!ListAttempts||!LabAttempts||!LabEngine)return;
  const form=root.querySelector("[data-exercise-list-create]"),status=root.querySelector("[data-exercise-list-status]"),collection=root.querySelector("[data-exercise-list-collection]");
  const labUrl=root.dataset.labUrl;
  let lists,attempts;
  const reportError=message=>{status.textContent=message;status.dataset.state="error";};
  const announce=message=>{status.textContent=message;status.dataset.state="";};
  const randomWord=()=>window.crypto?.getRandomValues?window.crypto.getRandomValues(new Uint32Array(1))[0]:Math.floor(Math.random()*0x100000000);
  const seed=()=>String(randomWord());
  const uniqueId=()=>`list-${window.crypto?.randomUUID?window.crypto.randomUUID():`${Date.now().toString(36)}-${randomWord().toString(36)}-${randomWord().toString(36)}`}`;
  const node=(tag,attributes={},content="")=>{const element=document.createElement(tag);for(const [key,value] of Object.entries(attributes)){if(key==="class")element.className=value;else if(key.startsWith("data-"))element.setAttribute(key,value);else if(key==="type")element.type=value;else element.setAttribute(key,value);}if(content)element.textContent=content;return element;};
  try {lists=ListAttempts.create(window.localStorage,{idFactory:uniqueId});attempts=LabAttempts.create(window.localStorage);lists.list();attempts.list();}
  catch(error){reportError(`Continuidade de listas indisponível: ${error.message} Os dados existentes foram preservados.`);form.querySelector("button[type=submit]").disabled=true;return;}
  function reflectAttempt(list,item){
    if(!item.attemptId)return item;
    try{
      const attempt=attempts.get(item.attemptId);
      if(attempt.generatorVersion!==item.generatorVersion)return {...item,status:"in_progress",incompatible:true};
      const next=attempt.status==="completed"?"completed":attempt.status==="in_progress"?"in_progress":"pending";
      if(next!==item.status)lists.updateActivity(list.listId,item.activityId,{status:next});
      return {...item,status:next,attempt};
    }catch(error){return {...item,incompatible:true,storageError:error.message};}
  }
  function attemptUrl(list,item){const url=new URL(labUrl,window.location.origin);url.searchParams.set("attempt",item.attemptId);url.searchParams.set("list",list.listId);url.searchParams.set("listActivity",item.activityId);return url.href;}
  function assertAttemptMatchesItem(item,attempt){
    if(attempt.generatorVersion!==item.generatorVersion||attempt.exerciseId!==item.exerciseId||attempt.seed!==item.seed||
      attempt.difficulty!==item.difficulty||attempt.mode!==item.mode||
      Composer.signature({exerciseId:item.exerciseId,difficulty:item.difficulty,mode:item.mode,scenario:attempt.initialScenario})!==item.instanceSignature)
      throw new Error("A instância reconstruída não corresponde ao pattern, seed e assinatura salvos. A lista não foi regenerada.");
  }
  function listReport(list,activities){
    if(list.status!=="completed")return null;
    const attemptsDone=activities.map(item=>item.attempt).filter(Boolean);
    const firstPass=attemptsDone.filter(item=>item.checks.length&&item.checks[0].complete).length;
    const retries=attemptsDone.reduce((sum,item)=>sum+item.checks.filter(check=>!check.complete).length,0);
    const report=node("section",{class:"exercise-list-report","aria-label":"Resultado da lista"});
    report.append(node("h4",{},"Resultado desta lista"),node("p",{},`${attemptsDone.length} de ${list.activities.length} atividades concluídas · ${firstPass} concluídas no primeiro teste · ${retries} testes sem aprovação.`));
    const byPattern=new Map();
    for(const item of activities){const key=item.patternId;const value=byPattern.get(key)||{completed:0,first:0,total:0,label:Registry.PATTERN_BY_ID[key]?.label||key};value.total++;if(item.status==="completed")value.completed++;if(item.attempt?.checks[0]?.complete)value.first++;byPattern.set(key,value);}
    const ul=node("ul");for(const value of byPattern.values())ul.append(node("li",{},`${value.label}: ${value.completed}/${value.total} concluídas, ${value.first} no primeiro teste${value.first<value.total?" · revisar conceito e evidência":""}`));report.append(ul);
    report.append(node("p",{},"Este resultado descreve as tentativas nesta lista; não certifica domínio profissional do conteúdo."));return report;
  }
  function render(){
    try{
      collection.replaceChildren();
      const summaries=lists.list();
      if(!summaries.length){collection.append(node("p",{class:"exercise-list-empty"},"Você ainda não criou uma lista. Suas listas e tentativas são salvas neste navegador."));return;}
      for(const summary of summaries){
        let list=lists.get(summary.listId);let items=list.activities.map(item=>reflectAttempt(list,item));list=lists.get(summary.listId);
        const card=node("article",{class:"exercise-list-card",id:`${list.listId}-card`});
        const heading=node("div",{class:"exercise-list-card-heading"});const title=node("h3",{},`Lista ${list.seed}`);const badge=node("span",{class:`exercise-list-badge is-${list.status}`},list.status==="completed"?"Concluída":list.status==="in_progress"?"Em andamento":"Não iniciada");heading.append(title,badge);
        const completed=items.filter(item=>item.status==="completed").length;const progress=node("progress",{"aria-label":`Progresso da lista ${list.seed}`});progress.max=items.length;progress.value=completed;const count=node("p",{class:"exercise-list-progress"},`${completed} de ${items.length} atividades concluídas · ${list.configuration.difficulty} · ${list.configuration.mode==="operational"?"operacional":"bancada visual"}`);
        const topics=node("p",{class:"exercise-list-topics-summary"},`Conteúdos: ${list.configuration.contents.map(id=>Registry.TOPICS.find(t=>t.id===id)?.label||id).join(" · ")}`);
        const ordered=node("ol",{class:"exercise-list-items"});
        for(const item of items){
          const row=node("li",{class:`exercise-list-item is-${item.status}`});const pattern=Registry.PATTERN_BY_ID[item.patternId];
          row.append(node("div",{class:"exercise-list-item-text"},`${pattern?.label||item.exerciseId} · ${item.difficulty===`advanced`?"Avançado":"Intermediário"}`));
          row.append(node("span",{class:"exercise-list-item-state"},item.incompatible?"Versão incompatível":item.status==="completed"?"Concluída":item.status==="in_progress"?"Em andamento":"Pendente"));
          const button=node("button",{type:"button","data-list-activity":item.activityId,"data-list-id":list.listId},item.incompatible?"Indisponível":item.status==="completed"?"Rever atividade":item.status==="in_progress"?"Continuar":"Iniciar");
          button.disabled=Boolean(item.incompatible);row.append(button);
          if(item.storageError)row.append(node("small",{role:"status"},`Tentativa preservada: ${item.storageError}`));
          ordered.append(row);
        }
        const controls=node("div",{class:"exercise-list-controls"});
        controls.append(node("button",{type:"button","data-list-restart":list.listId},"Reiniciar lista"),node("button",{type:"button","data-list-discard":list.listId},"Descartar lista"));
        card.append(heading,count,progress,topics,ordered,controls);
        const report=listReport(list,items);if(report)card.append(report);
        collection.append(card);
      }
    }catch(error){reportError(`Não foi possível ler as listas sem alterar os dados: ${error.message}`);}
  }
  form.addEventListener("submit",event=>{
    event.preventDefault();
    try{
      const data=new FormData(form);const config={contents:data.getAll("contents"),count:Number(data.get("count")),difficulty:data.get("difficulty"),modality:data.get("modality"),mode:data.get("mode")};
      const recentSignatures=lists.list().slice(0,3).flatMap(summary=>lists.get(summary.listId).activities.map(item=>item.instanceSignature));
      const plan=Composer.compose(config,seed(),LabEngine,{excludeInstanceSignatures:recentSignatures});const list=lists.createList(plan);announce(`Lista criada: ${list.activities.length} atividades determinísticas. As seeds e versões foram salvas; a bancada será aberta apenas ao iniciar cada item.`);render();
      document.getElementById(`${list.listId}-card`)?.scrollIntoView({block:"nearest",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    }catch(error){reportError(error.message);}
  });
  collection.addEventListener("click",event=>{
    const start=event.target.closest("[data-list-activity]"),restart=event.target.closest("[data-list-restart]"),discard=event.target.closest("[data-list-discard]");
    try{
      if(start){
        if(start.disabled)return;
        start.disabled=true;
        const list=lists.get(start.dataset.listId),item=list.activities.find(row=>row.activityId===start.dataset.listActivity);
        if(!item)throw new Error("Atividade não encontrada nesta lista.");
        let attempt;if(item.attemptId){attempt=attempts.get(item.attemptId);assertAttemptMatchesItem(item,attempt);}
        else{
          attempt=attempts.createAttempt(item.exerciseId,item.seed,item.difficulty,item.mode);
          try{assertAttemptMatchesItem(item,attempt);lists.updateActivity(list.listId,item.activityId,{attemptId:attempt.attemptId,status:"in_progress"});}
          catch(error){try{attempts.discard(attempt.attemptId);}catch{}throw error;}
        }
        window.location.assign(attemptUrl(list,{...item,attemptId:attempt.attemptId}));
      }else if(restart){
        const list=lists.get(restart.dataset.listRestart);for(const item of list.activities){if(item.attemptId){attempts.restart(item.attemptId);lists.updateActivity(list.listId,item.activityId,{status:"in_progress"});}}
        announce("Lista reiniciada com a mesma seed. As tentativas referenciadas foram reiniciadas pelo Attempt Engine v1.");render();
      }else if(discard){
        if(!window.confirm("Descartar esta lista? As tentativas da bancada vinculadas permanecem preservadas separadamente."))return;
        lists.discard(discard.dataset.listDiscard);announce("Envelope da lista removido. Tentativas da bancada e Meus cenários não foram alterados.");render();
      }
    }catch(error){if(start)start.disabled=false;reportError(`A operação não foi concluída; os dados existentes foram preservados. ${error.message}`);}
  });
  render();
  const returned=new URLSearchParams(window.location.search).get("list");if(returned){document.getElementById(`${returned}-card`)?.scrollIntoView({block:"start",behavior:"auto"});announce("Você voltou à mesma lista. A atividade usa a tentativa original e a mesma seed.");}
})();
