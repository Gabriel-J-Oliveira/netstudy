# Living Network — arquitetura do produto experimental

## Limite atual

`/game-design-lab/` é uma rota Django isolada que renderiza `templates/learning/living_network_lab.html`. O documento é autônomo e não estende o template de navegação normal, evitando alterações no restante do portal. Os URLs existentes e as páginas de conteúdo, Praticar e Laboratório continuam usando suas views e templates originais.

## Módulos

| Parte | Arquivo | Responsabilidade |
|---|---|---|
| Servidor | `learning/urls.py`, `learning/views.py` | Rota isolada e renderização sem novos modelos ou migrações. |
| Composição | `templates/learning/living_network_lab.html` | Cinco telas, navegação experimental, conteúdo acessível, painel de teste e carregamento de dependências existentes. |
| Apresentação | `static/css/living-network.css`, `static/js/living-network-ui.js` | Desenho SVG/CSS, interação DOM, adaptação de tela, navegação e anúncios. Sem regras de encaminhamento. |
| Dados da experiência | `static/js/living-network-data.js` | Oito marcos, sete competências, estados demonstrativos e mensagens roteirizadas. |
| Estado | `static/js/living-network-state.js` | Schema local v1, validação, reducer puro e load/save isolado. |
| Adaptação | `static/js/living-network-adapter.js` | Seeds estáveis + Exercise List Concept Engine; montagem de uma bancada com o modelo existente; chamada do simulador e resolução de IDs de evento. |

O CSS não busca fontes, imagens ou scripts externos. Não foi adicionada biblioteca JS de animação: SVG e CSS nativos atendem às sequências curtas, determinísticas e acionadas por interação. O movimento repetido limitado da cena do universo representa atividade, pode ser desligado e respeita movimento reduzido. Rive e GSAP foram avaliados como possibilidades conceituais; não oferecem neste incremento um benefício que justifique runtime, autoria externa ou custo adicional.

## Acessibilidade e dispositivos

- Navegação inferior no celular, rail lateral no desktop e ações equivalentes por botões.
- Alvos de toque com altura mínima, viewport com `viewport-fit=cover` e espaço inferior para safe-area.
- Estado de navegação exposto com `aria-current`; alterações curtas anunciadas por `aria-live`.
- Teclas Enter/Espaço selecionam equipamentos SVG; controles de ordem usam botões para cima/baixo, sem depender de drag.
- Foco `:focus-visible`, textos alternativos na topologia, estados por texto/ícone e CSS `prefers-reduced-motion`.
- Layout dimensionado desde 320–360 px, sem dependência de hover.

## Evolução futura possível (não implementada)

O protótipo preserva separação útil para um eventual frontend empacotado com Capacitor: dados de missão, estado de interface, adapters e DOM estão em módulos distintos. Uma etapa de produto poderá definir uma REST API versionada para autenticação e sincronização de competências; tentativa/sincronização precisaria manter gerador e schema versionados. Internacionalização exigiria externalizar os textos atualmente em português. Distribuição Android/iOS dependeria de validar navegação, armazenamento offline, acessibilidade nativa e políticas de publicação.

Possível integração futura com IA requer contrato e política separados: tutor claramente identificável, respostas ancoradas nas evidências da etapa, preservação do fluxo determinístico de validação e revisão de privacidade. Nenhum desses serviços existe neste protótipo. Não se propõe ainda pagamento, economia, PostgreSQL ou identidade comercial.

## Testes

- `learning/test_living_network.py`: rota, template standalone, inclusão de assets e preservação das rotas normais.
- `static/js/living-network-state.test.js`: schema, transições, persistência isolada, estado inválido/corrompido e falha de armazenamento.
- `static/js/living-network-adapter.test.js`: três patterns existentes, avaliação determinística, topologia e eventos produzidos pelos modelos já publicados.
- Homologação manual recomendada: estilos, três cenas, navegação/recarga, respostas corretas e incorretas, sequência, missão prática e cursor anterior/próximo, desktop e telas 360/390/430 px.

## LN-02 — campanha jogável isolada

`/jogar/` é a nova campanha standalone de duas fases descrita em [`LN_02_FIRST_PLAYABLE.md`](LN_02_FIRST_PLAYABLE.md). Ela usa módulos próprios de conteúdo, estado local, avaliação e renderização, sem substituir `/game-design-lab/`, aulas, checkpoints, Exercise/Attempt Engine ou bancada. Não há integração remota nem dependência de IA.
