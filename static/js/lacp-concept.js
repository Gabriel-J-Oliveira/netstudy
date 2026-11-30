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
    one("[data-lacp-packet]").hidden = negotiationStep === 0;
    const msg = !resultVisible ? "A demonstração guiada começa com Active + Active e membros compatíveis."
      : !group.negotiationStarted
      ? "Passive + Passive não inicia negociação LACP. Nenhum membro foi selecionado."
      : group.state === "up"
        ? "LACPDU de controle trocada. Membros compatíveis podem integrar o grupo; isso não confirma a entrega de dados."
        : "Há tentativa de negociação, mas nenhum membro compatível está elegível para formar o LAG.";
    one("[data-lacp-neg-feedback]").textContent = announce || msg;
    one("[data-lacp-negotiate-step]").textContent = negotiationStep >= 2 ? "Reiniciar demonstração guiada" : negotiationStep === 0 ? "Enviar LACPDU" : "Confirmar membros compatíveis";
    board.dataset.groupState = group.state;
  }
  one("[data-lacp-negotiate-step]")?.addEventListener("click", () => {
    if (negotiationStep >= 2) { negotiationStep = 0; group = model.createGroup(); baseGroup = group; renderNegotiation({announce:"Demonstração reiniciada. SW1 e SW2 estão prontos para trocar mensagens de controle."}); return; }
    negotiationStep += 1;
    if (negotiationStep === 1) {
      one("[data-lacp-packet]").hidden = false;
      renderNegotiation({announce:"SW1 envia uma LACPDU a SW2. Esta mensagem negocia o grupo; não transporta dados da aplicação."});
    } else {
      group = model.createGroup({modeA:"active",modeB:"active"}); baseGroup = group;
      renderNegotiation({announce:"SW2 responde com LACPDU. Como os dois membros são compatíveis, ambos entram no LAG; o STP observa um enlace lógico."});
    }
  });
  one("[data-lacp-advanced-apply]")?.addEventListener("click", () => {
    const modeA = one('[data-lacp-mode="a"]').value, modeB = one('[data-lacp-mode="b"]').value;
    const mismatch = one("[data-lacp-mismatch]").checked;
    group = model.createGroup({modeA, modeB, members:[{id:"member-1"},{id:"member-2",local:mismatch ? {key:2} : {key:1},remote:{key:1}}]});
    baseGroup = group; negotiationStep = 2; one("[data-lacp-packet]").hidden = !group.negotiationStarted;
    renderNegotiation(); renderFlows(); renderFailure();
  });

  const failure = one("[data-lacp-failure-board]");
  function renderFailure(message = "") {
    all("[data-lacp-failure-member]").forEach((badge) => {
      const member = group.members.find((item) => item.id === badge.dataset.lacpFailureMember);
      badge.classList.toggle("is-down", !member.available);
      badge.textContent = `${badge.dataset.lacpFailureMember === "member-1" ? "Membro 1 · azul" : "Membro 2 · laranja"} · ${member.available && member.selected ? "UP · selecionado" : member.available ? "UP · não selecionado" : "DOWN"}`;
    });
    failure.classList.toggle("is-down", group.state !== "up");
    one(".lacp-failure-board>strong").textContent = group.state === "up"
      ? `Grupo lógico: UP · ${group.nominalCapacityMbpsPerDirection / 1000} Gb/s nominal por direção`
      : "Grupo lógico: DOWN · 0 Gb/s nominal";
    const result = model.distribute(group, flows, "balanced");
    one("[data-lacp-failure-flows]").textContent = group.state === "up"
      ? `No modelo, fluxos elegíveis: ${result.flows.map((flow) => `${flow.label} → ${flow.memberId === "member-1" ? "membro azul" : "membro laranja"}`).join("; ")}.`
      : "Nenhum fluxo atravessa este grupo enquanto não houver membro ativo.";
    one("[data-lacp-failure-feedback]").textContent = message || (group.state === "up"
      ? "O STP continua vendo um enlace lógico válido; a capacidade nominal do grupo foi recalculada. A redistribuição pode causar interrupção."
      : "Sem membros físicos ativos, o enlace lógico está DOWN. Não desenhamos uma rota alternativa que não foi fornecida.");
    all("[data-lacp-failure-member]").forEach((badge) => badge.classList.toggle("is-down", !group.members.find((member) => member.id === badge.dataset.lacpFailureMember).available));
  }
  all("[data-lacp-fail]").forEach((button) => button.addEventListener("click", () => {
    if (button.dataset.lacpFail === "all") group = model.failMember(model.failMember(group, "member-1"), "member-2");
    else group = model.failMember(group, button.dataset.lacpFail);
    renderFailure(group.state === "up"
      ? "Um membro falhou. O remanescente mantém o grupo UP no modelo (min-links = 1); a capacidade nominal caiu e fluxos podem precisar ser redistribuídos."
      : "Todos os membros falharam. A comunicação por este LAG foi interrompida; STP só pode reorganizar a rede se houver caminho alternativo.");
  }));
  one("[data-lacp-restore]")?.addEventListener("click", () => { group = model.restore(baseGroup); renderFailure("Topologia restaurada; os membros compatíveis voltaram a ficar elegíveis."); });

  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("[data-lacp-rapid-form]");
    if (!form) return;
    event.preventDefault();
    const card = form.closest("[data-lacp-rapid-item]"), submitter = event.submitter;
    if (!submitter) { one("[data-lacp-rapid-feedback]", card).textContent = "Escolha uma opção para conferir."; return; }
    const payload = new FormData(form); payload.set("answer", submitter.value);
    try {
      const response = await fetch(form.action, {method:"POST", body:payload, headers:{"X-Requested-With":"XMLHttpRequest"}});
      const result = await response.json();
      all("button[type=submit]", form).forEach((choice) => choice.classList.remove("is-correct", "is-wrong"));
      submitter.classList.add(result.correct ? "is-correct" : "is-wrong");
      one("[data-lacp-rapid-feedback]", card).textContent = `${result.correct ? "Correto." : "Revise."} ${result.feedback}`;
      card.dataset.result = result.correct ? "correct" : "incorrect";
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
