"use strict";
(() => {
  const root=document.querySelector("[data-exercise-list-ui]"),Registry=window.NetStudyExerciseListRegistry,Composer=window.NetStudyExerciseListEngine;
  const Concept=window.NetStudyExerciseListConceptEngine,ListAttempts=window.NetStudyExerciseListAttempts,LabAttempts=window.NetStudyLabAttempts,LabEngine=window.NetStudyLabExerciseEngine;
  if(!root||!Registry||!Composer||!Concept||!ListAttempts||!LabAttempts||!LabEngine)return;
  const form=root.querySelector("[data-exercise-list-create]"),status=root.querySelector("[data-exercise-list-status]"),collection=root.querySelector("[data-exercise-list-collection]"),topicRoot=root.querySelector("[data-list-topic-options]"),preview=root.querySelector("[data-list-preview]"),capacitySummary=root.querySelector("[data-attempt-capacity-summary]"),capacityRows=root.querySelector("[data-attempt-capacity-rows]");
  const labUrl=root.dataset.labUrl,lessonUrls={IPV4:"/ipv4-subnet/",FRAME:"/frame/",MAC:"/mac/",SWITCH:"/switch/",DELIVERY:"/unicast-broadcast/",ARP:"/arp/conceito/",VLAN:"/vlan/",TRUNK:"/trunk-8021q/",GATEWAY:"/default-gateway/",INTERVLAN:"/inter-vlan-routing/",ROUTES:"/tabela-de-rotas/",ICMP:"/icmp-ping-traceroute/",DHCP:"/dhcp-configuracao-dinamica/",DNS:"/dns-resolucao-nomes/"};
  let lists,attempts,activeConcept=null;
  const patternLabel=item=>Registry.PATTERN_BY_ID[item.patternId]?.label||item.exerciseId;
  const node=(tag,attributes={},content="")=>{const element=document.createElement(tag);for(const[key,value]of Object.entries(attributes)){if(value===null||value===undefined||value===false)continue;if(key==="class")element.className=value;else if(key==="type")element.type=value;else if(value===true)element.setAttribute(key,"");else element.setAttribute(key,value);}if(content!=="")element.textContent=content;return element;};
  const reportError=message=>{status.textContent=message;status.dataset.state="error";},announce=message=>{status.textContent=message;status.dataset.state="";};
  const randomWord=()=>window.crypto?.getRandomValues?window.crypto.getRandomValues(new Uint32Array(1))[0]:Math.floor(Math.random()*0x100000000),seed=()=>String(randomWord());
  const uniqueId=()=>`list-${window.crypto?.randomUUID?window.crypto.randomUUID():`${Date.now().toString(36)}-${randomWord().toString(36)}-${randomWord().toString(36)}`}`;
  const modality=()=>form.querySelector('[name="modality"]:checked')?.value||"conceptual";
  const selectedContents=()=>[...topicRoot.querySelectorAll('input[name="contents"]:checked')].map(input=>input.value);
  const signatureFor=(item,definition)=>Composer.conceptSignature({patternId:item.patternId,definition});
  function makeTopics(){
    topicRoot.replaceChildren();
    for(const topic of Registry.TOPICS){
      const label=node("label"),checkbox=node("input",{type:"checkbox",name:"contents",value:topic.id});
      const textWrap=node("span"),name=node("strong",{},topic.label),detail=node("small",{},"");textWrap.append(name,detail);label.append(checkbox,textWrap);topicRoot.append(label);
    }
    form.addEventListener("change",updatePreview);updatePreview();
  }
  function updatePreview(){
    const mode=modality(),contents=selectedContents(),patterns=contents.length?Composer.eligiblePatterns(contents,mode):[],selected=contents.map(id=>Registry.TOPICS.find(topic=>topic.id===id)).filter(Boolean);
    const allowedKinds=mode==="diagnostic"?["diagnostic"]:mode==="conceptual"?["conceptual"]:["conceptual","diagnostic"];
    const candidates=Registry.PATTERNS.filter(pattern=>pattern.curricular&&allowedKinds.includes(pattern.kind)&&pattern.contents.some(id=>contents.includes(id)));
    const visibleTopics=mode==="diagnostic"?Registry.TOPICS.filter(topic=>topic.modalities.includes("diagnostic")):mode==="conceptual"?Registry.TOPICS.filter(topic=>topic.modalities.includes("conceptual")):Registry.TOPICS.filter(topic=>topic.modalities.length);
    for(const label of topicRoot.querySelectorAll("label")){const input=label.querySelector("input"),topic=Registry.TOPICS.find(item=>item.id===input.value),supported=visibleTopics.some(item=>item.id===topic.id),topicPatterns=patterns.filter(pattern=>pattern.contents.includes(topic.id));
      label.hidden=!supported;label.classList.toggle("is-unavailable",!supported);const badges=[...(topic.modalities.includes("conceptual")?["Conceitual"]:[]),...(topic.modalities.includes("diagnostic")?["Bancada"]:[])];
      label.querySelector("small").textContent=supported?`${badges.join(" + ")} · ${topicPatterns.length?`${topicPatterns.length} pattern(s) nesta seleção`:"a combinação atual ainda não cobre este conteúdo"}`:"Sem pattern nesta modalidade.";
      if(!supported)input.checked=false;
    }
    const count=Number(form.elements.count.value),difficulty=form.elements.difficulty.value;
    const interactions=[...new Set(patterns.map(pattern=>pattern.interaction))];
    const combinations=candidates.filter(pattern=>pattern.kind==="diagnostic"&&pattern.contents.length>1&&pattern.contents.some(id=>!contents.includes(id))).map(pattern=>pattern.contents.map(id=>Registry.TOPICS.find(topic=>topic.id===id)?.label||id).join(" + "));
    const prerequisites=[...new Set(patterns.flatMap(pattern=>pattern.prerequisites).filter(id=>!contents.includes(id)))].map(id=>Registry.TOPICS.find(topic=>topic.id===id)?.label||id);
    const coverage=patterns.length?`${patterns.length} patterns cobertos · ${patterns.filter(pattern=>pattern.kind==="conceptual").length} conceituais · ${patterns.filter(pattern=>pattern.kind==="diagnostic").length} diagnósticos`:"nenhum pattern compatível ainda";
    const names=selected.length?selected.map(topic=>topic.label).join(" · "):"nenhum conteúdo selecionado";
    const pieces=[`${names}.`,`${coverage}.`,`${count} atividades · ${difficulty==="progressive"?"progressiva":difficulty}.`];
    if(interactions.length)pieces.push(`Interações: ${interactions.join(", ")}.`);
    if(combinations.length)pieces.push(`Para avaliar estes diagnósticos, selecione a combinação completa: ${[...new Set(combinations)].join("; ")}.`);
    if(prerequisites.length)pieces.push(`Pré-requisitos contextuais: ${prerequisites.join(", ")}; não são adicionados como questões.`);
    preview.textContent=pieces.join(" ");
    form.querySelector('button[type="submit"]').disabled=!patterns.length;
    const modeSelect=form.elements.mode;modeSelect.disabled=mode==="conceptual";modeSelect.closest("label").hidden=mode==="conceptual";
    form.elements.difficulty.querySelector('option[value="foundations"]').disabled=mode==="diagnostic";
    if(mode==="diagnostic"&&form.elements.difficulty.value==="foundations")form.elements.difficulty.value="progressive";
  }
  function listTopicNames(contents){return contents.map(id=>Registry.TOPICS.find(topic=>topic.id===id)?.label||id);}
  function attemptUrl(list,item,attemptId){const url=new URL(labUrl,window.location.origin);url.searchParams.set("attempt",attemptId);url.searchParams.set("list",list.listId);url.searchParams.set("listActivity",item.activityId);return url.href;}
  function assertBenchMatches(item,attempt){
    if(attempt.generatorVersion!==item.generatorVersion||attempt.exerciseId!==item.exerciseId||attempt.seed!==item.seed||attempt.difficulty!==item.difficulty||attempt.mode!==item.mode||
      Composer.signature({exerciseId:item.exerciseId,difficulty:item.difficulty,mode:item.mode,scenario:attempt.initialScenario})!==item.instanceSignature)throw new Error("A tentativa restaurada não corresponde à seed e assinatura da lista.");
  }
  function reflectItem(list,item){
    if(item.kind==="conceptual"||item.archivedSummary)return {...item,attempt:item.archivedSummary?{status:"completed",checks:item.archivedSummary.checks,archived:true}:null};
    if(!item.attemptId)return item;
    try{const attempt=attempts.get(item.attemptId);if(attempt.generatorVersion!==item.generatorVersion)return{...item,incompatible:true};
      if(attempt.status!==item.status)lists.syncBenchAttempt(list.listId,item.activityId,attempt);return{...item,status:attempt.status,attempt};
    }catch(error){if(/Tentativa não encontrada/.test(error.message)){if(item.status!=="pending")lists.updateActivity(list.listId,item.activityId,{status:"pending"});return{...item,status:"pending",missing:true,storageError:"A tentativa operacional foi removida; o progresso da bancada foi perdido."};}
      return{...item,incompatible:true,storageError:error.message};}
  }
  function button(label,attrs={}){return node("button",{type:"button",...attrs},label);}
  const difficultyLabels={foundations:"Fundamentos",intermediate:"Intermediário",advanced:"Avançado",progressive:"Progressiva"};
  const reasoningLabels={"calculate-network-address":"Calcular rede","calculate-broadcast-range":"Calcular broadcast","classify-address-role":"Classificar endereços","choose-local-next-hop":"Escolher próximo salto","interpret-frame-field":"Ler campo do frame","assign-frame-addresses":"Associar MACs ao frame","apply-source-learning":"Aprender Source MAC","predict-switch-egress":"Prever portas de saída","separate-receipt-acceptance":"Separar recebimento e aceitação","lookup-arp-entry":"Consultar tabela ARP","select-arp-responder":"Identificar resposta ARP","order-arp-events":"Ordenar eventos ARP","select-vlan-recipients":"Delimitar broadcast por VLAN","assign-access-vlans":"Associar portas Access","predict-tag-state":"Prever marcação 802.1Q","intersect-trunk-vlans":"Verificar VLANs permitidas","diagnose-host-addressing":"Diagnosticar endereçamento","compare-access-membership":"Comparar associação Access","inspect-trunk-admission":"Verificar admissão no Trunk","trace-router-decision":"Acompanhar decisão do roteador","compare-route-prefix-and-return":"Comparar rotas de ida e volta","trace-multi-hop-path":"Reconstruir caminho externo","sequence-service-evidence":"Relacionar evidências de serviço","combine-layered-evidence":"Combinar evidências por camada","trace-translation-and-return":"Acompanhar tradução e retorno"};
  function listReport(list,items){if(list.status!=="completed")return null;
    const attemptsDone=items.filter(item=>item.attempt),done=items.filter(item=>item.status==="completed");
    const firstPass=done.filter(item=>item.kind==="conceptual"?item.conceptProgress?.firstTryCorrect:item.attempt?.checks?.[0]?.complete||item.archivedSummary?.checks?.[0]?.complete).length;
    const retries=done.reduce((sum,item)=>sum+(item.kind==="conceptual"?Math.max(0,(item.conceptProgress?.attempts||0)-1):item.attempt?.checks?.filter(check=>!check.complete).length||item.archivedSummary?.checks?.filter(check=>!check.complete).length||0),0);
    const incorrect=items.reduce((sum,item)=>sum+(item.kind==="conceptual"?(item.conceptProgress?.history||[]).filter(row=>!row.correct).length:[...(item.attempt?.checks||item.archivedSummary?.checks||[])].filter(check=>!check.complete).length),0);
    const conceptual=items.filter(item=>item.kind==="conceptual"),operational=items.filter(item=>item.kind==="diagnostic");
    const report=node("section",{class:"exercise-list-report","aria-label":"Resultado da lista"});report.append(node("h4",{},"Resultado desta lista"),node("p",{},`${done.length} de ${list.activities.length} concluídas · ${firstPass} concluídas na primeira conferência · ${incorrect} verificações incorretas · ${retries} novas tentativas.`),node("p",{class:"exercise-list-report-modes"},`Conceitual/visual: ${conceptual.filter(item=>item.status==="completed").length}/${conceptual.length} concluídas. Bancada/diagnóstico: ${operational.filter(item=>item.status==="completed").length}/${operational.length} concluídas.`));
    for(const key of ["contents","reasoning"]){const title=key==="contents"?"Por conteúdo":"Por tipo de raciocínio",groups=new Map();
      for(const item of list.activities){const pattern=Registry.PATTERN_BY_ID[item.patternId],values=key==="contents"?pattern.contents:[pattern.reasoning];for(const value of values){const group=groups.get(value)||{total:0,done:0,incorrect:0,label:key==="contents"?Registry.TOPICS.find(topic=>topic.id===value)?.label||value:reasoningLabels[value]||value};group.total++;if(item.status==="completed")group.done++;group.incorrect+=item.kind==="conceptual"?(item.conceptProgress?.history||[]).filter(row=>!row.correct).length:[...(item.attempt?.checks||item.archivedSummary?.checks||[])].filter(check=>!check.complete).length;groups.set(value,group);}}
      const section=node("div",{class:"exercise-list-report-group"});section.append(node("h5",{},title));const ul=node("ul");for(const[value,group]of groups){const row=node("li"),label=node("span",{},`${group.label}: ${group.done}/${group.total} concluídas · ${group.incorrect} verificações incorretas`);row.append(label);if(key==="contents"&&lessonUrls[value]){const link=node("a",{href:lessonUrls[value]},"Revisar aula");row.append(link);}ul.append(row);}section.append(ul);report.append(section);
    }
    report.append(node("p",{},"O resultado descreve suas respostas e verificações nesta lista; não certifica domínio nem garante aprendizagem permanente."));return report;
  }
  function appendConceptControls(formElement,definition,saved){
    const interaction=definition.interaction,prior=saved?.history?.at(-1)?.response;
    const addTextField=(field)=>{const label=node("label",{},field.label),input=node("input",{type:"text","data-concept-field":field.id,autocomplete:"off",maxlength:"64"});input.value=prior?.values?.[field.id]||"";label.append(input);formElement.append(label);};
    const addOptions=(field,mode,visualClass="")=>{const group=node("fieldset",{class:`exercise-concept-field ${visualClass}`.trim(),"data-concept-group":field.id});group.append(node("legend",{},field.label));const savedValues=prior?.values?.[field.id];
      for(const option of field.options){const label=node("label",{class:"exercise-concept-option"}),input=node("input",{type:mode==="multi"?"checkbox":"radio",name:field.id,value:option.id});
        input.checked=mode==="multi"?Array.isArray(savedValues)&&savedValues.includes(option.id):savedValues===option.id;
        label.append(input,node("span",{},option.label));group.append(label);}formElement.append(group);};
    if(interaction.type==="text"){for(const field of interaction.fields)addTextField(field);}
    else if(interaction.type==="order"){
      const field=interaction.fields[0],order=prior?.order||field.items.map(item=>item.id),list=node("ol",{class:"exercise-order-list","data-order-list":""});
      for(const id of order){const item=field.items.find(entry=>entry.id===id);if(!item)continue;const li=node("li",{"data-order-id":id});li.append(node("span",{},item.label));const controls=node("div",{class:"exercise-order-controls"});
        controls.append(button("Subir",{"data-order-move":"up","aria-label":`Mover ${item.label} para cima`}),button("Descer",{"data-order-move":"down","aria-label":`Mover ${item.label} para baixo`}));li.append(controls);list.append(li);}
      formElement.append(list);
    }else if(interaction.type==="classify"||interaction.type==="associate"){
      for(const field of interaction.fields)addOptions(field,"single","is-association-slot");
    }else if(interaction.type==="multi"){
      for(const field of interaction.fields)addOptions(field,"multi");
    }else if(interaction.type==="topology"||(interaction.type==="multi"&&definition.visual?.type==="host-topology")){
      const hosts=definition.visual?.hosts||interaction.fields[0].options.map(option=>({id:option.id,label:option.label}));
      for(const field of interaction.fields){const multi=interaction.type==="multi"||field.multiple,group=node("fieldset",{class:"exercise-concept-field exercise-concept-topology-field"});group.append(node("legend",{},field.label));const visual=node("div",{class:"exercise-concept-topology","aria-label":"Topologia do cenário"}),switchNode=node("div",{class:"exercise-concept-switch"},"Switch · decisões de saída");visual.append(switchNode);const band=node("div",{class:"exercise-concept-host-band"});
        for(const host of hosts){const option=field.options.find(item=>item.id===host.id),savedValues=prior?.values?.[field.id],selected=field.multiple?Array.isArray(savedValues)&&savedValues.includes(host.id):savedValues===host.id;
          const details=[host.ip,host.port&&`Porta ${host.port}`,host.vlan&&`VLAN ${host.vlan}`,host.mac&&`MAC ${host.mac}`].filter(Boolean).join(" · ")||"Host neste cenário";
          if(option){const label=node("label",{class:"exercise-concept-host is-selectable"}),input=node("input",{type:multi?"checkbox":"radio",name:field.id,value:option.id}),info=node("span");input.checked=selected;info.append(node("strong",{},host.label),node("small",{},details));label.append(input,info);band.append(label);}
          else{const card=node("div",{class:"exercise-concept-host"});card.append(node("strong",{},host.label),node("small",{},details));band.append(card);}}
        visual.append(band);group.append(visual);formElement.append(group);}
    }else if(interaction.type==="terminal"){
      for(const field of interaction.fields){const output=node("div",{class:"exercise-arp-terminal"});output.append(node("div",{class:"exercise-arp-terminal-title"},"arp -a · saída simulada"));for(const option of field.options){const label=node("label",{class:"exercise-arp-terminal-row"}),input=node("input",{type:"radio",name:field.id,value:option.id});input.checked=prior?.values?.[field.id]===option.id;label.append(input,node("code",{},option.label));output.append(label);}formElement.append(output);}
    }else{
      for(const field of interaction.fields){if(interaction.type==="topology"&&field.multiple)addOptions(field,"multi");else addOptions(field,"single");}
    }
  }
  function appendConceptVisual(panel,visual){if(!visual)return;
    if(visual.type==="ethernet-frame"){const frame=node("div",{class:"exercise-concept-frame","aria-label":"Visualização do frame Ethernet"});for(const field of visual.fields){const part=node("div",{class:"exercise-concept-frame-field"});part.append(node("strong",{},field.label),node("code",{},field.value));frame.append(part);}panel.append(frame);}
  }
  function renderConceptPanel(list,item){
    const pattern=Registry.PATTERN_BY_ID[item.patternId],definition=Concept.generateVersion(item.generatorVersion,item.patternId,item.seed,item.difficulty);
    if(definition.generatorVersion!==item.generatorVersion||signatureFor(item,definition)!==item.instanceSignature)throw new Error("Esta definição conceitual não corresponde à seed e versão salvas; foi preservada sem substituição.");
    const panel=node("section",{class:"exercise-concept-panel","aria-labelledby":`${item.activityId}-concept-title`});panel.append(node("span",{class:"exercise-lists-kicker"},`${pattern.contents.map(id=>Registry.TOPICS.find(topic=>topic.id===id)?.label||id).join(" · ")} · ${reasoningLabels[pattern.reasoning]||pattern.reasoning} · ${difficultyLabels[item.difficulty]||item.difficulty}`),node("h4",{id:`${item.activityId}-concept-title`},definition.title));
    panel.append(node("p",{class:"exercise-concept-context"},definition.context),node("p",{class:"exercise-concept-objective"},definition.question));appendConceptVisual(panel,definition.visual);const evidence=node("pre",{class:"exercise-concept-evidence"},definition.evidence);panel.append(evidence);
    const progress=item.conceptProgress,done=progress?.complete,activityForm=node("form",{"data-concept-response":item.activityId,"data-list-id":list.listId,"data-activity-id":item.activityId});
    appendConceptControls(activityForm,definition,progress);activityForm.append(button("Verificar resposta",{type:"submit",disabled:done?"disabled":null}));panel.append(activityForm);
    if(progress?.history?.length){const history=node("ol",{class:"exercise-concept-history","aria-label":"Tentativas anteriores"});progress.history.forEach((entry,index)=>{const row=node("li",{class:entry.correct?"is-correct":"is-guidance"});row.append(node("strong",{},`${index+1}ª tentativa · ${entry.correct?"Correto":"Reveja a evidência"}`),node("p",{},entry.feedback));history.append(row);});panel.append(history);}
    if(done){panel.append(node("p",{class:"exercise-concept-success",role:"status"},`Concluída após ${progress.attempts} ${progress.attempts===1?"tentativa":"tentativas"}. ${progress.firstTryCorrect?"Acerto na primeira conferência.":"A resposta foi revista antes de concluir."}`),button("Refazer esta atividade",{"data-concept-reset":item.activityId,"data-list-id":list.listId}));}
    return panel;
  }
  function renderArchiveSummary(item){const summary=item.archivedSummary,panel=node("div",{class:"exercise-archive-summary",role:"status"});panel.append(node("strong",{},"Resultado arquivado · tentativa operacional liberada"),node("p",{},`Seed ${summary.seed} · ${summary.checks.filter(row=>row.complete).length} validação(ões) concluída(s) · arquivada em ${new Date(summary.completedAt).toLocaleString("pt-BR")}.`));
    if(summary.checks.length){const ul=node("ul");for(const row of summary.checks.slice(-5))ul.append(node("li",{},`${row.category}: ${row.complete?"concluída":"incompleta"} · ${row.feedback}`));panel.append(ul);}return panel;}
  function render(){
    try{
      collection.replaceChildren();const summaries=lists.list();if(!summaries.length){collection.append(node("p",{class:"exercise-list-empty"},"Você ainda não criou uma lista. Listas conceituais e tentativas da bancada são salvas separadamente neste navegador."));renderCapacity();return;}
      for(const summary of summaries){let list=lists.get(summary.listId),items=list.activities.map(item=>reflectItem(list,item));list=lists.get(summary.listId);const card=node("article",{class:"exercise-list-card",id:`${list.listId}-card`});
        const heading=node("div",{class:"exercise-list-card-heading"}),title=node("h3",{},`Lista ${list.seed}`),badge=node("span",{class:`exercise-list-badge is-${list.status}`},list.status==="completed"?"Concluída":list.status==="in_progress"?"Em andamento":"Não iniciada");heading.append(title,badge);
        const completed=items.filter(item=>item.status==="completed").length,progress=node("progress",{"aria-label":`Progresso da lista ${list.seed}`});progress.max=items.length;progress.value=completed;
        card.append(heading,node("p",{class:"exercise-list-progress"},`${completed} de ${items.length} atividades concluídas · ${difficultyLabels[list.configuration.difficulty]||list.configuration.difficulty} · ${list.configuration.modality}`),progress,node("p",{class:"exercise-list-topics-summary"},`Conteúdos: ${listTopicNames(list.configuration.contents).join(" · ")}`));
        const ordered=node("ol",{class:"exercise-list-items"});
        for(const item of items){const row=node("li",{class:`exercise-list-item is-${item.status}`}),pattern=Registry.PATTERN_BY_ID[item.patternId],kindLabel=item.kind==="conceptual"?"Conceitual":"Diagnóstico";
          row.append(node("div",{class:"exercise-list-item-text"},`${patternLabel(item)} · ${kindLabel} · ${difficultyLabels[item.difficulty]||item.difficulty}`));row.append(node("span",{class:"exercise-list-item-state"},item.incompatible?"Versão incompatível":item.archivedSummary?"Resultado arquivado":item.status==="completed"?"Concluída":item.status==="in_progress"?"Em andamento":"Pendente"));
          const action=item.kind==="conceptual"?button(item.status==="completed"?"Rever atividade":item.status==="in_progress"?"Continuar":"Iniciar",{"data-concept-open":item.activityId,"data-list-id":list.listId}):
            item.missing?button("Recuperar mesma atividade",{"data-list-recover":item.activityId,"data-list-id":list.listId,disabled:item.incompatible?"disabled":null}):
            button(item.archivedSummary?"Rever resumo arquivado":item.status==="completed"?"Rever tentativa":item.status==="in_progress"?"Continuar":"Iniciar",{"data-list-activity":item.activityId,"data-list-id":list.listId,disabled:item.incompatible?"disabled":null});
          row.append(action);if(item.missing)row.append(node("small",{role:"status"},"O progresso operacional foi perdido. O enunciado pode ser reconstruído com a mesma seed e versão; a conclusão anterior não será presumida."));if(item.storageError&&!item.missing)row.append(node("small",{role:"status"},`Tentativa preservada: ${item.storageError}`));ordered.append(row);
          if(activeConcept?.listId===list.listId&&activeConcept.activityId===item.activityId&&item.kind==="conceptual"){try{card.append(renderConceptPanel(list,item));}catch(error){card.append(node("p",{class:"exercise-list-error",role:"alert"},error.message));}}
          if(activeConcept?.listId===list.listId&&activeConcept.activityId===item.activityId&&item.archivedSummary)card.append(renderArchiveSummary(item));
        }
        card.append(ordered);const controls=node("div",{class:"exercise-list-controls"});controls.append(button("Reiniciar lista com a mesma seed",{"data-list-restart":list.listId}),button("Descartar lista",{"data-list-discard":list.listId}));card.append(controls);
        const report=listReport(list,items);if(report)card.append(report);collection.append(card);
      }renderCapacity();
    }catch(error){reportError(`Não foi possível ler as listas sem alterar os dados: ${error.message}`);}
  }
  function renderCapacity(){
    try{const capacity=attempts.capacity(),allLists=lists.list().map(summary=>lists.get(summary.listId)),refs=new Map();for(const list of allLists)for(const item of list.activities)if(item.attemptId){if(!refs.has(item.attemptId))refs.set(item.attemptId,[]);refs.get(item.attemptId).push({list,item});}
      capacitySummary.textContent=`${capacity.used} de ${capacity.limit} tentativas locais utilizadas · ${capacity.available} vaga(s) disponível(is). Tentativas em andamento são protegidas.`;capacityRows.replaceChildren();
      for(const attempt of capacity.attempts){const linked=refs.get(attempt.attemptId)||[],row=node("article",{class:"exercise-capacity-row"}),textBlock=node("div");textBlock.append(node("strong",{},`${attempt.exerciseId} · ${attempt.seed} · ${attempt.difficulty}`),node("small",{},`${attempt.status}${linked.length?` · vinculada a ${linked.map(ref=>`lista ${ref.list.seed}, item ${ref.item.activityId}`).join("; ")}`:" · sem vínculo com lista"}`));row.append(textBlock);
        if(attempt.status==="in_progress")row.append(node("span",{class:"exercise-capacity-protected"},"Protegida · em andamento"));
        else if(linked.length&&attempt.status==="completed")row.append(button("Arquivar resumo e liberar vaga",{"data-attempt-archive":attempt.attemptId}));
        else if(!linked.length)row.append(button("Excluir tentativa antiga",{"data-attempt-delete":attempt.attemptId}));
        else row.append(node("span",{},"Vinculada · mantenha ou arquive a lista"));capacityRows.append(row);
      }
      if(!capacity.attempts.length)capacityRows.append(node("p",{},"Nenhuma tentativa de bancada armazenada."));
    }catch(error){capacitySummary.textContent=`Capacidade indisponível: ${error.message}; nenhum dado foi removido.`;}
  }
  function responseFrom(formElement,definition){const type=definition.interaction.type,fields=definition.interaction.fields||[];
    if(type==="text"){const values={};for(const field of fields)values[field.id]=formElement.querySelector(`[data-concept-field="${CSS.escape(field.id)}"]`)?.value.trim()||"";return{values};}
    if(type==="order")return{order:[...formElement.querySelectorAll("[data-order-id]")].map(item=>item.dataset.orderId)};
    const values={};for(const field of fields){const inputs=[...formElement.querySelectorAll(`input[name="${CSS.escape(field.id)}"]`)];if(inputs.length){values[field.id]=inputs[0].type==="checkbox"?inputs.filter(input=>input.checked).map(input=>input.value):formElement.querySelector(`input[name="${CSS.escape(field.id)}"]:checked`)?.value||"";continue;}
      values[field.id]=formElement.querySelector(`[data-concept-field="${CSS.escape(field.id)}"]`)?.value||"";}
    return{values};
  }
  function moveOrder(buttonElement){const item=buttonElement.closest("[data-order-id]"),list=item?.parentElement,direction=buttonElement.dataset.orderMove;if(!item||!list)return;const previous=item.previousElementSibling,next=item.nextElementSibling;
    if(direction==="up"&&previous)list.insertBefore(item,previous);if(direction==="down"&&next)list.insertBefore(next,item);buttonElement.focus();}
  try{lists=ListAttempts.create(window.localStorage,{idFactory:uniqueId});attempts=LabAttempts.create(window.localStorage);lists.list();attempts.list();}catch(error){reportError(`Continuidade indisponível: ${error.message} Os dados existentes foram preservados.`);form.querySelector("button[type=submit]").disabled=true;return;}
  makeTopics();
  form.addEventListener("submit",event=>{event.preventDefault();try{const data=new FormData(form),mod=data.get("modality"),config={contents:data.getAll("contents"),count:Number(data.get("count")),difficulty:data.get("difficulty"),modality:mod,mode:mod==="conceptual"?"bench":data.get("mode")};
      const recent=lists.list().slice(0,3).flatMap(summary=>lists.get(summary.listId).activities.map(item=>item.instanceSignature));const plan=Composer.compose(config,seed(),LabEngine,{excludeInstanceSignatures:recent});const list=lists.createList(plan);announce(`Lista criada com ${list.activities.length} atividades reproduzíveis. A configuração, seeds e versões foram salvas.`);render();document.getElementById(`${list.listId}-card`)?.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    }catch(error){reportError(error.message);}});
  collection.addEventListener("submit",event=>{const activityForm=event.target.closest("[data-concept-response]");if(!activityForm)return;event.preventDefault();try{const listId=activityForm.dataset.listId,activityId=activityForm.dataset.activityId,list=lists.get(listId),item=list.activities.find(row=>row.activityId===activityId),definition=Concept.generateVersion(item.generatorVersion,item.patternId,item.seed,item.difficulty),response=responseFrom(activityForm,definition),result=lists.recordConceptResponse(listId,activityId,response);activeConcept={listId,activityId};announce(result.verdict.correct?`Correto. ${result.verdict.feedback}`:`Reveja a evidência: ${result.verdict.feedback}`);render();document.getElementById(`${listId}-card`)?.scrollIntoView({block:"nearest",behavior:"auto"});
    }catch(error){reportError(`Resposta não registrada: ${error.message}`);}});
  collection.addEventListener("click",event=>{const target=event.target.closest("button");if(!target)return;if(target.hasAttribute("data-order-move")){moveOrder(target);return;}
    const start=target.matches("[data-list-activity]")||target.matches("[data-list-recover]"),open=target.matches("[data-concept-open]"),reset=target.matches("[data-list-restart]"),discard=target.matches("[data-list-discard]"),conceptReset=target.matches("[data-concept-reset]"),archive=target.matches("[data-attempt-archive]"),deleteAttempt=target.matches("[data-attempt-delete]");
    try{
      if(start){target.disabled=true;const list=lists.get(target.dataset.listId),item=list.activities.find(row=>row.activityId===target.dataset.listActivity);if(!item)throw new Error("Atividade não encontrada nesta lista.");
        if(target.matches("[data-list-recover]")){if(item.generatorVersion!==LabAttempts.GENERATOR_VERSION)throw new Error("A versão do gerador não está disponível; a instância foi preservada sem substituição.");const fresh=attempts.createAttempt(item.exerciseId,item.seed,item.difficulty,item.mode);try{assertBenchMatches(item,fresh);lists.updateActivity(list.listId,item.activityId,{attemptId:fresh.attemptId,status:"in_progress",archivedSummary:null});}catch(error){try{attempts.discard(fresh.attemptId);}catch{}throw error;}announce("O exercício foi reconstruído com a mesma seed e versão. O progresso operacional anterior foi perdido; nenhuma conclusão foi presumida.");window.location.assign(attemptUrl(list,item,fresh.attemptId));return;}
        let attempt;if(item.attemptId){attempt=attempts.get(item.attemptId);assertBenchMatches(item,attempt);}else{attempt=attempts.createAttempt(item.exerciseId,item.seed,item.difficulty,item.mode);try{assertBenchMatches(item,attempt);lists.updateActivity(list.listId,item.activityId,{attemptId:attempt.attemptId,status:"in_progress",archivedSummary:null});}catch(error){try{attempts.discard(attempt.attemptId);}catch{}throw error;}}
        window.location.assign(attemptUrl(list,item,attempt.attemptId));
      }else if(open){activeConcept={listId:target.dataset.listId,activityId:target.dataset.conceptOpen};render();document.querySelector(`[data-concept-response="${CSS.escape(activeConcept.activityId)}"] input, [data-concept-response="${CSS.escape(activeConcept.activityId)}"] select`)?.focus();}
      else if(reset){const list=lists.get(target.dataset.listRestart);if(!confirm("Reiniciar esta lista? A mesma seed será mantida; respostas conceituais serão limpas e tentativas operacionais serão reiniciadas."))return;for(const item of list.activities){if(item.kind==="conceptual")lists.resetConcept(list.listId,item.activityId);else if(item.attemptId){attempts.restart(item.attemptId);lists.updateActivity(list.listId,item.activityId,{status:"in_progress",archivedSummary:null});}else if(item.archivedSummary)lists.resetActivity(list.listId,item.activityId);}activeConcept=null;announce("Lista reiniciada com a mesma seed. Nenhuma outra lista ou cenário foi alterado.");render();}
      else if(discard){if(!confirm("Descartar esta lista? As tentativas de bancada vinculadas continuarão preservadas separadamente."))return;lists.discard(target.dataset.listDiscard);activeConcept=null;announce("Lista removida; tentativas da bancada e Meus cenários não foram alterados.");render();}
      else if(conceptReset){if(!confirm("Limpar respostas desta atividade e reiniciá-la com a mesma seed?"))return;lists.resetConcept(target.dataset.listId,target.dataset.conceptReset);announce("Atividade reiniciada com a mesma instância.");render();}
      else if(archive){const id=target.dataset.attemptArchive,attempt=attempts.get(id);if(attempt.status!=="completed")throw new Error("Somente uma tentativa concluída pode ser arquivada.");if(!confirm("Arquivar um resumo das verificações e liberar a vaga? O cenário operacional completo desta tentativa será removido; o resumo de evidências ficará associado à lista."))return;
        lists.archiveAttempt(id,{exerciseId:attempt.exerciseId,seed:attempt.seed,generatorVersion:attempt.generatorVersion,completedAt:attempt.completedAt,checks:attempt.checks.map(row=>({at:row.at,complete:row.complete,category:row.category,feedback:row.feedback}))});attempts.discard(id);announce("Resumo arquivado na lista; tentativa operacional liberada.");render();}
      else if(deleteAttempt){const id=target.dataset.attemptDelete,attempt=attempts.get(id);if(attempt.status==="in_progress")throw new Error("Tentativa em andamento protegida.");if(!confirm("Excluir esta tentativa antiga sem vínculo com listas? Esta ação remove seu estado operacional."))return;attempts.discard(id);announce("Tentativa antiga removida; demais dados mantidos.");render();}
    }catch(error){if(target.isConnected&&start)target.disabled=false;reportError(`A operação não foi concluída; os dados existentes foram preservados. ${error.message}`);}
  });
  render();const returned=new URLSearchParams(window.location.search).get("list");if(returned){document.getElementById(`${returned}-card`)?.scrollIntoView({block:"start",behavior:"auto"});announce("Você voltou à mesma lista. Seeds e referências originais foram preservadas.");}
})();
