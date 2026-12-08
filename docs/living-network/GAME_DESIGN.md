# Living Network — Game Design Lab LN-01

**Status:** protótipo exploratório, isolado em `/game-design-lab/`
**Branch:** `feature/living-network`
**Escopo:** testar personalidade visual, navegação mobile-first e aprendizagem cumulativa usando partes existentes do NetStudy.

## Intenção do produto

O protótipo coloca a rede do aluno no centro da experiência. A progressão proposta é **descobrir uma ideia → praticar a leitura → incorporar uma competência → aplicá-la em uma rede**. A campanha “Minha primeira rede” conecta MAC, Ethernet, switching, IPv4 e ARP. O mapa é explorável, mas seus estados iniciais são marcados como demonstrativos: não representam histórico real de aulas.

O incremento não altera o catálogo, checkpoints, tentativas, progresso de listas ou a bancada padrão. Ele não integra um provedor de IA: o “Núcleo orientador” exibe intervenções roteirizadas e está rotulado como demonstração.

## As cinco telas

1. **Meu universo:** cena SVG de uma rede em formação, três configurações visuais de infraestrutura, progresso de campanha demonstrativo, próxima missão e atalhos para jornada e inventário.
2. **Minha jornada:** mapa sinuoso de oito marcos — dos dois primeiros computadores à rede funcional — com estados explorados, atual, disponível e bloqueado. Selecionar um marco abre a missão disponível correspondente.
3. **Aprender:** micromissão “Quem está do outro lado?” em etapas manuais: descobrir o IPv4 conhecido e MAC ausente; inspecionar o cache vazio; observar ARP Request broadcast, reconhecimento pelo destino, ARP Reply unicast e associação; então praticar.
4. **Inventário:** MAC, Ethernet, Switch, IPv4, ARP, VLAN e Trunk. Cada item explica o que permite compreender e onde pode ser aplicado. A competência ARP é adquirida demonstrativamente após as três verificações corretas.
5. **Missões:** previsão e inspeção de uma comunicação PC-A → SW1 → PC-B; após a previsão, o adaptador monta uma bancada válida e chama o simulador existente. O aluno percorre os eventos manualmente e só então conclui a demonstração.

As três atividades são contextuais e vêm dos patterns atuais `concept.arp.responder`, `concept.arp.table-lookup` e `concept.arp.sequence`; não são perguntas copiadas para um avaliador paralelo. A primeira seleciona o host que reconhece o IPv4; a segunda associa o endereço consultado à linha correta de `arp -a`; a terceira ordena os acontecimentos do cenário. Feedback incorreto orienta a rever a evidência, sem marcar conclusão.

## Direções artísticas

As direções compartilham estrutura, semântica e controles. A escolha altera geometria, composição, tipografia e ambiente, não somente a cor:

| Direção | Linguagem visual do protótipo |
|---|---|
| **Living World** | Colinas em camadas, conexões curvas, equipamentos em pequenas “ilhas” e expansão para áreas/equipes. Paleta vegetal e cartões orgânicos. |
| **Digital Frontier** | Campo escuro, grade e órbitas, circuitos luminosos, alto contraste e painéis de aparência tecnológica. |
| **Network Odyssey** | Cartografia em papel, contornos topográficos, um rio como percurso, textura pontilhada e serifas editoriais. |

Essas são explorações internas de direção, não uma seleção final de marca. Nenhum personagem, interface ou recurso proprietário das referências foi copiado. A cena de ARP e o mapa retêm a mesma informação quando o estilo muda.

## Três estados de infraestrutura

- **Primeira conexão:** dois computadores e um enlace direto ilustrativo.
- **Pequena rede:** PC-A e PC-B conectados por SW1.
- **Escritório em expansão:** mesmos hosts e switch, duas ramificações visuais para novas áreas ainda não abertas.

O seletor troca a cena e seus rótulos; não reconfigura a bancada real nem executa novas variantes do simulador. O painel experimental informa que esses estados e o progresso editável são demonstrativos.

## Interação e movimento

Avanços da micromissão, respostas, mudança de tela e passagem dos eventos práticos exigem ação explícita. Os pontos de pacote e LEDs representam atividade de forma visual; não são tráfego real. O movimento pode ser reduzido no painel e respeita `prefers-reduced-motion`. Não há autoplay da jornada nem avanço temporizado da missão. A cena de universo usa movimento repetido de baixa densidade somente como indicação de fluxo; ele é removido quando o usuário reduz movimento ou desliga a intensidade.

## Referências de experiência

As referências orientam princípios, não conteúdo ou aparência copiada:

- Duolingo, progressão por caminho e navegação da tela inicial: [New Duolingo home screen design](https://blog.duolingo.com/new-duolingo-home-screen-design/).
- Brilliant, prática interativa como parte do aprendizado: [Brilliant FAQ](https://brilliant.org/faq/).
- Mini Metro, representação visual enxuta de redes e fluxo: [Mini Metro](https://www.minimetro.io/index.html).
- Rive, animação e estados orientados a interação; avaliado como referência, sem adicionar runtime: [Rive features](https://rive.app/features).
- PingMyNetwork, progressão de fundamentos a prática: [Introduction to Networking](https://pingmynetwork.com/network/introduction-to-networking).
- NetQuest apareceu como referência comunitária de simulador lúdico: [NetQuest on GitHub](https://github.com/iamgroot400/NetQuest); não foi incorporado nem tratado como dependência.

NetCLI não foi avaliado nesta rodada por falta de uma referência verificável que correspondesse inequivocamente ao produto pretendido. A pasta de referências UI/UX do usuário também não estava presente nos caminhos de projeto inspecionados; por isso o protótipo não afirma reproduzir referências locais.

## Hipóteses ainda abertas

- O mapa de campanha comunica melhor a progressão que um índice de aulas?
- A metáfora de “mochila” torna a relação entre competência e possibilidade prática evidente sem virar recompensa vazia?
- A alternância entre jogo e biblioteca NetStudy é compreensível e preserva o contexto?
- A orientação roteirizada parece útil sem sugerir que uma IA esteja respondendo?
- Quais estados da rede merecem ser manipulados, em vez de apenas demonstrados?

Não há economia virtual, loja, ranking, multiplayer, monetização, autenticação comercial ou campanha persistida como progresso curricular.
