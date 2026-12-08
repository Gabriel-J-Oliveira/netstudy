# NetStudy — Planejamento pedagógico geral

**Versão 1.0 — 30/11/2026**  
**Branch:** `codex/trilha-pedagogica`  
**Marco:** `48341dfc60445c7d0c5161c20f6cb0d947ea8cff` — encerramento pedagógico de Spanning Tree.  
**Leitura obrigatória** antes de planejar, implementar ou homologar conteúdos novos. Este documento reúne metodologia, template de aula, catálogo de componentes, critérios de aceite e roadmap. Atualizar decisões duráveis conforme a aprovação do responsável pelo produto.

## 1. Identidade do NetStudy

Ensinar redes mediante experiências visuais, curtas e práticas. O aluno deve construir um modelo mental, observar evidências, prever, intervir e interpretar consequências. A aula deve parecer conduzida por um professor, não uma apostila, uma prova ou um painel de configuração.

- Referências de qualidade: IPv4, ARP, MAC, Encapsulamento, Trunk 802.1Q e os componentes refinados de Spanning Tree.
- Teoria interativa e diagnóstico são distintos. A bancada integrada permanece reservada a cenários de troubleshooting; a aula não deve virar outra bancada.
- Preservar identidade visual, navegação, popovers contextuais, progresso, motores existentes, orquestrador e contratos de exercícios/GNS3.
- Liberdade para bibliotecas de frontend, GSAP, SVG, animações e ilustrações quando agregarem valor pedagógico. Não criar dependências apenas por aparência.
- Português brasileiro natural, direto e tecnicamente preciso. Evitar jargão prematuro e redação genérica de apostila.
- Metáforas não equivalem a implementações de fabricantes nem a garantias de comportamento em produção.

## 2. Aprendizados de Spanning Tree

| Problema observado | Regra daqui em diante |
|---|---|
| Decisões pedagógicas durante a implementação | Aprovar roteiro e especificação visual antes de codificar. |
| Siglas e controles antes de contexto | Explicar problema e finalidade; ensinar pré-requisitos antes de cobrar. |
| Metáforas abstratas e diagramas genéricos | Objetos reconhecíveis, correspondência técnica explícita e limites da analogia. |
| Animações que apenas mudam texto ou cor | Mostrar eventos, trajetórias, estados, evidências e consequências sincronizadas. |
| Selects e perguntas binárias repetitivas | Variar associação, seleção em topologia, ordenação, previsão e interpretação. |
| Alternativas absurdas e respostas óbvias | Distratores plausíveis; solicitar previsão antes de revelar resultado. |
| Testes verdes com experiência visual ruim | Verificar navegador, estados antes/depois, desktop, mobile e teclado. |
| Versão local divergente do GitHub | Confirmar branch, SHA, worktree, processo, porta e recursos estáticos servidos. |
| Crescimento de 14 para 25 páginas impressas | Substituir componentes fracos, não acumular. A impressão é evidência parcial, não medida direta do tempo de estudo. |
| Refinamentos sucessivos sem encerramento | Uma implementação principal e, idealmente, uma rodada consolidada de correções. Reabrir apenas defeitos relevantes. |

**Ilustração** mostra a estrutura. **Animação** mostra um acontecimento. **Experiência** convida o aluno a prever, agir e interpretar. Escolher o recurso de menor complexidade que cumpra o objetivo; nem tudo precisa ser interativo. Movimento sem significado não é aprendizado.

## 3. Método pedagógico padrão

Aplicar por grupos coerentes de conceitos, sem repetir mecanicamente sete blocos para cada termo:

1. Despertar curiosidade com um problema concreto.
2. Construir uma conexão mental com metáfora ou situação profissional familiar.
3. Traduzir a comparação para redes e explicitar seus limites.
4. Demonstrar o mecanismo com uma narrativa visual de acontecimentos.
5. Interagir: hipótese → evidência → intervenção → interpretação, quando adequado.
6. Consolidar por Rapid Fire variado, feedback específico e situação inédita.
7. Avaliar no checkpoint a compreensão, não apenas a memorização.

A demonstração guiada precede controles avançados. Experimentos livres podem ficar recolhidos em “Experimente você mesmo”. Não revelar solução antes da hipótese. Não cobrar conhecimento que ainda não foi apresentado.

## 4. Processo de desenvolvimento

| Fase | Responsável | Entrega |
|---|---|---|
| A — Projeto pedagógico | Responsável pelo produto + ChatGPT | Objetivos, escopo, sequência, textos, metáforas e atividades aprovados. |
| B — Projeto visual e funcional | Responsável + ChatGPT | Composição, entidades, estados, trajetórias, ações, resultados e protótipos essenciais. |
| C — Implementação | Codex | Aula funcional conforme especificação, com reutilização e validação de cada seção. |
| D — Homologação | Responsável + ChatGPT | Comparação entre especificação, código e evidências; lista única de correções. |
| E — Encerramento | Codex + responsável | Correções relevantes, testes, documentação, publicação e avanço. |

O Codex materializa o projeto de ensino, não redefine unilateralmente a narrativa. Caso haja incompatibilidade técnica, documentar a alternativa e suas consequências. Não substituir experiências por formulários genéricos. Não criar um framework completo agora; extrair componentes reutilizáveis incrementalmente.

### Regras de execução

- Ler este documento e instruções locais do repositório antes de editar.
- Verificar branch, HEAD e status; integrar atualizações remotas sem sobrescrever trabalho local alheio.
- Não usar reset destrutivo, force push ou merge na main sem autorização.
- Preservar contratos de exercícios, navegação, identificadores persistidos e outros conteúdos.
- Validar cada componente no navegador antes de seguir; testes de presença de HTML não substituem testes de comportamento.
- Entregar SHA, arquivos, testes, evidências desktop/mobile, estados relevantes, URL local e limitações. Confirmar SHA remoto e versão efetivamente servida.
- Uma rodada de refinamento é meta, não proibição de corrigir bugs. Classificar bloqueante, melhoria pontual e cosmético; encerrar quando os critérios obrigatórios estiverem cumpridos.

## 5. Template de planejamento de novas aulas

Preencher antes da implementação:

- Título, identificador estável, posição na trilha, pré-requisitos e próximo conteúdo.
- Objetivos observáveis: o que o aluno deverá explicar, prever e interpretar.
- Escopo obrigatório, aprofundamento opcional e temas fora de escopo.
- Sequência de seções, textos-base, metáforas, limites técnicos e transições.
- Por experiência: propósito, composição visual, entidades, legendas, estado inicial, ação, sequência de estados, resultado determinístico, feedback, nova tentativa, reinício e comportamento acessível.
- Rapid Fire: enunciado, evidência, ação, solução e feedback; evitar duplicação do checkpoint.
- Checkpoint: situações inéditas, respostas justificadas, progresso, persistência, revisão e links.
- Orçamento de extensão: poucos blocos coesos, textos curtos, demonstrações úteis; aprofundamento recolhível.
- Dependências e reutilização, invariantes técnicas, critérios específicos de aceite, testes e evidências.

## 6. Catálogo de componentes reutilizáveis

| Componente | Uso e referências internas |
|---|---|
| Topologia interativa | Seleção de interfaces, caminhos e falhas; STP, MSTP, Trunk. |
| Frames animados | Origem, destino, trajetória, tag, descarte e recepção; Loops, Encapsulamento, ARP. |
| Comparação sincronizada | Mesmo estímulo em cenários distintos; RSTP e proteções. |
| Associação visual | Campos/funções, papéis/portas, ferramentas/chamados. |
| Linha do tempo | Negociação, estados e reconvergência. |
| Ordenação | Sequências de mensagens e eventos. |
| Chamados de suporte | Situações curtas com evidências e escolha de recurso, sem duplicar a bancada. |
| Popovers contextuais | Vocabulário no momento em que surge. |
| Checkpoint estruturado | Uma situação por vez, feedback, nova tentativa, progresso e revisão. |
| Metáfora sincronizada | Objeto familiar traduzido para rede; Encapsulamento, Trunk, MSTP. |

Inspecionar templates, CSS, JS e modelos concretos antes de reutilizar. Não assumir que os componentes já são APIs genéricas.

## 7. Checklist de homologação

- [ ] Problema e finalidade precedem solução e controles.
- [ ] Termos e pré-requisitos apresentados no momento adequado.
- [ ] Texto natural, preciso e sem redundância; metáforas reconhecíveis e limites claros.
- [ ] Animações evidenciam causa e efeito; resultados coerentes com o modelo.
- [ ] Interações têm finalidade pedagógica; previsão precede revelação.
- [ ] Rapid Fire e checkpoint variados, sem alternativas absurdas ou padrões previsíveis; feedback específico.
- [ ] Cenários novos verificam transferência do conhecimento.
- [ ] Extensão proporcional, sem repetição de demonstrações ou configuração avançada prematura.
- [ ] Precisão técnica e testes determinísticos, inclusive falhas, reinício e estados-limite.
- [ ] Desktop e 360 px, teclado, foco, movimento reduzido; sem cortes ou overflow desnecessário.
- [ ] Progresso, retomada, erros, conclusão e compatibilidade verificados.
- [ ] Demais aulas, motores e identificadores de progresso preservados.
- [ ] Testes Django/Node pertinentes e suíte completa quando viável; manage.py check, sintaxe JS, git diff --check.
- [ ] Evidências reais de navegador antes/depois, ações e feedbacks; não só capturas iniciais.
- [ ] Recursos estáticos versionados; servidor e SHA remoto correspondem.
- [ ] Relatório de entrega e limitações; sem merge main não autorizado.

## 8. Estado atual e roadmap

Spanning Tree: revisão pedagógica encerrada no marco `48341df`; 12 situações estruturadas e síntese interativa. O Codex reportou 286 testes Django e 38 Node aprovados e validação de navegador; a revisão externa confirmou o código, sem executar o navegador.

### Dois defeitos funcionais pendentes — commit separado

1. **Migração/retomada do checkpoint:** v2 recupera índice sem respostas antigas verificáveis; se faltar questão anterior, a conclusão atualmente volta à última questão. Retomar pela primeira questão sem resposta válida, inclusive ao migrar v2. Não conceder conclusão falsa, nem deixar o aluno preso. Preservar respostas verificáveis da v3, conceitos de revisão e demais aulas. A mensagem de migração deve informar a necessidade real de revalidar.
2. **Questão 7:** o renderizador genérico de rotas usa SW-A/B/C/RAIZ, mas o cenário RSTP usa SW1/2/3. Desenhar a topologia correta com enlace falho e alternativa identificável; alinhar rótulos e seleção às evidências.

Cobrir ambos com testes, sem reabrir a revisão pedagógica ou visual de STP. Preservar as 12 situações.

### Ordem de desenvolvimento acordada

1. LACP e Link Aggregation (próximo incremento).
2. LLDP e CDP.
3. Port Security.
4. Switch Layer 3 e SVI.
5. NAT e PAT.

Não implementar todos de uma vez. A trilha tinha 20 aulas antes de LACP e LLDP/CDP. LACP foi implementada após Spanning Tree; LLDP/CDP foi inserida logo depois de LACP e antes de Default Gateway, pela continuidade de Camada 2. Conferir navegação, numeração e referências sem renomear IDs persistidos. Não criar links mortos para conteúdos futuros. A seção 9 registra a implementação de LACP.

## 9. Primeira aplicação do método: LACP e Link Aggregation

**Título proposto:** LACP e Link Aggregation — vários cabos, um enlace lógico.  
**Pré-requisitos:** Ethernet, switch, VLAN/Trunk e Spanning Tree.  
**Objetivos:** explicar por que agregar enlaces; distinguir banda agregada de velocidade de um fluxo; interpretar active/passive; prever efeito da falha de um membro; compreender por que STP enxerga uma agregação válida como enlace lógico.

**Escopo:** agregação, distribuição por fluxo, negociação LACP, falha de membro, relação com STP e compatibilidade. Aprofundamento opcional: agregação estática, critérios de distribuição e min-links. Fora do escopo: MLAG/vPC, comandos específicos de fabricantes, novo laboratório GNS3 e algoritmo completo de hashing.

### 9.1 — Um cabo virou gargalo

Texto-base: “Imagine dois switches que concentram o tráfego de vários computadores. Todos precisam atravessar o mesmo cabo de 1 Gb/s. Quando várias conversas acontecem ao mesmo tempo, elas passam a disputar esse espaço. E se pudéssemos utilizar mais de um cabo como um único enlace lógico?”

**Metáfora:** estrada de duas faixas no mesmo sentido; vários veículos podem ocupar faixas diferentes, mas um veículo não anda em duas faixas ao mesmo tempo. Não equiparar velocidade do veículo a throughput, nem sugerir que LACP decide rotas.

**Visual:** comparação de estrada de uma e duas faixas, com carros reconhecíveis; ao lado ou abaixo, dois switches e PCs, primeiro um cabo, depois dois membros delimitados por uma chave de agrupamento “LAG / Port-channel”. Animar tráfego simultâneo, sem alternar arbitrariamente os frames de um fluxo. Mostrar capacidade nominal agregada de 1 versus 2 Gb/s por direção, não throughput garantido. LAG é a agregação lógica; LACP é o protocolo que negocia e mantém a agregação, não o mecanismo de distribuição do tráfego.

### 9.2 — Mais capacidade não significa duplicar uma transferência

Texto-base: “Dois cabos de 1 Gb/s podem atender mais conversas ao mesmo tempo. Mas uma única conversa normalmente continua limitada ao membro em que foi colocada. O switch usa um critério de distribuição, frequentemente baseado em campos dos endereços ou portas, para preservar a ordem dos frames de um fluxo.”

**Experiência:** dois switches, dois membros, fluxos A/B/C com origem e destino. Selecionar um fluxo ou vários. Pedir previsão sobre alcançar 2 Gb/s com um fluxo antes de revelar. Usar distribuição determinística simplificada e identificada como didática. Demonstrar cenário balanceado (duas conversas em membros distintos) e colisão (duas conversas no mesmo membro). Cada fluxo possui cor e rótulo constantes. Indicar ocupação por membro e capacidade nominal. Explicar que hash, campos configurados, equipamento e demanda influenciam a distribuição; não há garantia de equilíbrio. Congestionamento apenas ilustrativo, sem fingir medir throughput real.

### 9.3 — Como os switches concordam?

Texto-base: “Não basta ligar dois cabos. Os equipamentos precisam saber quais interfaces pertencem ao mesmo grupo e se o outro lado está disposto a formar a agregação. O LACP troca mensagens de controle para construir e manter esse acordo.”

**Visual:** retomar bilhetes de STP, agora rotulados LACPDU, sem confundir protocolos. Dois switches com duas portas físicas cada; mensagens animadas por membro. Introduzir active (inicia negociação) e passive (responde). Demonstração guiada antes de liberar controles. Cenários:

- Active + active: negociação possível, assumindo compatibilidade.
- Active + passive: negociação possível, assumindo compatibilidade.
- Passive + passive: não inicia negociação LACP.

Exibir resultado por membro e estado lógico do grupo. A combinação de modos sozinha não garante formação. Membro incompatível pode não ser selecionado; ação precisa depende da plataforma/configuração. Exemplo didático de incompatibilidade de parâmetros locais de agrupamento, sem prometer que LACP verifica automaticamente VLANs em ambos os lados. Agregação estática é alternativa opcional, não modo LACP. LACPDU não confirma entrega de dados e LACP não calcula o hash de tráfego.

### 9.4 — O que acontece quando um cabo falha?

Texto-base: “Quando os membros formam um enlace lógico válido, o STP considera o grupo como um enlace. Se um membro falhar, o grupo pode continuar operacional através dos restantes, mas perde capacidade. Se o grupo inteiro ficar indisponível, a topologia pode precisar reconvergir.”

**Visual guiado:** LAG com dois membros e fluxos distribuídos. Aluno prevê efeito e desliga um cabo. Mostrar fluxos afetados sendo redistribuídos quando possível e capacidade nominal caindo de 2 para 1 Gb/s por direção. Mostrar possível perda/transição e desequilíbrio, sem prometer recuperação instantânea ou transparente. Se min-links exigir mais membros elegíveis, o LAG pode cair; tratar como detalhe opcional. Desligar o último membro: enlace lógico down, comunicação interrompida e possibilidade de reconvergência STP caso exista caminho alternativo. Reinício e restauração.

**Comparação compacta:** dois enlaces independentes em topologia redundante podem ter uma porta bloqueada por STP; uma agregação válida aparece como um enlace lógico. Não sugerir que conectar cabos sem agregação desativa STP.

### 9.5 — Rapid Fire

Quatro ou cinco interações curtas:

1. Associar cabo físico, LAG e LACP às funções (associação visual).
2. Prever distribuição em dois cenários de fluxo (seleção e observação).
3. Associar combinações active/passive à possibilidade de negociação (cartões; compatibilidade assumida).
4. Selecionar um membro para provocar falha e prever efeito na capacidade e estado lógico.
5. Se necessário, interpretar incompatibilidade ou identificar agrupamento versus enlace independente.

Feedback deve apontar evidência, explicar causa e permitir nova tentativa. Não revelar a resposta na própria pergunta, nem repetir todos os controles das seções.

### 9.6 — Síntese e checkpoint

Síntese: membros físicos → LAG → LACP negocia → distribuição por fluxo → capacidade e tolerância a falha → STP vê enlace lógico válido. Concluir: “Agregar enlaces não transforma uma conversa em várias. Organiza vários caminhos físicos para transportar conversas por um enlace lógico.”

Checkpoint com alvo de oito situações inéditas: finalidade da agregação; banda agregada versus fluxo único; distribuição desigual; active/passive; incompatibilidade; falha de membro; falha total (min-links apenas se ensinado); relação LAG/STP. Usar novos valores, nomes e cenários, associação e seleção visual. Não entregar cálculos nas alternativas. Preservar progresso, nova tentativa, feedback e revisão. Reutilizar infraestrutura existente ou extensão contextual retrocompatível.

### 9.7 — Especificação visual e funcional

- Paleta e tipografia existentes. Cabos individuais distinguíveis, contorno do LAG, fluxos com cores e rótulos além de cor, legendas e estados claros.
- Estrada reconhecível, não retângulos genéricos. Comparação direta com topologia. Movimentos, textos e resultados sincronizados.
- Modelo determinístico pequeno, isolado do DOM: membros, compatibilidade, modos, disponibilidade, distribuição por fluxo e capacidade nominal. Não simular toda a pilha Ethernet.
- Estados iniciais claros, ação guiada antes dos controles, reset, pausa quando aplicável, teclado e movimento reduzido. Mobile legível.
- Limite de extensão: quatro blocos de explicação/demonstração, um Rapid Fire e uma síntese/checkpoint. Evitar longas tabelas, telas administrativas e repetição.

### 9.8 — Aceite específico

Demonstrar e testar: um fluxo permanece em um membro; múltiplos fluxos podem distribuir-se ou colidir; active/passive funciona no cenário compatível, passive/passive não inicia; membro incompatível não é contado como elegível no modelo; falha parcial reduz capacidade e pode manter o LAG UP; falha total derruba o LAG; STP não trata membros válidos como enlaces independentes. Verificar as oito situações, progresso e responsividade. Registrar evidências antes/depois e SHA. Não aprovar apenas por testes verdes.

### 9.9 — Refinamento final aplicado

**Concluído na aula LACP:** a introdução agora compara visualmente Active + Active, Active + Passive e Passive + Passive antes da demonstração controlada por cliques. A explicação de compatibilidade deixa explícito que as chaves operacionais são locais a cada sistema: os valores numéricos dos peers podem diferir, enquanto os membros de cada lado precisam ser coerentes e associados ao parceiro esperado. O modelo e seus testes refletem essa regra.

A falha parcial usa a mesma topologia de dois switches e dois membros coloridos. O aluno prevê antes de interromper o membro azul, observa a interrupção dos fluxos que o utilizavam e avança manualmente para uma redistribuição possível; o estado UP e a capacidade nominal caem para um membro. A falha total também fica explícita. Não há autoplay nem promessa de recuperação transparente. A explicação de STP é: “Se o enlace lógico ficar indisponível, o Spanning Tree poderá recalcular a topologia. A existência de um caminho alternativo determinará se a comunicação poderá ser restabelecida.”

O Rapid Fire mantém cinco itens, agora com associação LAG/LACP/distribuição, seleção de membro em um diagrama, previsão das combinações de modo, previsão seguida de execução visual da falha e comparação de desenhos de enlaces independentes versus LAG. O checkpoint conserva seus oito IDs e progresso, inclui evidências visuais curtas e alterna deterministicamente a posição correta entre as alternativas.

**Limites mantidos:** topologia determinística de dois switches e até dois membros; capacidades são nominais e ilustrativas; redistribuição após falha é uma possibilidade didática, não uma garantia de plataforma; não há comandos específicos de fabricante, MLAG/vPC, laboratório GNS3 novo ou algoritmo completo de hashing.

## 10. Nova aula: LLDP e CDP — Descoberta de vizinhos

**Estado: implementada na trilha após LACP e antes de Default Gateway.** A experiência apresenta descoberta local por anúncios, campos LLDPDU/TLV, renovação e expiração por TTL, compatibilidade de protocolo, transmissão e recepção independentes e reconstrução de topologia a partir de várias tabelas locais. Inclui uma demonstração determinística com cinco dispositivos e quatro enlaces, cinco interações Rapid Fire e checkpoint de oito situações com progresso em sessão.

O modelo está em `static/js/lldp-model.js`; a página e as interações estão em `templates/learning/lldp_cdp_concept.html`, `static/js/lldp-concept.js` e `static/css/lldp-concept.css`; conteúdo e avaliações ficam em `learning/lldp_content.py` e nas views LLDP/CDP. A topologia é ilustrativa: apenas vizinhos diretamente conectados são descobertos, não há consulta a equipamentos reais e não se implementa o wire format completo dos protocolos. A demonstração de TTL usa avanço manual de tempo; não há temporizadores de parede nem autoplay.

**Aceite aplicado:** não assumir que ausência de uma entrada prova ausência física; distinguir interface local de porta remota; demonstrar que receber não exige transmitir; distinguir LLDP aberto de CDP proprietário e não traduzido; mostrar expiração sem derrubar o enlace; não inferir inventário global de uma tabela local.

## 11. Continuidade

Este documento é a referência durável para novos chats e implementações. Preservar os documentos específicos existentes, incluindo `docs/SPANNING_TREE_REVIEW.md`. Atualizar apenas decisões aprovadas e estado real do roadmap. Para cada novo conteúdo, definir roteiro e especificação antes de codificar. Não reabrir aulas encerradas por preferência cosmética.

## 12. Listas gerativas — EXL-01 e EXL-02

**Estado: incremento funcional parcial; EXL-01 não está concluído.** `/praticar/` combina oito patterns diagnósticos existentes da bancada com 16 patterns conceituais/visuais independentes, para listas conceituais, diagnósticas ou combinadas de 10/20/30/50 atividades. A biblioteca conceitual cobre IPv4/sub-redes, frame/MAC, switch/entrega, ARP, VLAN e Trunk. Há dificuldade Foundations, Intermediate, Advanced e Progressive quando os patterns selecionados oferecem cobertura. O compositor usa limites finitos, seeds reproduzíveis, signatures diferentes para instâncias de bancada e conceituais, e não salva lista parcial.

**Homologação EXL-02A (2026-12-07): NO-GO para EXL-03.** O generator conceitual v2 preserva o v1 para tentativas existentes; renderizadores de topologia, frame, associação e saída ARP foram aprimorados. A edição do gateway foi confirmada após o campo emitir `change`: tentativa persistida e simulação recalculada; a conclusão e sincronização final do diagnóstico ainda não foram percorridas manualmente. A lista conceitual de 20 itens foi criada e 2 itens foram respondidos; a lista combinada de 10, continuidade e os testes manuais completos de teclado/360 px/movimento reduzido também permanecem pendentes. Ver `docs/EXL_02A_HOMOLOGACAO.md` e `docs/EXERCISE_LISTS_COVERAGE.md` antes de avançar.

List Attempt v2 fica em `netstudy:exercise-lists:v2`; valida envelopes v1 pela chave legada sem apagá-los e preserva seu `listGeneratorVersion`. Itens conceituais salvam respostas e feedback reavaliáveis pela seed/versão, sem salvar gabarito; atividades de bancada apontam para Attempt v1 e mantêm o cenário e as verificações no motor existente. O painel de capacidade respeita o limite de 100 tentativas, protege as ativas e exige arquivamento explícito de resumo para liberar tentativas concluídas vinculadas. Referências ausentes permitem reconstruir mesma seed/versão, sem concluir até nova avaliação.

Os testes Node mantêm 800 seeds diagnósticas e adicionam 1.600 instâncias conceituais (100 por pattern), avaliam geração/resposta e composição sem duplicatas nas quantidades aceitas. Os testes Django verificam integração na página, assets, navegação e preservação dos mecanismos antigos. A cobertura não equivale a homologação visual no navegador.

**Não incluído:** 40 patterns, listas oficiais completas (inclusive L2-02 como item gerativo), cobertura conceitual gerativa dos demais conteúdos, integração de etapas com Activity Orchestrator, tentativas multidisciplinares, GNS3 atrelado a lista, contas ou sincronização. A modalidade combinada apenas intercala itens independentes. Consulte `docs/EXERCISE_LISTS_COVERAGE.md` para matriz e limitações e `docs/EXERCISE_LISTS_ARCHITECTURE.md` para o contrato detalhado.
