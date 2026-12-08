(() => {
  "use strict";
  const M = window.NetStudyLldpModel;
  const root = document.querySelector("[data-lldp-lesson]");
  if (!M || !root) return;
  const $ = (selector, scope = root) => scope.querySelector(selector);
  const $$ = (selector, scope = root) => [...scope.querySelectorAll(selector)];
  const announce = (node, message) => { if (node) node.textContent = message; };
  const csrf = () => $("input[name=csrfmiddlewaretoken]")?.value || "";
  const demo = M.createNetwork({
    devices: M.DEFAULT_DEVICES.filter((item) => ["core","admin"].includes(item.id)),
    links: M.DEFAULT_LINKS.filter((link) => link.id === "core-admin"),
  });
  M.setProtocol(demo, "admin", "lldp", {tx:false});
  for (const item of demo.devices) if (item.protocols.cdp?.supported) M.setProtocol(demo,item.id,"cdp",{tx:false});
  let demoPhase = 0;
  let selectedCard = null;
  let pairs = {};
  let mapNetwork = M.createNetwork();
  let mapSelection = "core";
  let mapPrediction = null;
  let movePhase = 0;
  const mapPositions = {core:[390,92],admin:[183,271],finance:[597,271],ap:[183,461],phone:[597,461]};
  const deviceNames = Object.fromEntries(M.DEFAULT_DEVICES.map((d) => [d.id,d.name]));
  const endpointPort = (link, id) => link.a.deviceId === id ? link.a.portId : link.b.portId;
  const peerEndpoint = (link, id) => link.a.deviceId === id ? link.b : link.a;

  $$("[data-intro-reveal]").forEach((button) => button.addEventListener("click", () => {
    const nodes = $$("[data-intro-identity]");
    const reveal = button.dataset.revealed !== "true";
    button.dataset.revealed = String(reveal);
    $(".lldp-corporate-figure")?.classList.toggle("has-identities", reveal);
    button.textContent = reveal ? "Ocultar identidades" : "Revelar uma forma de se apresentar";
    nodes.forEach((node, index) => { node.textContent = reveal ? ["SW-ADM · Gi0/24","AP-01 · Eth0","TEL-01 · Eth0"][index] : "Identidade a descobrir"; });
    announce($("[data-intro-feedback]"), reveal ? "Cada aparelho anuncia sua identidade apenas aos vizinhos diretamente ligados." : "As identidades voltaram a ficar ocultas.");
  }));

  const renderDemo = () => {
    const rows = M.getNeighbors(demo,"admin");
    const tbody = $("[data-demo-table]");
    tbody.innerHTML = rows.length ? rows.map((row) => `<tr><td>${row.localPortId}</td><td>${row.systemName}</td><td>${row.remotePortId}</td><td>${row.capabilities.join(", ")}</td><td>${row.ttlRemaining}s</td></tr>`).join("") : '<tr><td colspan="5">Nenhum anúncio válido recebido</td></tr>';
    const fields = $("[data-demo-fields]");
    if (fields) fields.hidden = demoPhase < 2;
    const packet = $("[data-demo-packet]");
    if (packet) packet.classList.toggle("is-arrived", demoPhase > 0);
    const step = $("[data-demo-step]");
    if (step) step.textContent = ["Enviar LLDPDU de SW1","Inspecionar os campos recebidos","Enviar anúncio de SW2"][Math.min(demoPhase,2)] || "Reiniciar para repetir a sequência";
    if (step) step.disabled = demoPhase >= 3;
    const stop = $("[data-demo-stop-tx]"); const tick = $("[data-demo-tick]"); const restore = $("[data-demo-restore-tx]");
    if (stop) stop.disabled = demoPhase < 1 || !demo.devices.find((d)=>d.id==="core")?.protocols.lldp.tx;
    if (tick) tick.disabled = demo.devices.find((d)=>d.id==="core")?.protocols.lldp.tx || !rows.length;
    if (restore) restore.disabled = demo.devices.find((d)=>d.id==="core")?.protocols.lldp.tx || demoPhase < 1;
    const ttl = $("[data-demo-ttl]");
    if (ttl) announce(ttl, rows.length ? `Entrada em SW2 · validade restante: ${rows[0].ttlRemaining}s · enlace físico UP.` : demo.timeSeconds ? `t=${demo.timeSeconds}s · registro expirado; enlace físico continua UP.` : "Registro ainda não criado.");
    $$ ("[data-time-mark]").forEach((mark) => mark.classList.toggle("is-current", Number(mark.dataset.timeMark) === demo.timeSeconds));
  };
  $("[data-demo-step]")?.addEventListener("click", () => {
    if (demoPhase === 0) { M.advertise(demo,"core"); demoPhase = 1; announce($("[data-demo-status]"),"SW2 recebeu o anúncio de SW1 pela Gi0/1. A tabela é uma visão local."); }
    else if (demoPhase === 1) { demoPhase = 2; announce($("[data-demo-status]"),"Os campos do LLDPDU estão abertos. Agora SW2 pode anunciar de forma independente."); }
    else if (demoPhase === 2) { M.setProtocol(demo,"admin","lldp",{tx:true}); M.advertise(demo,"admin"); demoPhase = 3; announce($("[data-demo-status]"),"SW1 recebeu o anúncio de SW2; a descoberta agora é mútua."); }
    renderDemo();
  });
  $("[data-demo-reset]")?.addEventListener("click", () => { demo.timeSeconds=0; demo.neighbors=[]; demoPhase=0; M.setProtocol(demo,"admin","lldp",{tx:false}); announce($("[data-demo-status]"),"O enlace está UP; nenhum registro foi aprendido ainda."); renderDemo(); });
  $("[data-demo-stop-tx]")?.addEventListener("click", () => { M.setProtocol(demo,"core","lldp",{tx:false}); announce($("[data-demo-ttl]"),"SW1 parou de transmitir. A entrada remota ainda vale até o TTL expirar."); renderDemo(); });
  $("[data-demo-tick]")?.addEventListener("click", () => { const events=M.advanceTime(demo,5); announce($("[data-demo-ttl]"),events.some((event)=>event.type==="neighbor-expired")?"t=15s · SW2 removeu a entrada expirada; o enlace segue UP.":`t=${demo.timeSeconds}s · a entrada permanece válida neste instante.`); renderDemo(); });
  $("[data-demo-restore-tx]")?.addEventListener("click", () => { M.setProtocol(demo,"core","lldp",{tx:true}); M.advertise(demo,"core"); announce($("[data-demo-ttl]"),"SW1 voltou a anunciar; SW2 aprendeu novamente o vizinho."); renderDemo(); });

  const compareState = {scenario:"cisco-cdp",prediction:null};
  const compareConfig = {
    "cisco-cdp":{left:"Cisco · CDP",right:"Cisco · CDP",protocol:"cdp",compatible:true},
    "mixed-lldp":{left:"Cisco · LLDP",right:"Outro fabricante · LLDP",protocol:"lldp",compatible:true},
    "split-protocol":{left:"Cisco transmite CDP",right:"Outro lado transmite LLDP",protocol:null,compatible:false},
  };
  $$ ("[data-compare-scenario]").forEach((button)=>button.addEventListener("click",()=>{
    compareState.scenario=button.dataset.compareScenario; compareState.prediction=null;
    $$ ("[data-compare-scenario]").forEach((b)=>b.setAttribute("aria-pressed",String(b===button)));
    const c=compareConfig[compareState.scenario]; announce($("[data-compare-left]"),c.left); announce($("[data-compare-right]"),c.right);
    announce($("[data-compare-feedback]"),"Faça uma previsão antes de observar os anúncios."); $("[data-compare-result]")?.classList.remove("is-revealed");
  }));
  $$ ("[data-compare-prediction]").forEach((button)=>button.addEventListener("click",()=>{compareState.prediction=button.dataset.comparePrediction;$$ ("[data-compare-prediction]").forEach((b)=>b.setAttribute("aria-pressed",String(b===button)));}));
  $("[data-compare-reveal]")?.addEventListener("click",()=>{
    if(!compareState.prediction){announce($("[data-compare-feedback]"),"Escolha uma previsão primeiro.");return;}
    const c=compareConfig[compareState.scenario]; const n=M.createNetwork();
    if(c.protocol){M.advertise(n,"core",c.protocol);}
    const found=n.neighbors.length>0; const correct=found===c.compatible;
    $("[data-compare-result]")?.classList.add("is-revealed"); announce($("[data-compare-wire]"),found?"anúncio recebido":"sem descoberta");
    announce($("[data-compare-feedback]"),`${correct?"Sua previsão correspondeu. ":"Compare sua previsão. "}${c.compatible?"Os dois lados transmitem e recebem um protocolo compatível.":"CDP e LLDP não são traduzidos automaticamente; os protocolos não coincidem."}`);
  });

  const renderDirection = () => {
    for(const [deviceId,side] of [["core","sw1"],["admin","sw2"]]){
      const ul=$(`[data-direction-table="${side}"]`);const rows=M.getNeighbors(directionNetwork,deviceId);
      ul.innerHTML=rows.length?rows.map((r)=>`<li>${r.localPortId} ← ${r.systemName} · ${r.remotePortId} · ${r.protocol.toUpperCase()}</li>`).join(""):'<li>Sem anúncio recebido</li>';
      const span=$(`[data-direction-device="${side}"]`); const d=directionNetwork.devices.find((x)=>x.id===deviceId);
      span.textContent=`${d.name} · Tx ${d.protocols.lldp.tx?"ON":"OFF"} / Rx ${d.protocols.lldp.rx?"ON":"OFF"}`;
    }
  };
  let directionNetwork=M.createNetwork(); M.setProtocol(directionNetwork,"admin","lldp",{tx:false});
  $$ ("[data-direction-setting]").forEach((input)=>input.addEventListener("change",()=>{}));
  $("[data-direction-run]")?.addEventListener("click",()=>{
    directionNetwork=M.createNetwork();
    for(const [id,control] of [["core","sw1"],["admin","sw2"]]){const tx=$(`[data-direction-setting="${control}-tx"]`).checked;const rx=$(`[data-direction-setting="${control}-rx"]`).checked;M.setProtocol(directionNetwork,id,"lldp",{tx,rx});}
    M.advertise(directionNetwork,"core");M.advertise(directionNetwork,"admin");renderDirection();
    const a=M.getNeighbors(directionNetwork,"core").length,b=M.getNeighbors(directionNetwork,"admin").length;
    announce($("[data-direction-feedback]"),a&&b?"As duas tabelas têm uma entrada; Tx e Rx estão ativos nas duas pontas.":a||b?"A descoberta é unidirecional: uma ponta anunciou e a outra recebeu, sem exigir resposta.":"Nenhuma tabela mudou: verifique se Tx de uma ponta e Rx da outra estão habilitados.");
  });

  const linkSvg = (link, discovered) => {
    const [ax,ay]=mapPositions[link.a.deviceId], [bx,by]=mapPositions[link.b.deviceId];
    const x1=ax+(link.a.deviceId==="core"?0:0), y1=ay+(link.a.deviceId==="core"?46:46), x2=bx,y2=by+40;
    const color=discovered?"lldp-link-discovered":"lldp-link-physical";
    return `<g class="${color}"><path d="M${x1} ${y1} L${x2} ${y2}"/><text x="${(x1+x2)/2}" y="${(y1+y2)/2-7}">${link.a.portId} ↔ ${link.b.portId}</text></g>`;
  };
  const renderMap = () => {
    const discovered=M.discoveredLinks(mapNetwork);
    $("[data-map-links]").innerHTML=discovered.map((link)=>linkSvg(link,link.discoveredFromA||link.discoveredFromB)).join("");
    $$ ("[data-map-device]").forEach((node)=>node.classList.toggle("is-selected",node.dataset.mapDevice===mapSelection));
    $$ ("[data-map-select]").forEach((button)=>button.setAttribute("aria-pressed",String(button.dataset.mapSelect===mapSelection)));
    const rows=M.getNeighbors(mapNetwork,mapSelection);
    $("[data-map-table-title]").textContent=`Tabela de vizinhos · ${deviceNames[mapSelection]}`;
    $("[data-map-neighbors]").innerHTML=rows.length?`<ul>${rows.map((r)=>`<li><strong>${r.localPortId}</strong> ↔ ${r.systemName} · ${r.remotePortId}<small>${r.protocol.toUpperCase()} · TTL ${r.ttlRemaining}s</small></li>`).join("")}</ul>`:"<p>Nenhum anúncio recebido nesta tabela.</p>";
  };
  const queryMap=()=>{
    const links=mapNetwork.links.filter((l)=>l.a.deviceId===mapSelection||l.b.deviceId===mapSelection);
    for(const link of links){const peer=peerEndpoint(link,mapSelection);M.advertise(mapNetwork,peer.deviceId,"lldp");}
    renderMap();
  };
  $$ ("[data-map-select]").forEach((button)=>button.addEventListener("click",()=>{mapSelection=button.dataset.mapSelect;mapPrediction=null;renderMap();announce($("[data-map-feedback]"),"Escolha uma previsão antes de revelar a tabela.");}));
  $$ ("[data-map-device]").filter((node)=>["core","admin","finance"].includes(node.dataset.mapDevice)).forEach((node)=>{const choose=()=>{$(`[data-map-select="${node.dataset.mapDevice}"]`).click();};node.addEventListener("click",choose);node.addEventListener("keydown",(event)=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();choose();}});});
  $$ ("[data-map-predict]").forEach((button)=>button.addEventListener("click",()=>{mapPrediction=button.dataset.mapPredict;$$ ("[data-map-predict]").forEach((b)=>b.setAttribute("aria-pressed",String(b===button)));}));
  $("[data-map-reveal]")?.addEventListener("click",()=>{if(!mapPrediction){announce($("[data-map-feedback]"),"Escolha uma previsão primeiro.");return;}queryMap();const direct=M.getNeighbors(mapNetwork,"core").map((x)=>x.remoteDeviceId);const hasAll=direct.includes("ap")||direct.includes("phone");const correct=(mapPrediction==="yes")===hasAll;announce($("[data-map-feedback]"),`${correct?"Sua previsão correspondeu. ":"Observe a evidência local. "}SW-CORE registra apenas os equipamentos que anunciaram nos enlaces diretamente conectados; AP-01 e TEL-01 estão atrás dos switches de área.`);});
  $$ ("[data-move-predict]").forEach((button)=>button.addEventListener("click",()=>{$$ ("[data-move-predict]").forEach((b)=>b.setAttribute("aria-pressed",String(b===button)));announce($("[data-move-feedback]"),button.dataset.movePredict==="both"?"Ao mudar o cabo, as tabelas de SW-ADM e SW-FIN precisam refletir a nova vizinhança.":"Pense nas duas pontas do cabo: cada tabela local registra sua própria visão.");}));
  $("[data-move-disconnect]")?.addEventListener("click",()=>{if(movePhase!==0)return;M.disconnect(mapNetwork,"admin-ap");movePhase=1;$("[data-move-connect]").disabled=false;renderMap();announce($("[data-move-feedback]"),"Cabo removido. SW-ADM e AP-01 deixam de ser vizinhos físicos.");});
  $("[data-move-connect]")?.addEventListener("click",()=>{if(movePhase!==1)return;M.connect(mapNetwork,"finance-ap",{deviceId:"finance",portId:"Gi0/10"},{deviceId:"ap",portId:"Eth0"});movePhase=2;$("[data-move-advertise]").disabled=false;renderMap();announce($("[data-move-feedback]"),"O AP agora está ligado ao SW-FIN; nenhuma tabela aprende a mudança antes de receber anúncio.");});
  $("[data-move-advertise]")?.addEventListener("click",()=>{if(movePhase!==2)return;M.advertise(mapNetwork,"finance");M.advertise(mapNetwork,"ap");mapSelection="finance";renderMap();movePhase=3;announce($("[data-move-feedback]"),"Os anúncios atualizaram as tabelas: SW-FIN aprendeu o AP, e SW-ADM removeu a entrada associada ao enlace interrompido.");});
  renderMap();renderDemo();renderDirection();

  const postRapid = async (item, payload) => {
    const body=new URLSearchParams({item:item.dataset.lldpRapidItem,...payload,csrfmiddlewaretoken:csrf()});
    try { const response=await fetch("/lldp-cdp/rapid-fire/responder/",{method:"POST",headers:{"X-Requested-With":"XMLHttpRequest","X-CSRFToken":csrf(),"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body});const data=await response.json();announce($("[data-rf-feedback]",item),data.feedback||"Não foi possível conferir agora.");item.classList.toggle("is-correct",data.correct===true);item.classList.toggle("is-incorrect",data.correct===false);return data; }
    catch {announce($("[data-rf-feedback]",item),"Não foi possível conferir. Tente novamente.");return null;}
  };
  $$ ("[data-lldp-rapid-item]").forEach((item)=>{
    const kind=item.querySelector("[data-rf-card]")?"association":item.querySelector("[data-rf-port]")?"port-mapping":item.querySelector("[data-rf-scenario]")?"compatibility":item.querySelector("[data-rf-time]")?"expiry-timeline":"topology-choice";
    if(kind==="association"){
      $$ ("[data-rf-card]",item).forEach((b)=>b.addEventListener("click",()=>{selectedCard=b.dataset.rfCard;$$ ("[data-rf-card]",item).forEach((x)=>x.setAttribute("aria-pressed",String(x===b)));}));
      $$ ("[data-rf-target]",item).forEach((b)=>b.addEventListener("click",()=>{if(!selectedCard){announce($("[data-rf-feedback]",item),"Selecione um campo e depois sua função.");return;}pairs[selectedCard]=b.dataset.rfTarget;$("[data-rf-target-value]",b).textContent=$(`[data-rf-card="${selectedCard}"]`,item).textContent;selectedCard=null;$("[data-rf-pairs]",item).value=JSON.stringify(pairs);$$ ("[data-rf-card]",item).forEach((x)=>x.setAttribute("aria-pressed","false"));}));
      $("[data-rf-check]",item).addEventListener("click",async()=>{const data=await postRapid(item,{pairs:$("[data-rf-pairs]",item).value});$$ ("[data-rf-card]",item).forEach((node)=>node.classList.remove("is-incorrect"));if(data?.wrong_ids?.length){for(const id of data.wrong_ids){const card=$(`[data-rf-card="${id}"]`,item);const noteTarget=item.querySelector(`[data-rf-target="${pairs[id]}"]`);const note=noteTarget?.querySelector("[data-rf-target-value]");if(note)note.textContent=data.pair_feedback?.[id]||"Revise esta associação.";card?.classList.add("is-incorrect");}}else if(data?.correct){$$ ("[data-rf-target-value]",item).forEach((node)=>node.textContent="Associação correta");}});
    } else if(kind==="port-mapping"){
      let local="",remote="";$$ ("[data-rf-port]",item).forEach((g)=>{const choose=()=>{if(g.dataset.rfSide==="local")local=g.dataset.rfPort;else remote=g.dataset.rfPort;g.classList.add("is-picked");announce($("[data-rf-local-label]",item),`Local: ${local||"não selecionada"}`);announce($("[data-rf-remote-label]",item),`Remota: ${remote||"não selecionada"}`);};g.addEventListener("click",choose);g.addEventListener("keydown",(e)=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose();}});});
      $("[data-rf-port-check]",item).addEventListener("click",()=>postRapid(item,{local_device:"admin",local_port:local,remote_device:"core",remote_port:remote}));
    } else if(kind==="compatibility"){
      let scenario="",prediction="";$$ ("[data-rf-scenario]",item).forEach((b)=>b.addEventListener("click",()=>{scenario=b.dataset.rfScenario;$$ ("[data-rf-scenario]",item).forEach((x)=>x.setAttribute("aria-pressed",String(x===b)));}));$$ ("[data-rf-prediction]",item).forEach((b)=>b.addEventListener("click",()=>{prediction=b.dataset.rfPrediction;$$ ("[data-rf-prediction]",item).forEach((x)=>x.setAttribute("aria-pressed",String(x===b)));}));$("[data-rf-compat-check]",item).addEventListener("click",async()=>{const data=await postRapid(item,{scenario,prediction});if(data?.revealed!==undefined)announce($("[data-rf-evidence]",item),data.revealed?"Evidência: anúncios compatíveis chegaram ao vizinho.":"Evidência: os protocolos não se traduzem; nenhuma entrada foi criada.");if(data?.revealed!==undefined)$("[data-rf-evidence]",item).hidden=false;});
    } else if(kind==="expiry-timeline"){
      let time="";$$ ("[data-rf-time]",item).forEach((b)=>b.addEventListener("click",()=>{time=b.dataset.rfTime;$$ ("[data-rf-time]",item).forEach((x)=>x.setAttribute("aria-pressed",String(x===b)));}));$("[data-rf-time-check]",item).addEventListener("click",()=>postRapid(item,{time}));
    } else {
      let connection="";$$ ("[data-rf-link]",item).forEach((b)=>b.addEventListener("click",()=>{connection=b.dataset.rfLink;$$ ("[data-rf-link]",item).forEach((x)=>x.setAttribute("aria-pressed",String(x===b)));}));$("[data-rf-link-check]",item).addEventListener("click",()=>postRapid(item,{connection}));
    }
  });

  const checkpoint=$("[data-checkpoint-panel]");
  checkpoint?.addEventListener("submit",async(event)=>{
    const form=event.target.closest("form[data-lldp-checkpoint-form]");if(!form)return;
    event.preventDefault();const button=form.querySelector("button[type=submit]");if(button)button.disabled=true;
    try{const response=await fetch(form.action,{method:"POST",body:new FormData(form),headers:{"X-Requested-With":"XMLHttpRequest"}});const data=await response.json();if(data.html){checkpoint.innerHTML=data.html;checkpoint.focus?.();}}
    catch{announce($('[role="status"]',checkpoint),"Não foi possível atualizar o checkpoint. Tente novamente.");}
    finally{const active=checkpoint.querySelector("button[type=submit]");if(active)active.disabled=false;}
  });
})();
