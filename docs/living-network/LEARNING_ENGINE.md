# Living Network — aprendizagem e motores existentes

## Princípio de integração

O protótipo não cria um Exercise Engine, avaliador de rede ou mecanismo de persistência curricular concorrente. Seu adapter usa as definições e avaliações do Exercise List Concept Engine e, na missão prática, converte uma topologia didática em entrada para o modelo e o simulador da bancada integrada.

## Percurso de aprendizagem ARP

O estudante percorre **Descobrir → Compreender → Experimentar → Praticar → Conquistar**. A primeira parte é uma demonstração curta e navegada manualmente: IP de PC-B conhecido, cache vazio, Request broadcast, reconhecimento do IPv4 pelo destino, Reply unicast, associação aprendida e uso do MAC no frame subsequente. Os rótulos deixam claro que a cena ilustra o protocolo.

As três práticas são geradas com seeds estáveis locais e versão do gerador fornecida pelo motor:

| Atividade | Pattern reutilizado | Resposta usada para avaliar |
|---|---|---|
| Host que responderá ao Request | `concept.arp.responder` | ID do equipamento cuja interface apresenta o IPv4 consultado |
| Associação que fornece o MAC | `concept.arp.table-lookup` | ID da linha de `arp -a` que corresponde ao IPv4 solicitado |
| Próximo acontecimento | `concept.arp.sequence` | IDs dos eventos na ordem conceitual correta |

`living-network-adapter.js` guarda seeds de demonstração, gera a definição por `generateVersion`, apresenta os campos e delega a avaliação a `evaluateVersion`. O renderer não conhece gabaritos e não implementa regras de avaliação. O aluno só avança para a próxima atividade após uma resposta validada pelo motor. Erros permanecem corrigíveis e recebem a dica já definida no pattern.

## Missão prática e simulador

Depois de inspecionar PC-A e PC-B, o estudante prevê se o primeiro evento será ARP ou envio direto de IPv4. Ao enviar, o adapter cria uma bancada pelo `integrated-lab-model.js`, posiciona PC-A/SW1/PC-B, conecta interfaces reais, chama `adapt` e executa `integrated-lab-simulator.js`. A topologia começa na VLAN 10 com os hosts na mesma rede. Renderer e painel de eventos consomem a lista calculada pelo simulador; selecionam equipamento, interface, conexão, frame/pacote e snapshots de tabela do evento atual.

O caso inicial é fixo para esta exploração. Não é um exercício gerativo de bancada nem uma nova família de diagnóstico. A topologia não é editável dentro desta tela. O botão de envio é o ponto em que o cálculo acontece; antes dele, o percurso do simulador não é exibido.

## Estado demonstrativo e persistência

O módulo puro `living-network-state.js` valida o schema v1 e guarda apenas: tela, direção artística, variante de infraestrutura, progresso editável de demonstração, intensidade de movimento, estado roteirizado do tutor, cursor/respostas/resultados resumidos das três práticas e cursor operacional do evento prático. Usa exclusivamente `localStorage` sob `netstudy:living-network:prototype:v1`.

Esse contrato **não é Attempt Schema**, não referencia listas oficiais e não modifica `netstudy:attempts:v1`, armazenamento de Meus Cenários ou progresso Django. Estados malformados ou armazenamento indisponível geram aviso e não são sobrescritos silenciosamente. A aquisição ARP no inventário é derivada da conclusão demonstrativa das três avaliações, não da conclusão da aula real.

## Tutor

O Núcleo orientador muda entre descoberta, orientação, sucesso, erro e espera usando texto roteirizado. O rótulo “demonstração · IA não integrada” é visível. Não há chamada de API de LLM, inferência, chat, coleta de prompt ou dependência de IA.

## Próximas perguntas de arquitetura pedagógica

- Como mapear competências do jogo para outcomes curriculares sem transformar visualização em progresso oficial?
- Como representar atividades com fases de interpretação, evidência e intervenção sem duplicar o Activity Orchestrator?
- Como sincronizar seeds e versões de definição se uma API vier a substituir o armazenamento local?
- Quais evidências de laboratório podem ser ligadas a uma etapa sem copiar eventos inteiros?
- Como oferecer revisão espaçada sem tornar uma competência meramente um item colecionável?

Estas questões são planejamento futuro. O protótipo não implementa um orquestrador multidisciplinar, novos patterns, attempt engine ou sincronização.
