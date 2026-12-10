# NetStudy — Living Network: decisões de produto e game design

**Data:** 08/12/2026  
**Versão:** 0.1 — consolidação após LN-01  
**Branch de destino:** `feature/living-network`  
**Status:** planejamento evolutivo, não especificação definitiva nem relatório de implementação.

## 1. Visão do produto

Transformar o NetStudy em um jogo educacional de redes para estudantes e profissionais, no qual aprender, construir e operar redes constituem a própria mecânica do jogo. O aluno progride de conexões simples até infraestruturas corporativas e redes entre filiais. O diferencial não é vestir uma apostila com XP: é compreender os mecanismos internos e aplicar conhecimentos em situações cumulativas e operacionalmente realistas.

Pilares: rigor técnico, linguagem acessível, progressão gradual, experiência adulta, mobile-first, IA pedagógica integrada e reutilização dos motores existentes. A quantidade de fases depende da necessidade pedagógica; 16 foi apenas um exemplo.

## 2. Estado do protótipo e direção visual

O LN-01 existe em `/game-design-lab/`, na branch dedicada. Commit consultado: [7206a8b](https://github.com/Gabriel-J-Oliveira/netstudy/commit/7206a8bb1c47963c187a35fdbf3d866932a8ac7c). O laboratório oferece cinco telas, três direções artísticas, estados demonstrativos, micromissão ARP e missão com simulador existente. A tutoria é roteirizada, não IA real; o progresso experimental é isolado do currículo.

Decisões após avaliação do usuário:

- Digital Frontier é a direção inicial: high-tech, sem infantilização. Os demais temas ficam em segundo plano.
- A animação agradou pela fluidez, mas a área da rede deve receber maior destaque.
- O universo ainda necessita de identidade, recursos gráficos originais e animações significativas. Não há obrigação de personagens.
- Mapa 3D imersivo, com navegação entre nós e equipamentos, é possibilidade futura, não requisito imediato.

## 3. Estrutura da experiência

| Área | Diretriz |
|---|---|
| Central / Meu universo | Cenário atual em destaque, infraestrutura, progresso, próxima fase e trilha abaixo. Inspecionar e simular a rede já construída, mesmo incompleta, e visualizar o que falta. |
| Jogar / Aprender | Objetivo da fase, ferramenta interativa, teoria contextual e tutoria. |
| Praticar | Exercícios gerativos e bancada livre, por temas liberados ou skills, sem avanço automático na campanha. |
| Inventário | Skills adquiridas, revisão e prática específica. Formato RPG ainda experimental. |
| Biblioteca | Artigos e aulas por capítulo: leitura, visualização, interação, Rapid Fire e pequeno checkpoint. |

A Jornada integra a Central; Missões deixam de ser uma seção independente e passam a existir na trilha. Essas mudanças são planejamento, não implementação verificada.

Referência funcional do usuário: [DestravaLab](https://destravalab.app.br/central), especialmente trilha e organização de enunciado, ferramenta, teoria e dicas. Adaptar sem copiar identidade ou recursos proprietários. Outras referências exploratórias: Duolingo, Brilliant, Mini Metro, Mindustry, NetQuest, PingMyNetwork, NetCLI e Rive.

## 4. Requisito 01 — Ciclo de jogo (consenso conceitual)

**Contextualizar antes de ensinar; ensinar antes de exigir.** Apresentar um problema não significa obrigar o aluno a resolver algo que não conhece. Combinar problema primeiro com leitura conceitual antes da aplicação.

Ciclo pedagógico de referência:

1. Contextualização: apresentar necessidade ou objetivo, sem exigir conhecimento inédito.
2. Leitura: breve seção com finalidade, vocabulário e mecanismo técnico.
3. Visualização: demonstrar funcionamento interno, frame a frame e bit a bit quando relevante, usando metáforas e animações.
4. Interação guiada: experimentar o que foi explicado, observando causas e consequências.
5. Rapid Fire: fixar termos, relações e pequenas decisões.
6. Aplicação: usar conhecimento em situações inéditas.
7. Validação e conquista: demonstrar compreensão; leitura ou clique não equivalem a competência.
8. Repetição cumulativa: recuperar e aplicar conhecimento em situações futuras.

O ciclo pode distribuir-se por várias fases; alternar aprendizagem, prática e desafio. Ciclo de capítulo: objetivo → fases → construção → desafio integrado. Ciclo de campanha: complexidade crescente das infraestruturas.

### Profundidade e linguagem

Ensinar a base, não apenas regras superficiais. Exemplo: aprendizagem MAC deve explicar o que é MAC, qual campo do frame contém a origem, como a porta de entrada é identificada e como se registra a associação na tabela do switch; VLAN, CAM e envelhecimento entram no momento adequado.

Usar linguagem simples e precisa. Introduzir termos técnicos, explicar significado, retomar em outros contextos e oferecer popovers de palavras-chave. Não definir termos desconhecidos com outros termos desconhecidos. Não infantilizar: diversão pela descoberta, resolução, autonomia e evolução.

### Modos de jogo

- **História:** progressão guiada, capítulos com objetivos concretos, fases ordenadas e infraestrutura crescente.
- **Aprendizado livre / sidequests:** explorar artigos, revisar, praticar, aprofundar e jogar minigames opcionais. Não avançar automaticamente a história.
- Liberar artigos e práticas dos temas ao atingir o capítulo, mesmo antes da fase específica. Manter capítulos anteriores disponíveis; temas futuros bloqueados até o capítulo correspondente. Exemplo ilustrativo: MAC, switch, IPv4 e ARP primeiro; VLAN, STP e OSPF depois. Evitar sobrecarga e permitir antecipação dentro do capítulo.
- Consulta à teoria durante a tarefa deve ser fácil, contextual e sem penalidade, preservando o estado. Anexar aula ou trecho pertinente e permitir retorno à atividade.
- Distinguir teoria, dica contextual e solução comentada. Consultar não é colar. Ver solução pode exigir nova evidência em cenário diferente; regra de validação ainda aberta.
- Minigames opcionais podem abordar binário/hexadecimal, anatomia do switch, montagem de frames, sinais e captura de pacotes. Recompensas secundárias motivam aprofundamento, sem obrigar memorização de detalhes complementares.

### Repetição e diversidade

Evitar repetição excessiva de exercícios simples. MAC e ARP voltam como pré-requisitos em VLAN, roteamento, segurança e diagnóstico. O motor gerativo deve variar dados, cenário e raciocínio, não apenas valores cosméticos. Revisão específica quando há dificuldade; política de revisão espaçada ainda aberta.

## 5. Requisito 02 — Interações e mecânicas (direção aprovada; detalhes abertos)

A campanha não deve ser uma sequência de questionários. Exercícios convencionais ficam principalmente na prática livre e por skill; Rapid Fire continua possível como fixação. O jogador realiza tarefas, toma decisões e observa consequências.

Escalar por mecânicas reutilizáveis capazes de gerar centenas de situações, não por interfaces exclusivas para cada exercício.

| Mecânica | Ação |
|---|---|
| Rastreamento | Acompanhar frames/pacotes, localizar interrupções e inspecionar percurso. |
| Inspeção | Examinar equipamentos, portas, tabelas, campos e bits. |
| Intervenção | Alterar configuração e observar efeito calculado pelo simulador. |
| Reconstrução | Organizar eventos ou campos da comunicação. |
| Terminal | Aprender, executar e interpretar comandos contextualizados; atalhos quando apropriado. |
| Investigação | Receber chamados, formular hipóteses, consultar evidências, corrigir e validar. |
| Previsão | Marcar portas/enlaces ou eventos esperados antes de simular. |
| Comparação | Confrontar estados e configurações. |
| Construção | Adicionar/configurar componentes conquistados quando relevante. |

Exemplos: detetive de pacotes, previsão de percurso, atualização da tabela MAC, operador de rede, diagnóstico de rota.

Mobile-first: uma decisão principal por tela, ferramentas relevantes, toque como padrão, digitação quando for objetivo pedagógico, alternativas acessíveis a drag e hover. Evitar minilab complexo em toda fase. Aumentar complexidade do raciocínio, não da manipulação. Alternar aprendizagem guiada e investigação profissional; ampliar autonomia progressivamente. Bancada completa para prática e desafios apropriados.

### Exemplo negociado: computador isolado

Chamado: novo PC do Administrativo não alcança servidor. Hosts na mesma sub-rede, enlaces ativos, requisito VLAN 10; uma porta na VLAN 20. Sem roteamento.

1. Ler chamado e observar topologia.
2. Inspecionar switch com `show vlan brief` ou `show interfaces status` e interpretar resultado.
3. Identificar interface e corrigir configuração.
4. Testar comunicação, observar ARP/ICMP.
5. Validar conectividade e cumprimento da VLAN solicitada; mover ambos os hosts para VLAN errada não resolve o chamado.
6. Consultar teoria ou tutor durante qualquer etapa.

O protótipo apresentado na conversa usava regras locais simplificadas, não implementação homologada no repositório.

### Realismo operacional por fabricante

Diretriz aprovada: separar compreensão universal de implementação operacional. Interface genérica para aprender o conceito; depois, experiências inspiradas em equipamentos reais.

| Plataforma | Experiência |
|---|---|
| Cisco | CLI, modos, sintaxe, configuração e verificação. |
| UniFi | Gerenciamento visual de portas, redes nativas e tagged VLANs. |
| MikroTik | RouterOS/WinBox, PVID, Bridge VLAN Table e VLAN Filtering. |
| Dell | Switching corporativo. |
| Windows/Linux | Configuração e diagnóstico de hosts. |

Começar por Cisco e UniFi é proposta, não seleção final de versões/modelos. Uma tarefa pode ter variantes operacionais e especializações em sidequests. Simular fielmente o subconjunto ensinado, sem emular firmware integral. Adaptadores traduzem comandos e ações para o modelo compartilhado, respeitando particularidades e pré-condições. Não copiar integralmente interfaces ou recursos proprietários; documentar versões e identificar simuladores como didáticos e não oficiais.

Referências para validação futura: [Cisco — VLAN commands](https://www.cisco.com/c/en/us/td/docs/switches/campus-lan-switches-access/Catalyst-1200-and-1300-Switches/cli/C1200-cli/vlan-commands.html), [UniFi — VLAN assignment](https://help.ui.com/hc/en-us/articles/26136855808919-Switch-Port-VLAN-Assignment-Trunk-Access-Ports), [MikroTik — Bridge VLAN Table](https://help.mikrotik.com/docs/spaces/ROS/pages/28606465/Bridge%20VLAN%20Table). Validar comandos contra o modelo escolhido antes de publicar.

## 6. Requisitos 03–06 — pontos discutidos e decisões pendentes

| Requisito | Direção acordada ou proposta | Ainda definir |
|---|---|---|
| 03 — Competências | Inventário de skills, evidência, revisão e aplicação cumulativa. Proposta de separar competências universais de especializações operacionais e estados não descoberto/em aprendizagem/adquirido/consolidado. | Critérios de aquisição, consolidação, evidências, dificuldade, conhecimento prévio, revisão, relação com prática e desbloqueios. |
| 04 — Recompensas | Infraestrutura evolui por capítulo; recursos e skills são distintos. Minigames com recompensas secundárias. | Concessão de equipamentos, configurações, possibilidades e colecionáveis; economia, se houver. IP e MAC são propriedades/configurações, não objetos físicos. |
| 05 — IA | Requisito central; tutor contextual, avaliação e adaptação. Não substituir motor determinístico na validação técnica. | Personalidade, dicas, avaliação de justificativas, custos, privacidade, provedor e contratos. |
| 06 — Capítulos | Objetivo de infraestrutura, cenário visível e desafio integrado; número variável de fases. | Narrativa, sequência curricular, escopo do primeiro capítulo, roteiros e requisitos entre capítulos. |

Primeiro capítulo ilustrativo: estabelecer comunicação entre dois computadores por switch; explorar conexão, MAC, Ethernet, switching, IPv4 e ARP, depois diagnosticar e validar a rede. Não constitui currículo definitivo nem obrigação de 16 fases.

## 7. Arquitetura e estratégia de evolução

Preservar NetStudy existente: Django, aulas, simulador, Exercise Engine, Attempt Engine, Activity Orchestrator, listas e bancada. Evitar reescrita integral antes de validar gameplay.

- Frontend mobile-first modular e desacoplável, aproveitando laboratório isolado.
- Motores compartilhados geram, simulam e validam; renderizadores transformam cenários em tarefas; Orchestrator é candidato a coordenar etapas, sujeito a integração futura.
- Adaptadores operacionais por fabricante sem duplicar regras de protocolo.
- REST API versionada progressivamente para identidade, missões, competências e sincronização; não migrar todas as aulas agora. PostgreSQL quando necessário; SQLite no desenvolvimento enquanto adequado.
- Preparar internacionalização, PWA/Capacitor e eventual Android/iOS. Validar dispositivos reais, acessibilidade, toque, movimento reduzido e performance.
- IA no backend quando integrada, ancorada em evidências; motor técnico como fonte de verdade.
- Preservar versões dos geradores, histórico e progresso. Não misturar estado experimental com tentativas oficiais.

## 8. Estratégia de produto e próximos passos

Projeto nasceu de necessidade pessoal. Comercialização é hipótese a validar com usuários reais, não certeza de demanda. Freemium, assinatura, módulos e publicidade moderada são possibilidades futuras. Não implementar monetização agora. Prazo comercial discutido de quatro a seis meses (web/Android) e seis a nove meses (Android/iOS consolidados) é estimativa condicionada a dedicação, escopo e validação, não compromisso.

Prioridade: concluir decisões conceituais dos seis requisitos. Depois, roteirizar e prototipar pequenas experiências do primeiro capítulo; avaliar aprendizagem, fluidez mobile, engajamento e fidelidade. Validar campanha vertical antes de multiplicar fases e capítulos.

Evitar antecipar 3D, economia complexa, multiplayer, rankings, pagamentos, cobertura integral CCNA ou todos os fabricantes.

## 9. Relação com documentação existente

Este registro consolida decisões discutidas após avaliação do LN-01 em 08/12/2026. Preservar os documentos técnicos originais:

- [GAME_DESIGN.md](GAME_DESIGN.md)
- [LEARNING_ENGINE.md](LEARNING_ENGINE.md)
- [PRODUCT_ARCHITECTURE.md](PRODUCT_ARCHITECTURE.md)

Em divergências sobre direção futura, este registro posterior orienta o planejamento; os anteriores descrevem o protótipo entregue. Atualizar conforme requisitos 03–06 e detalhes do requisito 02 forem negociados, distinguindo decisões, hipóteses e implementação verificada.

## LN-02 — implementação entregue

A implementação funcional da primeira experiência jogável está documentada em [`LN_02_FIRST_PLAYABLE.md`](LN_02_FIRST_PLAYABLE.md). A campanha `/jogar/` é uma experiência separada do protótipo LN-01 (`/game-design-lab/`), das aulas, checkpoints e da bancada. Esta entrega implementa duas fases Iniciante, estado local versionado, tutor roteirizado, validação determinística e conteúdo demonstrativo; as capacidades futuras descritas neste documento continuam sendo planejamento, salvo onde marcadas como implementadas no documento LN-02.
