(() => {
  "use strict";
  const root = document.querySelector("[data-spanning-tree]");
  if (!root) return;

  // RSTP race: one synchronized didactic clock, optional autoplay, and manual stepping.
  const rstp = root.querySelector("[data-rstp-lab]");
  if (rstp) {
    const tick = rstp.querySelector("[data-rstp-tick]");
    const play = rstp.querySelector("[data-rstp-play]");
    const pause = rstp.querySelector("[data-rstp-pause]");
    const status = rstp.querySelector("[data-rstp-status]");
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let time = null, timer = null, playing = false;
    const cancelClock = () => { if (timer !== null) window.clearTimeout(timer); timer = null; playing = false; };
    const showCounter = (value) => ("0" + value).slice(-2) + " s";
    const renderRace = () => {
      const stpReady = time !== null && time >= 30;
      const rstpReady = time !== null && time >= 3;
      const stp = rstp.querySelector('[data-rstp-side="stp"]');
      const rapid = rstp.querySelector('[data-rstp-side="rstp"]');
      rstp.querySelector('[data-rstp-clock="stp"]').textContent = showCounter(time ?? 0);
      rstp.querySelector('[data-rstp-clock="rstp"]').textContent = showCounter(time ?? 0);
      stp.querySelector("[data-rstp-state]").textContent = time === null ? "Blocking" : stpReady ? "Forwarding · recuperada" : time >= 15 ? "Learning" : "Listening";
      rapid.querySelector("[data-rstp-state]").textContent = time === null ? "Alternate · Discarding" : rstpReady ? "Root Port · Forwarding" : time >= 2 ? "Alternate verificada · promoção possível" : time >= 1 ? "Alternate · caminho validado" : "Falha · sem caminho";
      rapid.querySelector("[data-rstp-port-role]").textContent = rstpReady ? "Root Port · Forwarding" : "Alternate · Discarding";
      const stpLost = time === null ? 0 : Math.min(time, 30);
      const rstpLost = time === null ? 0 : Math.min(time, 3);
      stp.querySelector("[data-rstp-port-role]").textContent = stpReady ? "Root Port · Forwarding" : time === null ? "Non-designated · Blocking" : time >= 15 ? "Learning" : "Listening";
      stp.querySelector("[data-rstp-loss]").textContent = String(stpLost);
      rapid.querySelector("[data-rstp-loss]").textContent = String(rstpLost);
      stp.querySelector("[data-rstp-uptime]").textContent = String(Math.round((30 - stpLost) / 30 * 100)) + "%";
      rapid.querySelector("[data-rstp-uptime]").textContent = String(Math.round((30 - rstpLost) / 30 * 100)) + "%";
      stp.querySelector("[data-rstp-message]").textContent = time === null ? "PC-A e PC-B trocam dados normalmente." : stpReady ? "A alternativa passou por Listening e Learning; o tráfego voltou a seguir." : time >= 15 ? "PC-A tenta transmitir; frames ainda se perdem durante Learning." : "PC-A continua tentando. A porta aguarda a transição clássica.";
      rapid.querySelector("[data-rstp-message]").textContent = time === null ? "PC-A e PC-B trocam dados normalmente." : rstpReady ? "A antiga Alternate passou a encaminhar e a comunicação voltou no modelo." : time >= 2 ? "A alternativa foi verificada; sua promoção é possível sem exigir Proposal/Agreement nesta situação." : time >= 1 ? "O caminho principal falhou. A porta Alternate oferece outro caminho; sua promoção depende das condições do protocolo." : "A falha interrompeu o caminho principal; os hosts continuam tentando.";
      rstp.querySelectorAll("[data-rstp-side]").forEach((network) => {
        const side = network.dataset.rstpSide;
      const ready = time === null || (side === "stp" ? stpReady : rstpReady);
        network.classList.toggle("is-disrupted", time !== null && !ready);
        network.classList.toggle("is-communicating", ready);
        network.classList.toggle("is-playing", playing);
        network.classList.toggle("is-alt-active", side === "stp" ? stpReady : rstpReady);
        network.querySelectorAll("[data-rstp-pc-state]").forEach((pc) => { pc.textContent = time === null ? (pc.dataset.rstpPcState === "a" ? "enviando" : "recebendo") : ready ? (pc.dataset.rstpPcState === "a" ? "recebe resposta" : "recebe frames") : "tentando · sem resposta"; });
        const bpdu = network.querySelector("[data-rstp-bpdu]");
        bpdu.classList.toggle("visible", side === "rstp" && time !== null && time > 0 && !rstpReady);
        bpdu.setAttribute("cx", time !== null && time % 2 ? "250" : "390");
        bpdu.setAttribute("cy", time !== null && time % 2 ? "180" : "85");
        const frame = network.querySelector("[data-rstp-user-frame]");
        frame.classList.toggle("visible", time !== null);
        const motion = network.querySelector("[data-rstp-frame-motion]");
        motion.setAttribute("path", ready ? "M85 85 L110 85 L250 180 L390 85 L415 85" : time === null ? "M85 85 L110 85 L390 85 L415 85" : "M85 85 L110 85 L250 85");
        network.querySelector("[data-rstp-bubble]").textContent = time === null ? "Rede estável" : side === "stp" ? (stpReady ? "Alternativa · Forwarding" : time >= 15 ? "SW2 · Learning" : "SW2 · Listening") : time >= 3 ? "SW2 · Alternate promovida" : time >= 2 ? "Verificação · transição possível" : time >= 1 ? "Caminho alternativo identificado" : "Caminho interrompido";
      });
      const currentMark = time === null ? 0 : time >= 30 ? 30 : time >= 3 ? 3 : time >= 2 ? 2 : 1;
      rstp.querySelectorAll("[data-rstp-marker]").forEach((marker) => {
        if (Number(marker.dataset.rstpMarker) === currentMark) marker.setAttribute("aria-current", "step"); else marker.removeAttribute("aria-current");
      });
      tick.disabled = time === null || stpReady;
      play.disabled = time === null || stpReady || reducedMotion || playing;
      pause.disabled = !playing;
      if (reducedMotion) play.setAttribute("aria-label", "Reprodução automática indisponível por preferência de movimento reduzido; use Avançar etapa");
    };
    const advance = () => {
      if (time === null || time >= 30) { cancelClock(); rstp.querySelectorAll("svg").forEach((svg) => svg.pauseAnimations?.()); renderRace(); return; }
      time = Math.min(30, time + 1);
      renderRace();
      if (!playing && !reducedMotion) rstp.querySelectorAll("[data-rstp-frame-motion]").forEach((motion) => { motion.setAttribute("repeatCount", "1"); motion.beginElement?.(); });
      if (time >= 30) { cancelClock(); rstp.querySelectorAll("svg").forEach((svg) => svg.pauseAnimations?.()); renderRace(); status.textContent = "As duas redes recuperaram a comunicação no modelo. A comparação usa tempos ilustrativos, não garantias de convergência."; }
      else if (playing) timer = window.setTimeout(advance, 1000 / Number(rstp.querySelector("[data-rstp-speed]").value));
    };
    const reset = () => {
      cancelClock(); rstp.querySelectorAll("svg").forEach((svg) => svg.pauseAnimations?.()); time = null;
      rstp.querySelectorAll("[data-rstp-negotiation]").forEach((element) => {
        element.dataset.stage = "0";
        element.querySelectorAll("[data-negotiation-node]").forEach((node) => node.classList.remove("is-synchronized"));
        element.querySelector(".sync-ports").setAttribute("aria-label", "Portas do vizinho antes da sincronização");
        element.querySelector("[data-rstp-proposal]").textContent = "Proposal · bilhete de SW1";
        element.querySelector("[data-rstp-agreement]").textContent = "Agreement · resposta de SW2";
      });
      rstp.querySelector("[data-rstp-negotiate]").textContent = "Enviar Proposal";
      rstp.querySelector("[data-rstp-negotiate]").disabled = false;
      rstp.querySelector("[data-rstp-negotiation-feedback]").textContent = "A negociação só é representada como concluída após a ação manual.";
      renderRace();
      status.textContent = "As duas redes estão estáveis. Provoque a falha e escolha avançar ou reproduzir.";
    };
    rstp.querySelector("[data-rstp-fail]").addEventListener("click", () => {
      cancelClock(); rstp.querySelectorAll("svg").forEach((svg) => svg.pauseAnimations?.()); time = 0; renderRace();
      status.textContent = "A mesma ligação SW1—SW2 falhou nas duas topologias. Os computadores continuam tentando; avance ou reproduza a comparação.";
    });
    tick.addEventListener("click", advance);
    play.addEventListener("click", () => {
      if (time === null || time >= 30 || reducedMotion) return;
      playing = true; renderRace();
      rstp.querySelectorAll("[data-rstp-frame-motion]").forEach((motion) => { motion.setAttribute("repeatCount", "indefinite"); motion.beginElement?.(); });
      timer = window.setTimeout(advance, 1000 / Number(rstp.querySelector("[data-rstp-speed]").value));
    });
    pause.addEventListener("click", () => { cancelClock(); rstp.querySelectorAll("svg").forEach((svg) => svg.pauseAnimations?.()); renderRace(); status.textContent = "Comparação pausada em " + time + " s ilustrativos. Avance manualmente ou reproduza novamente."; });
    rstp.querySelector("[data-rstp-speed]").addEventListener("change", () => {
      if (playing) { cancelClock(); playing = true; renderRace(); rstp.querySelectorAll("[data-rstp-frame-motion]").forEach((motion) => { motion.setAttribute("repeatCount", "indefinite"); motion.beginElement?.(); }); timer = window.setTimeout(advance, 1000 / Number(rstp.querySelector("[data-rstp-speed]").value)); }
    });
    rstp.querySelector("[data-rstp-reset]").addEventListener("click", reset);
    rstp.querySelector("[data-rstp-negotiate]").addEventListener("click", (event) => {
      const panel = rstp.querySelector("[data-rstp-negotiation]");
      if (Number(panel.dataset.stage || 0) >= 2) {
        panel.dataset.stage = "0";
        panel.querySelector(".sync-ports").setAttribute("aria-label", "Portas do vizinho antes da sincronização");
        panel.querySelectorAll("[data-negotiation-node]").forEach((node) => node.classList.remove("is-synchronized"));
        panel.querySelector("[data-rstp-proposal]").textContent = "Proposal · bilhete de SW1";
        panel.querySelector("[data-rstp-agreement]").textContent = "Agreement · resposta de SW2";
        panel.querySelector('[data-negotiation-speech="sw1"]').textContent = "Pronto para propor";
        panel.querySelector('[data-negotiation-speech="sw2"]').textContent = "Aguarda a Proposal";
        event.currentTarget.textContent = "Enviar Proposal";
        event.currentTarget.disabled = false;
        rstp.querySelector("[data-rstp-negotiation-feedback]").textContent = "Negociação reiniciada. A Designated pode enviar a Proposal.";
        return;
      }
      const stage = Math.min(2, Number(panel.dataset.stage || 0) + 1);
      panel.dataset.stage = String(stage);
      panel.querySelector(".sync-ports").setAttribute("aria-label", stage >= 1 ? "Portas necessárias sincronizadas antes da resposta" : "Portas do vizinho antes da sincronização");
      event.currentTarget.textContent = stage === 1 ? "Sincronizar portas e receber Agreement" : "Recomeçar negociação";
      event.currentTarget.disabled = false;
      rstp.querySelector("[data-rstp-negotiation-feedback]").textContent = stage === 1
        ? "SW1 envia Proposal pela porta Designated. SW2 avalia e sincroniza as portas necessárias antes de responder."
        : "SW2 envia Agreement após a sincronização. A negociação pode permitir uma transição rápida; não confirma entrega de dados.";
      panel.querySelectorAll("[data-negotiation-node]").forEach((node) => node.classList.toggle("is-synchronized", stage >= 1 && node.dataset.negotiationNode === "sw2"));
      if (stage === 2) {
        panel.querySelector("[data-rstp-proposal]").textContent = "Proposal · enviado por SW1";
        panel.querySelector("[data-rstp-agreement]").textContent = "Agreement · enviado por SW2";
        panel.querySelector('[data-negotiation-speech="sw1"]').textContent = "Proposta enviada pela Designated";
        panel.querySelector('[data-negotiation-speech="sw2"]').textContent = "Portas sincronizadas; envia Agreement";
      } else {
        panel.querySelector("[data-rstp-proposal]").textContent = "Proposal · SW1 → SW2";
        panel.querySelector('[data-negotiation-speech="sw1"]').textContent = "Envia Proposal pela Designated";
        panel.querySelector('[data-negotiation-speech="sw2"]').textContent = "Avalia e sincroniza as portas necessárias";
      }
    });
    rstp.querySelector("[data-rstp-rapid]").addEventListener("click", (event) => {
      const answer = event.target.closest("[data-rstp-rf], [data-rstp-order-reset]");
      if (!answer) return;
      if (answer.matches("[data-rstp-order-reset]")) {
        rstp.dataset.orderStep = "0";
        rstp.querySelectorAll("[data-order-slot]").forEach((slot) => { slot.textContent = "vazio"; slot.closest("li").dataset.result = ""; });
        rstp.querySelector('[data-rstp-rf-feedback="proposal"]').textContent = "Sequência reiniciada. Comece pela Proposal enviada pela Designated.";
        return;
      }
      const kind = answer.dataset.rstpRf, value = answer.dataset.value, feedback = rstp.querySelector('[data-rstp-rf-feedback="' + kind + '"]');
      if (kind === "alternate") {
        const correct = value === "alternate";
        feedback.textContent = correct ? "Correto. Essa porta oferece outro enlace até a raiz; não é Backup, que alcança o mesmo segmento compartilhado." : "Essa é a porta Root do caminho principal. A alternativa segue de SW2 por SW3 até SW1.";
        answer.closest("article").dataset.result = correct ? "correct" : "incorrect";
      } else if (kind === "proposal") {
        const expected = ["proposal", "sync", "agreement"], labels = ["Proposal da Designated", "Vizinho sincroniza portas necessárias", "Agreement do vizinho"];
        const step = Number(rstp.dataset.orderStep || 0), correct = value === expected[step];
        if (correct) {
          rstp.querySelector('[data-order-slot="' + (step + 1) + '"]').textContent = labels[step];
          rstp.dataset.orderStep = String(step + 1);
          feedback.textContent = step === 2 ? "Correto: Proposal, sincronização das portas necessárias e Agreement. Essa negociação não é necessária em toda promoção de Alternate após falha." : "Correto. Agora escolha o próximo acontecimento da sequência.";
        } else feedback.textContent = step === 0 ? "A negociação começa com Proposal enviada pela porta Designated." : step === 1 ? "Antes do Agreement, o vizinho sincroniza as portas necessárias." : "A sequência já terminou; reinicie para praticar novamente.";
        answer.closest("article").dataset.result = correct ? "correct" : "incorrect";
      } else if (kind === "timeline") {
        const correct = value === "proposal";
        feedback.textContent = correct ? "Correto. O marco de recuperação rápida é compatível com uma alternativa preparada e negociação possível; os tempos do desenho são ilustrativos." : "Listening e Learning pertencem à transição clássica representada no marco posterior, não ao evento de negociação RSTP.";
        answer.closest("article").dataset.result = correct ? "correct" : "incorrect";
      } else if (kind === "path") {
        const step = Number(rstp.dataset.pathStep || 0), expected = ["sw2-sw3", "sw3-sw1"], label = ["SW2—SW3 selecionado. Agora conecte SW3 à raiz SW1.", "Correto. O percurso evita o enlace interrompido e chega à raiz."];
        if (value === expected[step]) {
          rstp.dataset.pathStep = String(step + 1);
          feedback.textContent = label[step];
        } else {
          rstp.dataset.pathStep = "0";
          feedback.textContent = value === "sw1-sw2" ? "Esse é justamente o enlace interrompido. Comece pela porta alternativa SW2—SW3." : "Esse enlace só completa o caminho; primeiro saia de SW2 pela alternativa SW2—SW3.";
        }
        answer.closest("article").dataset.result = value === "sw1-sw2" ? "incorrect" : "selected";
      } else if (kind === "state") {
        const descriptions = {
          discarding: "Correto. Discarding não encaminha dados de usuário. A porta ainda pode receber BPDUs.",
          forwarding: "Esse comportamento corresponde a Forwarding. Em RSTP, Discarding é que impede o encaminhamento de dados.",
          learning: "Esse comportamento corresponde a Learning. A porta aprende endereços MAC, mas ainda não encaminha dados."
        };
        feedback.textContent = descriptions[value] || "Selecione um comportamento.";
        answer.closest("article").dataset.result = value === "discarding" ? "correct" : "incorrect";
      }
    });
    let selectedTimelineEvent = "";
    rstp.querySelectorAll("[data-rstp-time-event]").forEach((button) => button.addEventListener("click", () => {
      selectedTimelineEvent = button.dataset.rstpTimeEvent;
      rstp.querySelectorAll("[data-rstp-time-event]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      rstp.querySelector('[data-rstp-rf-feedback="timeline"]').textContent = selectedTimelineEvent === "alternate"
        ? "A alternativa RSTP pode estar preparada; escolha o marco rápido compatível."
        : "Listening e Learning são transições clássicas; escolha o marco posterior do modelo.";
    }));
    rstp.querySelectorAll("[data-rstp-time-target]").forEach((button) => button.addEventListener("click", () => {
      const target = button.dataset.rstpTimeTarget, correct = (selectedTimelineEvent === "alternate" && target === "fast") || (selectedTimelineEvent === "classic" && target === "slow");
      rstp.querySelectorAll("[data-rstp-time-target]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      rstp.querySelector('[data-rstp-rf-feedback="timeline"]').textContent = correct
        ? "Associação coerente. Os tempos de 3 s e 30 s são marcos didáticos desta comparação, não garantias reais."
        : !selectedTimelineEvent ? "Escolha primeiro um acontecimento para associar." : selectedTimelineEvent === "alternate"
          ? "Uma Alternate preparada pode ser promovida em uma transição rápida quando as condições permitem; compare com o marco de 3 s ilustrativos."
          : "Listening e Learning pertencem à transição clássica mostrada no marco de 30 s ilustrativos.";
    }));
    rstp.querySelectorAll('.rstp-mini-topology [role="button"]').forEach((target) => target.addEventListener("keydown", (keyEvent) => {
      if (keyEvent.key === "Enter" || keyEvent.key === " ") { keyEvent.preventDefault(); target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
    }));
    if (reducedMotion) play.title = "Desativado pela preferência de movimento reduzido";
    renderRace();
  }
  // The four-stage MSTP story and the optional workbench share the same calculations.
  const mst = root.querySelector("[data-mstp-lab]");
  if (mst && window.NetStudyStpModel) {
    const demo = mst.querySelector("[data-mstp-demo]");
    const svg = mst.querySelector("[data-mstp-topology]");
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const baseSwitches = ["sw1", "sw2", "sw3"].map((id, index) => ({ id, name: id.toUpperCase(), mac: `00:00:00:00:00:0${index + 1}`, priority: 32768 }));
    const links = [
      { id: "sw1-sw2", a: { switchId: "sw1", portId: "Gi0/2" }, b: { switchId: "sw2", portId: "Gi0/1" }, cost: 4 },
      { id: "sw1-sw3", a: { switchId: "sw1", portId: "Gi0/3" }, b: { switchId: "sw3", portId: "Gi0/1" }, cost: 4 },
      { id: "sw2-sw3", a: { switchId: "sw2", portId: "Gi0/2" }, b: { switchId: "sw3", portId: "Gi0/2" }, cost: 4 },
    ];
    const endpointByLink = {
      "sw1-sw2": [{ switchId: "sw1", portId: "Gi0/2" }, { switchId: "sw2", portId: "Gi0/1" }],
      "sw1-sw3": [{ switchId: "sw1", portId: "Gi0/3" }, { switchId: "sw3", portId: "Gi0/1" }],
      "sw2-sw3": [{ switchId: "sw2", portId: "Gi0/2" }, { switchId: "sw3", portId: "Gi0/2" }],
    };
    const narratives = {
      1: { kicker: "ETAPA 1 · VLAN 10 → MSTI 1", title: "Uma árvore lógica sem ciclo", description: "A VLAN 10 usa a MSTI 1, cuja Root Bridge é SW1. Os dois caminhos a partir da raiz encaminham; SW2—SW3 fica bloqueado nesta instância, mas o cabo continua conectado.", activity: "PC-A envia pela árvore azul e PC-B recebe pela VLAN 10." },
      2: { kicker: "ETAPA 2 · VLAN 20 → MSTI 2", title: "Uma segunda árvore sobre os mesmos cabos", description: "Agora a VLAN 20 usa a MSTI 2, com SW3 como raiz. A infraestrutura física não muda; muda a decisão lógica. SW1—SW2 fica bloqueado nesta instância.", activity: "PC-C envia pela árvore laranja e PC-D recebe pela VLAN 20." },
      3: { kicker: "ETAPA 3 · DUAS INSTÂNCIAS ATIVAS", title: "Dois caminhos lógicos, uma infraestrutura", description: "SW1 é raiz da MSTI 1 e SW3 é raiz da MSTI 2. Cada árvore encaminha pelos seus enlaces Forwarding e exclui o caminho bloqueado; assim, os fluxos coexistem sem formar um ciclo ativo.", activity: "PC-A ↔ PC-B usa azul. PC-C ↔ PC-D usa laranja. Os estados são independentes por instância." },
      4: { kicker: "ETAPA 4 · FALHA E RECUPERAÇÃO", title: "Uma falha física, árvores recalculadas", description: "O cabo SW1—SW2 é interrompido. A MSTI 1 passa a usar a alternativa por SW3; a MSTI 2 mantém sua árvore. O enlace aparece desconectado em vermelho, diferente de uma porta Blocking que mantém o cabo conectado.", activity: "As duas VLANs continuam conectadas após o recálculo. Nenhum caminho encaminha em ciclo." },
    };
    let stage = 1, viewedInstance = "1", playing = false, timer = null, advanced = false;
    const getMaps = () => ({ 10: mst.querySelector('[data-mstp-map="10"]').value, 20: mst.querySelector('[data-mstp-map="20"]').value });
    const getFailure = () => advanced ? (mst.querySelector("[data-mstp-failure]").value || null) : (stage === 4 ? "sw1-sw2" : null);
    const getResults = (failure = getFailure()) => Object.fromEntries(["1", "2"].map((instance) => {
      const rootId = mst.querySelector(`[data-mstp-root="${instance}"]`).value;
      const switches = baseSwitches.map((sw) => ({ ...sw, priority: sw.id === rootId ? 0 : 32768 }));
      return [instance, window.NetStudyStpModel.calculate(switches, links, failure)];
    }));
    const displayLinks = (ids) => ids?.length ? ids.map((id) => id.toUpperCase().replaceAll("-", "—")).join(" · ") : "nenhum";
    const cityNodes = { sw1: [88, 120], sw2: [552, 120], sw3: [320, 64] };
    const cityPathFor = (result) => {
      const available = new Set(result?.forwardingLinkIds || []);
      const graph = Object.fromEntries(Object.keys(cityNodes).map((id) => [id, []]));
      links.filter((link) => available.has(link.id)).forEach((link) => {
        graph[link.a.switchId].push(link.b.switchId);
        graph[link.b.switchId].push(link.a.switchId);
      });
      const queue = [["sw1", ["sw1"]]], visited = new Set(["sw1"]);
      while (queue.length) {
        const [node, path] = queue.shift();
        if (node === "sw2") return path.map((id, index) => (index ? "L" : "M") + cityNodes[id].join(" ")).join("");
        for (const next of graph[node] || []) if (!visited.has(next)) { visited.add(next); queue.push([next, [...path, next]]); }
      }
      return "";
    };
    const activeInstances = () => advanced ? ["1", "2"] : (getMaps()[10] === getMaps()[20] ? ["1"] : stage === 1 ? ["1"] : stage === 2 ? [viewedInstance] : ["1", "2"]);
    const stopMotion = () => {
      playing = false;
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
      demo.classList.remove("is-playing");
      svg.pauseAnimations?.();
      mst.querySelector(".mstp-city-map")?.pauseAnimations?.();
      mst.querySelector("[data-mstp-play]").disabled = reducedMotion;
      mst.querySelector("[data-mstp-pause]").disabled = true;
    };
    const render = () => {
      const failure = getFailure(), maps = getMaps(), results = getResults(failure);
      const visible = activeInstances();
      const sharedInstances = maps[10] === maps[20];
      mst.querySelector("[data-mstp-context]").classList.toggle("is-shared", sharedInstances);
      const cityBlue = cityPathFor(results[maps[10]]);
      const cityOrange = sharedInstances ? cityBlue : cityPathFor(results[maps[20]]);
      mst.querySelector("#mstp-city-blue-route").setAttribute("d", cityBlue || "M88 120");
      mst.querySelector("#mstp-city-orange-route").setAttribute("d", cityOrange || "M88 120");
      mst.querySelector('[data-city-route="blue"]').setAttribute("d", cityBlue || "M88 120");
      mst.querySelector('[data-city-route="orange"]').setAttribute("d", cityOrange || "M88 120");
      mst.querySelector('[data-city-route="blue"]').classList.toggle("is-unavailable", !cityBlue);
      mst.querySelector('[data-city-route="orange"]').classList.toggle("is-unavailable", !cityOrange);
      mst.querySelector('[data-city-bus="blue"]').classList.toggle("is-unavailable", !cityBlue);
      mst.querySelector('[data-city-bus="orange"]').classList.toggle("is-unavailable", !cityOrange);
      mst.querySelector('[data-city-bus="orange"]').classList.toggle("is-shared-tree", sharedInstances);
      mst.querySelector("[data-mstp-map-summary]").textContent = `10 → MSTI ${maps[10]} · 20 → MSTI ${maps[20]}`;
      mst.querySelector("[data-mstp-demo-roots]").textContent = visible.map((instance) => `Raiz MSTI ${instance}: ${results[instance].rootId?.toUpperCase() || "sem raiz conectada"}`).join(" · ");
      const vlanFocus = stage === 1 ? ([10, 20].filter((vlan) => maps[vlan] === "1").join(" e ") || "nenhuma") : stage === 2 ? ([10, 20].filter((vlan) => maps[vlan] === viewedInstance).join(" e ") || "nenhuma") : "10 e 20";
      const treeDescription = visible.map((instance) => {
        const vlans = [10, 20].filter((vlan) => maps[vlan] === instance).join(", ") || "sem VLANs mapeadas";
        return `MSTI ${instance} · VLAN ${vlans} · raiz ${results[instance].rootId?.toUpperCase() || "indisponível"} · Forwarding ${displayLinks(results[instance].forwardingLinkIds)} · Blocking ${displayLinks(results[instance].blockedLinkIds)}`;
      }).join(". ");
      mst.querySelector("[data-mstp-demo-result]").textContent = `${stage === 4 ? "Após a falha: " : `Tráfego da VLAN ${vlanFocus}: `}${treeDescription}.`;
      mst.querySelectorAll("[data-mstp-instance-root]").forEach((el) => { el.textContent = results[el.dataset.mstpInstanceRoot].rootId?.toUpperCase() || "sem raiz conectada"; });
      mst.querySelectorAll("[data-mstp-forwarding]").forEach((el) => { el.textContent = displayLinks(results[el.dataset.mstpForwarding].forwardingLinkIds); });
      mst.querySelectorAll("[data-mstp-blocked]").forEach((el) => { el.textContent = displayLinks(results[el.dataset.mstpBlocked].blockedLinkIds); });
      mst.querySelectorAll("[data-mstp-vlans]").forEach((el) => { el.textContent = [10, 20].filter((vlan) => maps[vlan] === el.dataset.mstpVlans).join(", ") || "nenhuma"; });
      mst.querySelectorAll("[data-mst-instance-path]").forEach((line) => {
        const instance = line.dataset.mstInstancePath, id = line.dataset.mstLink, result = results[instance];
        line.classList.toggle("msti-forwarding", result.forwardingLinkIds?.includes(id));
        line.classList.toggle("msti-blocked", result.blockedLinkIds?.includes(id));
        line.classList.toggle("msti-disconnected", id === failure);
        line.classList.toggle("msti-hidden", !visible.includes(instance));
      });
      mst.querySelectorAll("[data-mstp-port]").forEach((port) => {
        const [a, b] = endpointByLink[port.dataset.mstpPort];
        const endpoint = [a, b].find((entry) => entry.switchId === port.dataset.mstpSwitch);
        const state = results[port.dataset.mstpInstance].ports[endpoint.switchId][endpoint.portId]?.state.toLowerCase().replaceAll(" ", "-") || "disabled";
        port.setAttribute("class", `mstp-port ${state}${failure === port.dataset.mstpPort ? " disconnected" : ""}${visible.includes(port.dataset.mstpInstance) ? "" : " msti-hidden"}`);
      });
      mst.querySelectorAll("[data-mstp-frame]").forEach((frame) => {
        const vlan = frame.dataset.mstpFrame === "1" ? 10 : 20;
        const instance = maps[vlan];
        const active = stage === 3 || stage === 4 ? visible.includes(instance) : stage === 1 ? vlan === 10 && visible.includes(instance) : vlan === 20 && visible.includes(instance);
        frame.classList.toggle("visible", active);
      });
      mst.querySelectorAll("[data-mst-switch]").forEach((node) => {
        const id = node.dataset.mstSwitch;
        const roots = visible.filter((instance) => results[instance].rootId === id);
        node.classList.toggle("is-root", roots.length > 0);
        const badge = node.querySelector("[data-mstp-root-badge]");
        badge.textContent = roots.length ? `ROOT · MSTI ${roots.join(" + ")}` : "Bridge";
      });
      mst.querySelectorAll("[data-mstp-bubble]").forEach((bubble) => {
        const id = bubble.dataset.mstpBubble;
        const bubbleInstance = id === "sw1" ? "1" : "2";
        const show = stage === 3 || stage === 4 ? visible.includes(bubbleInstance) : (stage === 1 && id === "sw1") || (stage === 2 && id === "sw3" && !sharedInstances);
        bubble.classList.toggle("visible", show);
        const phrase = stage === 4 ? (id === "sw1" ? "Recalculei a árvore da instância compartilhada." : "Minha árvore 2 continua ativa.") : id === "sw1" ? "Para a instância 1, minha raiz é SW1." : "Para a instância 2, minha raiz é SW3.";
        bubble.querySelector("text").textContent = phrase;
      });
      mst.querySelectorAll("[data-mstp-pc]").forEach((pc) => {
        const isActive = stage === 3 || stage === 4 || (stage === 1 && pc.dataset.vlan === "10") || (stage === 2 && maps[pc.dataset.vlan] === viewedInstance);
        pc.classList.toggle("active", isActive);
        const status = pc.querySelector("[data-mstp-pc-state]");
        status.textContent = !isActive ? `aguarda VLAN ${pc.dataset.vlan}` : stage === 1 || stage === 2 ? (pc.dataset.vlan === (stage === 1 ? "10" : "20") ? "envia / recebe" : "") : stage === 4 ? "comunicação retomada" : "tráfego ativo";
      });
      const cut = mst.querySelector("[data-mstp-cut]");
      cut.classList.toggle("visible", Boolean(failure));
      cut.dataset.linkFailed = failure || "";
      const stageInfo = narratives[stage];
      demo.dataset.stage = String(stage);
      mst.querySelector("[data-mstp-stage-kicker]").textContent = advanced ? "EXPERIMENTE VOCÊ MESMO · CONFIGURAÇÃO ATUAL" : sharedInstances && stage === 2 ? "ETAPA 2 · VLAN 20 → MSTI 1" : stageInfo.kicker;
      mst.querySelector("[data-mstp-stage-title]").textContent = advanced ? "Observe como a árvore responde" : sharedInstances && stage === 2 ? "Outra VLAN, as mesmas decisões" : sharedInstances && stage === 3 ? "Dois tráfegos, uma árvore compartilhada" : stageInfo.title;
      const viewDescription = sharedInstances && stage === 2
        ? "A VLAN 20 também usa a MSTI 1. A cor laranja representa seus frames, mas as decisões de árvore são as mesmas da VLAN 10; os tráfegos continuam separados por VLAN."
        : sharedInstances && stage >= 3
          ? "As duas VLANs usam a mesma instância e árvore. Os frames continuam pertencendo a VLANs distintas, embora sigam as mesmas decisões de Spanning Tree."
          : stage === 2 && viewedInstance === "1"
            ? "A VLAN 10 segue na MSTI 1, cuja raiz é SW1. Compare com a MSTI 2: ela usa SW3 como raiz e pode bloquear outra porta, embora os cabos sejam os mesmos."
            : stageInfo.description;
      mst.querySelector("[data-mstp-stage-description]").textContent = advanced ? "Os estados, as raízes e os enlaces destacados são recalculados pelo modelo STP existente; nenhuma regra de encaminhamento é criada pelo desenho." : viewDescription;
      mst.querySelector("[data-mstp-activity]").textContent = advanced ? (failure ? `Enlace ${failure.toUpperCase().replaceAll("-", "—")} desconectado; as instâncias foram recalculadas.` : "Altere uma opção para recalcular e observar as árvores nesta topologia.") : sharedInstances && stage === 2 ? "PC-C e PC-D trocam frames da VLAN 20 pelas mesmas decisões de árvore, sem misturar o tráfego com a VLAN 10." : sharedInstances && stage >= 3 ? "Os frames das VLANs 10 e 20 coexistem sobre a mesma árvore lógica; cada frame permanece associado à sua VLAN." : stageInfo.activity;
      mst.querySelector("[data-mstp-conclusion]").hidden = !(!advanced && stage === 4);
      mst.querySelector("[data-mstp-conclusion] strong").textContent = sharedInstances ? "VLANs distintas podem compartilhar uma árvore lógica, sem misturar o tráfego." : "Mesma infraestrutura física, diferentes árvores lógicas, redundância sem loops.";
      mst.querySelector("[data-mstp-prev]").disabled = advanced || stage <= 1 || playing;
      mst.querySelector("[data-mstp-next]").disabled = advanced || stage >= 4 || playing;
      mst.querySelector("[data-mstp-play]").disabled = reducedMotion || advanced || stage >= 4 || playing;
      mst.querySelector("[data-mstp-pause]").disabled = !playing;
      mst.querySelector("[data-mstp-instance-switch]").hidden = advanced || stage !== 2 || sharedInstances;
      mst.querySelectorAll("[data-mstp-view]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.mstpView === viewedInstance)));
      mst.querySelectorAll("[data-mstp-stage-marker]").forEach((marker) => {
        marker.toggleAttribute("aria-current", Number(marker.dataset.mstpStageMarker) === stage);
        marker.classList.toggle("passed", Number(marker.dataset.mstpStageMarker) < stage);
      });
      mst.querySelectorAll("[data-mstp-scenario]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.mstpScenario === (maps[10] === maps[20] ? "shared" : "separate"))));
      const motionOne = mst.querySelector('[data-mstp-motion="1"]'), motionTwo = mst.querySelector('[data-mstp-motion="2"]');
      motionOne.setAttribute("dur", `${3.6 / Number(mst.querySelector("[data-mstp-speed]").value)}s`);
      motionTwo.setAttribute("dur", `${3.2 / Number(mst.querySelector("[data-mstp-speed]").value)}s`);
      const viaBottom = failure === "sw1-sw2";
      mst.querySelector("#mstp-route-one").setAttribute("d", viaBottom ? "M153 131L215 186L308 270L440 370L499 415L560 370L692 270L785 186L847 131" : "M153 131L215 186L370 198L500 214L630 198L785 186L847 131");
      mst.querySelector("#mstp-route-two").setAttribute("d", sharedInstances ? mst.querySelector("#mstp-route-one").getAttribute("d") : viaBottom ? "M153 427L215 248L308 270L440 370L499 415L560 370L692 270L785 248L847 427" : "M153 427L215 248L308 270L440 370L499 415L560 370L692 270L785 248L847 427");
      mst.querySelector("[data-mstp-map-summary]").textContent = `10 → MSTI ${maps[10]} · 20 → MSTI ${maps[20]}`;
      const feedback = mst.querySelector("[data-mstp-feedback]");
      feedback.textContent = failure ? `Falha física em ${failure.toUpperCase().replaceAll("-", "—")}; o modelo recalculou cada instância pela topologia conectada. A representação não simula interoperabilidade entre fabricantes.` : "Árvores calculadas separadamente pelo modelo STP. VLANs podem compartilhar uma MSTI; uma instância não é obrigatória para cada VLAN.";
    };
    const setStage = (nextStage) => {
      stopMotion();
      advanced = false;
      stage = Math.max(1, Math.min(4, nextStage));
      if (stage === 4) mst.querySelector("[data-mstp-failure]").value = "sw1-sw2";
      else mst.querySelector("[data-mstp-failure]").value = "";
      viewedInstance = stage === 2 ? getMaps()[20] : "1";
      render();
    };
    mst.querySelectorAll("[data-mstp-scenario]").forEach((button) => button.addEventListener("click", () => {
      const shared = button.dataset.mstpScenario === "shared";
      mst.querySelector('[data-mstp-map="10"]').value = "1";
      mst.querySelector('[data-mstp-map="20"]').value = shared ? "1" : "2";
      mst.querySelector('[data-mstp-root="1"]').value = "sw1";
      mst.querySelector('[data-mstp-root="2"]').value = "sw3";
      advanced = false;
      setStage(1);
      mst.querySelector("[data-mstp-scenario-feedback]").textContent = shared
        ? "VLAN 10 e VLAN 20 continuam separadas, mas compartilham a MSTI 1 e as decisões da mesma árvore."
        : "VLAN 10 usa a MSTI 1 com raiz SW1; VLAN 20 usa a MSTI 2 com raiz SW3. O modelo calcula árvores que podem diferir sobre os mesmos cabos.";
    }));
    const startMotion = () => {
      if (reducedMotion || advanced || stage >= 4 || playing) return;
      playing = true;
      svg.unpauseAnimations?.();
      mst.querySelector(".mstp-city-map")?.unpauseAnimations?.();
      mst.querySelectorAll("[data-mstp-frame] animateMotion").forEach((motion) => motion.beginElement?.());
      mst.querySelectorAll("[data-city-motion]").forEach((motion) => motion.beginElement?.());
      demo.classList.add("is-playing");
      render();
      const speed = Number(mst.querySelector("[data-mstp-speed]").value);
      const advance = () => {
        if (stage >= 4) { stopMotion(); render(); return; }
        stage += 1;
        if (stage === 2) viewedInstance = "2";
        render();
        if (stage >= 4) { stopMotion(); render(); }
        else timer = window.setTimeout(advance, Math.round(7000 / speed));
      };
      timer = window.setTimeout(advance, Math.round(7000 / speed));
    };
    mst.querySelector("[data-mstp-prev]").addEventListener("click", () => setStage(stage - 1));
    mst.querySelector("[data-mstp-next]").addEventListener("click", () => setStage(stage + 1));
    mst.querySelector("[data-mstp-play]").addEventListener("click", startMotion);
    mst.querySelector("[data-mstp-pause]").addEventListener("click", () => { stopMotion(); render(); });
    mst.querySelector("[data-mstp-demo-reset]").addEventListener("click", () => {
      mst.querySelector('[data-mstp-map="10"]').value = "1"; mst.querySelector('[data-mstp-map="20"]').value = "2";
      mst.querySelector('[data-mstp-root="1"]').value = "sw1"; mst.querySelector('[data-mstp-root="2"]').value = "sw3";
      mst.querySelector("[data-mstp-failure]").value = ""; advanced = false; setStage(1);
    });
    mst.querySelectorAll("[data-mstp-view]").forEach((button) => button.addEventListener("click", () => { viewedInstance = button.dataset.mstpView; render(); }));
    mst.querySelector("[data-mstp-speed]").addEventListener("change", render);
    mst.querySelectorAll(".mstp-controls select").forEach((select) => select.addEventListener("change", () => { advanced = true; stopMotion(); render(); }));
    mst.querySelector("[data-mstp-reset]").addEventListener("click", () => {
      mst.querySelector('[data-mstp-map="10"]').value = "1"; mst.querySelector('[data-mstp-map="20"]').value = "2";
      mst.querySelector('[data-mstp-root="1"]').value = "sw1"; mst.querySelector('[data-mstp-root="2"]').value = "sw3";
      mst.querySelector("[data-mstp-failure]").value = ""; advanced = false; setStage(1);
    });
    mst.querySelector("[data-mstp-advanced]").addEventListener("toggle", (event) => { if (event.target.open) { advanced = true; stopMotion(); render(); } });
    mst.querySelector("[data-mstp-map-check]").addEventListener("click", () => {
      const exerciseMap = Object.fromEntries(["10", "20", "30"].map((vlan) => [vlan, mst.querySelector('[data-mstp-rapid-map="' + vlan + '"]').value]));
      const correct = exerciseMap[10] === "1" && exerciseMap[30] === "1" && exerciseMap[20] === "2";
      mst.querySelector('[data-mstp-rf-feedback="sharing"]').textContent = correct
        ? "Correto. VLAN 10 e VLAN 30 compartilham as decisões da MSTI 1; VLAN 20 usa a MSTI 2. As VLANs continuam separadas."
        : "Para este exemplo, associe VLAN 10 e VLAN 30 à MSTI 1 e VLAN 20 à MSTI 2. Um grupo pode compartilhar instância sem misturar tráfego.";
    });
    mst.querySelectorAll("[data-mstp-vlan-choice]").forEach((button) => button.addEventListener("click", () => {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
    }));
    mst.querySelector("[data-mstp-vlan-check]").addEventListener("click", () => {
      const chosen = [...mst.querySelectorAll('[data-mstp-vlan-choice][aria-pressed="true"]')].map((button) => button.dataset.mstpVlanChoice).sort();
      const expected = [10, 20].filter((vlan) => getMaps()[vlan] === "1").map(String).sort();
      mst.querySelector('[data-mstp-rf-feedback="one-per-vlan"]').textContent = chosen.join(",") === expected.join(",")
        ? "Correto. As VLANs selecionadas compartilham a mesma árvore lógica; o tráfego das VLANs continua separado."
        : "Observe o mapeamento de demonstração: marque as VLANs que apontam para MSTI 1. Compartilhar árvore não mistura os quadros.";
    });
    mst.querySelectorAll("[data-mstp-predict-instance]").forEach((button) => button.addEventListener("click", () => {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
    }));
    mst.querySelector("[data-mstp-failure-check]").addEventListener("click", () => {
      const before = getResults(), after = getResults("sw1-sw2");
      const changedInstances = ["1", "2"].filter((id) => {
        const oldLinks = [...(before[id].forwardingLinkIds || [])].sort().join(",");
        const newLinks = [...(after[id].forwardingLinkIds || [])].sort().join(",");
        return oldLinks !== newLinks || before[id].rootId !== after[id].rootId;
      });
      const prediction = [...mst.querySelectorAll('[data-mstp-predict-instance][aria-pressed="true"]')].map((button) => button.dataset.mstpPredictInstance).sort();
      setStage(4);
      mst.querySelector('[data-mstp-rf-feedback="failure"]').textContent = prediction.join(",") === changedInstances.sort().join(",")
        ? "Previsão confirmada pelo modelo. A topologia mostra as portas e os caminhos recalculados para a(s) MSTI " + changedInstances.join(" e MSTI ") + "."
        : "A falha foi aplicada e calculada. Instância(s) com mudança observável: " + (changedInstances.length ? "MSTI " + changedInstances.join(" e MSTI ") : "nenhuma") + ". Compare o resultado com sua previsão.";
    });
    mst.querySelectorAll("[data-mst-instance-path]").forEach((path) => {
      path.setAttribute("tabindex", "0");
      path.setAttribute("role", "button");
      path.setAttribute("aria-label", "Selecionar enlace " + path.dataset.mstLink.toUpperCase().replaceAll("-", " a ") + " na MSTI " + path.dataset.mstInstancePath);
      const chooseLink = () => {
        const instance = path.dataset.mstInstancePath, link = path.dataset.mstLink, result = getResults()[instance];
        mst.querySelector("#mstp-rapid-instance").value = instance;
        mst.querySelectorAll("[data-mst-instance-path]").forEach((candidate) => candidate.classList.toggle("rapid-selected", candidate === path));
        mst.querySelector('[data-mstp-rf-feedback="link"]').textContent = result.forwardingLinkIds?.includes(link)
          ? "Enlace selecionado na topologia: " + link.toUpperCase().replaceAll("-", "—") + " está Forwarding na MSTI " + instance + "."
          : "Enlace selecionado: " + link.toUpperCase().replaceAll("-", "—") + " não encaminha na MSTI " + instance + "; observe seu estado calculado.";
      };
      path.addEventListener("click", chooseLink);
      path.addEventListener("keydown", (keyEvent) => { if (keyEvent.key === "Enter" || keyEvent.key === " ") { keyEvent.preventDefault(); chooseLink(); } });
    });
    if (reducedMotion) mst.querySelector("[data-mstp-play]").setAttribute("aria-label", "Reprodução desativada pela preferência de movimento reduzido; avance manualmente pelas etapas");
    render();
  }

  // Protection stories advance only after an explicit learner action.
    const protection = root.querySelector("[data-st-protection]");
  if (protection) {
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const stories = {
      edge: { max: 3, labels: ["Ligar PC", "Estabelecer o enlace", "Comparar a comunicação", "Reiniciar história"], text: ["O computador inicia; as duas interfaces ainda estão negociando.", "O enlace físico está ativo. A porta comum segue as transições tradicionais; Edge/PortFast permite entrada rápida para o host.", "O PC com porta Edge começa a comunicar antes no modelo. STP continua ativo; não use Edge indiscriminadamente em enlace entre switches.", "Comparação concluída. Reinicie para acompanhar as duas cenas de novo."] },
      bpdu: { max: 3, labels: ["Conectar switch", "Enviar BPDU", "Observar a reação", "Reiniciar história"], text: ["A porta foi planejada para um computador.", "SW2 foi conectado à porta destinada a host; o enlace está UP.", "A BPDU chega à Gi0/1. Ela informa a presença de um switch; não é uma mensagem maliciosa por si só.", "Sem BPDU Guard, a mensagem pode participar do STP e alterar a topologia, sem tornar loop inevitável. Com proteção, a porta entra em err-disabled nesta representação Cisco."] },
      root: { max: 3, labels: ["Conectar SW4", "Receber BPDU superior", "Remover a BPDU superior e observar a recuperação", "Reiniciar história"], text: ["SW3 — Datacenter, prioridade 4096 — é a raiz planejada.", "SW4 conectado anuncia prioridade 0, Bridge ID inferior ao de SW3.", "Sem Root Guard, a eleição pode migrar para SW4. Com Root Guard, a porta designada protegida entra em root-inconsistent e SW3 continua raiz pelo segmento protegido.", "A condição superior cessou. Sem proteção, SW3 volta a ser raiz; com Root Guard, a porta sai de root-inconsistent e a comunicação pode voltar."] },
      loop: { max: 3, labels: ["Interromper recepção de BPDUs", "Observar o efeito", "Restaurar BPDUs e observar a recuperação", "Reiniciar história"], text: ["A topologia triangular está estável; a porta redundante recebe BPDUs e o cabo está conectado.", "A recepção de BPDUs para, mas o cabo continua fisicamente conectado. A ausência de mensagens não prova que o caminho está livre.", "Sem Loop Guard, uma transição indevida pode criar ciclo nesta topologia compatível. Com a proteção, a porta permanece em loop-inconsistent.", "BPDUs válidas voltaram. A porta sai de loop-inconsistent e a topologia volta ao estado estável; o cabo nunca foi removido."] },
    };
    const updateStory = (story, key, stage, config) => {
      story.dataset.stage = String(stage);
      story.querySelector("[data-protection-feedback]").textContent = config.text[stage];
      const trigger = story.querySelector("[data-protection-trigger]");
      trigger.textContent = config.labels[stage];
      trigger.disabled = false;
      story.querySelectorAll("[data-guard-scene]").forEach((scene) => {
        scene.dataset.stage = String(stage);
        const result = scene.querySelector("[data-scene-result]");
        const protectedSide = scene.dataset.side === "with";
        if (key === "bpdu") result.textContent = stage < 1 ? "Host planejado; aguarda conexão." : stage === 1 ? "Switch conectado · cabo UP." : stage === 2 ? "BPDU chegou à porta de borda." : protectedSide ? "porta desativada · err-disabled" : "BPDU pode participar da árvore; alteração é possível, não inevitável.";
        if (key === "root") {
          result.textContent = stage < 1 ? "SW3 · Datacenter continua como raiz." : stage === 1 ? "SW4 conectado; comparação de Bridge ID pendente." : stage === 2 && protectedSide ? "SW3 permanece raiz · porta root-inconsistent." : stage === 2 ? "SW4 vence a comparação · raiz migrada neste modelo." : stage >= 3 && protectedSide ? "BPDU superior cessou · porta recuperada · SW3 continua raiz." : "BPDU superior cessou · SW3 voltou a ser raiz neste modelo.";
          scene.querySelectorAll("[data-root-node]").forEach((node) => {
            const rootId = !protectedSide && stage === 2 ? "sw4" : "sw3";
            node.classList.toggle("is-root", node.dataset.rootNode === rootId);
            node.classList.toggle("is-superior-candidate", node.dataset.rootNode === "sw4" && stage === 2);
          });
        }
        if (key === "loop") {
          result.textContent = stage === 0 ? "BPDUs recebidas · cabo UP · porta bloqueada." : stage === 1 ? "BPDUs ausentes · cabo ainda UP." : stage === 2 && protectedSide ? "bloqueio mantido · loop-inconsistent." : stage === 2 ? "pode encaminhar sem a informação esperada; ciclo é possível, não inevitável." : protectedSide ? "BPDUs válidas voltaram · porta recuperada · cabo UP." : "BPDUs válidas voltaram · STP mantém a topologia estável.";
          const portState = scene.querySelector("[data-loop-port-state]");
          if (portState) portState.textContent = stage === 0 ? "Blocking · cabo UP" : stage === 1 ? "aguarda BPDUs · cabo UP" : stage === 2 && protectedSide ? "loop-inconsistent · cabo UP" : stage === 2 ? "Forwarding possível · cabo UP" : "Blocking · BPDUs recuperadas";
        }
        scene.classList.toggle("is-revealed", stage > 0);
        scene.classList.toggle("is-protected", protectedSide && (key === "root" ? stage >= 2 : key === "loop" ? stage === 2 : stage >= config.max));
        scene.classList.toggle("is-risk", !protectedSide && (key === "root" || key === "loop" ? stage === 2 : stage >= config.max));
        if (key === "bpdu") {
          const motion = scene.querySelector(".bpdu-ticket animateMotion");
          if (stage === 2 && !reducedMotion) { scene.querySelector("svg").unpauseAnimations?.(); motion?.beginElement?.(); }
          else scene.querySelector("svg").pauseAnimations?.();
        }
        if (key === "root") {
          const motion = scene.querySelector(".bpdu-pulse animateMotion");
          if (stage >= 2 && !reducedMotion) { scene.querySelector("svg").unpauseAnimations?.(); motion?.beginElement?.(); }
          else scene.querySelector("svg").pauseAnimations?.();
        }
        if (key === "loop") {
          const frame = scene.querySelector("[data-loop-frame-motion]");
          if (stage === 2 && !reducedMotion && !protectedSide) { scene.querySelector("svg").unpauseAnimations?.(); frame?.beginElement?.(); }
          else scene.querySelector("svg").pauseAnimations?.();
          const bpdu = scene.querySelector("[data-loop-bpdu-motion]");
          if ((stage === 0 || stage === 3) && !reducedMotion) { scene.querySelector("svg").unpauseAnimations?.(); bpdu?.beginElement?.(); }
          else if (stage !== 0 && stage !== 3) scene.querySelector("svg").pauseAnimations?.();
        }
      });
      if (key === "edge") {
        story.querySelectorAll("[data-edge-scene]").forEach((scene) => {
          scene.dataset.stage = String(stage);
          scene.classList.toggle("is-revealed", stage > 0);
          scene.querySelector("[data-edge-result]").textContent = stage === 0 ? "PC-A está iniciando." : stage === 1 ? "Interfaces negociam o enlace físico." : stage === 2 ? (scene.dataset.edgeScene === "ordinary" ? "Listening / Learning · a aplicação ainda aguarda." : "Forwarding · PC-A já pode comunicar.") : (scene.dataset.edgeScene === "ordinary" ? "Após as transições clássicas, a porta alcança Forwarding." : "A comunicação continua; o STP não foi desativado.");
        });
      }
    };
    protection.querySelectorAll("[data-protection-trigger]").forEach((button) => button.addEventListener("click", () => {
      const story = button.closest("[data-protection-story]"), key = story.dataset.protectionStory, config = stories[key];
      let stage = Number(story.dataset.stage || 0);
      stage = stage >= config.max ? 0 : stage + 1;
      updateStory(story, key, stage, config);
    }));
    protection.querySelectorAll("[data-protection-story]").forEach((story) => {
      const key = story.dataset.protectionStory;
      updateStory(story, key, 0, stories[key]);
    });
    let selectedTool = "";
    protection.querySelectorAll("[data-tool]").forEach((button) => button.addEventListener("click", () => {
      selectedTool = button.dataset.tool;
      protection.querySelectorAll("[data-tool]").forEach((tool) => tool.setAttribute("aria-pressed", String(tool === button)));
      protection.querySelector("[data-tool-selection]").textContent = selectedTool + " selecionado. Agora aplique-o a um chamado.";
    }));
    protection.querySelectorAll("[data-ticket-apply]").forEach((button) => button.addEventListener("click", () => {
      const ticket = button.closest("[data-ticket]"), key = ticket.dataset.ticket, correctTool = key, story = protection.querySelector('[data-protection-story="' + key + '"]'), config = stories[key];
      if (!selectedTool) { ticket.querySelector("[data-ticket-feedback]").textContent = "Selecione primeiro uma ferramenta na caixa compartilhada."; return; }
      const isCorrect = selectedTool === correctTool;
      updateStory(story, key, key === "root" || key === "loop" ? 2 : config.max, config);
      const explanations = {
        edge: "Edge/PortFast reduz a espera para um host. STP permanece ativo e BPDU Guard trata a BPDU inesperada.",
        bpdu: "BPDU Guard reage a BPDU recebida numa borda protegida; nesta representação Cisco, a porta fica err-disabled.",
        root: "Root Guard protege a raiz planejada quando chega uma BPDU superior na porta designada protegida.",
        loop: "Loop Guard reage à ausência das BPDUs esperadas e mantém a porta sem encaminhar enquanto persiste a condição."
      };
      ticket.dataset.result = isCorrect ? "correct" : "incorrect";
      ticket.querySelector("[data-ticket-feedback]").textContent = isCorrect
        ? "Correto. " + explanations[key]
        : selectedTool + " não trata a evidência principal deste chamado. A ferramenta adequada é " + correctTool + ". " + explanations[key];
    }));
  }

  const mapDetails = {
    stp: "STP organiza os caminhos redundantes em uma árvore lógica sem ciclos ativos.",
    rstp: "RSTP pode acelerar a recuperação usando papéis de porta e transições compatíveis.",
    mstp: "MSTP mapeia grupos de VLANs a instâncias com árvores próprias.",
    edge: "Edge/PortFast reduz a espera inicial em portas voltadas a dispositivos finais.",
    bpdu: "BPDU Guard reage quando uma BPDU inesperada chega a uma porta protegida.",
    root: "Root Guard protege o segmento contra uma informação superior de raiz.",
    loop: "Loop Guard impede transições indevidas quando BPDUs esperadas deixam de chegar."
  };
  root.querySelectorAll("[data-st-map]").forEach((button) => button.addEventListener("click", () => {
    root.querySelectorAll("[data-st-map]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    root.querySelector("[data-st-map-detail]").textContent = mapDetails[button.dataset.stMap];
  }));

  const checkpoint = root.querySelector("[data-st-checkpoint]");
  const data = document.getElementById("spanning-tree-questions");
  if (!checkpoint || !data) return;
  const questions = JSON.parse(data.textContent);
  const storageKey = "netstudy:spanning-tree-checkpoint:v3";
  const legacyStorageKey = "netstudy:spanning-tree-checkpoint:v2";
  let index = 0, answered = false, completed = false;
  let responses = [], missedConcepts = [], incorrectAttempts = [];
  const feedback = checkpoint.querySelector("[data-feedback]");
  const task = checkpoint.querySelector("[data-options]");
  const verifyButton = checkpoint.querySelector("[data-verify]");
  const nextButton = checkpoint.querySelector("[data-next]");
  const status = checkpoint.querySelector("[data-save-status]");
  const checkpointModel = window.NetStudySpanningTreeCheckpoint;
  const isCorrect = (question, response) => checkpointModel?.matches(question, response) === true;
  const saveProgress = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ index, completed, responses, missedConcepts, incorrectAttempts }));
      status.textContent = "Progresso salvo neste navegador.";
    } catch (_) {
      status.textContent = "Armazenamento indisponível; o progresso segue ativo enquanto esta página permanecer aberta.";
    }
  };
  try {
    let saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (!saved) {
      const legacy = JSON.parse(localStorage.getItem(legacyStorageKey) || "null");
      if (legacy && typeof legacy === "object") {
        const migrated = checkpointModel?.migrateLegacy(legacy, questions);
        saved = { index: migrated?.index ?? 0, completed: false, responses: [], missedConcepts: migrated?.missedConcepts ?? [], incorrectAttempts: [] };
        status.textContent = migrated?.legacyCompleted ? "O progresso antigo foi recuperado, mas a conclusão não tinha respostas verificáveis. Retome pela primeira situação pendente." : "Progresso anterior recuperado; situações sem uma resposta verificável precisam ser refeitas.";
      }
    }
    if (saved && typeof saved === "object") {
      const restored = checkpointModel?.restore(saved, questions);
      if (restored) {
        index = restored.index; missedConcepts = restored.missedConcepts;
        responses = restored.responses; incorrectAttempts = restored.incorrectAttempts; completed = restored.completed;
      }
      if (!completed && saved.completed === true) status.textContent = "A conclusão salva não continha respostas verificáveis; retome pela primeira situação pendente.";
    }
  } catch (_) {
    status.textContent = "O progresso salvo não pôde ser lido. Você pode continuar uma nova tentativa nesta página.";
  }
  const create = (tag, className, text) => { const element = document.createElement(tag); if (className) element.className = className; if (text !== undefined) element.textContent = text; return element; };
  const renderSelectRows = (question) => {
    const group = create("div", "st-match-grid");
    question.rows.forEach((row) => {
      const label = create("label", "st-match-row"); label.append(create("span", "", row.label));
      const select = document.createElement("select"); select.dataset.match = row.id; select.setAttribute("aria-label", row.label);
      const placeholder = create("option", "", "Escolha a associação"); placeholder.value = ""; select.append(placeholder);
      question.choices.forEach((choice) => { const option = create("option", "", choice); option.value = choice; select.append(option); });
      label.append(select); group.append(label);
    });
    task.append(group);
  };
  const renderChoice = (question) => {
    if (question.kind === "path-choice") {
      const figure = create("div", "st-checkpoint-path-topology");
      const svgNS = "http://www.w3.org/2000/svg", svg = document.createElementNS(svgNS, "svg");
      if (question.topology) {
        const topology = question.topology;
        figure.classList.add("is-rstp-failure-topology");
        svg.setAttribute("viewBox", "0 0 480 245"); svg.setAttribute("role", "group"); svg.setAttribute("aria-label", "Topologia RSTP: SW1 é a raiz, a ligação direta de SW2 falhou e a alternativa passa por SW3");
        topology.links.forEach((link) => {
          const from = topology.nodes.find((node) => node.id === link.from), to = topology.nodes.find((node) => node.id === link.to);
          const line = document.createElementNS(svgNS, "line");
          line.setAttribute("class", `st-checkpoint-physical-link ${link.state === "failed" ? "is-failed" : "is-up"}`);
          line.setAttribute("x1", from.x); line.setAttribute("y1", from.y); line.setAttribute("x2", to.x); line.setAttribute("y2", to.y); svg.append(line);
          const label = document.createElementNS(svgNS, "text"); label.setAttribute("class", "st-checkpoint-link-label");
          const offset = link.id === "sw1-sw2" ? [-5, -18] : link.id === "sw1-sw3" ? [-26, -4] : [0, 16];
          label.setAttribute("x", (from.x + to.x) / 2 + offset[0]); label.setAttribute("y", (from.y + to.y) / 2 + offset[1]);
          const compactPorts = link.ports.replace(/^SW\d+\s+/, "").replace(/\s+SW\d+\s+/, " ");
          label.textContent = link.visualPorts || (link.state === "failed" ? `${compactPorts} · DOWN` : link.ports); svg.append(label);
        });
        topology.routes.forEach((route) => {
          const group = document.createElementNS(svgNS, "g"); group.setAttribute("class", `st-checkpoint-route ${route.state === "failed" ? "route-a is-failed" : "route-b is-available"}`);
          group.setAttribute("role", "button"); group.setAttribute("tabindex", "0"); group.dataset.answer = route.value; group.setAttribute("aria-pressed", "false"); group.setAttribute("aria-label", route.label);
          const path = document.createElementNS(svgNS, "path"); path.setAttribute("d", route.path); group.append(path);
          if (route.state !== "failed" && route.visualLabel !== false) { const label = document.createElementNS(svgNS, "text"); label.setAttribute("x", route.x); label.setAttribute("y", route.y); label.textContent = route.visualLabel || route.label; group.append(label); }
          const title = document.createElementNS(svgNS, "title"); title.textContent = route.label; group.append(title); svg.append(group);
        });
        topology.nodes.forEach((item) => {
          const node = document.createElementNS(svgNS, "g"); node.setAttribute("class", `st-checkpoint-route-node ${item.id === "SW1" ? "is-root" : ""}`);
          const rect = document.createElementNS(svgNS, "rect"); rect.setAttribute("x", item.x - 36); rect.setAttribute("y", item.y - 18); rect.setAttribute("width", "72"); rect.setAttribute("height", "36"); rect.setAttribute("rx", "9");
          const text = document.createElementNS(svgNS, "text"); text.setAttribute("x", item.x); text.setAttribute("y", item.y + 4); text.textContent = item.label; node.append(rect, text); svg.append(node);
        });
      } else {
        svg.setAttribute("viewBox", "0 0 420 220"); svg.setAttribute("role", "group"); svg.setAttribute("aria-label", "Topologia com duas rotas possíveis até a raiz");
        [["M210 176 105 110 210 42","route-a"],["M210 176 315 110 210 42","route-b"]].forEach(([pathData, routeClass], position) => {
          const route = document.createElementNS(svgNS, "g"); route.setAttribute("class", `st-checkpoint-route ${routeClass}`); route.setAttribute("role", "button"); route.setAttribute("tabindex", "0"); route.dataset.answer = question.values[position]; route.setAttribute("aria-pressed", "false"); route.setAttribute("aria-label", question.labels[position]);
          const path = document.createElementNS(svgNS, "path"); path.setAttribute("d", pathData); route.append(path);
          const title = document.createElementNS(svgNS, "title"); title.textContent = question.labels[position]; route.append(title);
          const label = document.createElementNS(svgNS, "text"); label.setAttribute("x", position ? "315" : "105"); label.setAttribute("y", "137"); label.textContent = question.labels[position]; route.append(label); svg.append(route);
        });
        [[210,42,"RAIZ"],[105,110,"SW-B"],[315,110,"SW-C"],[210,176,"SW-A"]].forEach(([x,y,name])=>{const node=document.createElementNS(svgNS,"g");node.setAttribute("class","st-checkpoint-route-node");const circle=document.createElementNS(svgNS,"circle");circle.setAttribute("cx",x);circle.setAttribute("cy",y);circle.setAttribute("r","20");const text=document.createElementNS(svgNS,"text");text.setAttribute("x",x);text.setAttribute("y",y+4);text.textContent=name;node.append(circle,text);svg.append(node);});
      }
      figure.append(svg); task.append(figure); return;
    }
    if (question.kind === "edge-choice") {
      const figure = create("div", "st-checkpoint-triangle");
      figure.innerHTML = '<svg viewBox="0 0 300 150" role="img" aria-label="Topologia triangular entre SW1, SW2 e SW3"><path d="M60 115 150 30 240 115Z"/><circle cx="60" cy="115" r="20"/><circle cx="150" cy="30" r="20"/><circle cx="240" cy="115" r="20"/><text x="60" y="120">SW1</text><text x="150" y="35">SW2</text><text x="240" y="120">SW3</text></svg>';
      task.append(figure);
    }
    const group = create("div", "st-checkpoint-choice-grid"); group.dataset.kind = question.kind; group.setAttribute("role", "group"); group.setAttribute("aria-label", "Selecione uma resposta");
    question.values.forEach((value, position) => {
      const label = question.labels?.[position] || question.options?.[position] || value;
      const button = create("button", "st-checkpoint-choice", label); button.type = "button"; button.dataset.answer = value; button.setAttribute("aria-pressed", "false"); group.append(button);
    });
    task.append(group);
  };
  const renderTask = (question) => {
    task.replaceChildren(); task.dataset.kind = question.kind;
    if (["edge-choice", "switch-choice", "path-choice"].includes(question.kind)) renderChoice(question);
    else if (["field-match", "role-match", "state-match", "vlan-match", "ticket-match"].includes(question.kind)) renderSelectRows(question);
    else if (question.kind === "multi-select") {
      const group = create("div", "st-checkpoint-choice-grid");
      question.values.forEach((value, position) => { const label = create("label", "st-checkpoint-check"); const input = document.createElement("input"); input.type = "checkbox"; input.value = value; input.dataset.multi = "true"; label.append(input, create("span", "", question.labels[position])); group.append(label); });
      task.append(group);
    } else if (question.kind === "ordering") {
      const list = create("ol", "st-order-list");
      question.items.forEach((item) => { const row = create("li", "st-order-item"); row.dataset.orderId = item.id; row.append(create("span", "", item.label)); const controls = create("span", "st-order-controls");
        [[-1,"Mover para cima"],[1,"Mover para baixo"]].forEach(([direction,label]) => { const button = create("button", "st-order-move", label); button.type = "button"; button.dataset.move = String(direction); button.setAttribute("aria-label", `${label}: ${item.label}`); controls.append(button); }); row.append(controls); list.append(row); });
      task.append(list);
    }
    task.querySelectorAll("[data-answer]").forEach((button) => {
      button.addEventListener("click", () => { task.querySelectorAll("[data-answer]").forEach((option) => option.setAttribute("aria-pressed", String(option === button))); resetValidation(); });
      if (button.getAttribute("role") === "button") button.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window })); } });
    });
    task.querySelectorAll("select,input").forEach((control) => control.addEventListener("change", resetValidation));
    task.querySelectorAll("[data-move]").forEach((button) => button.addEventListener("click", () => { const row = button.closest("li"), direction = Number(button.dataset.move), sibling = direction < 0 ? row.previousElementSibling : row.nextElementSibling; if (!sibling) return; if (direction < 0) row.parentNode.insertBefore(row, sibling); else row.parentNode.insertBefore(sibling, row); resetValidation(); button.focus(); }));
  };
  const resetValidation = () => { answered = false; responses[index] = null; feedback.textContent = ""; nextButton.disabled = true; saveProgress(); };
  const readResponse = (question) => {
    if (["edge-choice", "switch-choice", "path-choice"].includes(question.kind)) return task.querySelector('[data-answer][aria-pressed="true"]')?.dataset.answer || null;
    if (["field-match", "role-match", "state-match", "vlan-match", "ticket-match"].includes(question.kind)) { const fields = [...task.querySelectorAll("select[data-match]")]; if (fields.some((field) => !field.value)) return null; return Object.fromEntries(fields.map((field) => [field.dataset.match, field.value])); }
    if (question.kind === "multi-select") return [...task.querySelectorAll("input[data-multi]:checked")].map((input) => input.value);
    if (question.kind === "ordering") return [...task.querySelectorAll("[data-order-id]")].map((item) => item.dataset.orderId);
    return null;
  };
  const completeView = () => {
    checkpoint.querySelector("[data-count]").textContent = `Checkpoint concluído · ${questions.length} de ${questions.length}`;
    checkpoint.querySelector("[data-progress]").value = questions.length;
    checkpoint.querySelector("[data-question]").textContent = "Você concluiu as situações. Revise os conceitos que exigiram outra tentativa.";
    checkpoint.querySelector("[data-evidence]").hidden = true; task.replaceChildren(); verifyButton.hidden = true; nextButton.hidden = true;
    feedback.textContent = `Você concluiu as ${questions.length} situações com respostas verificadas.`;
    const targets = {"redundância":"#st-overview-title","BPDU":"#st-overview-title","eleição":"#st-overview-title","custo":"#st-overview-title","papéis":"#st-overview-title","estados":"#st-overview-title","RSTP":"#rstp-title","Proposal/Agreement":"#rstp-title","Alternate/Backup":"#rstp-title","MSTP":"#mstp-title","instâncias MSTP":"#mstp-title","proteções":"#protection-title"};
    const links = checkpoint.querySelector("[data-review-links]");
    links.replaceChildren(...missedConcepts.map((concept) => { const link = create("a", "", `Revisar ${concept}`); link.href = targets[concept]; return link; }));
    checkpoint.querySelector("[data-review]").hidden = missedConcepts.length === 0;
    checkpoint.querySelector("[data-restart]").hidden = false;
  };
  const show = () => {
    answered = false; const question = questions[index];
    checkpoint.querySelector("[data-count]").textContent = `Situação ${index + 1} de ${questions.length} · ${incorrectAttempts[index] || 0} nova(s) tentativa(s)`;
    checkpoint.querySelector("[data-progress]").value = index + 1;
    checkpoint.querySelector("[data-question]").textContent = question.prompt;
    const evidence = checkpoint.querySelector("[data-evidence]"); evidence.hidden = false; evidence.textContent = question.evidence;
    feedback.textContent = ""; nextButton.disabled = true; nextButton.hidden = false; verifyButton.hidden = false;
    renderTask(question);
    const prior = responses[index];
    if (prior !== undefined && prior !== null) {
      if (typeof prior === "string") task.querySelector(`[data-answer="${CSS.escape(prior)}"]`)?.setAttribute("aria-pressed", "true");
      if (prior && !Array.isArray(prior) && typeof prior === "object") Object.entries(prior).forEach(([id,value]) => { const field = task.querySelector(`[data-match="${CSS.escape(id)}"]`); if (field) field.value = value; });
      if (Array.isArray(prior)) {
        if (question.kind === "multi-select") task.querySelectorAll("input[data-multi]").forEach((input) => { input.checked = prior.includes(input.value); });
        if (question.kind === "ordering") { const list = task.querySelector("ol"); prior.forEach((id) => { const item = [...list.children].find((node) => node.dataset.orderId === id); if (item) list.append(item); }); }
      }
      answered = isCorrect(question, prior);
      feedback.textContent = answered ? question.correctFeedback : question.incorrectFeedback;
      nextButton.disabled = !answered;
    }
    checkpoint.querySelector("[data-review]").hidden = true;
  };
  verifyButton.addEventListener("click", () => {
    if (answered) return;
    const question = questions[index], response = readResponse(question);
    if (response === null || (Array.isArray(response) && response.length === 0)) { feedback.textContent = "Complete a associação ou seleção antes de conferir."; return; }
    responses[index] = response; answered = isCorrect(question, response);
    if (answered) feedback.textContent = question.correctFeedback;
    else { incorrectAttempts[index] = (incorrectAttempts[index] || 0) + 1; if (!missedConcepts.includes(question.concept)) missedConcepts.push(question.concept); feedback.textContent = question.incorrectFeedback; }
    nextButton.disabled = !answered; saveProgress();
  });
  nextButton.addEventListener("click", () => {
    if (!answered) return;
    index += 1;
    if (index < questions.length) { saveProgress(); show(); task.querySelector("button,select,input")?.focus(); return; }
    completed = questions.every((question, questionIndex) => isCorrect(question, responses[questionIndex]));
    if (!completed) { index = questions.length - 1; feedback.textContent = "Há uma situação ainda sem resposta verificada. Retome-a antes de concluir."; saveProgress(); show(); return; }
    saveProgress(); completeView(); checkpoint.querySelector("[data-restart]").focus();
  });
  checkpoint.querySelector("[data-restart]").addEventListener("click", () => {
    index = 0; answered = false; completed = false; responses = []; missedConcepts = []; incorrectAttempts = [];
    checkpoint.querySelector("[data-review]").hidden = true; checkpoint.querySelector("[data-restart]").hidden = true; saveProgress(); show(); task.querySelector("button,select,input")?.focus();
  });
  if (completed) completeView(); else show();
})();
