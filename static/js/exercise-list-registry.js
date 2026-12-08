/* Registry v1: declara cobertura real sem copiar regras ou gabaritos dos motores. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.NetStudyExerciseListRegistry = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const BENCH_PATTERNS = [
    {id:"bench.ipv4",version:"1",exerciseId:"ipv4",label:"Decisão e configuração IPv4",contents:["IPV4"],prerequisites:["MAC","FRAME"],objective:"Restaurar uma entrega IPv4 usando as evidências do percurso.",reasoning:"diagnose-host-addressing",difficulties:["intermediate","advanced"],interaction:"guided-lab",generator:"NetStudyLabExerciseEngine.generateExercise",evaluator:"NetStudyLabExerciseEngine.validateExercise",constraints:["preserve-network-separation"],feedback:"engine-contextual",diversitySignature:"ipv4.host-addressing.v1",requiresBench:true,curricular:true},
    {id:"bench.vlan-access",version:"1",exerciseId:"vlan-access",label:"Associação Access e VLAN",contents:["VLAN"],prerequisites:["SWITCH","FRAME"],objective:"Restaurar o alcance previsto sem remover a separação VLAN.",reasoning:"compare-access-membership",difficulties:["intermediate","advanced"],interaction:"guided-lab",generator:"NetStudyLabExerciseEngine.generateExercise",evaluator:"NetStudyLabExerciseEngine.validateExercise",constraints:["preserve-vlan-boundaries"],feedback:"engine-contextual",diversitySignature:"vlan.access-membership.v1",requiresBench:true,curricular:true},
    {id:"bench.trunk-8021q",version:"1",exerciseId:"trunk-8021q",label:"Transporte de VLAN no Trunk",contents:["TRUNK"],prerequisites:["VLAN","FRAME"],objective:"Restaurar o transporte da VLAN pelas duas pontas do enlace.",reasoning:"inspect-trunk-admission",difficulties:["intermediate","advanced"],interaction:"guided-lab",generator:"NetStudyLabExerciseEngine.generateExercise",evaluator:"NetStudyLabExerciseEngine.validateExercise",constraints:["preserve-vlan-membership"],feedback:"engine-contextual",diversitySignature:"trunk.vlan-admission.v1",requiresBench:true,curricular:true},
    {id:"bench.routing",version:"1",exerciseId:"routing",label:"Gateway e encaminhamento",contents:["GATEWAY","INTERVLAN"],prerequisites:["IPV4","VLAN"],objective:"Restaurar a entrega entre redes com o próximo salto configurado.",reasoning:"trace-router-decision",difficulties:["intermediate","advanced"],interaction:"guided-lab",generator:"NetStudyLabExerciseEngine.generateExercise",evaluator:"NetStudyLabExerciseEngine.validateExercise",constraints:["preserve-host-networks"],feedback:"engine-contextual",diversitySignature:"routing.next-hop.v1",requiresBench:true,curricular:true},
    {id:"bench.static-routing",version:"1",exerciseId:"static-routing",label:"Rotas de ida e volta",contents:["ROUTES"],prerequisites:["GATEWAY","IPV4"],objective:"Restaurar o percurso e o retorno por rotas coerentes.",reasoning:"compare-route-prefix-and-return",difficulties:["intermediate","advanced"],interaction:"guided-lab",generator:"NetStudyLabExerciseEngine.generateExercise",evaluator:"NetStudyLabExerciseEngine.validateExercise",constraints:["preserve-topology"],feedback:"engine-contextual",diversitySignature:"routing.static-return.v1",requiresBench:true,curricular:true},
    {id:"bench.external-routing",version:"1",exerciseId:"external-routing",label:"Próximo salto e rede externa",contents:["ROUTES","ICMP"],prerequisites:["GATEWAY","IPV4"],objective:"Investigar o caminho externo e a evidência de ida e retorno.",reasoning:"trace-multi-hop-path",difficulties:["intermediate","advanced"],interaction:"guided-lab",generator:"NetStudyLabExerciseEngine.generateExercise",evaluator:"NetStudyLabExerciseEngine.validateExercise",constraints:["preserve-transit-topology"],feedback:"engine-contextual",diversitySignature:"routing.external-path.v1",requiresBench:true,curricular:true},
    {id:"bench.services",version:"1",exerciseId:"services",label:"DHCP, DNS e serviço",contents:["DHCP","DNS"],prerequisites:["IPV4","PORTS"],objective:"Restaurar aquisição de parâmetros, resolução do nome e acesso ao serviço TCP/80 deste cenário.",reasoning:"sequence-service-evidence",difficulties:["intermediate","advanced"],interaction:"guided-lab",generator:"NetStudyLabExerciseEngine.generateExercise",evaluator:"NetStudyLabExerciseEngine.validateExercise",constraints:["preserve-service-topology"],feedback:"engine-contextual",diversitySignature:"services.dhcp-dns-endpoint.v1",requiresBench:true,curricular:true},
    {id:"bench.mixed",version:"1",exerciseId:"mixed",label:"Diagnóstico de rede integrado",contents:["IPV4","VLAN","TRUNK","GATEWAY"],prerequisites:["IPV4","VLAN","TRUNK","GATEWAY"],objective:"Investigar o percurso integrado sem uma categoria de falha indicada.",reasoning:"combine-layered-evidence",difficulties:["intermediate","advanced"],interaction:"guided-lab",generator:"NetStudyLabExerciseEngine.generateExercise",evaluator:"NetStudyLabExerciseEngine.validateExercise",constraints:["preserve-layer-boundaries","preserve-topology"],feedback:"engine-contextual",diversitySignature:"network.layered-diagnosis.v1",requiresBench:true,curricular:true},
    {id:"bench.nat-pat",version:"1",exerciseId:"nat-pat",label:"NAT/PAT · prática avançada da bancada",contents:[],prerequisites:["ROUTES","PORTS"],objective:"Investigar tradução e retorno no acesso externo.",reasoning:"trace-translation-and-return",difficulties:["intermediate","advanced"],interaction:"guided-lab",generator:"NetStudyLabExerciseEngine.generateExercise",evaluator:"NetStudyLabExerciseEngine.validateExercise",constraints:["outside-curriculum"],feedback:"engine-contextual",diversitySignature:"nat-pat.translation-return.v1",requiresBench:true,curricular:false}
  ];
  const concept = (id,label,contents,reasoning,interaction,prerequisites=[]) => ({id,version:"1",kind:"conceptual",exerciseId:id,label,contents,prerequisites,
    objective:label,reasoning,difficulties:["foundations","intermediate","advanced"],interaction,generator:"NetStudyExerciseListConceptEngine.generate",
    evaluator:"NetStudyExerciseListConceptEngine.evaluate",constraints:["deterministic-seed","no-bench"],feedback:"evidence-specific",diversitySignature:id,
    requiresBench:false,curricular:true});
  const CONCEPT_PATTERNS = [
    concept("concept.ipv4.network-address","Calcular endereço de rede",["IPV4"],"calculate-network-address","calculated-answer"),
    concept("concept.ipv4.broadcast-range","Broadcast e intervalo de hosts",["IPV4"],"calculate-broadcast-range","calculated-answer"),
    concept("concept.ipv4.address-classification","Classificar endereços IPv4",["IPV4"],"classify-address-role","classification"),
    concept("concept.ipv4.local-remote","Entrega local ou remota",["IPV4"],"choose-local-next-hop","single-selection"),
    concept("concept.frame.field-reading","Interpretar um frame Ethernet",["FRAME"],"interpret-frame-field","single-selection",["MAC"]),
    concept("concept.frame.addressing","Construir endereçamento do frame",["FRAME"],"assign-frame-addresses","field-association",["MAC"]),
    concept("concept.switch.mac-learning","Atualizar tabela MAC",["SWITCH"],"apply-source-learning","field-association",["FRAME","MAC"]),
    concept("concept.switch.egress-ports","Prever portas de saída",["SWITCH"],"predict-switch-egress","multi-selection",["DELIVERY"]),
    concept("concept.delivery.received-accepted","Recebimento e aceitação",["DELIVERY"],"separate-receipt-acceptance","multi-selection",["SWITCH","FRAME"]),
    concept("concept.arp.table-lookup","Interpretar tabela ARP",["ARP"],"lookup-arp-entry","terminal-selection",["IPV4","MAC"]),
    concept("concept.arp.responder","Identificar quem responde ao ARP",["ARP"],"select-arp-responder","topology-selection",["IPV4"]),
    concept("concept.arp.sequence","Reconstruir comunicação ARP",["ARP"],"order-arp-events","ordering",["IPV4","FRAME","MAC"]),
    concept("concept.vlan.broadcast-domain","Identificar domínio de broadcast",["VLAN"],"select-vlan-recipients","topology-selection",["SWITCH"]),
    concept("concept.vlan.access-membership","Interpretar associação Access",["VLAN"],"assign-access-vlans","field-association",["SWITCH"]),
    concept("concept.trunk.tag-state","Prever estado da tag",["TRUNK"],"predict-tag-state","classification",["VLAN","FRAME"]),
    concept("concept.trunk.allowed-vlans","Interpretar VLANs permitidas",["TRUNK"],"intersect-trunk-vlans","multi-selection",["VLAN"])
  ];
  const PATTERNS = [...BENCH_PATTERNS,...CONCEPT_PATTERNS].map(item=>Object.freeze({...item,
    kind:item.kind||"diagnostic",contents:Object.freeze([...item.contents]),prerequisites:Object.freeze([...item.prerequisites]),
    difficulties:Object.freeze([...item.difficulties]),constraints:Object.freeze([...item.constraints])}));
  const TOPICS = Object.freeze([
    {id:"IPV4",label:"IPv4 e endereçamento",status:"available"},
    {id:"VLAN",label:"VLAN Access",status:"available"},
    {id:"TRUNK",label:"Trunk 802.1Q",status:"available"},
    {id:"GATEWAY",label:"Gateway e roteamento",status:"available"},
    {id:"INTERVLAN",label:"Inter-VLAN Routing",status:"available"},
    {id:"ROUTES",label:"Tabela de rotas",status:"available"},
    {id:"ICMP",label:"ICMP e caminho externo",status:"available"},
    {id:"DHCP",label:"DHCP",status:"available"},
    {id:"DNS",label:"DNS",status:"available"},
    {id:"MAC",label:"MAC Address",status:"checkpoint-only"},
    {id:"FRAME",label:"Frame Ethernet",status:"checkpoint-only"},
    {id:"SWITCH",label:"Switch Ethernet",status:"checkpoint-only"},
    {id:"DELIVERY",label:"Unicast e Broadcast",status:"checkpoint-only"},
    {id:"LOOPS",label:"Loops de Rede",status:"checkpoint-only"},
    {id:"SPANNING_TREE",label:"Spanning Tree",status:"checkpoint-only"},
    {id:"LACP",label:"LACP",status:"checkpoint-only"},
    {id:"LLDP_CDP",label:"LLDP e CDP",status:"checkpoint-only"},
    {id:"TRANSPORT",label:"TCP e UDP",status:"checkpoint-only"},
    {id:"PORTS",label:"Portas e Cliente/Servidor",status:"checkpoint-only"},
    {id:"OSI",label:"Modelo OSI e TCP/IP",status:"checkpoint-only"},
    {id:"ENCAPSULATION",label:"Encapsulamento",status:"checkpoint-only"},
    {id:"ARP",label:"ARP",status:"checkpoint-only"}
  ].map(item=>{
    const modalities=[...(PATTERNS.some(pattern=>pattern.kind==="diagnostic"&&pattern.contents.includes(item.id))?["diagnostic"]:[]),
      ...(PATTERNS.some(pattern=>pattern.kind==="conceptual"&&pattern.contents.includes(item.id))?["conceptual"]:[])];
    return Object.freeze({...item,modalities:Object.freeze(modalities)});
  }));
  const byId = Object.freeze(Object.fromEntries(PATTERNS.map(item=>[item.id,item])));
  return Object.freeze({REGISTRY_VERSION:"2",PATTERNS:Object.freeze(PATTERNS),BENCH_PATTERNS:Object.freeze(PATTERNS.filter(item=>item.kind==="diagnostic")),
    CONCEPT_PATTERNS:Object.freeze(PATTERNS.filter(item=>item.kind==="conceptual")),PATTERN_BY_ID:byId,TOPICS,
    LIST_COUNTS:Object.freeze([10,20,30,50]),
    REASONING_CATALOG:Object.freeze(["visual-identification","field-association","classification","calculation","forwarding-prediction","port-selection","path-selection","table-interpretation","frame-interpretation","event-sequencing","message-reconstruction","topology-reconstruction","configuration-comparison","inconsistency-detection","command-output-interpretation","hypothesis-formulation","evidence-selection","diagnosis","bench-intervention","solution-validation","constraint-decision","cause-vs-evidence"])});
});
