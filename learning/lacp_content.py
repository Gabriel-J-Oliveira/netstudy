"""Conteúdo versionável do checkpoint e das interações curtas de LACP."""

LACP_CHECKPOINT_QUESTIONS = [
    {
        "id":"purpose", "visual":"two-members",
        "prompt":"Uma equipe quer manter dois links físicos entre os switches e tratá-los como uma ligação lógica compatível. Qual resultado descreve a agregação?",
        "options":[
            ("routing", "O grupo escolhe o próximo salto IP para cada rede remota."),
            ("lag", "Os membros elegíveis formam um enlace lógico; vários fluxos podem compartilhar sua capacidade nominal."),
            ("replicate", "Cada conversa é copiada pelos dois membros ao mesmo tempo."),
        ], "answer":"lag",
        "right":"Isso. O LAG representa os membros como um enlace lógico. A distribuição atribui fluxos; não duplica automaticamente uma conversa.",
        "wrong":"Procure a alternativa que fala de membros físicos reunidos em um grupo lógico. LACP não escolhe rotas IP e o LAG não replica uma conversa.",
    },
    {
        "id":"one-flow", "visual":"single-flow",
        "prompt":"Um backup corresponde a um fluxo já atribuído ao membro laranja. Os dois membros têm capacidade nominal de 1 Gb/s. O que é razoável concluir para esse fluxo neste modelo?",
        "options":[
            ("two", "Ele recebe 2 Gb/s nominais porque cada frame usa os dois membros."),
            ("one", "Ele permanece em um membro; a capacidade nominal do grupo não é somada para esta conversa."),
            ("none", "O LACP impede que um fluxo único atravesse uma agregação."),
        ], "answer":"one",
        "right":"Correto. A atribuição preserva o fluxo em um membro. Os 2 Gb/s são capacidade nominal agregada por direção, não a velocidade garantida dessa conversa.",
        "wrong":"A evidência mostra um único fluxo associado ao membro laranja. Não some os membros como se os mesmos frames fossem divididos automaticamente.",
    },
    {
        "id":"distribution", "visual":"flow-map",
        "prompt":"A amostra mostra A e C no membro azul e B no laranja. O que essa distribuição permite concluir?",
        "options":[
            ("balanced", "O LACP precisa mover C para o laranja para equilibrar exatamente os membros."),
            ("replicated", "Cada fluxo foi enviado pelos dois membros para garantir entrega."),
            ("uneven", "O critério pode concentrar vários fluxos no mesmo membro; a diferença, sozinha, não prova falha."),
        ], "answer":"uneven",
        "right":"Isso. A distribuição depende do critério e dos fluxos. O modelo ilustra uma atribuição possível, não uma medição nem garantia de equilíbrio.",
        "wrong":"Compare os rótulos que chegaram a cada membro. A amostra mostra uma distribuição desigual, mas não demonstra erro ou duplicação.",
    },
    {
        "id":"modes", "visual":"active-passive",
        "prompt":"SW-FIN está em Active e SW-ADM em Passive. Os membros e as demais condições são compatíveis. Qual leitura é correta?",
        "options":[
            ("passive", "A negociação não começa porque os dois lados precisam estar em Active."),
            ("success", "A negociação pode começar; isso ainda não garante que todos os membros formarão o grupo."),
            ("static", "Passive inicia a negociação e Active apenas aguarda."),
        ], "answer":"success",
        "right":"Correto. Active pode iniciar e Passive pode responder. A compatibilidade dos membros ainda precisa ser avaliada.",
        "wrong":"Identifique qual lado toma a iniciativa. Active + Passive pode negociar; o modo não garante sozinho que o grupo se formará.",
    },
    {
        "id":"compatibility", "visual":"member-keys",
        "prompt":"Gi0/2 não entrou no grupo. No próprio SW-A, sua chave operacional difere da usada por Gi0/1; SW-B usa outro número, coerente nas duas portas e associado ao parceiro correto. Qual conclusão é sustentada?",
        "options":[
            ("peer-key", "As chaves dos dois switches deveriam ter o mesmo valor numérico; essa diferença excluiu Gi0/2."),
            ("whole-group", "Qualquer membro incompatível derruba necessariamente o grupo inteiro."),
            ("local-key", "A diferença dentro do grupo local pode excluir Gi0/2; os números locais dos dois sistemas não precisam ser iguais."),
        ], "answer":"local-key",
        "right":"Isso. A chave é significativa no contexto do sistema que a usa. O modelo compara coerência dentro de cada lado e as associações informadas com o parceiro.",
        "wrong":"Separe os dois sistemas: números operacionais locais podem diferir. A evidência aponta para a incoerência entre as portas do mesmo SW-A.",
    },
    {
        "id":"partial-failure", "visual":"one-member-down",
        "prompt":"O grupo tinha dois membros ativos. Gi0/1 falha; Gi0/2 continua elegível e min-links é 1. Qual resultado é possível no modelo?",
        "options":[
            ("partial", "O grupo pode continuar UP com 1 Gb/s nominal por direção; fluxos afetados podem ser redistribuídos, com possível interrupção."),
            ("same", "O grupo permanece com 2 Gb/s porque o membro restante herda a capacidade."),
            ("down", "O grupo sempre fica DOWN quando qualquer membro falha."),
        ], "answer":"partial",
        "right":"Correto. Com min-links igual a 1, um membro restante pode manter o LAG operacional. A capacidade nominal cai e a transição pode interromper fluxos.",
        "wrong":"Considere o membro que continua elegível e o valor de min-links. A capacidade diminui, mas o grupo não precisa cair nesta condição.",
    },
    {
        "id":"total-failure", "visual":"all-members-down",
        "prompt":"SW1 e SW2 perdem os dois membros do LAG. Não há outro caminho mostrado no diagrama. O que se pode afirmar?",
        "options":[
            ("recover", "A comunicação é restabelecida automaticamente por uma rota que não aparece na topologia."),
            ("stp-only", "O STP mantém o enlace lógico encaminhando mesmo sem membro físico ativo."),
            ("down", "O LAG fica DOWN e não transporta o tráfego. O STP poderá recalcular; um caminho alternativo determinará se a comunicação volta."),
        ], "answer":"down",
        "right":"Correto. Sem membros, o enlace lógico fica indisponível. O Spanning Tree poderá recalcular; a topologia precisa conter um caminho alternativo para a comunicação se restabelecer.",
        "wrong":"Sem membro ativo, o LAG não transporta tráfego. Não invente um caminho que não aparece; STP pode recalcular, e a existência de alternativa determina a recuperação.",
    },
    {
        "id":"stp-view", "visual":"stp-link-pair",
        "prompt":"Compare as duas ligações entre SW1 e SW2. Qual delas o STP considera um enlace lógico único nesta situação?",
        "options":[
            ("independent", "Os dois cabos independentes, sem agregação válida."),
            ("logical", "Os dois membros reunidos por uma agregação LAG válida."),
            ("disabled", "Nenhuma; membros de um LAG deixam de participar do Spanning Tree."),
        ], "answer":"logical",
        "right":"Correto. Uma agregação válida é apresentada ao STP como um enlace lógico. Cabos independentes continuam sujeitos às decisões normais do protocolo.",
        "wrong":"A diferença é se os cabos formam ou não um LAG válido. Só nesse caso o STP vê um enlace lógico agrupado.",
    },
]

LACP_RAPID_FIRE = [
    {
        "id":"roles", "kind":"association", "prompt":"Associe cada elemento à função que exerce no enlace.",
        "cards":[("lag", "LAG / Port-channel"), ("lacp", "LACP"), ("distribution", "Critério de distribuição")],
        "targets":[("group", "Agrupar membros físicos em um enlace lógico"), ("negotiate", "Negociar e manter a agregação"), ("assign", "Distribuir fluxos entre membros elegíveis")],
        "answer_map":{"lag":"group", "lacp":"negotiate", "distribution":"assign"},
        "pair_feedback":{
            "lag":"LAG é o grupo lógico; não é o protocolo de negociação nem o critério que escolhe o membro de cada fluxo.",
            "lacp":"LACP negocia e mantém o grupo; ele não distribui os fluxos de dados.",
            "distribution":"O critério atribui fluxos aos membros elegíveis; não cria o grupo nem negocia com o parceiro.",
        },
        "right":"Associações corretas. LAG agrupa; LACP negocia e mantém; o critério de distribuição atribui fluxos.",
    },
    {
        "id":"flow-member", "kind":"flow-member", "prompt":"Um fluxo de backup já atravessou o membro laranja. Não houve falha. Se ele continuar no mesmo LAG, qual membro o modelo mantém para esse fluxo?",
        "options":[("member-1", "Membro azul"), ("member-2", "Membro laranja")], "answer":"member-2",
        "right":"Correto. O fluxo permanece no membro laranja nesta atribuição. O desenho confirma o caminho selecionado.",
        "wrong":"Siga a atribuição inicial do fluxo no diagrama; sem falha ou nova seleção, ele continua no mesmo membro.",
    },
    {
        "id":"mode-prediction", "kind":"mode-prediction", "prompt":"Leia os modos dos dois switches e preveja se há quem inicie a negociação.",
        "scenarios":[
            {"id":"active-active", "label":"SW1 Active · SW2 Active", "mode_a":"active", "mode_b":"active"},
            {"id":"active-passive", "label":"SW1 Active · SW2 Passive", "mode_a":"active", "mode_b":"passive"},
            {"id":"passive-passive", "label":"SW1 Passive · SW2 Passive", "mode_a":"passive", "mode_b":"passive"},
        ],
        "right":"Com ao menos um lado Active, a negociação pode começar. Isso não garante que todos os membros serão selecionados.",
        "wrong":"Active toma a iniciativa; Passive pode responder. Se os dois aguardam em Passive, não há quem inicie a negociação.",
    },
    {
        "id":"failure-prediction", "kind":"failure-prediction", "prompt":"Dois membros de 1 Gb/s estão UP. SW1 perde Gi0/1; Gi0/2 permanece elegível e min-links = 1. Faça uma previsão, depois execute a falha na topologia.",
        "options":[
            ("up-one", "O LAG pode seguir UP com 1 Gb/s nominal por direção; os fluxos afetados podem sofrer interrupção."),
            ("down-all", "O LAG cai sempre que um membro falha, mesmo com outro elegível e min-links = 1."),
        ], "answer":"up-one",
        "right":"Previsão coerente. Agora execute a falha: o modelo destacará o cabo, pausará fluxos afetados e mostrará sua redistribuição possível.",
        "wrong":"Use a condição dada: resta um membro elegível e min-links é 1. A capacidade cai, mas o grupo pode continuar operacional.",
    },
    {
        "id":"stp-view", "kind":"topology-choice", "prompt":"Qual desenho representa os membros que o STP trata como um enlace lógico único?",
        "options":[("independent", "Enlaces físicos independentes"), ("logical", "Dois membros em uma agregação válida")], "answer":"logical",
        "right":"Correto. A agregação válida se apresenta ao STP como um enlace lógico. Cabos não agregados continuam sendo enlaces distintos.",
        "wrong":"Procure o desenho em que os dois membros pertencem ao mesmo grupo LAG. Cabos independentes não formam esse enlace lógico.",
    },
]
