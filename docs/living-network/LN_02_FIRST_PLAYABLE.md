# LN-02 — Primeira experiência jogável

**Estado:** implementação funcional na branch `feature/living-network` (dezembro de 2026).

## Escopo

LN-02 é uma campanha curta e separada das aulas, checkpoints e da bancada de `/laboratorio/`. A rota `/jogar/` entrega uma experiência própria, sem herdar a navegação das aulas. O protótipo LN-01 continua em `/game-design-lab/` sem ser substituído.

A primeira versão oferece somente o percurso **Iniciante** e duas fases:

1. **O primeiro sinal:** rede, interface, Ethernet, cabo e enlace físico; montagem guiada por clique/teclado; três Rapid Fires; checkpoint de nova conexão.
2. **Falando a mesma língua:** analogia de idiomas, protocolo como conjunto de regras, experimento fictício `STATUS?` → `OK`, visualização de `OK` em ASCII, três Rapid Fires e checkpoint com variações equivalentes.

A fase 2 permanece bloqueada até o checkpoint da fase 1 ser validado. O diálogo de NEXO é roteirizado e identificado como tutor demonstrativo; não há IA, API, rede ou dependência externa. A demonstração `STATUS?`/`OK` é fictícia e não se apresenta como protocolo ou comando real. A infraestrutura física é considerada pronta nessa abstração.

## Arquitetura

| Camada | Arquivo | Responsabilidade |
|---|---|---|
| Rota e view | `learning/urls.py`, `learning/views.py` | `/jogar/` renderiza a página standalone, sem alterações ao contexto das aulas. |
| Casca | `templates/learning/living_network_game.html` | Acessibilidade, regiões live, links do portal, carregamento versionado dos módulos. |
| Conteúdo | `static/js/living-game-content.js` | Fases, sequência, texto, glossário, critérios e variações. |
| Estado | `static/js/living-game-state.js` | Contrato `living-network:campaign:v1`, validação, reducer e leitura/escrita local. |
| Avaliação | `static/js/living-game-evaluator.js` | Regras determinísticas e feedback contextual; separado do DOM. |
| SVG/HTML | `static/js/living-game-components.js` | NEXO, computadores, interface e montagem física representados por SVG/HTML. |
| Experiência | `static/js/living-game-app.js` | Renderização, eventos de interface e anúncios acessíveis. |
| Apresentação | `static/css/living-game.css` | Identidade Digital Frontier, layout responsivo, foco e movimento reduzido. |

Não foram adicionadas bibliotecas, fontes remotas, imagens artificiais, tabelas ou migrações. Os diagramas são SVG original integrado ao código. As respostas, evidências de prática, checkpoint e progresso da campanha são estado da própria experiência; não reutilizam Attempt Engine v1 nem Meus Cenários.

## Estado e persistência

A chave local é `netstudy:living-network:campaign:v1`; o documento tem `schemaVersion`, `campaignId`, `campaignVersion`, dificuldade `beginner`, visão atual, estados por fase e IDs de conquistas. O reducer rejeita transições que violem pré-requisitos ou critério de conclusão. A campanha só concede o marco após a avaliação do checkpoint correspondente. Conquistas são adicionadas de forma idempotente. Reiniciar uma fase reinicia seus passos sem apagar marcos existentes.

O carregamento valida forma, enumerações, tamanhos, referências de resposta, ordem dos acontecimentos e relações de desbloqueio. Estado inválido/corrompido ou armazenamento indisponível/cheio mostra aviso e mantém a sessão ativa, sem apagar silenciosamente a chave anterior. O armazenamento é local a este jogo e independente de `netstudy:attempts:v1`, do schema Attempt Engine e de cenários pessoais.

## Acessibilidade e visual

A experiência funciona por botões, sem exigir arrastar. As pontas do cabo são escolhidas antes da interface; conexões incompatíveis recebem explicação curta. Rapid Fire oferece associação por clique, escolhas de evidência e ordenação por controles de mover para cima/baixo. O checkpoint da fase 2 sorteia ciclicamente uma regra equivalente por replay, em vez de reusar sempre o mesmo texto.

Há foco visível, controles de toque, rótulos e alternativas textuais para diagramas, anúncio de transições via `aria-live`, layout a partir de 320px e `prefers-reduced-motion`. Não há autoplay ou loop de simulação.

## Validação

Testes Node cobrem o reducer e a sequência completa, avaliação, erros de armazenamento, restauração, pré-requisitos, respostas e as três variações do checkpoint. Um teste Django confirma a rota standalone e que LN-01, portal, Aprender e bancada continuam atendendo. Homologação manual no Chrome: `/jogar/` respondeu HTTP 200; o percurso das duas fases, erros com recuperação, conclusão, retomada após recarga e preservação de LN-01 foram percorridos. Em desktop (1920 px) a bancada de cabos ficou em três colunas; em 360 px o documento mediu 345 px de largura e manteve PCs/cabo em uma linha, sem overflow horizontal. Seleção de pontas por teclado também foi verificada. A preferência de movimento reduzido foi implementada via CSS, mas não alternada manualmente no navegador.

## Limites e próximos incrementos

LN-02 não inclui dificuldade Intermediário/Experiente, roteador, CLI, laboratório livre, cadastro/sincronização remota, multiplayer, economia, tutor generativo, Activity Orchestrator, novas aulas, simulador de protocolos reais ou telemetria. A próxima evolução deve partir de observações de aprendizagem e UX, mantendo o estado de campanha isolado e validadores técnicos como fonte de verdade.
