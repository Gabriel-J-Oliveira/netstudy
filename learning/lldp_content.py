"""Conteúdo da aula LLDP/CDP: Rapid Fire e checkpoint de vizinhança."""

LLDP_TERMS = [
    ("lldp", "LLDP", "Link Layer Discovery Protocol, padrão aberto de descoberta de vizinhos definido pelo IEEE 802.1AB."),
    ("cdp", "CDP", "Cisco Discovery Protocol, protocolo de descoberta proprietário da Cisco, também suportado por alguns equipamentos de terceiros."),
    ("lldpdu", "LLDPDU", "Unidade de dados de descoberta LLDP que reúne campos de identificação do equipamento e da porta."),
    ("tlv", "TLV", "Tipo, tamanho e valor: forma de organizar campos de informação em um anúncio. Aqui interessa apenas reconhecer cada campo."),
    ("chassis-id", "Chassis ID", "Identifica o equipamento que enviou o anúncio."),
    ("port-id", "Port ID", "Identifica a porta remota anunciada pelo vizinho."),
    ("neighbor-table", "Tabela de vizinhos", "Registra anúncios recebidos em uma interface local; não é tabela MAC nem tabela ARP."),
    ("lldp-med", "LLDP-MED", "Extensão de LLDP para ambientes de mídia, como telefonia IP. Fica fora do escopo desta aula."),
]

RAPID_FIRE = [
    {
        "id":"fields", "kind":"association", "prompt":"Associe cada campo do anúncio ao que ele identifica.",
        "cards":[("chassis","Chassis ID"),("port","Port ID"),("ttl","TTL")],
        "targets":[("equipment","Equipamento anunciado"),("interface","Porta anunciada"),("validity","Validade da informação")],
        "answer_map":{"chassis":"equipment","port":"interface","ttl":"validity"},
        "right":"Cada campo informa uma coisa diferente: equipamento, porta remota e duração da entrada.",
        "pair_feedback":{"chassis":"Chassis ID identifica o equipamento que se apresentou.","port":"Port ID é a porta do vizinho, não a interface local onde o anúncio chegou.","ttl":"TTL limita por quanto tempo a informação pode permanecer sem renovação."},
    },
    {
        "id":"ports", "kind":"port-mapping", "prompt":"SW-ADM recebeu este registro: local Gi0/24, vizinho SW-CORE, porta remota Gi0/1. Marque as duas pontas no desenho.",
        "local_device":"admin", "local_port":"Gi0/24", "remote_device":"core", "remote_port":"Gi0/1",
        "right":"Correto: Gi0/24 pertence ao equipamento que mantém a tabela; Gi0/1 foi anunciada pelo vizinho.",
        "wrong":"Observe de qual switch é a tabela. Sua interface é a local; a outra foi anunciada pelo vizinho.",
    },
    {
        "id":"compatibility", "kind":"compatibility", "prompt":"Escolha a situação, faça uma previsão e só então revele os anúncios.",
        "scenarios":[
            {"id":"cisco-cdp","label":"Cisco + Cisco · CDP ativo","protocols":["cdp","cdp"],"expected":True},
            {"id":"mixed-lldp","label":"Cisco + outro fabricante · LLDP ativo","protocols":["lldp","lldp"],"expected":True},
            {"id":"split-protocol","label":"Um transmite CDP; o outro transmite somente LLDP","protocols":["cdp","lldp"],"expected":False},
        ],
        "right":"A descoberta depende de ambos usarem um protocolo compatível, habilitado para transmissão e recepção.",
        "wrong":"Protocolos diferentes não se traduzem automaticamente. LLDP pode ser usado por fabricantes distintos quando habilitado nos dois lados.",
    },
    {
        "id":"expiry", "kind":"expiry-timeline", "prompt":"Um registro LLDP tem TTL de 15 s. A última renovação ocorreu em t=0 e a transmissão parou. Marque quando ele expira.",
        "points":[("5","5 s"),("10","10 s"),("15","15 s")], "answer":"15",
        "right":"Sem novos anúncios, o registro permanece válido durante o TTL e expira em t=15 s neste modelo.",
        "wrong":"O TTL começa na última informação recebida. Ele não desaparece no instante em que a transmissão é interrompida.",
    },
    {
        "id":"rebuild", "kind":"topology-choice", "prompt":"Duas tabelas mostram SW-CORE Gi0/2 ↔ SW-FIN Gi0/24. Selecione o cabo que representa essa evidência.",
        "options":[("other-a","SW-CORE Gi0/1 ↔ SW-ADM Gi0/24"),("core-finance","SW-CORE Gi0/2 ↔ SW-FIN Gi0/24"),("other-b","SW-FIN Gi0/8 ↔ TEL-01 Eth0")],
        "answer":"core-finance", "right":"As duas entradas se complementam: porta local de um lado e porta remota anunciada pelo outro.",
        "wrong":"Compare os dois pares de interface da tabela antes de escolher o cabo.",
    },
]

CHECKPOINT_QUESTIONS = [
    {"id":"purpose","prompt":"Uma equipe precisa identificar o equipamento conectado a Gi1/0/18 sem seguir o cabo. Qual evidência ajuda diretamente?","options":[("mac","Uma entrada na tabela MAC com o endereço de origem de um host."),("neighbor","Um anúncio de descoberta recebido na interface, com identidade do equipamento e porta remota."),("route","Uma rota IPv4 para a sub-rede do equipamento.")],"answer":"neighbor","visual":"neighbor-purpose","right":"Um anúncio de vizinho pode identificar quem se apresentou naquela conexão local.","wrong":"Procure uma mensagem de descoberta recebida naquela interface; tabelas MAC e de rotas respondem a outras perguntas."},
    {"id":"fields","prompt":"Um anúncio contém Chassis ID, Port ID, TTL e o marcador End. Qual leitura está correta?","options":[("required","Chassis ID, Port ID e TTL são informações obrigatórias; End encerra a sequência. Nome e endereço de gerenciamento podem ser opcionais."),("all-required","System Name e Management Address são necessários em todo anúncio."),("local-port","Port ID sempre identifica a interface local que recebeu o anúncio.")],"answer":"required","visual":"lldp-fields","right":"Os campos essenciais identificam chassi, porta remota e validade; outros dados podem ser anunciados opcionalmente.","wrong":"Separe os campos obrigatórios dos opcionais e não confunda Port ID remoto com a interface local."},
    {"id":"interfaces","prompt":"Na tabela de R-SALA, Gi0/7 mostra vizinho SW-PISO e porta remota Ethernet1/3. Qual interface está no próprio R-SALA?","options":[("remote","Ethernet1/3, pois foi anunciada pelo vizinho."),("local","Gi0/7, porque é a interface local da tabela consultada."),("both","As duas interfaces pertencem ao R-SALA.")],"answer":"local","visual":"local-remote","right":"A interface da linha pertence ao equipamento cuja tabela foi consultada; a porta remota veio no anúncio.","wrong":"A tabela descreve uma visão local. Identifique primeiro de qual equipamento ela é."},
    {"id":"protocols","prompt":"Um switch Aruba compatível com LLDP conecta-se a um Cisco. LLDP está habilitado nos dois lados; CDP não. O que pode ocorrer?","options":[("cdp-only","Não haverá descoberta porque LLDP só funciona entre equipamentos não Cisco."),("lldp","Eles podem descobrir-se por LLDP, padrão aberto disponível em equipamentos de diferentes fabricantes."),("translate","CDP traduz automaticamente os anúncios para LLDP.")],"answer":"lldp","visual":"protocol-compat","right":"LLDP é um padrão aberto e não é exclusivo de equipamentos não Cisco.","wrong":"A marca do equipamento não determina exclusividade de LLDP. Considere o protocolo habilitado nos dois lados."},
    {"id":"direction","prompt":"SW-LAB transmite LLDP. SW-EDGE recebe, mas sua transmissão está desativada. O enlace físico está UP. O que as tabelas mostram?","options":[("one-way","SW-EDGE pode aprender SW-LAB; SW-LAB não recebe anúncio de SW-EDGE nesse cenário."),("physical","A ausência de resposta prova falha física do cabo."),("both","Os dois lados sempre aprendem um ao outro mesmo sem transmitir.")],"answer":"one-way","visual":"direction","right":"Transmissão e recepção são independentes; a descoberta pode ser unidirecional com o enlace UP.","wrong":"Uma ponta pode receber sem transmitir. Isso, por si só, não indica que o cabo caiu."},
    {"id":"ttl","prompt":"O registro de vizinho tem TTL 20 s e recebeu o último anúncio em t=40 s. Nenhum anúncio ou link-down acontece depois. Quando expira?","options":[("50","Em t=50 s, ao completar apenas 10 s."),("60","Em t=60 s, 20 s após a última renovação."),("immediate","Imediatamente quando o próximo anúncio não chega.")],"answer":"60","visual":"expiry","right":"A validade termina 20 segundos depois do último anúncio recebido: t=60 s.","wrong":"Conte o TTL a partir do último anúncio recebido; a ausência de uma renovação não apaga a linha instantaneamente."},
    {"id":"scope","prompt":"SW-ANDAR recebeu anúncios de SW-CORE e AP-02, ligados a portas distintas. O que isso permite concluir sobre TEL-02 atrás de outro switch?","options":[("immediate","A lista identifica vizinhos imediatos; não comprova descoberta direta de todo equipamento atrás de outro switch."),("broadcast","LLDP atravessa os switches como broadcast de usuário e deve listar todos os hosts."),("missing","Se TEL-02 não aparece, não existe fisicamente na rede.")],"answer":"immediate","visual":"immediate-neighbor","right":"O anúncio é local ao enlace. Um mapa maior pode ser reconstruído reunindo tabelas de vários equipamentos.","wrong":"Não trate descoberta de vizinho como inventário global ou broadcast de dados do usuário."},
    {"id":"topology","prompt":"A tabela de SW-CAMPUS aponta Gi0/3 → SW-SETOR porta Gi0/48; a tabela de SW-SETOR confirma Gi0/48 → SW-CAMPUS Gi0/3. Qual cabo corresponde às evidências?","options":[("wrong-port","SW-CAMPUS Gi0/3 ↔ SW-SETOR Gi0/47"),("correct-link","SW-CAMPUS Gi0/3 ↔ SW-SETOR Gi0/48"),("reverse-local","SW-CAMPUS Gi0/48 ↔ SW-SETOR Gi0/3")],"answer":"correct-link","visual":"topology-rebuild","right":"As duas visões confirmam o mesmo enlace com portas locais e remotas invertidas entre as tabelas.","wrong":"Cruze as linhas de ambos os equipamentos: porta local em uma ponta é a remota na tabela da outra ponta."},
]
