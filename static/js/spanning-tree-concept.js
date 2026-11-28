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
      rapid.querySelector("[data-rstp-state]").textContent = time === null ? "Alternate · Discarding" : rstpReady ? "Root Port · Forwarding" : time >= 2 ? "Agreement · sincronizando" : time >= 1 ? "Proposal · sincronizando" : "Falha · sem caminho";
      rapid.querySelector("[data-rstp-port-role]").textContent = rstpReady ? "Root Port · Forwarding" : "Alternate · Discarding";
      const stpLost = time === null ? 0 : Math.min(time, 30);
      const rstpLost = time === null ? 0 : Math.min(time, 3);
      stp.querySelector("[data-rstp-port-role]").textContent = stpReady ? "Root Port · Forwarding" : time === null ? "Non-designated · Blocking" : time >= 15 ? "Learning" : "Listening";
      stp.querySelector("[data-rstp-loss]").textContent = String(stpLost);
      rapid.querySelector("[data-rstp-loss]").textContent = String(rstpLost);
      stp.querySelector("[data-rstp-uptime]").textContent = String(Math.round((30 - stpLost) / 30 * 100)) + "%";
      rapid.querySelector("[data-rstp-uptime]").textContent = String(Math.round((30 - rstpLost) / 30 * 100)) + "%";
      stp.querySelector("[data-rstp-message]").textContent = time === null ? "PC-A e PC-B trocam dados normalmente." : stpReady ? "A alternativa passou por Listening e Learning; o tráfego voltou a seguir." : time >= 15 ? "PC-A tenta transmitir; frames ainda se perdem durante Learning." : "PC-A continua tentando. A porta aguarda a transição clássica.";
      rapid.querySelector("[data-rstp-message]").textContent = time === null ? "PC-A e PC-B trocam dados normalmente." : rstpReady ? "A negociação terminou; a antiga Alternate encaminha e a comunicação voltou." : time >= 2 ? "Agreement recebido após sincronização; a alternativa está sendo liberada." : time >= 1 ? "A porta Alternate envia Proposal no caminho ponto a ponto." : "A falha interrompeu o caminho principal; os hosts continuam tentando.";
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
        network.querySelector("[data-rstp-bubble]").textContent = time === null ? "Rede estável" : side === "stp" ? (stpReady ? "Alternativa · Forwarding" : time >= 15 ? "SW2 · Learning" : "SW2 · Listening") : time >= 3 ? "SW2 · Alternate promovida" : time >= 2 ? "Agreement recebido" : time >= 1 ? "Proposal enviado" : "Caminho interrompido";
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
      rstp.querySelectorAll("[data-rstp-negotiation]").forEach((element) => element.dataset.stage = "0");
      rstp.querySelector("[data-rstp-negotiate]").textContent = "Trocar bilhetes";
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
      const stage = Math.min(2, Number(panel.dataset.stage || 0) + 1);
      panel.dataset.stage = String(stage);
      event.currentTarget.textContent = stage === 1 ? "Receber Agreement" : "Bilhetes trocados";
      event.currentTarget.disabled = stage === 2;
      rstp.querySelector("[data-rstp-negotiation-feedback]").textContent = stage === 1
        ? "Proposal enviado: SW1 pergunta se o caminho pode ser liberado após a sincronização."
        : "Agreement recebido: o vizinho informa que sincronizou as demais portas. Não é confirmação de entrega de dados.";
    });
    rstp.querySelector("[data-rstp-rapid]").addEventListener("click", (event) => {
      const answer = event.target.closest("[data-rstp-rf]");
      if (!answer) return;
      const explanations = {
        alternate: { right: "alternate", good: "Correto. Alternate é o papel do caminho alternativo para a raiz; Discarding impede dados de usuário enquanto aguarda." },
        proposal: { right: "ask", good: "Correto. Proposal inicia a sincronização; Agreement informa que o vizinho organizou suas outras portas. Não confirma entrega de dados." },
        timeline: { right: "rstp", good: "Correto. Com alternativa válida e negociação compatível, RSTP pode recuperar antes; os tempos da comparação são ilustrativos." },
        path: { right: "sw3", good: "Correto. Depois da falha SW1—SW2, SW2 pode seguir via SW3 até SW1." },
        state: { right: "Discarding", good: "Correto. Discarding não encaminha dados de usuário; Learning aprende MACs e Forwarding encaminha." },
      };
      const kind = answer.dataset.rstpRf, config = explanations[kind], correct = answer.dataset.value === config.right;
      answer.closest("[role=group]").querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(button === answer)));
      const feedback = rstp.querySelector('[data-rstp-rf-feedback="' + kind + '"]');
      feedback.textContent = correct ? config.good : kind === "alternate" ? "Backup atende ao mesmo segmento por outra porta; Alternate oferece outro caminho à raiz." : kind === "proposal" ? "Agreement não confirma entrega de dados. Proposal pede sincronização para uma transição segura." : kind === "timeline" ? "Compare os marcos: a alternativa RSTP pode ser liberada após sincronização, antes das transições tradicionais do STP." : kind === "path" ? "O enlace direto falhou; siga de SW2 até SW3 e então até a raiz SW1." : "Forwarding encaminha dados. No RSTP, Discarding é o estado que não encaminha.";
      feedback.closest("article").dataset.result = correct ? "correct" : "incorrect";
    });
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
    const activeInstances = () => advanced ? ["1", "2"] : (getMaps()[10] === getMaps()[20] ? ["1"] : stage === 1 ? ["1"] : stage === 2 ? [viewedInstance] : ["1", "2"]);
    const stopMotion = () => {
      playing = false;
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
      demo.classList.remove("is-playing");
      svg.pauseAnimations?.();
      mst.querySelector("[data-mstp-play]").disabled = reducedMotion;
      mst.querySelector("[data-mstp-pause]").disabled = true;
    };
    const render = () => {
      const failure = getFailure(), maps = getMaps(), results = getResults(failure);
      const visible = activeInstances();
      const sharedInstances = maps[10] === maps[20];
      mst.querySelector("[data-mstp-context]").classList.toggle("is-shared", sharedInstances);
      const cityBlue = mst.querySelector('[data-city-route="blue"]');
      const cityOrange = mst.querySelector('[data-city-route="orange"]');
      cityOrange.setAttribute("d", sharedInstances ? cityBlue.getAttribute("d") : "M72 48V92H210V48H348V92");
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
      mst.querySelectorAll("[data-mstp-frame] animateMotion").forEach((motion) => motion.beginElement?.());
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
    mst.querySelector("[data-mstp-rapid]").addEventListener("click", (event) => {
      const answer = event.target.closest("[data-mstp-rf], [data-mstp-link-choice]");
      if (!answer) return;
      const maps = getMaps();
      if (answer.hasAttribute("data-mstp-link-choice")) {
        const instance = mst.querySelector("#mstp-rapid-instance").value;
        const result = getResults()[instance];
        mst.querySelectorAll("[data-mstp-link-choice]").forEach((button) => button.setAttribute("aria-pressed", String(button === answer)));
        mst.querySelector('[data-mstp-rf-feedback="link"]').textContent = result.forwardingLinkIds?.includes(answer.dataset.mstpLinkChoice)
          ? `Correto. ${answer.textContent} está Forwarding na MSTI ${instance}, conforme o cálculo atual.`
          : `Esse enlace não está entre as saídas Forwarding calculadas para a MSTI ${instance}. Confira a raiz e o estado da porta no desenho.`;
        return;
      }
      const kind = answer.dataset.mstpRf, value = answer.dataset.value;
      const feedback = mst.querySelector(`[data-mstp-rf-feedback="${kind}"]`);
      const good = {
        sharing: value === (maps[10] === maps[20] ? "same" : "separate"),
        "one-per-vlan": value === "optional",
        failure: value === "inspect",
      }[kind];
      if (kind === "failure") {
        setStage(4);
        const after = getResults("sw1-sw2");
        const mapsAfter = getMaps(), active = [...new Set(Object.values(mapsAfter))];
        feedback.textContent = `A falha foi aplicada à demonstração. ${active.map((instance) => `MSTI ${instance}: Forwarding ${displayLinks(after[instance].forwardingLinkIds)}`).join(". ")}. O modelo recalculou cada instância associada a VLANs.`;
      } else {
        feedback.textContent = good
          ? (kind === "sharing" ? (maps[10] === maps[20] ? "Correto. As duas VLANs estão mapeadas à mesma instância e compartilham suas decisões de árvore." : "Correto. Cada VLAN está mapeada a uma instância diferente; as árvores podem usar caminhos distintos.") : "Correto. O administrador pode agrupar VLANs numa instância; não é exigida uma árvore exclusiva para cada VLAN.")
          : (kind === "sharing" ? `Observe o mapeamento atual: VLAN 10 → MSTI ${maps[10]} e VLAN 20 → MSTI ${maps[20]}. Compartilhar instância não mistura o tráfego.` : "Uma instância pode representar as decisões compartilhadas por várias VLANs. A configuração define o agrupamento.");
      }
      answer.closest("[role=group]")?.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(button === answer)));
    });
    if (reducedMotion) mst.querySelector("[data-mstp-play]").setAttribute("aria-label", "Reprodução desativada pela preferência de movimento reduzido; avance manualmente pelas etapas");
    render();
  }

  // Protection stories advance only after an explicit learner action.
  const protection = root.querySelector("[data-st-protection]");
  if (protection) {
    const stories = {
      edge: { max: 1, labels: ["Comparar a entrada do PC", "Comparação concluída · refazer"], text: ["Preveja a diferença e avance para comparar.", "A porta comum aguarda transições; Edge/PortFast inicia rapidamente em Forwarding para o host. O Spanning Tree continua ativo: use essa configuração apenas numa borda destinada a dispositivo final."] },
      bpdu: { max: 3, labels: ["Conectar switch", "Observar a BPDU", "Aplicar reação", "Reiniciar história"], text: ["A porta foi planejada para um computador.", "SW2 foi conectado à porta destinada a host; uma conexão assim pode alterar a topologia.", "Uma BPDU chegou. Ela sinaliza que há outro switch, não que o pacote seja malicioso.", "Sem proteção, a BPDU pode participar da árvore. Com BPDU Guard, a porta é desativada em err-disabled nesta representação Cisco; a recuperação depende da configuração."] },
      root: { max: 2, labels: ["Conectar SW4", "Receber BPDU superior", "Reiniciar história"], text: ["SW3 é a referência planejada da rede.", "SW4 está conectado ao segmento protegido.", "Sem Root Guard, a BPDU superior pode eleger SW4. Com Root Guard, a porta protegida entra em root-inconsistent enquanto a condição persistir; SW3 continua sendo a raiz por esse segmento."] },
      loop: { max: 2, labels: ["Interromper BPDUs", "Observar o efeito", "Reiniciar história"], text: ["O enlace está conectado e recebe as mensagens esperadas.", "As BPDUs esperadas pararam, mas o cabo permanece conectado. Silêncio não é falha física.", "Sem Loop Guard, uma porta pode transitar indevidamente para Forwarding. Com Loop Guard, ela permanece sem encaminhar em loop-inconsistent nesta representação Cisco."] },
    };
    protection.querySelectorAll("[data-protection-trigger]").forEach((button) => button.addEventListener("click", () => {
      const story = button.closest("[data-protection-story]"), key = story.dataset.protectionStory, config = stories[key];
      let stage = Number(story.dataset.stage || 0);
      stage = stage >= config.max ? 0 : stage + 1;
      story.dataset.stage = String(stage);
      story.querySelector("[data-protection-feedback]").textContent = config.text[stage];
      button.textContent = config.labels[stage];
      story.querySelectorAll("[data-guard-scene]").forEach((scene) => {
        scene.dataset.stage = String(stage);
        const result = scene.querySelector("[data-scene-result]");
        if (key === "bpdu") result.textContent = stage < 1 ? "aguarda evento na porta" : scene.dataset.side === "with" && stage >= 2 ? stage === 2 ? "BPDU observada; reação pendente" : "porta desativada · err-disabled" : stage >= 2 ? "BPDU pode participar da árvore" : "switch conectado; aguarda BPDU";
        if (key === "root") result.textContent = stage < 1 ? "SW3 continua como raiz." : stage === 1 ? "SW4 conectado; eleição ainda estável." : scene.dataset.side === "with" ? "raiz mantida · root-inconsistent" : "SW4 pode vencer a eleição.";
        if (key === "loop") result.textContent = stage < 1 ? "recebe BPDUs; enlace conectado." : stage === 1 ? "BPDUs ausentes; cabo conectado." : scene.dataset.side === "with" ? "sem encaminhar · loop-inconsistent" : "pode encaminhar sem informação esperada.";
        scene.classList.toggle("is-revealed", stage > 0);
        scene.classList.toggle("is-protected", stage >= config.max && scene.dataset.side === "with");
        scene.classList.toggle("is-risk", stage >= config.max && scene.dataset.side === "without");
      });
      if (key === "edge") {
        story.querySelector('[data-edge-scene="ordinary"]').classList.toggle("is-revealed", stage > 0);
        story.querySelector('[data-edge-scene="edge"]').classList.toggle("is-revealed", stage > 0);
      }
    }));
    protection.querySelectorAll("[data-tool]").forEach((button) => button.addEventListener("click", () => {
      const ticket = button.closest("[data-ticket]"), correct = ticket.dataset.ticket, choice = button.dataset.tool;
      ticket.querySelectorAll("[data-tool]").forEach((tool) => tool.setAttribute("aria-pressed", String(tool === button)));
      const feedback = ticket.querySelector("[data-ticket-feedback]");
      feedback.textContent = choice === correct
        ? ({ edge: "Correto. Edge/PortFast reduz a espera numa porta realmente destinada a host; não substitui proteção contra switches.", bpdu: "Correto. BPDU Guard reage à BPDU inesperada numa borda protegida e desativa a porta nesta representação.", root: "Correto. Root Guard mantém a raiz planejada e contém informação superior no segmento protegido.", loop: "Correto. Loop Guard protege a porta quando BPDUs esperadas deixam de chegar, sem confundir isso com cabo desconectado." }[correct])
        : ({ edge: "Este recurso não reduz a espera inicial da porta de borda. Compare Edge/PortFast, mantendo proteção para conexões inesperadas.", bpdu: "O problema é uma BPDU recebida numa porta de host. Use um recurso que reaja à BPDU inesperada.", root: "O risco é uma nova raiz anunciada no segmento. Escolha o mecanismo que protege a raiz planejada.", loop: "O problema é a ausência das BPDUs esperadas com o enlace conectado. Escolha o mecanismo que protege contra essa transição." }[correct]);
      feedback.closest("article").dataset.result = choice === correct ? "correct" : "incorrect";
    }));
  }

  const association = root.querySelector("[data-st-association-check]");
  association?.addEventListener("click", () => {
    const answer = root.querySelector("#st-association").value;
    root.querySelector("[data-st-association-feedback]").textContent = answer === "bridge" ? "Correto. O menor Bridge ID é eleito Root Bridge; custo compara caminhos até essa raiz." : answer ? "Root Path Cost compara caminhos até a raiz; a eleição compara Bridge IDs." : "Selecione uma opção.";
  });

  const checkpoint = root.querySelector("[data-st-checkpoint]");
  const data = document.getElementById("spanning-tree-questions");
  if (!checkpoint || !data) return;
  const questions = JSON.parse(data.textContent);
  let index = 0, answered = false;
  const show = () => {
    answered = false;
    checkpoint.querySelector("[data-count]").textContent = `Questão ${index + 1} de ${questions.length}`;
    checkpoint.querySelector("[data-progress]").value = index;
    checkpoint.querySelector("[data-question]").textContent = questions[index].prompt;
    checkpoint.querySelector("[data-feedback]").textContent = "";
    checkpoint.querySelector("[data-next]").disabled = true;
    checkpoint.querySelector("[data-options]").replaceChildren(...questions[index].options.map((label, optionIndex) => {
      const button = document.createElement("button"); button.type = "button"; button.textContent = label;
      button.addEventListener("click", () => { answered = optionIndex === questions[index].correct; checkpoint.querySelector("[data-feedback]").textContent = questions[index].feedback[optionIndex]; checkpoint.querySelector("[data-next]").disabled = !answered; });
      return button;
    }));
  };
  checkpoint.querySelector("[data-next]").addEventListener("click", () => {
    if (!answered) return;
    index += 1;
    if (index < questions.length) { show(); checkpoint.querySelector("[data-options] button")?.focus(); return; }
    checkpoint.querySelector("[data-count]").textContent = `Checkpoint concluído · ${questions.length} de ${questions.length}`;
    checkpoint.querySelector("[data-progress]").value = questions.length;
    checkpoint.querySelector("[data-question]").textContent = "Compare os papéis, as instâncias e as proteções com as evidências da topologia.";
    checkpoint.querySelector("[data-feedback]").textContent = `Você concluiu as ${questions.length} situações.`;
    checkpoint.querySelector("[data-options]").replaceChildren(); checkpoint.querySelector("[data-next]").hidden = true;
    checkpoint.querySelector("[data-restart]").hidden = false; checkpoint.querySelector("[data-restart]").focus();
  });
  checkpoint.querySelector("[data-restart]").addEventListener("click", () => { index = 0; checkpoint.querySelector("[data-next]").hidden = false; checkpoint.querySelector("[data-restart]").hidden = true; show(); checkpoint.querySelector("[data-options] button")?.focus(); });
  show();
})();
