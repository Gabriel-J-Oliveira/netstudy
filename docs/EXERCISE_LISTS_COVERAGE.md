# Exercise Lists — cobertura EXL-02

Branch de trabalho: `codex/trilha-pedagogica`
Estado: incremento funcional parcial; sem merge na `main`.

## Conteúdo implementado

O registry possui 24 patterns curriculares: oito diagnósticos derivados das famílias da bancada (EXL-01) e 16 conceituais independentes da bancada (EXL-02).

| Conteúdo | Patterns conceituais | Diagnóstico | Limite atual |
|---|---|---|---|
| IPv4 e sub-redes | Endereço de rede; broadcast/intervalo; classificação; local/remoto | Família IPv4 | Diagnóstico exige a bancada |
| Frame Ethernet / MAC | Leitura de campo; endereçamento do frame | Parcial em várias famílias | Sem family específica para MAC/frame |
| Switch Ethernet | Aprendizado MAC; previsão de portas | Parcial em VLAN, Trunk e mixed | Não inclui todos os cenários do checkpoint |
| Unicast e Broadcast | Recebimento versus aceitação | Parcial em VLAN/Trunk | L2-02 continua separado e não foi convertido em pattern gerativo |
| ARP | Leitura de tabela; selecionar respondente; ordenar eventos | Evidências aparecem na bancada | Sem diagnósticos gerativos dedicados a ARP nesta lista |
| VLAN | Domínio de broadcast; associação Access | Família VLAN Access | Diagnóstico guiado pela bancada |
| Trunk 802.1Q | Estado/tag; VLANs permitidas | Família Trunk 802.1Q | Native VLAN e comportamento de fabricantes não estão cobertos por novos patterns |
| Gateway + Inter-VLAN | — | Família composta `routing` | Exige seleção conjunta das duas áreas |
| Tabela de rotas | — | Família `static-routing` | Diagnóstico, sem leitura conceitual gerativa nesta versão |
| Rotas + ICMP | — | Família `external-routing` | Pattern cobre sequência da bancada |
| DHCP + DNS | — | Família `services` | Seleção diagnóstica conjunta |
| Diagnóstico integrado | — | Família `mixed` | Combinação restrita a conteúdos declarados |
| OSI/TCP-IP, Encapsulamento, Loops/STP, LACP, LLDP/CDP, TCP/UDP, Portas/Serviços | — | — | Checkpoints/demonstrações das aulas; sem pattern EXL-02 |

## Modos e componentes de resolução

- **Conceitual/visual:** 16 patterns com resposta calculada, classificação, seleção única/múltipla, associação, leitura de terminal, seleção em topologia e ordenação manual.
- **Diagnóstico/prática:** oito patterns que abrem as famílias existentes do Exercise Engine na mesma bancada.
- **Combinada:** intercala patterns conceituais e diagnósticos ainda independentes; não é uma tentativa multidisciplinar do Activity Orchestrator.
- L2-02 segue disponível fora do compositor, tal como as nove famílias e as atividades ARP/MAC/GNS3 já existentes.

O registry descreve conteúdo/objetivo/pré-requisitos/dificuldade/interação e referência de geração/avaliação. Regras da bancada permanecem no Exercise Engine; os novos geradores e avaliadores conceituais, sem DOM, ficam em `static/js/exercise-list-concept-engine.js`. A interface em `static/js/exercise-lists-ui.js` desenha interação/feedback e persiste por List Attempt; ela não contém regras de rede.

## Composição e persistência

O aluno escolhe conteúdo, modalidade, 10/20/30/50 atividades e dificuldade. Progressivo reserva 20% Foundations, 40% Intermediate e 40% Advanced; patterns sem nível Foundations usam fallback explícito para Intermediate. Diagnósticos compostos só aparecem quando todos os conteúdos avaliados foram selecionados; a prévia indica combinações requeridas e não insere áreas em silêncio. Pré-requisitos contextuais informam a relação, sem virar atividade adicional.

O compositor limita a geração a 256 chamadas ou 2,5 s e a 32 seeds por slot, recusa duplicatas e não salva listas parciais. Assinatura `i1-` mantém a canonicalização anterior de cenário diagnóstico; `i2-` normaliza apenas cosmética e seed em definição conceitual.

List Attempt v2 grava em `netstudy:exercise-lists:v2`, distinto de Attempt v1 (`netstudy:attempts:v1`) e de Meus Cenários. O reader aceita envelopes v1 pela chave legada sem apagar nem sobrescrever a fonte na leitura; mantém `listGeneratorVersion` original. Itens diagnósticos referenciam a tentativa existente; itens conceituais guardam respostas e feedback de avaliação em histórico validado por reavaliação da mesma seed/versão. A tentativa operacional não é duplicada. O histórico conceitual é limitado a 12 entradas (primeira + últimas onze), mantendo contador total.

A tela informa capacidade de Attempt v1 (limite efetivo 100), associa itens a listas e impede descartar tentativa em andamento. Tentativas antigas sem vínculo podem ser descartadas com confirmação; tentativas vinculadas concluídas podem ter resumo de verificações arquivado antes de liberar o armazenamento. Listas não são removidas automaticamente. Se uma tentativa vinculada sumiu, a UI oferece reconstruir o mesmo exercício por seed/versão, informa a perda do estado operacional e não repõe conclusão sem nova validação. Incompatibilidade de gerador é apresentada sem substituição.

O resultado da lista aparece somente quando cada item foi de fato avaliado/concluído. Ele resume conclusão, primeiro acerto, novas tentativas e agrupamento por conteúdo/raciocínio com links de revisão. Não representa domínio certificado.

## Cobertura automatizada registrada

`static/js/exercise-lists.test.js` cobre:

- Matriz EXL-01 preservada: 100 seeds por cada uma das oito famílias diagnósticas (800 cenários), determinismo, validade do Scenario Schema e validação inicial.
- EXL-02: 100 seeds por cada um dos 16 patterns conceituais (1.600 definições), determinismo, resposta gerada correta, resposta errada rejeitada, diversidade não cosmética e oracle independente para cálculo de sub-rede; matriz adicional para cada nível de dificuldade declarado.
- Composição conceitual e combinada de 10, 20, 30 e 50 itens sem duplicatas; migração List Attempt v1→v2 preservando a versão da lista; resposta avaliada, retomada por reload, reset, histórico limitado; preservação de assinatura de bancada v1 e isolamento do Attempt v1.
- Falhas de armazenamento, envelope corrompido, versão inválida, limite de geração, respostas inválidas e proteção de tentativas em andamento.

Testes Django relevantes: `learning/test_exercise_lists.py`, além da suíte do projeto. A validação de navegação real no navegador, uma lista conceitual concluída, uma lista combinada concluída, retomada por reload, teclado, 360 px e movimento reduzido deve ser relatada separadamente — não inferida dos testes Node.

### Homologação EXL-02A — 2026-12-07

- Reproduzida a tentativa combinada `ipv4`, seed `1019885338`, dificuldade `advanced`, atividade `activity-07` (lista `list-491da7e8-7a6e-45bd-8777-3ecf5e7e5794`). No navegador local, após editar o Gateway e sair do campo, o resumo passou a exibir `192.168.68.1`, a tentativa foi salva automaticamente e o resultado anterior foi invalidado. Um novo teste ampliou o percurso de 2 para 33 eventos; após recarga, a configuração e o percurso permaneceram. A evidência não sustenta que o simulador usou o valor antigo: a edição só entra no modelo quando o controle emite `change` (normalmente ao confirmar/sair do campo). A implementação agora usa `configureField` como adaptador explícito e testes cobrem IP, máscara, gateway, VLAN Access, serialização e efeito na simulação. A validação manual do fluxo GUI→bancada não chegou até a avaliação final da atividade e sincronização da lista; essa parte continua pendente.
- Criada no navegador uma lista conceitual de 20 itens para Frame Ethernet, Switch Ethernet, Unicast/Broadcast, ARP, VLAN Access e Trunk 802.1Q. Duas atividades foram resolvidas: previsão de portas para unknown unicast (primeira resposta incorreta, feedback orientativo, segunda resposta correta) e separação entre hosts que recebem cópia e host que aceita (correta na primeira conferência). O renderizador ARP exibiu a saída `arp -a` como terminal com seleção da linha. A lista ficou em 2/20; não foi resolvida integralmente.
- Na tela observada, os controles aparecem como checkboxes/radios semanticamente rotulados e o feedback se anuncia como texto de estado. A manipulação por teclado, o foco visível em todos os renderizadores e viewport de 360 px não foram homologados nesta rodada. `prefers-reduced-motion` também não foi emulado. Capturas foram inspecionadas no navegador, mas não foram salvas como arquivos anexos ao repositório.
- A lista combinada de 10 e os cenários de continuidade/armazenamento (tentativa operacional ausente, proteção ativa, arquivamento, quota e compatibilidade legada) não foram percorridos integralmente na UI. Esses caminhos têm cobertura automatizada, mas não substituem a homologação manual.

**Parecer EXL-02A: NO-GO para EXL-03 neste momento.** As correções de código e regressões automatizadas estão disponíveis, mas a homologação exige concluir uma lista conceitual de 20 e uma combinada de 10 com diagnóstico corrigido e sincronizado; também exige completar os testes manuais de continuidade e acessibilidade. Não interpretar cobertura de teste unitário ou inspeção parcial como aprovação funcional completa.

## Ainda não implementado / não homologado

- Quatro listas oficiais completas; L2-01/L2-03/L2-04 como atividades executáveis na lista.
- Cobertura nova de MAC, Frame, Switch e Unicast/Broadcast abrangendo os objetivos completos das aulas.
- Patterns conceituais de OSI, Encapsulamento, Loops/STP, LACP, LLDP/CDP, TCP/UDP, Portas, DHCP/DNS e integração conceitual de serviços.
- Orchestrator multidisciplinar integrado com evidências, bancada/CLI, invalidação de etapas e tentativa geral; a modalidade multidisciplinar é recusada.
- Conclusão manual das listas de 20 e 10; conclusão e sincronização GUI→simulador→Exercise Engine→Attempt v1→List Attempt v2 no diagnóstico; ver parecer NO-GO acima. Capturas homologadas como artefatos persistentes ainda não foram anexadas.
- Sincronização/contas ou persistência no servidor. LocalStorage continua restrito ao navegador e perfil atual.
