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
- EXL-02: 100 seeds por cada um dos 16 patterns conceituais (1.600 definições), determinismo, resposta gerada correta, resposta errada rejeitada, diversidade não cosmética e oracle independente para cálculo de sub-rede.
- Composição conceitual e combinada de 10, 20, 30 e 50 itens sem duplicatas; migração List Attempt v1→v2 preservando a versão da lista; resposta avaliada, retomada por reload, reset, histórico limitado; preservação de assinatura de bancada v1 e isolamento do Attempt v1.
- Falhas de armazenamento, envelope corrompido, versão inválida, limite de geração, respostas inválidas e proteção de tentativas em andamento.

Testes Django relevantes: `learning/test_exercise_lists.py`, além da suíte do projeto. A validação de navegação real no navegador, uma lista conceitual concluída, uma lista combinada concluída, retomada por reload, teclado, 360 px e movimento reduzido deve ser relatada separadamente — não inferida dos testes Node.

### Homologação manual desta entrega — 2026-12-07

- Desktop (1280 × 720): uma lista conceitual IPv4 de 10 atividades foi concluída; o resultado mostrou 10/10 avaliadas, 9 acertos na primeira tentativa e uma atividade corrigida após erro. A recarga, retomada e preservação do feedback da resposta incorreta foram conferidas.
- Lista combinada de 10 itens: composição, prévia, persistência de uma resposta errada após recarga/retomada e correção posterior foram verificadas; seis atividades conceituais foram avançadas e a atividade diagnóstica abriu o laboratório com `attemptId`, `list`, `listActivity`, seed e dificuldade preservados. O percurso combinado **não foi concluído**: na correção pelo formulário do equipamento, o gateway não foi refletido no resultado observado; não afirmamos a validação final da bancada nem a conclusão da lista.
- Em viewport de 360 px, `/praticar/` e o laboratório não apresentaram overflow horizontal (`scrollWidth` menor que a largura do viewport). A navegação por teclado alcançou o link NetStudy com indicador de foco visível.
- `prefers-reduced-motion` não foi emulado no navegador nesta rodada. Essas verificações visuais são pontuais e não substituem a homologação manual completa da lista combinada.

## Ainda não implementado / não homologado

- Quatro listas oficiais completas; L2-01/L2-03/L2-04 como atividades executáveis na lista.
- Cobertura nova de MAC, Frame, Switch e Unicast/Broadcast abrangendo os objetivos completos das aulas.
- Patterns conceituais de OSI, Encapsulamento, Loops/STP, LACP, LLDP/CDP, TCP/UDP, Portas, DHCP/DNS e integração conceitual de serviços.
- Orchestrator multidisciplinar integrado com evidências, bancada/CLI, invalidação de etapas e tentativa geral; a modalidade multidisciplinar é recusada.
- Conclusão da lista combinada no navegador e confirmação do reparo/configuração da bancada; ver resultado parcial acima. Capturas homologadas como artefatos persistentes ainda não foram anexadas.
- Sincronização/contas ou persistência no servidor. LocalStorage continua restrito ao navegador e perfil atual.
