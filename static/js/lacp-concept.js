(() => {
  "use strict";
  const root = document.querySelector("[data-lacp-lesson]");
  const model = window.NetStudyLacpModel;
  const one = (selector, scope = root) => scope?.querySelector(selector);
  const all = (selector, scope = root) => [...(scope?.querySelectorAll(selector) || [])];
  if (!root || !model) return;

  let group = model.createGroup();
  let baseGroup = group;
  let flowMode = "single";
  let flowPrediction = null;
  let flowRevealed = false;
  let negotiationStep = 0;
  let guidedModes = ["active", "active"];

  function renderOverview(count) {
    const two = count === 2;
    one("[data-lacp-road]").classList.toggle("is-double", two);
    one("[data-lacp-road]").replaceChildren(...(two
      ? [Object.assign(document.createElement("span"), {className:"lacp-car", textContent:"🚗"}), Object.assign(document.createElement("span"), {className:"lacp-car", textContent:"🚙"}), Object.assign(document.createElement("span"), {className:"lacp-road-label", textContent:"2 faixas · grupo lógico"})]
      : [Object.assign(document.createElement("span"), {className:"lacp-car", textContent:"🚗"}), Object.assign(document.createElement("span"), {className:"lacp-road-label", textContent:"1 faixa ativa"})]));
    one("[data-lacp-road-note]").textContent = two
      ? "Duas faixas de 1 Gb/s nominal compõem a capacidade agregada por direção; cada conversa continua em uma faixa."
      : "Uma faixa de 1 Gb/s nominal atende as conversas que disputam este enlace.";
    one("[data-lacp-cables]").classList.toggle("is-double", two);
    all("[data-lacp-cables] .lacp-cable").forEach((cable, index) => cable.classList.toggle("is-active", index < count));
    one("[data-lacp-capacity]").textContent = `Enlace lógico · ${count} membro${count > 1 ? "s" : ""} elegível${count > 1 ? "s" : ""} · ${count} Gb/s nominal por direção.`;
  }
  all("[data-lacp-member-count]").forEach((button) => button.addEventListener("click", () => {
    const count = Number(button.dataset.lacpMemberCount);
    all("[data-lacp-member-count]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    renderOverview(count);
  }));

  function activeGroup() { return group.state === "up" ? group : model.createGroup(); }
  const flows = [
    {id:"A", label:"Fluxo A"}, {id:"B", label:"Fluxo B"}, {id:"C", label:"Fluxo C"},
  ];
  function renderFlows() {
    all("[data-lacp-flow-lane]").forEach((lane) => lane.replaceChildren());
    if (!flowRevealed) return;
    const count = flowMode === "single" ? flows.slice(0, 1) : flows;
    const result = model.distribute(activeGroup(), count, flowMode);
    result.flows.forEach((flow) => {
      if (!flow.memberId) return;
      const token = document.createElement("span"); token.className = "lacp-flow-token is-moving"; token.textContent = flow.label;
      one(`[data-lacp-flow-lane="${flow.memberId}"]`)?.append(token);
    });
    all("[data-lacp-flow-member]").forEach((lane) => lane.classList.toggle("is-down", !result.flows.some((flow) => flow.memberId === lane.dataset.lacpFlowMember)));
  }
  all("[data-lacp-flow-mode]").forEach((button) => button.addEventListener("click", () => {
    flowMode = button.dataset.lacpFlowMode; flowRevealed = false;
    all("[data-lacp-flow-mode]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    renderFlows(); one("[data-lacp-flow-feedback]").textContent = "Cenário selecionado. Faça uma previsão antes de revelar.";
  }));
  all("[data-lacp-predict]").forEach((button) => button.addEventListener("click", () => {
    flowPrediction = button.dataset.lacpPredict;
    all("[data-lacp-predict]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
  }));
  one("[data-lacp-flow-reveal]")?.addEventListener("click", () => {
    if (!flowPrediction) { one("[data-lacp-flow-feedback]").textContent = "Escolha uma previsão primeiro."; return; }
    flowRevealed = true; renderFlows();
    const correctPrediction = flowPrediction === "no";
    const count = flowMode === "single" ? 1 : 3;
    const result = model.distribute(activeGroup(), flows.slice(0, count), flowMode);
    const assignments = result.flows.map((flow) => `${flow.label} → ${flow.memberId === "member-1" ? "azul" : "laranja"}`).join("; ");
    const scenarioText = flowMode === "single" ? "Uma conversa fica em um membro" : flowMode === "collision" ? "Os três fluxos foram concentrados no membro azul" : "Os fluxos foram distribuídos em dois membros";
    one("[data-lacp-flow-feedback]").textContent = `${correctPrediction ? "Previsão correta." : "A previsão não corresponde ao modelo."} ${scenarioText}. ${assignments}. A capacidade nominal do grupo é ${group.nominalCapacityMbpsPerDirection} Mb/s por direção, mas cada fluxo usa um membro.`;
  });

  all("[data-lacp-guided-mode]").forEach((button) => button.addEventListener("click", () => {
    guidedModes = button.dataset.lacpGuidedMode.split("-");
    all("[data-lacp-guided-mode]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    negotiationStep = 0;
    group = model.createGroup({modeA:guidedModes[0], modeB:guidedModes[1]}); baseGroup = group;
    one("[data-lacp-packet]").hidden = true;
    renderNegotiation({announce:"Combinação selecionada. Avance manualmente para observar a troca."});
  }));

  function renderNegotiation({announce = ""} = {}) {
    const board = one("[data-lacp-negotiation-board]");
    const resultVisible = negotiationStep >= 2;
    all("[data-lacp-mode-label]").forEach((label) => label.textContent = group[`mode${label.dataset.lacpModeLabel.toUpperCase()}`] === "active" ? "Active" : "Passive");
    all("[data-lacp-member-state]").forEach((badge) => {
      const member = group.members.find((item) => item.id === badge.dataset.lacpMemberState);
      badge.textContent = !resultVisible ? "Aguardando" : !group.negotiationStarted ? "Sem negociação" : !member.compatible ? "Incompatível · fora do grupo" : member.selected ? "Selecionado · UP" : "Indisponível";
      badge.classList.toggle("is-selected", resultVisible && member.selected);
    });
    one("[data-lacp-group-state]").textContent = !resultVisible ? "Sem acordo demonstrado" : group.state === "up" ? `LAG formado · ${group.selectedMemberIds.length} membro(s) · ${group.nominalCapacityMbpsPerDirection} Mb/s nominal por direção` : "LAG não formado";
    one("[data-lacp-packet]").hidden = negotiationStep === 0 || !group.negotiationStarted;
    const msg = !resultVisible ? "A demonstração guiada começa com Active + Active e membros compatíveis."
      : !group.negotiationStarted
      ? "Passive + Passive não inicia negociação LACP. Nenhum membro foi selecionado."
      : group.state === "up"
        ? "LACPDU de controle trocada. Membros compatíveis podem integrar o grupo; isso não confirma a entrega de dados."
        : "Há tentativa de negociação, mas nenhum membro compatível está elegível para formar o LAG.";
    one("[data-lacp-neg-feedback]").textContent = announce || msg;
    one("[data-lacp-negotiate-step]").textContent = negotiationStep >= 2 ? "Reiniciar demonstração guiada" : negotiationStep === 0 ? "Enviar primeira LACPDU" : "Avançar negociação";
    board.dataset.groupState = group.state;
  }
  function animateLacpdu(reverse = false) {
    const packet = one("[data-lacp-packet]");
    packet.classList.toggle("is-reverse", reverse);
    packet.classList.remove("is-moving");
    void packet.offsetWidth;
    packet.classList.add("is-moving");
  }
  one("[data-lacp-negotiate-step]")?.addEventListener("click", () => {
    if (negotiationStep >= 2) { negotiationStep = 0; group = model.createGroup({modeA:guidedModes[0],modeB:guidedModes[1]}); baseGroup = group; one("[data-lacp-packet]").hidden = true; renderNegotiation({announce:"Demonstração reiniciada. Avance quando quiser."}); return; }
    negotiationStep += 1;
    if (negotiationStep === 1) {
      const initiator = guidedModes.indexOf("active");
      if (initiator < 0) {
        negotiationStep = 2;
        group = model.createGroup({modeA:"passive",modeB:"passive"}); baseGroup = group;
        one("[data-lacp-packet]").hidden = true;
        renderNegotiation({announce:"Passive + Passive não inicia negociação. Nenhuma LACPDU de início é enviada; o LAG não se forma."});
      } else {
        one("[data-lacp-packet]").hidden = false;
        one("[data-lacp-packet]").textContent = initiator === 0 ? "LACPDU · SW1 → SW2" : "LACPDU · SW2 → SW1";
        animateLacpdu(initiator === 1);
        renderNegotiation({announce:initiator === 0 ? "SW1 em Active inicia a negociação com SW2. A LACPDU é controle, não dado da aplicação." : "SW2 em Active inicia a negociação com SW1. A LACPDU é controle, não dado da aplicação."});
      }
    } else {
      group = model.createGroup({modeA:guidedModes[0],modeB:guidedModes[1]}); baseGroup = group;
      if (!group.negotiationStarted) {
        one("[data-lacp-packet]").hidden = true;
        renderNegotiation({announce:"Nenhum lado Active iniciou a negociação; nenhuma LACPDU foi enviada e o grupo permanece sem acordo."});
      } else {
        one("[data-lacp-packet]").hidden = false;
        one("[data-lacp-packet]").textContent = "LACPDU · resposta do parceiro";
        animateLacpdu(guidedModes[1] === "active" && guidedModes[0] === "passive");
        renderNegotiation({announce:"O parceiro responde. Com membros compatíveis, o LAG pode se formar. Chaves numéricas diferentes entre sistemas são válidas quando coerentes localmente."});
      }
    }
  });
  one("[data-lacp-advanced-apply]")?.addEventListener("click", () => {
    const modeA = one('[data-lacp-mode="a"]').value, modeB = one('[data-lacp-mode="b"]').value;
    const mismatch = one("[data-lacp-mismatch]").checked;
    group = model.createGroup({modeA, modeB, systemA:{key:10},systemB:{key:20},members:[{id:"member-1"},{id:"member-2",local:mismatch ? {key:11} : {key:10}}]});
    baseGroup = group; negotiationStep = 2; one("[data-lacp-packet]").hidden = !group.negotiationStarted;
    failureGroup = model.restore(group); baseFailureGroup = failureGroup; failureApplied = false;
    renderNegotiation(); renderFlows(); renderFailure();
  });

  const failure = one("[data-lacp-failure-board]");
  let failureGroup = model.createGroup();
  let baseFailureGroup = failureGroup;
  let failurePrediction = null;
  let failureApplied = false;
  let failureRebalanced = false;
  function renderFailure(message = "") {
    all("[data-lacp-failure-member]").forEach((badge) => {
      const member = failureGroup.members.find((item) => item.id === badge.dataset.lacpFailureMember);
      badge.classList.toggle("is-down", !member.available);
      badge.textContent = (badge.dataset.lacpFailureMember === "member-1" ? "Membro 1 · azul" : "Membro 2 · laranja") + " · " + (member.available && member.selected ? "UP · selecionado" : member.available ? "UP · não selecionado" : "DOWN");
    });
    failure.classList.toggle("is-down", failureGroup.state !== "up");
    one(".lacp-failure-board>strong").textContent = failureGroup.state === "up"
      ? "Grupo lógico: UP · " + (failureGroup.nominalCapacityMbpsPerDirection / 1000) + " Gb/s nominal por direção"
      : "Grupo lógico: DOWN · 0 Gb/s nominal";
    const result = model.distribute(failureGroup, flows, "balanced");
    one("[data-lacp-failure-flows]").textContent = failureGroup.state !== "up"
      ? "Nenhum fluxo atravessa este grupo enquanto não houver membro ativo."
      : failureApplied && !failureRebalanced
        ? "Após a falha, antes de redistribuir: Fluxo A → interrompido; Fluxo B → membro laranja; Fluxo C → interrompido."
        : "No modelo, fluxos elegíveis: " + result.flows.map((flow) => flow.label + " → " + (flow.memberId === "member-1" ? "membro azul" : "membro laranja")).join("; ") + ".";
    one("[data-lacp-failure-feedback]").textContent = message || (failureGroup.state === "up"
      ? "O STP continua vendo um enlace lógico válido; a capacidade nominal do grupo foi recalculada."
      : "Sem membros físicos ativos, o enlace lógico está DOWN.");
    all("[data-failure-cable]").forEach((cable) => cable.classList.toggle("is-down", !failureGroup.members.find((member) => member.id === cable.dataset.failureCable).available));
    all("[data-failure-flow]").forEach((token) => token.classList.toggle("is-paused", !failureGroup.members.find((member) => member.id === (token.dataset.failureFlow === "B" ? "member-2" : "member-1")).available));
    one("[data-lacp-failure-reveal]").disabled = failureApplied;
    one("[data-lacp-fail=all]").hidden = !failureGroup.members.some((member) => !member.available);
  }
  all("[data-lacp-failure-predict]").forEach((button) => button.addEventListener("click", () => {
    failurePrediction = button.dataset.lacpFailurePredict;
    all("[data-lacp-failure-predict]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    one("[data-lacp-failure-feedback]").textContent = "Previsão registrada. Aplique a falha para comparar com a topologia.";
  }));
  one("[data-lacp-failure-reveal]")?.addEventListener("click", () => {
    if (!failurePrediction) { one("[data-lacp-failure-feedback]").textContent = "Escolha uma previsão antes de interromper o cabo azul."; return; }
    failureApplied = true; failureRebalanced = false;
    failureGroup = model.failMember(failureGroup, "member-1");
    const prefix = failurePrediction === "continues" ? "Sua previsão coincide com o modelo." : "O resultado difere da previsão.";
    renderFailure(prefix + " O cabo azul parou e os fluxos A/C são interrompidos inicialmente. O LAG pode continuar UP pelo membro laranja; avance para observar uma redistribuição possível.");
    one("[data-lacp-failure-rebalance]").hidden = false;
  });
  one("[data-lacp-failure-rebalance]")?.addEventListener("click", () => {
    failureRebalanced = true;
    const result = model.distribute(failureGroup, flows, "balanced");
    one("[data-lacp-failure-flows]").textContent = "Após redistribuição possível: " + result.flows.map((flow) => flow.label + " → " + (flow.memberId ? "membro laranja" : "sem entrega")).join("; ") + ".";
    one("[data-lacp-failure-feedback]").textContent = "O LAG permanece UP com 1 Gb/s nominal por direção. A redistribuição pode interromper fluxos e não é garantia de recuperação transparente.";
    one("[data-lacp-failure-rebalance]").hidden = true;
  });
  all("[data-lacp-fail]").forEach((button) => button.addEventListener("click", () => {
    failureApplied = true; failureRebalanced = false;
    if (button.dataset.lacpFail === "all") failureGroup = model.failMember(failureGroup, "member-2");
    renderFailure("O último membro foi interrompido. O LAG está DOWN e não transporta tráfego; não há caminho alternativo representado aqui.");
  }));
  one("[data-lacp-restore]")?.addEventListener("click", () => {
    failureGroup = model.restore(baseFailureGroup);
    failureApplied = false; failurePrediction = null; failureRebalanced = false;
    one("[data-lacp-failure-rebalance]").hidden = true;
    all("[data-lacp-failure-predict]").forEach((item) => item.setAttribute("aria-pressed", "false"));
    renderFailure("Topologia restaurada; membros compatíveis voltaram a ficar elegíveis.");
  });

  all("[data-lacp-rapid-item]").forEach((card) => {
    const pairs = {};
    let selectedCard = null;
    all("[data-association-card]", card).forEach((button) => button.addEventListener("click", () => {
      selectedCard = button.dataset.associationCard;
      all("[data-association-card]", card).forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      one("[data-lacp-rapid-feedback]", card).textContent = "Cartão selecionado. Escolha a função correspondente.";
    }));
    all("[data-association-target]", card).forEach((target) => target.addEventListener("click", () => {
      if (!selectedCard) { one("[data-lacp-rapid-feedback]", card).textContent = "Escolha um cartão antes do destino."; return; }
      pairs[selectedCard] = target.dataset.associationTarget;
      one("[data-association-value]", target).textContent = one("[data-association-card=\"" + selectedCard + "\"]", card).textContent;
      target.dataset.assignedCard = selectedCard;
      target.classList.add("has-assignment");
      all("[data-association-card]", card).forEach((item) => item.setAttribute("aria-pressed", "false"));
      selectedCard = null;
      one("input[name=pairs]", card).value = JSON.stringify(pairs);
      one("[data-lacp-rapid-feedback]", card).textContent = "Associação posicionada. Continue ou confira.";
    }));
  });

  all("[data-lacp-rapid-failure-run]").forEach((button) => button.addEventListener("click", () => {
    const card = button.closest("[data-lacp-rapid-item]");
    one(".lacp-mini-topology", card).classList.add("has-failed-member");
    button.hidden = true;
    one("[data-lacp-rapid-feedback]", card).textContent = "Gi0/1, membro azul, foi interrompida. Com Gi0/2 ainda elegível e min-links = 1, o LAG pode permanecer UP com capacidade nominal reduzida; fluxos podem ser redistribuídos após uma transição.";
  }));

  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("[data-lacp-rapid-form]");
    if (!form) return;
    event.preventDefault();
    const card = form.closest("[data-lacp-rapid-item]"), submitter = event.submitter;
    const payload = new FormData(form);
    if (submitter && submitter.name) payload.set(submitter.name, submitter.value);
    if (!submitter && !form.querySelector("input[name=pairs]")) { one("[data-lacp-rapid-feedback]", card).textContent = "Escolha uma opção para conferir."; return; }
    try {
      const response = await fetch(form.action, {method:"POST", body:payload, headers:{"X-Requested-With":"XMLHttpRequest"}});
      const result = await response.json();
      all("button[type=submit]", form).forEach((choice) => choice.classList.remove("is-correct", "is-wrong"));
      if (submitter) submitter.classList.add(result.correct ? "is-correct" : "is-wrong");
      all("[data-association-target]", card).forEach((target) => {
        const assigned = target.dataset.assignedCard;
        target.classList.toggle("is-wrong", Boolean(assigned && result.wrong_ids && result.wrong_ids.includes(assigned)));
        target.classList.toggle("is-correct", Boolean(assigned && (!result.wrong_ids || !result.wrong_ids.includes(assigned))));
      });
      all(".lacp-pair-feedback", card).forEach((note) => note.remove());
      Object.values(result.pair_feedback || {}).forEach((message) => {
        const note = document.createElement("span"); note.className = "lacp-pair-feedback"; note.textContent = message;
        one(".lacp-association-targets", card).append(note);
      });
      one("[data-lacp-rapid-feedback]", card).textContent = `${result.correct ? "Correto." : "Revise."} ${result.feedback}`;
      card.dataset.result = result.correct ? "correct" : "incorrect";
      if (card.dataset.lacpRapidItem === "failure-prediction") one("[data-lacp-rapid-failure-run]", card).hidden = !result.correct;
    } catch (_) {
      one("[data-lacp-rapid-feedback]", card).textContent = "Não foi possível conferir agora. Tente novamente.";
    }
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("[data-lacp-checkpoint-form]");
    const checkpointRoot = form?.closest("#lacp-checkpoint");
    if (!form || !checkpointRoot) return;
    event.preventDefault();
    if (form.matches("[data-lacp-answer-form]") && !form.querySelector('input[name="answer"]:checked')) {
      let note = form.querySelector("[data-lacp-validation]");
      if (!note) { note = document.createElement("p"); note.dataset.lacpValidation = ""; note.className = "lacp-checkpoint-feedback is-error"; note.setAttribute("role", "alert"); form.append(note); }
      note.textContent = "Escolha uma alternativa antes de verificar."; return;
    }
    try {
      const response = await fetch(form.action, {method:"POST", body:new FormData(form), headers:{"X-Requested-With":"XMLHttpRequest"}});
      if (!response.ok) throw new Error("Não foi possível atualizar o checkpoint.");
      const data = await response.json(); checkpointRoot.outerHTML = data.html;
    } catch (error) {
      const note = document.createElement("p"); note.className = "lacp-checkpoint-feedback is-error"; note.setAttribute("role", "alert"); note.textContent = error.message; checkpointRoot.append(note);
    }
  });

  renderOverview(1); renderNegotiation(); renderFailure();
})();
