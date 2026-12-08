# Arquitetura das listas de exercícios — EXL-01

Este documento registra a auditoria da branch `codex/trilha-pedagogica` no commit de referência `fef385346bc76090d21ef1def9d48cdd293a0a49` e separa capacidades existentes de trabalho proposto. Uma presença na tabela de cobertura significa que há ao menos uma atividade ou checkpoint, não que exista uma lista gerativa integrada.

## 1. Estado atual comprovado

### Mecanismos existentes

| Mecanismo | Arquivos principais | O que faz | Limite atual |
|---|---|---|---|
| Checkpoints de aula | `learning/*_checkpoint.py`, `learning/*_content.py`, `learning/views.py`, `templates/learning/partials/*checkpoint.html` | Questões situacionais, campos estruturados, associação, ordenação e feedback específico; progresso em sessão Django | São experiências separadas por aula, com ordem e conteúdo definidos no backend; não formam uma lista selecionável nem têm seed de composição |
| Atividades ARP | `learning/exercises.py`, `learning/views.py`, `learning/activity.html` e templates relacionados | 20 atividades e sete etapas pedagógicas com interações de associação, hotspot, ordenação, classificação e construção | Sessão ARP própria; não é gerador multidisciplinar nem progresso de lista |
| Atividades MAC | `learning/mac_exercises.py`, views/templates MAC | 20 atividades com hotspots, associações, classificação, comandos e comparação de saídas | Conteúdo fixo, separado das listas e do Attempt Engine |
| Rapid Fire ARP | `learning/content.py` e views correspondentes | 12 atividades curtas com feedback | Mecanismo e sessão independentes |
| L2-02 | `learning/l2_practice.py`, `templates/learning/l2_02_practice.html` | Três cenários determinísticos; calcula classificação, lookup, ação, portas, recebimento e aceitação; feedback por equívoco | Não depende da bancada; os cenários são fixos e sua verificação fica na sessão Django |
| Famílias do laboratório | `static/js/integrated-lab-exercise-engine.js` | Nove famílias: `ipv4`, `vlan-access`, `trunk-8021q`, `routing`, `static-routing`, `external-routing`, `nat-pat`, `services`, `mixed`; dificuldade `intermediate`/`advanced`; modos `bench`/`operational` | É o motor de diagnóstico da bancada; não deve ser copiado para um segundo avaliador |
| Tentativas da bancada | `static/js/integrated-lab-attempts.js`, `static/js/practice-attempts.js`, `static/js/integrated-lab.js` | Attempt Schema v1, seeds/versões, configuração editada, verificações, feedback resumido e retomada em `localStorage` | Uma tentativa identifica um exercício de bancada, não uma lista multidisciplinar |
| Activity Orchestrator v1 | `static/js/activity-orchestrator.js`, `docs/ACTIVITY_ORCHESTRATOR_V1.md` | Núcleo puro para etapas `reflection`, `evidence` e `external`, dependências e invalidação | Sem UI, persistência, avaliadores, geração ou ligação ao Attempt Engine |
| Laboratórios GNS3 | `learning/external_labs.py`, templates/views `external_labs_*`, `static/js/external-labs.js` | Quatro missões e marcações locais de critérios/evidências | Execução e validação são manuais no GNS3; o NetStudy não inspeciona a topologia externa |

### Cobertura observada por conteúdo

| Conteúdo curricular | Prática contextual existente | Bancada relacionada | Situação para uma lista integradora |
|---|---|---|---|
| Modelo OSI e TCP/IP | Checkpoint próprio | Não é objetivo de uma família específica | Só prática de checkpoint; falta atividade integrada |
| Encapsulamento | Checkpoint próprio e visualizador da aula | Não | Falta atividade integrada |
| MAC Address | Checkpoint e 20 atividades MAC | Relação indireta em famílias de Camada 2 | Prática própria forte; conexão gerativa ainda ausente |
| Frame Ethernet | Checkpoint e visualizador da aula | Eventos de frame no simulador | Evidências existem, sem lista integradora |
| Switch Ethernet | Checkpoint | VLAN, trunk e simulador mostram decisões de switch | Há prática de diagnóstico, mas sem lista contextual |
| Unicast e Broadcast | Checkpoint e L2-02 | VLAN/trunk podem compor contexto parcial | L2-02 avalia diretamente a distinção; sem geração |
| IPv4 e Sub-redes | Checkpoint e atividades ARP correlatas | Família `ipv4` | Cobertura de bancada real; falta composição com outros conteúdos |
| ARP | Checkpoint, 20 atividades ARP e Rapid Fire | Eventos ARP no simulador | Cobertura ampla, porém fragmentada |
| VLAN | Checkpoint | Família `vlan-access` | Diagnóstico na bancada; falta padrão independente de leitura/configuração para lista |
| Trunk 802.1Q | Checkpoint | Família `trunk-8021q` | Diagnóstico na bancada; falta sequência contextual |
| Loops e Broadcast Storm | Checkpoint e modelo/demonstração local | Não há motor STP na bancada | Prática conceitual local; não simular STP na bancada |
| Spanning Tree — STP/RSTP/MSTP | Checkpoint e modelos conceituais próprios | Sem suporte no simulador integrado | Não anunciar tarefa de bancada para este tema |
| LACP | Checkpoint e modelo didático próprio | Sem suporte de LACP na bancada | Prática conceitual; não usar o simulador integrado para negociar LACP |
| LLDP e CDP | Cinco Rapid Fire e checkpoint de oito situações | Sem descoberta LLDP/CDP no simulador integrado | Prática conceitual; não anunciar descoberta real na bancada |
| Default Gateway | Checkpoint | Família `routing`, `ipv4` e diagnósticos relacionados | Há prática operacional, mas dificuldade do motor é de bancada/diagnóstico |
| Tabela de Rotas | Checkpoint | `routing`, `static-routing`, `external-routing` | Cobertura de diagnóstico; falta lista gerada por objetivo |
| Inter-VLAN Routing | Checkpoint | Família `routing`/`mixed` cobre cenários de roteamento e VLAN, sem equivaler a todos os objetivos da aula | Cobertura parcial; uma seleção precisa identificar pré-requisitos |
| ICMP, Ping e Traceroute | Checkpoint | O simulador produz eventos e cenários com ICMP/traceroute | Prática de percurso disponível; atividade independente integrada ausente |
| TCP e UDP | Checkpoint e demonstração local | A família `services` não substitui a comparação de transporte da aula | Prática específica ainda ausente |
| Portas e Cliente/Servidor | Checkpoint | `services` cobre endpoints selecionados, mas não todos os objetivos | Cobertura parcial; não tratar uma porta como serviço universal |
| DHCP | Checkpoint e demonstração local | Família `services` inclui falhas de DHCP | Há diagnóstico de bancada; não cobre toda a configuração didática da aula |
| DNS | Checkpoint e demonstração local | Família `services` inclui resolução de nomes | Há diagnóstico de bancada; não cobre todo o modelo DNS da aula |

O currículo e sua ordem vêm de `learning/curriculum.py` (22 aulas). Não incluir NAT/PAT como aula concluída: existe família na bancada, mas não uma aula correspondente neste currículo.

## 2. Duplicações e lacunas

- `/praticar/` (`learning/views.py` → `templates/learning/troubleshooting.html`) já lista as nove famílias e mantém atalhos ARP, MAC, GNS3 e L2-02. Ainda não há seletor de conteúdos múltiplos, compositor, lista oficial retomável ou relatório por conteúdo.
- Checkpoints semelhantes aparecem em templates e handlers específicos. Há renderizadores reutilizáveis de interação, mas eles não estão expostos como API comum de atividades.
- `learning/exercises.py` e `learning/mac_exercises.py` têm catálogos de 20 atividades cada; isso não equivale a 40 padrões gerativos, pois as atividades não são componíveis por seed.
- A bancada já tem geração determinística por seed, feedback e Attempt v1. Usá-la como fonte de avaliação evita duplicar regras; mudar sua geração ou serialização pode quebrar tentativas salvas.
- Orchestrator v1 só valida transições pedagógicas. O chamador continua responsável por executar o Exercise Engine, conferir evidências e invalidar etapas dependentes.
- GNS3 é validado por evidências pelo aluno; não há integração automática ou observação remota.
- A geração de 40 padrões realmente distintos não está disponível na base auditada. Variações de IP/MAC, dificuldade ou seed, isoladamente, não contam como padrões pedagógicos diferentes.

## 3. Arquitetura recomendada

### Registry e adaptadores

Criar um registry versionado e pequeno, com IDs estáveis e sem gabaritos no contrato público. Cada entrada descreve conteúdos, pré-requisitos, objetivo, raciocínio, níveis suportados, interação, fonte de geração/avaliação, restrições, feedback, assinaturas e dependência da bancada. O registry aponta para adaptadores dos motores existentes; não contém cópias das suas regras.

Separar três assinaturas:

1. `instanceSignature`: normalização de dados e topologia para rejeitar duplicatas na mesma lista.
2. `pedagogicalSignature`: padrão de decisão, evidência e estrutura, independente de endereços intercambiáveis.
3. `generatorVersion`: versão do adaptador e do gerador de origem; seed/versão devem reconstruir a mesma atividade.

Derivar seeds de maneira estável a partir de `listSeed`, posição e pattern ID. Aplicar limites de tentativas de geração, remoção de duplicatas e distribuição equilibrada. Ao esgotar padrões válidos, retornar quantidade parcial e motivo; nunca repetir em loop nem preencher com atividade cosmética.

### List Attempt Schema v1 proposto

Envelope próprio em um namespace localStorage distinto, por exemplo `netstudy:exercise-lists:v1`:

```json
{
  "schemaVersion": 1,
  "listId": "id-local",
  "status": "in_progress",
  "seed": "seed-lista",
  "configuration": {"contents": ["IPV4"], "count": 10, "difficulty": "progressive", "modality": "practice"},
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601",
  "activities": [{
    "activityId": "id-estavel-na-lista",
    "patternId": "pattern-versionado",
    "generatorVersion": "1",
    "seed": "seed-derivada",
    "instanceSignature": "hash-publico-opaco",
    "pedagogicalSignature": "reasoning-id",
    "attemptId": "referencia-opcional-a-Attempt-v1",
    "status": "pending",
    "response": null,
    "feedbackHistory": []
  }]
}
```

O envelope não copia `currentScenario`, eventos, tabelas MAC/ARP nem dados privados do gerador. Uma atividade de bancada referencia Attempt v1; a bancada segue dona da sua configuração e avaliação. Respostas estruturadas curtas podem ser armazenadas apenas no envelope de lista e reavaliadas pelo adaptador versionado. Dados inválidos, limite excedido ou incompatibilidade não devem apagar/reescrever tentativas antigas. Não usar as chaves de Meus cenários ou Attempt v1.

### Composição e experiência

- A seleção só pode oferecer conteúdo com cobertura funcional declarada. Conteúdos sem adaptador aparecem como indisponíveis ou como pré-requisito, não como atividade falsa.
- Modos conceitual/visual, diagnóstico/prática e multidisciplinar precisam de patterns com avaliação compatível; não inferir suporte a partir de uma família de bancada ampla.
- Dificuldade Foundations/Intermediate/Advanced/Progressive é pedagógica e deve mapear explicitamente às capacidades disponíveis. Fundamentos não pode ser mapeado à dificuldade nativa Intermediate da bancada sem explicação.
- Uma lista escolhe pattern/seed e, para atividade de bancada, cria a tentativa Attempt v1 antes de abrir o mesmo laboratório. Retornar à lista usa `listId` e `activityId`; não gera novo exercício.
- Orchestrator deve controlar hipótese, evidência, intervenção e interpretação; os veredictos vêm de adaptadores determinísticos e do Exercise Engine. Evidências guardam referências e revisão do cenário. Mudança relevante invalida dependências.
- GNS3 entra como aprofundamento manual separado: missão, critérios e evidências locais, sem alegar validação pelo simulador NetStudy.
- Resultado agrega conclusão, primeira tentativa, revisões, desempenho por conteúdo/raciocínio e conceitos a revisar; não certifica domínio.

## 4. Catálogo de raciocínios a suportar

Tipos planejados (não são 20 componentes visuais nem 20 capacidades já disponíveis): identificação visual; associação campo/função; classificação; cálculo; previsão de encaminhamento; seleção de portas; seleção de caminho; leitura de tabelas; interpretação de frame; ordenação de eventos; reconstrução de mensagens; reconstrução de topologia; comparação de configurações; inconsistência; leitura de comando/output; formulação de hipóteses; seleção de evidências; diagnóstico; intervenção; validação/interpretação; diferenciação da causa observada e inferida; decisão sob restrições; identificação de dependências; interpretação de fluxo de ida/volta.

Os padrões de associação, ordenação, hotspots, terminais, estrutura de tabela e diagnóstico têm referências existentes nos checkpoints, ARP/MAC e bancada. Cálculo de sub-rede, escolha de rotas, configuração reparável, comprovação de hipótese, múltiplas causas e estratégia operacional precisam de adaptadores e testes específicos. O catálogo inicial deverá declarar cobertura por padrão; não pode contabilizar duas seeds ou dois valores como padrões novos.

## 5. Validação e etapas

1. **Auditoria/arquitetura:** este documento e matriz; critérios: cada afirmação aponta a arquivo/função real e distingue atual de proposta.
2. **Registry/compositor puro:** entradas versionadas, seeds derivadas, limites, assinaturas, seleção por cobertura; testes de determinismo, invalidação, esgotamento e não duplicação.
3. **Biblioteca/adaptadores:** começar apenas pelos padrões existentes que tenham avaliação verificável; garantir feedback por erro e matriz de seeds (100 quando o domínio de variação permitir).
4. **List Attempt e interface:** armazenamento isolado, validação no load, criar/retomar/reiniciar/descartar, uma atividade por vez e regressão das rotas atuais.
5. **Integração multidisciplinar:** um único percurso usando Orchestrator v1, cenário/Attempt v1 e bancada existente; teste de retorno sem regeneração e invalidação por revisão.
6. **Relatórios/GNS3/homologação:** métricas descritivas, limites claros de evidência externa, desktop/mobile/teclado/aria/reduced-motion e relatório real de padrões/instâncias.

Não declarar EXL-01 concluído até haver cobertura efetiva de pelo menos 40 padrões distintos, fluxo de lista que termina em relatório, recuperação após reload e uma jornada multidisciplinar verificada. O primeiro incremento pode ser menor se documentar exatamente o que continua indisponível.

### Riscos que devem ser preservados

Attempt v1/Scenario Schema v1 e o simulador são contratos da bancada; mudanças destrutivas podem invalidar localStorage existente. Checkpoints usam sessões separadas; não misturar progressos. L2-02 não depende de sessão da bancada. O GNS3 não pode ser validado automaticamente. Seed reprodutível exige versionamento. Não expor gabaritos em definições públicas, cenários ou links. Preservar as nove famílias, rotas antigas, L2-02 e atividades ARP/MAC.

## 6. Estado real após o primeiro incremento funcional

O compositor da lista já está implementado em `static/js/exercise-list-registry.js` e `static/js/exercise-list-engine.js`. Ele declara oito patterns curriculares, cada qual adaptando uma das oito famílias compatíveis do Exercise Engine (IPv4, VLAN Access, Trunk, Routing, Rotas estáticas, Rede externa, Serviços e Diagnóstico misto). NAT/PAT permanece na bancada e não aparece como aula concluída. As nove famílias antigas em `/praticar/` permanecem na página.

`/praticar/` agora oferece composição de listas diagnósticas da bancada com 10/20/30/50 itens, Intermediate/Advanced/Progressive e modos bancada/operacional. O modo progressivo usa a dificuldade nativa existente: 60% inicial Intermediate e o restante Advanced. Patterns compostos (Gateway + Inter-VLAN, DHCP + DNS, Rotas + ICMP e o diagnóstico misto) explicam sua cobertura/pré-requisitos. Configurações não suportadas são recusadas explicitamente.

O List Attempt v1 usa `netstudy:exercise-lists:v1`; cada item aponta para seed, pattern e, quando iniciado, uma tentativa da chave existente `netstudy:attempts:v1`. O cenário e o feedback continuam no Attempt Engine. Retorno do laboratório preserva `attemptId`, `listId` e `activityId`; ao voltar, a interface reconstrói o estado da lista e só declara conclusão se a última avaliação da bancada estiver completa. Descartar uma lista não apaga as tentativas ou Meus cenários.

O compositor limita a execução a 256 chamadas geradoras e 2,5 segundos, rejeita assinaturas duplicadas na mesma lista e tenta não reutilizar as instâncias das três listas locais mais recentes. Não salva lista parcial quando a composição falha. O contrato valida a versão do registry, conteúdo, pattern, generatorVersion e coerência de status ao restaurar.

Automação: `static/js/exercise-lists.test.js` cobre 100 seeds em cada um dos oito patterns (800 instâncias), determinismo, validade dos cenários, composição de 50 itens sem repetição, versões e isolamento de armazenamento. Os testes Django específicos estão em `learning/test_exercise_lists.py`.

Este incremento **não conclui EXL-01**. Há oito patterns declarados, mas todos reutilizam interações de diagnóstico já avaliadas na bancada. Permanecem ausentes os 40 patterns pedagógicos distintos, atividades conceituais/visuais, Listas oficiais 1–4 executáveis, o percurso vertical do Orchestrator, revisão de dificuldades por conteúdo/raciocínio e homologação visual documentada. Consulte `docs/EXERCISE_LISTS_COVERAGE.md` para a cobertura testada e a lista precisa de pendências.

## EXL-02 — Exercícios conceituais e composição v2

O EXL-02 substitui a situação descrita acima para o estado desta branch. Não conclui o EXL-01 nem implementa o Orchestrator multidisciplinar.

### Padrões e separação de responsabilidades

`static/js/exercise-list-registry.js` declara 8 patterns diagnósticos existentes e 16 patterns conceituais novos. O registry contém metadados públicos de objetivo, conteúdo, pré-requisitos, dificuldade, interação e referências aos geradores/avaliadores; não contém gabaritos. `static/js/exercise-list-concept-engine.js` gera instâncias determinísticas por seed e avalia respostas sem DOM. `static/js/exercise-list-engine.js` compõe uma lista e não duplica as regras da bancada. `static/js/exercise-lists-ui.js` renderiza os controles, coleta respostas e chama o avaliador. Há adaptadores visuais nativos para texto calculado, seleção única/múltipla, classificação, associação, terminal, topologia e ordenação por botões acessíveis.

Os 16 patterns cobrem quatro de IPv4/sub-redes, dois de frame/MAC, dois de switch, um de entrega, três de ARP, dois de VLAN e dois de Trunk 802.1Q. Alguns conteúdos relacionados ainda são cobertos somente por patterns diagnósticos compostos: Gateway + Inter-VLAN, DHCP + DNS, Rotas + ICMP ou o diagnóstico misto. A prévia exige selecionar a combinação completa para gerar esses diagnósticos; pré-requisitos contextuais são informativos e não viram questões implicitamente.

### List Attempt Schema v2

Namespace próprio: `netstudy:exercise-lists:v2`. O reader aceita v1 pela chave antiga `netstudy:exercise-lists:v1`, valida os dados e os projeta em memória no novo envelope, sem apagar ou reescrever a cópia antiga até uma mutação explícita. `listGeneratorVersion` antigo é preservado: migração de esquema não é regeneração.

```json
{
  "schemaVersion": 2,
  "listId": "id-local",
  "listGeneratorVersion": "2",
  "seed": "seed-da-lista",
  "configuration": {"contents": ["IPV4"], "count": 10, "difficulty": "progressive", "modality": "conceptual", "mode": "bench"},
  "status": "in_progress",
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601",
  "activities": [{
    "activityId": "activity-01",
    "patternId": "concept.ipv4.network-address",
    "patternVersion": "1",
    "exerciseId": "concept.ipv4.network-address",
    "generatorVersion": "1",
    "kind": "conceptual",
    "seed": "seed-derivada",
    "difficulty": "foundations",
    "mode": "bench",
    "instanceSignature": "hash-opaco",
    "pedagogicalSignature": "pattern-id",
    "status": "completed",
    "attemptId": null,
    "conceptProgress": {
      "attempts": 2,
      "complete": true,
      "firstTryCorrect": false,
      "history": [
        {"at": "ISO-8601", "correct": false, "response": {"values": {"answer": "resposta-inicial"}}, "feedback": "Confira a evidência indicada."},
        {"at": "ISO-8601", "correct": true, "response": {"values": {"answer": "resposta-revista"}}, "feedback": "Resposta avaliada."}
      ]
    },
    "archivedSummary": null
  }]
}
```

Em activities diagnósticas, `attemptId` aponta para Attempt Engine v1; o envelope de lista não copia cenário, respostas, eventos, tabelas nem gabarito. Em patterns conceituais, `conceptProgress.history` guarda respostas enviadas e feedback verificável; ao ler, o engine reavalia cada resposta com o mesmo pattern/seed/versão. O histórico mantém a primeira resposta e as onze mais recentes (máximo de doze registros), além do total de tentativas; o resultado e o gabarito não são aceitos como conclusão sem correspondência ao avaliador. A verificação é client-side, não uma fronteira de segurança.

### Capacidade, recuperação e conclusão

O painel de capacidade lê o limite efetivo do Attempt Engine v1 (100), mostra vagas e referências a listas, protege tentativas `in_progress`, permite apagar somente antigas sem vínculo e oferece arquivamento explícito de resumo para tentativas vinculadas concluídas. O resumo conserva seed, versão e checks concisos na lista; a vaga só é liberada após o descarte operacional.

Quando uma tentativa vinculada não existe, a lista remove apenas o estado de conclusão derivado da tentativa ausente, mantém a referência até a ação do aluno e oferece recuperar a mesma seed/versão se compatível. A nova tentativa operacional inicia sem assumir sucesso; a UI informa que respostas/comandos operacionais anteriores foram perdidos. Versão indisponível não é substituída silenciosamente.

Conclusão conceitual requer resposta aceita pelo avaliador; conclusão diagnóstica depende da validação salva no Attempt v1 (ou resumo arquivado de validação concluída). O relatório da lista descreve atividades concluídas, primeiro acerto, novas tentativas e agregação por conteúdo/raciocínio, com links de revisão; não é certificação. Modos `conceptual`, `diagnostic` e `combined` não significam que o Orchestrator ou um avaliador multidisciplinar esteja integrado. `multidisciplinary` continua recusado até EXL-04.

### Validação EXL-02 e limites reais

`static/js/exercise-lists.test.js` mantém a matriz dos 800 cenários da bancada e verifica 100 seeds para cada um dos 16 patterns conceituais (1.600 instâncias), determinismo, avaliações corretas/incorretas, casos de subnetting com oracle independente, assinaturas, listas de 10/20/30/50, composição combinada, migração v1, recuperação de leitura e respostas após reload, limite de histórico, proteção de tentativas ativas, armazenamento corrompido/cheio e isolamento do Attempt v1. Os testes Django ficam em `learning/test_exercise_lists.py`.

O refinamento EXL-02A mantém o generator v1 em `static/js/exercise-list-concept-engine-v1.js` e publica o v2 em `static/js/exercise-list-concept-engine.js`. `generatorVersion` é validado por atividade e usado tanto para gerar a definição exibida quanto para reavaliar o histórico; padrões e envelopes de persistência permanecem em suas versões próprias. A cópia v1 preserva o fluxo aleatório publicado. O v2 corrige validade dos MACs, evidências de entrega, ordenação inicial de ARP e variação de raciocínio por dificuldade. A interface possui renderizadores visuais sem dependência do gerador: topologia/hosts, associação por opções selecionáveis, terminal ARP por linha e frame estruturado. A UI continua coletando respostas e apresentando feedback; não é uma fronteira de segurança.

Este marco adiciona uma biblioteca conceitual utilizável e composição de lista, mas não apresenta as quatro listas oficiais completas, não atinge 40 patterns, não incorpora L2-02 como pattern gerativo, não executa uma tentativa única através de etapas do Orchestrator e não valida automaticamente GNS3. A homologação EXL-02A confirmou a correção da configuração do gateway/modelo na tentativa combinada, mas não concluiu as listas completas. Os detalhes, evidências e o parecer NO-GO para EXL-03 estão em `docs/EXL_02A_HOMOLOGACAO.md` e `docs/EXERCISE_LISTS_COVERAGE.md`.
