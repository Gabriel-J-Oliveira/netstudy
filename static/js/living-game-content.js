(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;else root.NetStudyLivingGameContent=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const glossary={
    network:{term:"rede",definition:"Conjunto de dispositivos ligados para trocar informações ou compartilhar recursos."},
    interface:{term:"interface de rede",definition:"Parte do dispositivo que envia e recebe sinais para participar de uma rede."},
    ethernet:{term:"Ethernet",definition:"Uma forma comum de comunicação em redes locais por cabo."},
    connector:{term:"conector",definition:"Peça na ponta do cabo que se encaixa na porta. O conector não é a interface do computador."},
    medium:{term:"meio de transmissão",definition:"O caminho físico ou sem fio pelo qual os sinais viajam. Aqui usamos um cabo Ethernet."},
    link:{term:"enlace físico",definition:"Conexão física disponível entre interfaces. Ela permite transmitir sinais, mas não prova que uma aplicação já se comunicou."},
    protocol:{term:"protocolo",definition:"Regras compartilhadas que ajudam dispositivos a organizar, interpretar e responder a mensagens."},
    message:{term:"mensagem",definition:"Informação que um dispositivo envia para que outro a interprete segundo regras combinadas."},
    bits:{term:"bits",definition:"Unidades representadas por 0 ou 1. Computadores usam sequências de bits para representar informações."},
    ascii:{term:"ASCII",definition:"Uma codificação de caracteres. Neste exemplo, cada caractere é mostrado em um grupo visual de oito bits."}
  };
  const phases=[
    {
      id:"first-signal",version:1,number:1,module:"Fundamentos",chapter:"Capítulo 01 · Primeira LAN",title:"O primeiro sinal",duration:"4–6 min",difficulty:"beginner",
      objective:"Preparar uma conexão física e explicar o que ela permite concluir.",prerequisites:[],knowledge:["network","interface","ethernet","medium","link"],
      stages:["context","network","interface","connect","rapid-fire","checkpoint","complete"],
      dialogues:{context:{mood:"curiosity",name:"NEXO · curioso",text:"Imagine que você tenha dois computadores e queira enviar um arquivo de um para o outro. Por enquanto, eles estão isolados. Vamos descobrir como criar um caminho entre eles."},network:{mood:"explaining",name:"NEXO · explicando",text:"Uma rede é um conjunto de dispositivos interligados para trocar informações e compartilhar recursos. Ela pode começar com dois computadores e crescer com o tempo."},interface:{mood:"explaining",name:"NEXO · explicando",text:"O computador precisa de uma interface para se conectar. Neste exemplo, uma interface Ethernet e um cabo criam o caminho físico."},connect:{mood:"guiding",name:"NEXO · orientando",text:"Escolha uma ponta do cabo e toque na interface Ethernet de um computador. Faça o mesmo com a outra ponta. A conexão física não significa que um arquivo já foi enviado."},"rapid-fire":{mood:"guiding",name:"NEXO · orientando",text:"A conexão está montada. Vamos observar três situações curtas e usar o que você acabou de descobrir."},checkpoint:{mood:"guiding",name:"NEXO · orientando",text:"Uma nova estação foi instalada. Prepare a conexão física e diga o que as evidências permitem concluir. Você pode rever a explicação sem perder o que já fez."},complete:{mood:"success",name:"NEXO · sucesso",text:"Você criou um enlace físico e reconheceu seus limites. Agora podemos investigar como dois computadores combinam regras para entender as mensagens."}},
      support:{title:"Rever a ideia",body:"Um enlace físico liga interfaces por um meio de transmissão. Os conectores encaixam nas portas. Um enlace ativo mostra que sinais podem percorrer o caminho; sozinho, não prova que uma aplicação trocou informações."},
      rapidFire:[
        {id:"find-interface",kind:"visual-select",title:"Encontre a interface",prompt:"Toque na parte do computador que permite conectá-lo à rede.",correctFeedback:"Isso. A interface de rede é a parte do computador que envia e recebe sinais da rede.",wrongFeedback:"Esse componente tem outra função. Procure a porta identificada como Ethernet; o conector do cabo se encaixa nela."},
        {id:"match-components",kind:"visual-association",title:"Ligue cada peça à sua função",prompt:"Selecione uma peça à esquerda e depois a função correspondente.",correctFeedback:"Boa associação. O dispositivo usa a interface; a interface envia e recebe sinais; o cabo é o meio físico.",wrongFeedback:"A peça e a função não correspondem. Pense no que está dentro do computador e no que fica entre os dispositivos."},
        {id:"inspect-link",kind:"evidence-inspection",title:"Por que o enlace está apagado?",prompt:"Inspecione o desenho e toque na evidência que explica por que os sinais não têm um caminho completo.",correctFeedback:"Exato. Uma ponta do cabo está solta. Sem encaixar os dois conectores, o caminho físico fica interrompido.",wrongFeedback:"O enlace é uma questão do caminho físico. Confira se os dois conectores estão encaixados nas interfaces."}
      ],
      checkpoint:{id:"new-workstation-link",version:1,title:"Conecte a nova estação",objective:"Prepare o enlace físico entre uma estação nova e uma porta da rede; depois interprete o indicador.",variant:{station:"PC-C · estação de trabalho",pcInterface:"Eth0 · Ethernet",networkPort:"SW1 · porta física 03",cable:"cabo Ethernet"},correctInterpretation:"physical-signal",successFeedback:"Enlace físico ativo: as interfaces podem transmitir sinais pelo cabo. Isso não comprova que um arquivo, ping ou aplicação já se comunicou."},
      achievement:{id:"physical-link",title:"Conectividade física",description:"Você identificou interfaces, conectores e meio de transmissão e validou um enlace físico."}
    },
    {
      id:"shared-language",version:1,number:2,module:"Fundamentos",chapter:"Capítulo 01 · Primeira LAN",title:"Falando a mesma língua",duration:"5–7 min",difficulty:"beginner",
      objective:"Interpretar regras compartilhadas, prever o efeito de uma mensagem e reconhecer sua representação em bits.",prerequisites:["first-signal"],knowledge:["protocol","message","bits","ascii"],
      stages:["story","protocol","experiment","bits","rapid-fire","checkpoint","complete"],
      dialogues:{story:{mood:"curiosity",name:"NEXO · curioso",text:"Agora imagine duas pessoas conectadas por telefone, mas cada uma falando um idioma diferente. A ligação existe; ainda assim, entender a outra pessoa pode ser difícil. Com computadores acontece algo parecido."},protocol:{mood:"explaining",name:"NEXO · explicando",text:"Um protocolo é um conjunto de regras compartilhadas. Ele ajuda quem envia a organizar uma mensagem e quem recebe a interpretar e responder."},experiment:{mood:"guiding",name:"NEXO · orientando",text:"A infraestrutura deste exemplo está disponível. A regra fictícia é simples: a solicitação `STATUS?` recebe `OK`. Teste uma mensagem compatível e outra incompatível; nenhuma delas é um comando real de rede."},bits:{mood:"curiosity",name:"NEXO · curioso",text:"Por trás das letras há bits: valores 0 e 1. Vamos olhar uma representação coerente de `OK` sem precisar converter números."},"rapid-fire":{mood:"guiding",name:"NEXO · orientando",text:"Você viu como uma regra muda a interpretação. Agora vamos relacionar responsabilidades, observar evidências e reconstruir uma troca."},checkpoint:{mood:"guiding",name:"NEXO · orientando",text:"O próximo dispositivo usa uma regra nova. Leia-a, construa uma solicitação, confira a resposta e investigue uma mensagem incompatível."},complete:{mood:"success",name:"NEXO · sucesso",text:"Você verificou que conexão e entendimento são coisas diferentes: uma mensagem precisa seguir regras compartilhadas para ser interpretada."}},
      support:{title:"Rever protocolo e mensagem",body:"O enlace representa o caminho disponível. O protocolo representa as regras usadas para organizar e interpretar a mensagem. Neste experimento simplificado, a rede subjacente é considerada pronta; STATUS? e OK são exemplos fictícios, não comandos nem protocolos reais."},
      experiment:{request:"STATUS?",response:"OK",invalidExample:"OLÁ!"},
      bitExample:{text:"OK",encoding:"ASCII",octets:[{character:"O",bits:"01001111"},{character:"K",bits:"01001011"}]},
      rapidFire:[
        {id:"connect-or-rule",kind:"responsibility-association",title:"Caminho ou regra?",prompt:"Associe cada evidência à responsabilidade que ela representa.",correctFeedback:"Isso. O enlace disponibiliza o caminho físico; o protocolo combina regras para interpretar mensagens.",wrongFeedback:"Separe o caminho da interpretação: estar conectado não define o significado da mensagem."},
        {id:"read-evidence",kind:"evidence-diagnosis",title:"A mensagem chegou, mas não foi entendida",prompt:"O indicador do enlace está ativo e o receptor mostra `HELLO!` como recebido. A regra desta demonstração espera `STATUS?`. O que a evidência indica?",correctFeedback:"Correto. A mensagem chegou pelo caminho, mas não corresponde à regra compartilhada. Isso não indica falha física.",wrongFeedback:"O enlace está ativo e o receptor recebeu o texto. Procure a diferença entre o formato enviado e a regra esperada."},
        {id:"rebuild-exchange",kind:"event-order",title:"Reconstrua a troca",prompt:"Organize a solicitação, sua interpretação e a resposta esperada.",correctFeedback:"Certo. Primeiro a solicitação chega; o receptor a interpreta segundo a regra; depois produz a resposta prevista.",wrongFeedback:"A resposta depende de uma solicitação que chegou e foi interpretada. Reordene esses acontecimentos."}
      ],
      checkpoint:{id:"new-protocol-rule",version:1,title:"Uma regra nova para cada tentativa",objective:"Use a solicitação apresentada, confira a resposta e identifique por que uma mensagem incompatível não foi entendida.",variants:[
        {request:"TEMP?",response:"22 °C",invalid:"OI!",topic:"temperatura"},
        {request:"LIVRE?",response:"SIM",invalid:"ENTRAR!",topic:"disponibilidade"},
        {request:"NOME?",response:"PC-B",invalid:"QUEM?",topic:"identificação"}
      ],correctDiagnosis:"shared-rule",successFeedback:"Você leu uma regra inédita, construiu a solicitação correspondente, observou sua resposta e separou incompatibilidade de mensagem de falha no enlace."},
      achievement:{id:"shared-protocol",title:"Regras compartilhadas",description:"Você construiu uma mensagem válida e explicou como o destinatário interpreta uma solicitação."}
    }
  ];
  const campaign={id:"first-lan",version:1,title:"Primeira LAN",module:"Fundamentos",difficulty:{active:"beginner",available:["beginner","intermediate","experienced"],note:"Esta entrega implementa e valida apenas o percurso Iniciante."},phases};
  function glossaryPopover(key){const item=glossary[key];return "<details class='game-glossary'><summary>"+item.term+"</summary><span>"+item.definition+"</span></details>";}
  return Object.freeze({campaign,phases,glossary,glossaryPopover});
});
