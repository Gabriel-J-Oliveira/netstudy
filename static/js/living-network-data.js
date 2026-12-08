(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;else root.NetStudyLivingNetworkData=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const missions=[
    {id:"first-link",number:1,title:"Dois computadores, uma conexão",short:"Ligar os dois primeiros pontos",content:"Ethernet",statusKey:0},
    {id:"identity",number:2,title:"A identidade dos equipamentos",short:"Conhecer o MAC Address",content:"MAC Address",statusKey:1},
    {id:"transport",number:3,title:"Transportando informações",short:"Entender o frame Ethernet",content:"Frame Ethernet",statusKey:2},
    {id:"first-switch",number:4,title:"O primeiro switch",short:"Ler uma decisão de switching",content:"Switch Ethernet",statusKey:3},
    {id:"destination",number:5,title:"Encontrando o destino",short:"Unicast e broadcast",content:"Unicast × Broadcast",statusKey:4},
    {id:"addresses",number:6,title:"Organizando os endereços",short:"Planejar IPv4 e sub-rede",content:"IPv4 + Sub-rede",statusKey:5},
    {id:"neighbors",number:7,title:"Descobrindo os vizinhos",short:"Resolver IPv4 para MAC",content:"ARP",statusKey:6,screen:"learning"},
    {id:"functional-network",number:8,title:"Minha primeira rede funcional",short:"Juntar os conhecimentos",content:"MAC · Ethernet · Switch · IPv4 · ARP",statusKey:7,screen:"missions"}
  ];
  const competencies=[
    {id:"mac",title:"MAC Address",glyph:"⌗",learnedAt:1,consolidatedAt:3,allows:"Reconhecer a origem e o destino de uma entrega Ethernet.",applies:"Construir e interpretar frames locais.",related:["Ethernet","Switch"]},
    {id:"ethernet",title:"Ethernet",glyph:"↔",learnedAt:2,consolidatedAt:4,allows:"Entender a estrutura que transporta dados no enlace local.",applies:"Ler campos e acompanhar uma entrega de Camada 2.",related:["MAC Address","Switch"]},
    {id:"switch",title:"Switch",glyph:"✣",learnedAt:4,consolidatedAt:6,allows:"Acompanhar aprendizagem de MAC e escolha de saída.",applies:"Explicar para onde um frame pode seguir.",related:["Ethernet","Unicast/Broadcast","VLAN"]},
    {id:"ipv4",title:"IPv4",glyph:"◇",learnedAt:6,consolidatedAt:8,allows:"Identificar hosts e a rede lógica em que estão.",applies:"Decidir se um destino é local neste cenário.",related:["ARP","Gateway","Sub-rede"]},
    {id:"arp",title:"ARP",glyph:"⌕",learnedAt:7,consolidatedAt:8,allows:"Resolver um IPv4 local para o MAC usado no frame.",applies:"Preparar a entrega Ethernet a um próximo destino local.",related:["IPv4","Ethernet","Switch"]},
    {id:"vlan",title:"VLAN",glyph:"▱",learnedAt:8,consolidatedAt:8,allows:"Raciocinar sobre contextos lógicos de Camada 2.",applies:"Delimitar quem participa de uma comunicação local.",related:["Switch","Trunk"]},
    {id:"trunk",title:"Trunk 802.1Q",glyph:"≋",learnedAt:8,consolidatedAt:8,allows:"Entender como VLANs atravessam um enlace compartilhado.",applies:"Interpretar identificação de VLAN entre switches.",related:["VLAN","Ethernet"]}
  ];
  const tutorMessages={
    discovery:"PC-A sabe a qual IPv4 quer chegar. Que informação ainda falta na entrega Ethernet local?",
    guide:"Observe o endereço perguntado e o que cada equipamento sabe antes de escolher uma resposta.",
    success:"Boa leitura da evidência. Agora conecte a associação IPv4/MAC ao próximo passo do frame.",
    error:"Tudo bem revisar. Volte ao dado mostrado e compare com o papel de cada endereço.",
    waiting:"Estou aguardando sua próxima ação. Esta orientação é roteirizada, não gerada por IA."
  };
  const artStyles=["living-world","digital-frontier","network-odyssey"];
  const infrastructureStates=["first-link","switch-network","expanding-office"];
  const screens=["universe","journey","learning","inventory","missions"];
  return Object.freeze({missions:Object.freeze(missions.map(Object.freeze)),competencies:Object.freeze(competencies.map(Object.freeze)),tutorMessages:Object.freeze(tutorMessages),artStyles:Object.freeze(artStyles),infrastructureStates:Object.freeze(infrastructureStates),screens:Object.freeze(screens)});
});
