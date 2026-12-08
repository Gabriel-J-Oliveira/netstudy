(function(){
  "use strict";
  const root=document.querySelector("[data-ln-app]"),State=window.NetStudyLivingNetworkState,Data=window.NetStudyLivingNetworkData,Adapter=window.NetStudyLivingNetworkAdapter,Model=window.NetStudyLabModel;
  if(!root||!State||!Data||!Adapter||!Model)return;
  const memoryStorage={getItem(){throw new Error("localStorage indisponível");},setItem(){throw new Error("localStorage indisponível");}};
  let storage,loaded;
  try{storage=window.localStorage;loaded=State.load(storage);}catch(_){storage=memoryStorage;loaded=State.load(storage);}
  let state=loaded.state,storageWritable=loaded.ok,storageIssue=loaded.issue;
  const sceneSvg=root.querySelector("[data-world-svg]"),sceneContainer=root.querySelector("[data-world-scene]"),journeyNodes=root.querySelector("[data-journey-nodes]"),missionPeek=root.querySelector("[data-mission-peek]"),arpScene=root.querySelector("[data-arp-scene]"),practiceCard=root.querySelector("[data-practice-card]"),practicalScene=root.querySelector("[data-practical-scene]"),live=root.querySelector("[data-ln-live]"),reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const NS="http://www.w3.org/2000/svg",styleNames=["Baixo","Médio","Alto"],screenNames={universe:"Meu universo",journey:"Minha jornada",learning:"Aprender",inventory:"Inventário",missions:"Missões"};
  const practice=Adapter.practiceDefinitions(),practicalSetup=Adapter.createFirstNetwork();
  let simulated=state.practical.ran?Adapter.simulateFirstNetwork(practicalSetup):null;
  function esc(value){return String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
  function element(tag,attrs={},text=""){const node=document.createElement(tag);for(const[key,value]of Object.entries(attrs)){if(key==="class")node.className=value;else if(["hidden","disabled","checked","selected","open","required","multiple"].includes(key))node[key]=Boolean(value);else if(value!==null)node.setAttribute(key,String(value));}if(text)node.textContent=text;return node;}
  function svg(parent,tag,attrs={},text=""){const node=document.createElementNS(NS,tag);for(const[key,value]of Object.entries(attrs))node.setAttribute(key,String(value));if(text)node.textContent=text;parent.append(node);return node;}
  function announce(message){live.textContent="";window.requestAnimationFrame(()=>{live.textContent=message;});}
  function persist(message){if(!storageWritable){announce(storageIssue||"O estado continua apenas nesta sessão porque o armazenamento não está disponível.");return;}const result=State.save(storage,state);if(!result.ok){storageWritable=false;storageIssue=result.issue;announce(result.issue);return;}storageIssue=null;if(message)announce(message);}
  function dispatch(action,message){try{state=State.reduce(state,action);persist(message);render();}catch(error){announce(error.message||"Não foi possível aplicar esta ação.");}}
  function setScreen(name){dispatch({type:"SCREEN",value:name},"Tela aberta: "+screenNames[name]+".");}
  function nodeArt(group,type,label,sub,variant=""){
    group.setAttribute("class","device-art device-"+type+(variant?" "+variant:""));if(!group.hasAttribute("role"))group.setAttribute("role","img");group.setAttribute("aria-label",label+(sub?", "+sub:""));
    if(type==="pc"){
      svg(group,"rect",{x:-44,y:-34,width:88,height:58,rx:10,class:"device-shell"});svg(group,"rect",{x:-35,y:-25,width:70,height:40,rx:4,class:"device-screen"});svg(group,"path",{d:"M-12 25v10m24-10v10M-24 36h48",class:"device-stand"});svg(group,"circle",{cx:31,cy:21,r:3,class:"device-led"});
    }else if(type==="switch"){
      svg(group,"path",{d:"M-75 -26 Q-75 -34 -66 -34 H66 Q75 -34 75 -26 V26 Q75 34 66 34 H-66 Q-75 34 -75 26Z",class:"device-shell"});
      for(let i=-2;i<=2;i++)svg(group,"rect",{x:i*22-6,y:-9,width:12,height:19,rx:3,class:"switch-port"});
      svg(group,"path",{d:"M-48 17h96",class:"switch-face"});svg(group,"circle",{cx:57,cy:18,r:4,class:"device-led"});
    }else{
      svg(group,"path",{d:"M-54 -21 Q-54 -34 -40 -34 H40 Q54 -34 54 -21 V21 Q54 34 40 34 H-40 Q-54 34 -54 21Z",class:"device-shell"});
      svg(group,"path",{d:"M-35 -11h70M-35 0h70M-35 11h70",class:"server-slot"});svg(group,"circle",{cx:39,cy:22,r:4,class:"device-led"});
    }
    svg(group,"text",{x:0,y:type==="switch"?57:59,class:"device-label"},label);if(sub)svg(group,"text",{x:0,y:type==="switch"?76:77,class:"device-sub"},sub);
  }
  function sceneBackground(style,stage){
    if(style==="living-world"){
      svg(sceneSvg,"rect",{x:0,y:0,width:900,height:470,rx:26,class:"world-sky"});
      svg(sceneSvg,"path",{d:"M0 320 Q110 250 250 300 T500 300 T900 265 V470 H0Z",class:"world-hill world-hill-back"});
      svg(sceneSvg,"path",{d:"M0 390 Q150 315 290 358 T590 365 T900 325 V470 H0Z",class:"world-hill world-hill-front"});
      for(let i=0;i<5;i++)svg(sceneSvg,"circle",{cx:95+i*150,cy:100+(i%2)*32,r:3+i%2,class:"world-star"});
    }else if(style==="digital-frontier"){
      svg(sceneSvg,"rect",{x:0,y:0,width:900,height:470,rx:26,class:"world-sky"});
      for(let x=40;x<900;x+=48)svg(sceneSvg,"path",{d:"M"+x+" 0V470",class:"frontier-grid"});
      for(let y=24;y<470;y+=48)svg(sceneSvg,"path",{d:"M0 "+y+"H900",class:"frontier-grid"});
      svg(sceneSvg,"circle",{cx:450,cy:240,r:168,class:"frontier-orbit"});svg(sceneSvg,"circle",{cx:450,cy:240,r:214,class:"frontier-orbit frontier-orbit-soft"});
    }else{
      svg(sceneSvg,"rect",{x:0,y:0,width:900,height:470,rx:26,class:"world-sky"});
      svg(sceneSvg,"path",{d:"M0 65 Q180 20 320 72 T600 50 T900 75M0 420 Q175 372 340 426 T650 402 T900 430",class:"odyssey-contour"});
      svg(sceneSvg,"path",{d:"M-10 300 C170 250 260 365 410 290 S680 190 920 275",class:"odyssey-river"});
      for(let i=0;i<18;i++)svg(sceneSvg,"circle",{cx:45+(i*47)%820,cy:35+(i*73)%400,r:1.7,class:"odyssey-map-dot"});
    }
  }
  function addCable(parent,d,active=true,cls=""){
    svg(parent,"path",{d,class:"world-cable"+(active?" is-active":"")+(cls?" "+cls:"")});
  }
  function addPacket(path,duration="3.4s",delay="0s"){
    if(!state.animationIntensity||reduced?.matches)return;
    const circle=svg(path,"circle",{r:8,class:"flow-packet"});svg(circle,"animateMotion",{dur:duration,begin:delay,repeatCount:"indefinite",path:path.getAttribute("data-motion")||"M0 0L1 1"});
  }
  function renderWorld(){
    root.className="ln-app art-"+state.artStyle+" motion-"+["low","medium","high"][state.animationIntensity];
    sceneSvg.replaceChildren();sceneBackground(state.artStyle,state.infrastructure);
    const expanding=state.infrastructure==="expanding-office",direct=state.infrastructure==="first-link";
    const pos=direct?{a:[190,260],s:[450,350],b:[710,260]}:{a:[145,250],s:[450,235],b:[755,250]};
    const cableA=direct?"M234 260 C340 195 560 195 666 260":"M189 250 C270 180 325 205 377 225";
    const cableB=direct?"M234 260 C330 360 570 360 666 260":"M523 225 C585 205 630 180 711 250";
    addCable(sceneSvg,cableA,true);if(!direct)addCable(sceneSvg,cableB,true);
    const routeD=direct?"M234 260 C340 195 560 195 666 260":"M189 250 C270 180 325 205 377 225 M523 225 C585 205 630 180 711 250";
    const route=svg(sceneSvg,"path",{d:routeD,class:"packet-route",id:"worldRoute"});
    if(state.animationIntensity&&!reduced?.matches){[cableA,...(!direct?[cableB]:[])].forEach((path,index)=>{const packet=svg(sceneSvg,"circle",{r:8,class:"flow-packet"});svg(packet,"animateMotion",{dur:(4-state.animationIntensity*.7+index*.25)+"s",repeatCount:"indefinite",path});});}
    const a=svg(sceneSvg,"g",{transform:"translate("+pos.a[0]+" "+pos.a[1]+")"});nodeArt(a,"pc","PC-A","192.168.10.20");
    if(!direct){const sw=svg(sceneSvg,"g",{transform:"translate("+pos.s[0]+" "+pos.s[1]+")"});nodeArt(sw,"switch","SW1","Ethernet · rede local");}
    const b=svg(sceneSvg,"g",{transform:"translate("+pos.b[0]+" "+pos.b[1]+")"});nodeArt(b,"pc","PC-B","192.168.10.30");
    if(expanding){
      addCable(sceneSvg,"M450 270 C430 345 335 365 270 390",true,"branch-cable");addCable(sceneSvg,"M450 270 C480 345 570 365 635 390",true,"branch-cable");
      const teamA=svg(sceneSvg,"g",{transform:"translate(255 405)"});nodeArt(teamA,"server","Equipe · Operações","área em expansão","small-device");
      const teamB=svg(sceneSvg,"g",{transform:"translate(650 405)"});nodeArt(teamB,"server","Equipe · Projeto","área em expansão","small-device");
      svg(sceneSvg,"path",{d:"M62 250h52M710 250h50",class:"locked-branch"});svg(sceneSvg,"text",{x:450,y:90,class:"expansion-label"},"PRÓXIMOS BAIRROS · AINDA NÃO ABERTOS");
    }
    const styleTitle={"first-link":"Duas máquinas se encontram","switch-network":"Uma pequena rede começa a respirar","expanding-office":"Um escritório abre novos caminhos"};
    const styleCount={"first-link":"2 computadores · ligação direta","switch-network":"2 computadores · 1 switch","expanding-office":"4 áreas · infraestrutura em expansão"};
    const caption={"first-link":"Uma primeira conexão. Um primeiro sinal.","switch-network":"O switch reúne os caminhos da rede local.","expanding-office":"A mesma ideia cresce para novas áreas."};
    root.querySelector("[data-world-scene-title]").textContent=styleTitle[state.infrastructure];root.querySelector("[data-world-state-count]").textContent=styleCount[state.infrastructure];root.querySelector("[data-world-caption]").textContent=caption[state.infrastructure];sceneContainer.setAttribute("aria-label",styleCount[state.infrastructure]+". "+caption[state.infrastructure]);
    const count=root.querySelector("[data-campaign-count]");count.textContent=state.campaignProgress;
    const progress=root.querySelector("[data-campaign-progress]");progress.setAttribute("aria-valuenow",state.campaignProgress);progress.querySelector("span").style.width=(state.campaignProgress/8*100)+"%";
    root.querySelector("[data-world-status]").textContent=state.campaignProgress>=8?"REDE CONQUISTADA":"REDE EM FORMAÇÃO";
    const next=Data.missions[Math.min(state.campaignProgress,7)];root.querySelector("[data-next-mission-title]").textContent=next.title;root.querySelector("[data-next-mission-copy]").textContent=next.short+" · conteúdo: "+next.content+".";
    root.querySelector("[data-world-skills]").innerHTML=Data.competencies.filter(item=>competencyStatus(item)==="acquired"||competencyStatus(item)==="consolidated").slice(0,4).map(item=>"<span>"+esc(item.title)+"</span>").join("")||"<span>Primeira conexão</span>";
    root.querySelectorAll("[data-ln-infra]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.lnInfra===state.infrastructure)));
    root.querySelectorAll("[data-ln-art]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.lnArt===state.artStyle)));
  }
  function missionStatus(mission){return mission.number<=state.campaignProgress?"complete":mission.number===state.campaignProgress+1?"current":mission.number===state.campaignProgress+2?"available":"locked";}
  function renderJourney(){
    journeyNodes.replaceChildren();
    const positions=[[14,17],[34,37],[59,23],[83,38],[85,69],[62,80],[35,67],[14,87]];
    Data.missions.forEach((mission,index)=>{
      const status=missionStatus(mission),button=element("button",{type:"button",class:"journey-node status-"+status+" route-"+(index%4),"data-mission-id":mission.id,"aria-label":"Missão "+mission.number+": "+mission.title+" · "+({complete:"explorada na demonstração",current:"missão atual",available:"disponível",locked:"bloqueada"}[status]),"aria-current":status==="current"?"step":null,disabled:status==="locked"});
      button.style.left=positions[index][0]+"%";button.style.top=positions[index][1]+"%";button.innerHTML="<span class='node-glyph'>"+String(mission.number).padStart(2,"0")+"</span><span class='node-label'>"+esc(mission.title)+"</span><span class='node-state'>"+({complete:"EXPLORADO",current:"AGORA",available:"DISPONÍVEL",locked:"BLOQUEADO"}[status])+"</span>";journeyNodes.append(button);
    });
    const path=root.querySelector("[data-journey-progress-path]");try{const length=path.getTotalLength();path.style.strokeDasharray=length;path.style.strokeDashoffset=length*(1-state.campaignProgress/8);}catch(_){path.style.strokeDashoffset="0";}
    const selected=Data.missions.find(item=>item.id===root.dataset.selectedMission)||Data.missions[Math.min(state.campaignProgress,7)];
    root.dataset.selectedMission=selected.id;missionPeek.querySelector("h2").textContent=selected.title;missionPeek.querySelector("p:not(.eyebrow)").textContent=selected.short+" · "+selected.content+".";
    const action=missionPeek.querySelector("button");action.hidden=!selected.screen;action.dataset.lnGo=selected.screen||"learning";action.textContent=selected.screen==="missions"?"Abrir missão prática →":"Abrir micromissão →";
  }
  function competencyStatus(item){
    if(item.id==="arp"&&state.mission.complete)return state.campaignProgress>=8?"consolidated":"acquired";
    if(state.campaignProgress>=item.consolidatedAt)return"consolidated";
    if(state.campaignProgress>=item.learnedAt)return"acquired";
    if(state.campaignProgress+1>=item.learnedAt)return"learning";
    return"unknown";
  }
  const statusLabels={unknown:"NÃO DESCOBERTO",learning:"EM APRENDIZAGEM",acquired:"ADQUIRIDO",consolidated:"CONSOLIDADO"};
  function renderInventory(){
    const grid=root.querySelector("[data-competency-grid]");grid.innerHTML=Data.competencies.map(item=>{const status=competencyStatus(item);return"<details class='competency-card state-"+status+"'><summary><span class='competency-glyph'>"+esc(item.glyph)+"</span><span><strong>"+esc(item.title)+"</strong><small>"+statusLabels[status]+"</small></span><b aria-hidden='true'>＋</b></summary><div class='competency-detail'><p>"+esc(item.allows)+"</p><dl><dt>Onde usar</dt><dd>"+esc(item.applies)+"</dd><dt>Relacionadas</dt><dd>"+item.related.map(esc).join(" · ")+"</dd></dl><span class='pedagogy-note'>Estado apenas demonstrativo; consultar a aula não altera competências reais.</span></div></details>";}).join("");
  }
  function arpDevices(){const visual=practice[0].definition.visual;return visual.hosts;}
  const arpHosts=arpDevices(),targetHost=arpHosts.find(item=>item.id==="pc-b")||arpHosts[1],originHost=arpHosts.find(item=>item.id==="pc-a")||arpHosts[0];
  const arpStages=[
    {title:"Descobrir",text:originHost.label+" conhece o IPv4 de "+targetHost.label+" ("+targetHost.ip+"), mas ainda não conhece o MAC correspondente."},
    {title:"Compreender",text:"O cache não tem uma associação válida para esse destino. Conhecer o IPv4 ainda não preenche o Destination MAC do frame local."},
    {title:"Experimentar",text:"PC-A envia um ARP Request em broadcast na rede local: “Quem possui "+targetHost.ip+"? Diga a "+originHost.ip+".” Todos os hosts do domínio recebem a solicitação."},
    {title:"Experimentar",text:targetHost.label+" compara o IPv4 consultado com o seu. Só o host correspondente prepara a resposta: "+targetHost.ip+" está em "+targetHost.mac+"."},
    {title:"Experimentar",text:"PC-A aprende a associação "+targetHost.ip+" → "+targetHost.mac+". Agora pode preencher o Destination MAC do frame local."},
    {title:"Experimentar",text:"A comunicação seguinte pode enviar um frame IPv4 Unicast com Source MAC "+originHost.mac+" e Destination MAC "+targetHost.mac+"."}
  ];
  const arpActions=["Inspecionar cache ARP","Enviar ARP Request","Ver quem reconhece o IPv4","Aprender associação","Enviar dados ao PC-B","Começar prática"];
  function arpNode(parent,x,y,host,kind){const group=svg(parent,"g",{transform:"translate("+x+" "+y+")"});nodeArt(group,kind,host.label,host.ip,"arp-node");svg(group,"text",{x:0,y:kind==="switch"?96:96,class:"arp-mac-label"},host.mac);return group;}
  function renderArpScene(){
    const step=state.mission.sceneStep;arpScene.replaceChildren();
    const scene=svg(arpScene,"svg",{viewBox:"0 0 720 390",role:"img","aria-label":"PC-A, switch local, PC-B procurado e outro host que recebe o ARP Request"});
    svg(scene,"path",{d:"M90 160H630",class:"arp-link"});svg(scene,"path",{d:"M90 160H630",class:"arp-link-under"});
    svg(scene,"text",{x:360,y:38,class:"scene-vlan-label"},"DOMÍNIO LOCAL · ETHERNET");
    const a={label:originHost.label,ip:originHost.ip,mac:originHost.mac},b={label:targetHost.label,ip:targetHost.ip,mac:targetHost.mac},other=arpHosts.find(item=>item.id==="pc-c");
    const gA=svg(scene,"g",{transform:"translate(115 157)"});nodeArt(gA,"pc",a.label,a.ip);const gS=svg(scene,"g",{transform:"translate(360 157)"});nodeArt(gS,"switch","SW1","VLAN local");const gB=svg(scene,"g",{transform:"translate(605 157)"});nodeArt(gB,"pc",b.label,b.ip);
    svg(scene,"text",{x:115,y:255,class:"arp-mac-label"},"MAC "+a.mac);svg(scene,"text",{x:605,y:255,class:"arp-mac-label"},"MAC "+(step>=3?b.mac:"?? ainda não conhecido"));
    if(other){svg(scene,"path",{d:"M360 193V247",class:"arp-link-under"});const gC=svg(scene,"g",{transform:"translate(360 285)"});nodeArt(gC,"pc",other.label,other.ip);svg(scene,"text",{x:360,y:379,class:"arp-receiver-label"},step<2?"host da mesma rede local":step===2?"recebe o broadcast":"não reconhece o IPv4 consultado");if(step===2)svg(scene,"circle",{cx:360,cy:285,r:50,class:"broadcast-ring"});}
    const route=step===2?"M115 115 C245 72 476 72 605 115":step===3?"M605 115 C476 185 245 185 115 115":step===5?"M115 115 C245 185 476 185 605 115":"";
    if(route){svg(scene,"path",{d:route,class:step===2?"arp-wave broadcast-wave":"arp-wave unicast-wave"});if(state.animationIntensity&&!reduced?.matches){const moving=svg(scene,"circle",{r:9,class:step===2?"arp-packet broadcast-packet":"arp-packet unicast-packet"});svg(moving,"animateMotion",{dur:(2.8-state.animationIntensity*.4)+"s",repeatCount:"indefinite",path:route});}}
    if(step===1||step===0){svg(scene,"rect",{x:280,y:42,width:160,height:42,rx:12,class:"cache-empty-pill"});svg(scene,"text",{x:360,y:68,class:"cache-empty-text"},step===1?"CACHE ARP · VAZIO":"CACHE AINDA NÃO CONSULTADO");}
    if(step>=3){svg(scene,"rect",{x:175,y:42,width:370,height:47,rx:12,class:"arp-reply-pill"});svg(scene,"text",{x:360,y:71,class:"arp-reply-text"},step===3?"ARP REPLY · UNICAST":step===4?targetHost.ip+"  →  "+targetHost.mac:"DESTINATION MAC PRONTO PARA O FRAME");}
  }
  function renderStepper(){
    const stepper=root.querySelector("[data-learning-stepper]"),current=state.mission.complete?4:state.mission.sceneStep>=6?3:state.mission.sceneStep===0?0:state.mission.sceneStep===1?1:2;
    const labels=["Descobrir","Compreender","Experimentar","Praticar","Conquistar"];
    stepper.innerHTML=labels.map((label,index)=>"<span class='learning-step "+(index===current?"is-current":index<current?"is-done":"")+"'><i>"+(index<current?"✓":String(index+1).padStart(2,"0"))+"</i>"+label+"</span>").join("");
  }
  function renderTutor(){const status=state.tutorState;root.querySelector("[data-tutor-copy]").textContent=Data.tutorMessages[status];const tutor=root.querySelector("[data-tutor]");tutor.dataset.mood=status;root.querySelector("[data-tutor-name]").textContent=status==="waiting"?"Núcleo orientador · aguardando":"Núcleo orientador · demonstração";}
  function renderPractice(){
    const panel=root.querySelector("[data-practice-panel]"),conquer=root.querySelector("[data-conquer-panel]"),open=state.mission.sceneStep>=6;
    panel.hidden=!open;conquer.hidden=!state.mission.complete;
    if(!open)return;
    renderStepper();renderTutor();
    if(state.mission.complete){root.querySelector("[data-practice-count]").textContent="3 / 3 concluídas";practiceCard.innerHTML="<div class='practice-success'><span aria-hidden='true'>✧</span><p class='eyebrow'>3 DE 3 · CONCLUÍDAS</p><h3>ARP agora faz parte da sua mochila.</h3><p>Você identificou quem responde, encontrou uma associação IPv4/MAC e previu a sequência. As competências reais das aulas permanecem intactas.</p></div>";return;}
    const index=state.mission.practiceIndex,task=practice[index],definition=task.definition,field=definition.interaction.fields[0],saved=state.mission.responses[index],solved=state.mission.answers[index],feedback=state.mission.feedback;
    root.querySelector("[data-practice-count]").textContent=(index+1)+" / 3";
    let content="";
    if(task.id==="responder"){
      const hosts=definition.visual.hosts;content="<p class='practice-prompt'>"+esc(definition.question)+"</p><div class='choice-topology' aria-label='Selecione um computador na topologia'>"+hosts.map(host=>"<button type='button' class='host-choice "+(saved?.values?.responder===host.id?"is-selected":"")+"' data-practice-option='"+esc(host.id)+"' " +(solved?"disabled":"")+"><span class='host-glyph' aria-hidden='true'>▣</span><strong>"+esc(host.label)+"</strong><small>IPv4 "+esc(host.ip)+"</small><small>MAC "+esc(host.mac)+"</small></button>").join("")+"</div>";
    }else if(task.id==="lookup"){
      const lines=definition.evidence.split("\n"),options=field.options;content="<p class='practice-prompt'>"+esc(definition.question)+"</p><pre class='arp-terminal-output' aria-label='Saída simulada de arp -a'>"+esc(lines.join("\n"))+"</pre><div class='terminal-row-options' role='group' aria-label='Selecione uma linha da tabela ARP'>"+options.map(option=>"<button type='button' class='terminal-row-choice "+(saved?.values?.entry===option.id?"is-selected":"")+"' data-practice-option='"+esc(option.id)+"' " +(solved?"disabled":"")+"><span class='terminal-row-index' aria-hidden='true'>↳</span><code>"+esc(option.label)+"</code></button>").join("")+"</div>";
    }else{
      const items=definition.interaction.fields[0].items,ordered=saved?.order||items.map(item=>item.id),map=new Map(items.map(item=>[item.id,item.label]));content="<p class='practice-prompt'>"+esc(definition.question)+" <span>Reordene usando os controles; nenhum arraste é necessário.</span></p><ol class='event-order-list'>"+ordered.map((id,position)=>"<li><span class='order-position'>"+String(position+1).padStart(2,"0")+"</span><span class='order-label'>"+esc(map.get(id)||id)+"</span><button type='button' data-order-move='up' data-order-index='"+position+"' aria-label='Mover para cima' "+(position===0||solved?"disabled":"")+">↑</button><button type='button' data-order-move='down' data-order-index='"+position+"' aria-label='Mover para baixo' "+(position===ordered.length-1||solved?"disabled":"")+">↓</button></li>").join("")+"</ol>";
    }
    const title={responder:"Quem responde ao ARP?",lookup:"Qual associação entrega o MAC?",sequence:"O que acontece a seguir?"}[task.id];
    content="<div class='practice-task-head'><span class='task-index'>0"+(index+1)+"</span><div><p class='eyebrow'>"+esc(task.id==="lookup"?"LEITURA DE TERMINAL":task.id==="sequence"?"PREVISÃO E SEQUÊNCIA":"SELEÇÃO NA TOPOLOGIA")+"</p><h3>"+title+"</h3></div></div>"+content;
    if(feedback)content+="<div class='practice-feedback "+(solved?"feedback-success":"feedback-guidance")+"' role='status' aria-live='polite'><strong>"+(solved?"Isso!":"Revise a evidência")+"</strong><p>"+esc(feedback)+"</p></div>";
    if(!solved)content+="<button class='primary-button practice-check' type='button' data-practice-check>Conferir previsão <span aria-hidden='true'>→</span></button>";
    else content+="<button class='primary-button practice-check' type='button' data-practice-next>"+(index===2?"Ver conquista":"Próximo desafio")+" <span aria-hidden='true'>→</span></button>";
    practiceCard.innerHTML=content;
  }
  function renderArp(){
    const step=state.mission.sceneStep;renderArpScene();renderStepper();renderTutor();
    const active=step<6;root.querySelector("[data-arp-step-title]").textContent=step<6?arpStages[step].title:state.mission.complete?"Conquistar":"Praticar";
    root.querySelector("[data-arp-step-count]").textContent=step<6?"Etapa "+(step+1)+" de 6":"";
    root.querySelector("[data-arp-narration]").textContent=step<6?arpStages[step].text:state.mission.complete?"Competência ARP incorporada ao inventário demonstrativo.":"A cena foi observada. Agora, três atividades curtas ajudam a interpretar as evidências.";
    root.querySelector("[data-arp-next]").hidden=!active;root.querySelector("[data-arp-next]").innerHTML=(arpActions[step]||"")+" <span aria-hidden='true'>→</span>";
    const evidence=root.querySelector("[data-arp-evidence]");evidence.hidden=step<1;
    evidence.innerHTML=step===1?"<strong>Cache ARP de PC-A</strong><span>Sem entrada válida para "+esc(targetHost.ip)+".</span>":step===2?"<strong>ARP Request · broadcast</strong><span>FF:FF:FF:FF:FF:FF · todos os hosts do domínio local recebem; apenas o endereço consultado identifica quem pode responder.</span>":step===3?"<strong>ARP Reply · unicast</strong><span>"+esc(targetHost.ip)+" → "+esc(targetHost.mac)+" · PC-B responde ao Source MAC de PC-A.</span>":step===4?"<strong>Associação armazenada no cache</strong><span>"+esc(targetHost.ip)+" → "+esc(targetHost.mac)+" · PC-A já pode preparar a entrega local.</span>":step===5?"<strong>Frame IPv4 · unicast</strong><span>Destination MAC · "+esc(targetHost.mac)+" · o switch encaminha a entrega ao host correspondente.</span>":"";
    root.querySelector("[data-arp-activity-dot]").classList.toggle("is-active",step>=2&&step<=5);
    renderPractice();
  }
  function renderPracticalScene(){
    practicalScene.replaceChildren();const svgRoot=svg(practicalScene,"svg",{viewBox:"0 0 900 430",role:"img","aria-label":"PC-A ligado a SW1 e a PC-B; percurso selecionado pelo simulador"});
    const positions={"pc-a":[135,210],sw1:[450,210],"pc-b":[765,210]},events=state.practical.ran&&simulated?simulated.result.events:[],event=events[state.practical.eventIndex]||null,targets=event?Adapter.targets(event):{deviceId:null,interfaceIds:[],connectionIds:[]};
    const links=[["pc-a:eth0","sw1:gi0/1","M179 210H375"],["sw1:gi0/2","pc-b:eth0","M525 210H721"]];
    links.forEach((link,index)=>{
      const id=Model.connectionId(link[0],link[1]),active=targets.connectionIds.includes(id),blocked=event&&event.outcome==="failure"&&targets.connectionIds.includes(id);
      svg(svgRoot,"path",{d:link[2],class:"practical-cable"+(active?" is-event":"")+(blocked?" is-blocked":"")});
      svg(svgRoot,"text",{x:index===0?270:630,y:184,class:"practical-port-label"},index===0?"Eth0 ↔ Gi0/1":"Gi0/2 ↔ Eth0");
    });
    const nodeData=[["pc-a","pc","PC-A","192.168.10.10 · VLAN 10"],["sw1","switch","SW1","Gi0/1 · Gi0/2 · VLAN 10"],["pc-b","pc","PC-B","192.168.10.20 · VLAN 10"]];
    nodeData.forEach(([id,type,name,sub])=>{const g=svg(svgRoot,"g",{transform:"translate("+positions[id][0]+" "+positions[id][1]+")",class:"practical-node"+(targets.deviceId===id||event?.fromId===id||event?.toId===id?" is-event":""),tabindex:"0",role:"button","aria-label":"Inspecionar "+name+", "+sub,"data-practical-device":id});nodeArt(g,type,name,sub);});
    if(event?.frame){const frame=svg(svgRoot,"g",{transform:"translate(450 82)",class:"moving-frame"});svg(frame,"rect",{x:-118,y:-25,width:236,height:50,rx:16,class:"frame-pill"});svg(frame,"text",{x:0,y:-3,class:"frame-pill-title"},event.frame.label||event.frame.type||"Frame");svg(frame,"text",{x:0,y:16,class:"frame-pill-address"},event.frame.source+" → "+event.frame.destination);}
    const iA=targets.interfaceIds.find(id=>id.startsWith("pc-a:"))||targets.interfaceIds.find(id=>id.startsWith("sw1:")),iB=targets.interfaceIds.find(id=>id.startsWith("pc-b:"));
    [iA,iB].forEach(id=>{if(!id)return;const x=id.startsWith("pc-a:")?135:id.startsWith("pc-b:")?765:450;svg(svgRoot,"circle",{cx:x,cy:210,r:7,class:"interface-highlight"});});
    if(event){const item=element("div",{class:"event-observer-content"});const tables=event.tables||{mac:[],arp:[]};const tableMarkup=(kind,title,rows)=>"<div class='table-snapshot'><b>"+title+"</b>"+(rows.length?rows.map(row=>"<span>"+(kind==="mac"?esc(row.mac)+" · VLAN "+esc(row.vlan)+" · "+esc(row.port):esc(row.ip)+" → "+esc(row.mac))+"</span>").join(""):"<small>Ainda sem entradas neste evento.</small>")+"</div>";item.innerHTML="<div class='event-stepbar'><span>EVENTO "+String(state.practical.eventIndex+1).padStart(2,"0")+" / "+String(events.length).padStart(2,"0")+"</span><strong>"+esc(event.observation)+"</strong></div><p>"+esc(event.explanation)+"</p>"+(event.frame?"<div class='packet-inspector'><span>FRAME</span><div><b>"+esc(event.frame.label||event.frame.kind||event.frame.type)+"</b><small>Source MAC · "+esc(event.frame.source)+"</small><small>Destination MAC · "+esc(event.frame.destination)+"</small><small>"+esc(event.frame.vlanTag?"802.1Q · VLAN "+event.frame.vlanTag:"Sem tag 802.1Q na porta Access")+"</small></div></div>":"")+(event.packet?"<div class='packet-inspector'><span>PACOTE</span><div><small>IPv4 · "+esc(event.packet.source||"")+" → "+esc(event.packet.destination||"")+"</small></div></div>":"")+"<div class='event-table-pair'>"+tableMarkup("mac","Tabela MAC do SW1",tables.mac||[])+tableMarkup("arp","Cache ARP do host",tables.arp||[])+"</div><div class='event-controls'><button type='button' data-event-step='-1' "+(state.practical.eventIndex===0?"disabled":"")+">← Anterior</button><button type='button' data-event-step='1' "+(state.practical.eventIndex>=events.length-1?"disabled":"")+">Próximo →</button></div>";
      const observer=root.querySelector("[data-event-observer]");observer.replaceChildren(item);observer.hidden=false;
    }else root.querySelector("[data-event-observer]").hidden=true;
  }
  function renderPractical(){
    const p=state.practical,stage=p.stage,labels={inspect:"Inspecione",predict:"Faça uma previsão",interpret:"Acompanhe o percurso",done:"Missão observada"};
    root.querySelector("[data-practical-step-number]").textContent=stage==="inspect"?"1":stage==="predict"?"2":stage==="interpret"?"3":"4";root.querySelector("[data-practical-step-label]").textContent=labels[stage].toUpperCase();
    root.querySelector("[data-practical-title]").textContent=stage==="inspect"?"Dois hosts compartilham a VLAN 10.":stage==="predict"?"Qual é o primeiro passo necessário?":stage==="interpret"?"Veja o evento calculado pelo simulador.":"Você acompanhou uma comunicação local.";
    root.querySelector("[data-practical-copy]").textContent=stage==="inspect"?"PC-A e PC-B estão ligados ao mesmo switch e têm IPv4 na mesma rede local. Selecione um equipamento para conferir seus dados.":stage==="predict"?"Antes de enviar dados IPv4, a origem talvez precise resolver o MAC do destino local. Antecipe o primeiro evento e depois confira o resultado real do simulador.":stage==="interpret"?"Use Anterior e Próximo para percorrer o resultado. O desenho, o frame e o texto vêm do mesmo evento selecionado.":"A previsão foi comparada com os eventos, sem criar outro motor de transmissão.";
    root.querySelector("[data-practical-status]").textContent=stage==="inspect"?"Aguardando inspeção":stage==="predict"?"Aguardando previsão":stage==="interpret"?""+simulated.result.status.toUpperCase():"Concluída";
    const inspect=root.querySelector("[data-inspection]");inspect.hidden=!p.selectedDevice||stage!=="inspect";
    if(!inspect.hidden){const device=practicalSetup.bench.devices[p.selectedDevice];inspect.innerHTML="<strong>"+esc(device.name)+" · "+esc(device.type==="pc"?"Host":"Switch")+"</strong><span>"+(device.type==="pc"?"IPv4 "+esc(device.config.ip)+"/24 · MAC "+esc(device.config.mac):"Gi0/1 Access VLAN "+esc(device.config.vlans["sw1:gi0/1"])+" · Gi0/2 Access VLAN "+esc(device.config.vlans["sw1:gi0/2"]))+"</span>";}
    const prediction=root.querySelector("[data-prediction-area]");prediction.hidden=stage!=="predict";if(!prediction.hidden){prediction.innerHTML="<div class='prediction-options' role='group' aria-label='Preveja a primeira mensagem'>"+[["arp-request","ARP Request em broadcast"],["ipv4-frame","Frame IPv4 diretamente ao MAC de PC-B"]].map(([id,label])=>"<button type='button' class='prediction-choice "+(p.prediction===id?"is-selected":"")+"' data-ln-prediction='"+id+"' aria-pressed='"+(p.prediction===id)+"'><span aria-hidden='true'>"+(p.prediction===id?"●":"○")+"</span>"+label+"</button>").join("")+"</div><button type='button' class='primary-button' data-practical-run "+(!p.prediction?"disabled":"")+">Enviar e acompanhar <span aria-hidden='true'>→</span></button>";}
    const actions=root.querySelector("[data-practical-actions]");actions.hidden=stage!=="inspect";actions.querySelector("[data-practical-next]").textContent=p.selectedDevice?"Continuar para a previsão →":"Inspecione um equipamento primeiro";actions.querySelector("[data-practical-next]").disabled=!p.selectedDevice;
    renderPracticalScene();
    const observer=root.querySelector("[data-event-observer]");if(stage==="interpret"&&state.practical.ran){observer.hidden=false;if(state.practical.eventIndex===simulated.result.events.length-1){const done=element("button",{type:"button",class:"primary-button",dataPracticalDone:""},"Concluir demonstração →");done.setAttribute("data-practical-done","");observer.append(done);}}else observer.hidden=true;
    if(stage==="done"){root.querySelector("[data-practical-copy]").textContent="Os eventos do simulador mostram a comunicação local completa. A bancada avançada continua disponível em Laboratório.";}
  }
  function renderSettings(){
    root.querySelector("[data-ln-progress]").value=state.campaignProgress;root.querySelector("[data-demo-progress-value]").textContent=state.campaignProgress;
    root.querySelector("[data-ln-intensity]").value=state.animationIntensity;root.querySelector("[data-animation-value]").textContent=styleNames[state.animationIntensity];root.querySelector("[data-ln-tutor-state]").value=state.tutorState;
    root.querySelectorAll("input[name=lnArt]").forEach(input=>input.checked=input.value===state.artStyle);root.querySelectorAll("input[name=lnInfra]").forEach(input=>input.checked=input.value===state.infrastructure);
    const toggle=root.querySelector("[data-ln-settings-toggle]"),details=root.querySelector("[data-ln-settings]");toggle.setAttribute("aria-expanded",String(details.open));
    if(storageIssue){let warning=root.querySelector("[data-storage-warning]");if(!warning){warning=element("p",{class:"storage-warning",dataStorageWarning:""});details.querySelector(".experiment-grid").prepend(warning);}warning.textContent=storageIssue;}
  }
  function renderNav(){root.querySelectorAll("[data-ln-screen]").forEach(button=>{const active=button.dataset.lnScreen===state.screen;if(active)button.setAttribute("aria-current",button.closest(".ln-bottom-nav")?"page":"page");else button.removeAttribute("aria-current");});root.querySelectorAll("[data-ln-view]").forEach(section=>{const active=section.dataset.lnView===state.screen;section.hidden=!active;section.classList.toggle("is-active",active);});}
  function render(){renderNav();renderWorld();renderJourney();renderArp();renderInventory();renderPractical();renderSettings();}
  root.addEventListener("click",event=>{
    const target=event.target.closest("button,[data-practical-device]");if(!target)return;
    if(target.matches("[data-ln-screen]")){setScreen(target.dataset.lnScreen);return;}
    if(target.matches("[data-ln-go]")){setScreen(target.dataset.lnGo);return;}
    if(target.matches("[data-ln-art]")){dispatch({type:"ART",value:target.dataset.lnArt},"Direção artística: "+target.textContent+". A jornada foi preservada.");return;}
    if(target.matches("[data-ln-infra]")){dispatch({type:"INFRA",value:target.dataset.lnInfra},"Visualização de infraestrutura atualizada.");return;}
    if(target.matches("[data-arp-next]")){dispatch({type:"SCENE_STEP",delta:1},"Etapa ARP avançada manualmente.");return;}
    if(target.matches("[data-ln-reset-mission]")){dispatch({type:"RESET_MISSION"},"Micromissão reiniciada. O restante da demonstração foi preservado.");return;}
    if(target.matches("[data-ln-settings-toggle]")){const details=root.querySelector("[data-ln-settings]");details.open=!details.open;renderSettings();if(details.open)details.querySelector("summary").focus();return;}
    if(target.matches("[data-mission-id]")){const mission=Data.missions.find(item=>item.id===target.dataset.missionId);root.dataset.selectedMission=mission.id;if(mission.screen)setScreen(mission.screen);else{renderJourney();announce("Marco selecionado: "+mission.title+".");}return;}
    if(target.matches("[data-practice-option]")){const index=state.mission.practiceIndex,task=practice[index],value=target.dataset.practiceOption,response=task.id==="responder"?{values:{responder:value}}:task.id==="lookup"?{values:{entry:value}}:state.mission.responses[index];if(task.id==="sequence"){announce("Use os controles de ordem para escolher o próximo acontecimento.");return;}dispatch({type:"PRACTICE_RESPONSE",index,response},"Opção selecionada.");return;}
    if(target.matches("[data-order-move]")){const index=state.mission.practiceIndex,current=state.mission.responses[index]||{order:practice[index].definition.interaction.fields[0].items.map(item=>item.id)},order=[...current.order],from=Number(target.dataset.orderIndex),to=from+(target.dataset.orderMove==="up"?-1:1);if(to<0||to>=order.length)return;[order[from],order[to]]=[order[to],order[from]];dispatch({type:"PRACTICE_RESPONSE",index,response:{order}},"Cartões reordenados.");return;}
    if(target.matches("[data-practice-check]")){const index=state.mission.practiceIndex,task=practice[index],definition=task.definition;let response=state.mission.responses[index];if(task.id==="sequence"&&!response)response={order:definition.interaction.fields[0].items.map(item=>item.id)};if(!response){announce("Selecione uma resposta antes de conferir.");return;}const result=Adapter.evaluatePractice(task.id,response);dispatch({type:"PRACTICE_RESULT",index,correct:result.correct,feedback:result.feedback},result.correct?"Correto. "+result.feedback:result.feedback);return;}
    if(target.matches("[data-practice-next]")){dispatch({type:"PRACTICE_NEXT"},"Próxima prática.");return;}
    if(target.matches("[data-practical-device],[data-inspect-device]")){const id=target.dataset.practicalDevice||target.dataset.inspectDevice;dispatch({type:"PRACTICAL_SELECT",value:id},"Equipamento selecionado para inspeção.");return;}
    if(target.matches("[data-practical-next]")){dispatch({type:"PRACTICAL_STAGE",value:"predict"},"Agora faça uma previsão antes do teste.");return;}
    if(target.matches("[data-ln-prediction]")){dispatch({type:"PRACTICAL_PREDICTION",value:target.dataset.lnPrediction},"Previsão registrada. O simulador ainda não foi executado.");return;}
    if(target.matches("[data-practical-run]")){try{simulated=Adapter.simulateFirstNetwork(practicalSetup);if(simulated.interrupted||simulated.result.status!=="success"){announce("A demonstração prática não foi concluída pelo simulador existente.");return;}dispatch({type:"PRACTICAL_STAGE",value:"run"},"O simulador existente calculou o percurso. Avance os eventos manualmente.");}catch(error){announce(error.message||"Não foi possível executar a demonstração prática.");}return;}
    if(target.matches("[data-event-step]")){dispatch({type:"PRACTICAL_EVENT",value:Math.max(0,Math.min(simulated.result.events.length-1,state.practical.eventIndex+Number(target.dataset.eventStep)))},"Evento selecionado.");return;}
    if(target.matches("[data-practical-done]")){dispatch({type:"PRACTICAL_STAGE",value:"done"},"Missão prática demonstrativa concluída.");return;}
  });
  root.addEventListener("keydown",event=>{
    const node=event.target.closest("[data-practical-device]");if(node&&(event.key==="Enter"||event.key===" ")){event.preventDefault();dispatch({type:"PRACTICAL_SELECT",value:node.dataset.practicalDevice},"Equipamento selecionado para inspeção.");}
  });
  root.querySelector("[data-ln-progress]").addEventListener("input",event=>dispatch({type:"PROGRESS",value:Number(event.target.value)},"Progresso demonstrativo atualizado."));
  root.querySelector("[data-ln-intensity]").addEventListener("input",event=>dispatch({type:"INTENSITY",value:Number(event.target.value)},"Intensidade de movimento atualizada."));
  root.querySelector("[data-ln-tutor-state]").addEventListener("change",event=>dispatch({type:"TUTOR",value:event.target.value},"Estado do núcleo orientador demonstrativo atualizado."));
  root.querySelectorAll("input[name=lnArt]").forEach(input=>input.addEventListener("change",()=>input.checked&&dispatch({type:"ART",value:input.value},"Direção artística alterada.")));
  root.querySelectorAll("input[name=lnInfra]").forEach(input=>input.addEventListener("change",()=>input.checked&&dispatch({type:"INFRA",value:input.value},"Estado demonstrativo da infraestrutura atualizado.")));
  root.querySelector("[data-ln-settings]").addEventListener("toggle",renderSettings);
  if(storageIssue)announce(storageIssue);
  render();
})();
