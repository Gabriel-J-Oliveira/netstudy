# Revisão final da aula de Spanning Tree

## Síntese visual

A antiga síntese foi substituída por um mapa mental interativo: redundância física apresenta o risco de loop, seguido pela organização da topologia. Os ramos resumem STP (árvore sem ciclos ativos), RSTP (recuperação potencialmente mais rápida) e MSTP (instâncias para grupos de VLANs). Os botões do mapa destacam Edge/PortFast, BPDU Guard, Root Guard e Loop Guard sem repetir as demonstrações das áreas anteriores. A conclusão enfatiza que uma rede resiliente precisa escolher caminhos, reagir a falhas e proteger suas decisões.

## Checkpoint

O checkpoint específico de Spanning Tree contém 12 situações, com configurações determinísticas e feedback por tipo de resposta:

1. Escolher uma ligação no triângulo que interrompe o ciclo conceitual.
2. Associar emissor, raiz anunciada e custo de uma BPDU.
3. Escolher a raiz comparando prioridade e MAC.
4. Selecionar diretamente o caminho de menor custo.
5. Associar papéis às interfaces; a Designated Port é atribuída à ponta com a melhor informação no segmento.
6. Associar evidências aos estados clássicos Listening, Learning e Forwarding.
7. Selecionar o caminho alternativo após falha, sem prometer um tempo fixo de convergência.
8. Ordenar Proposal, sincronização e Agreement.
9. Diferenciar Alternate e Backup em topologias diferentes.
10. Mapear VLANs às instâncias MSTP sem confundir instância com VLAN.
11. Prever quais árvores precisam mudar após uma falha específica.
12. Associar quatro chamados às proteções adequadas.

As interações usam seleção visual de enlace/rota/switch, associações por linha, seleção múltipla e ordenação com botões de mover. Cada situação precisa ser conferida explicitamente; um erro mantém a questão aberta, explica o raciocínio e permite nova tentativa. A conclusão só é restaurada quando todas as respostas salvas podem ser reavaliadas como corretas.

## Continuidade local e compatibilidade

O progresso deste checkpoint usa a chave `netstudy:spanning-tree-checkpoint:v3` no `localStorage`, separada dos demais checkpoints. A tentativa salva índice, respostas dadas, erros por questão, conceitos a revisar e estado de conclusão. A página valida o conteúdo recuperado e não confia em um indicador de conclusão sem respostas verificáveis. Se o armazenamento estiver desativado ou cheio, o exercício continua disponível em memória e apresenta um aviso; a retomada após fechar o navegador depende do armazenamento.

Registros da chave v2 são migrados pelo índice e pelos conceitos de revisão, mas a conclusão antiga sem respostas verificáveis não é tratada como conclusão confirmada. A aula não altera o contrato global de checkpoints nem os motores de exercícios.

Ao concluir após erros, os links de revisão apontam para os títulos existentes da aula: visão inicial, RSTP, MSTP ou proteções. Os estilos e scripts recebem identificador versionado para evitar cache de versões anteriores.

## Correções finais do checkpoint

A restauração do progresso valida cada resposta contra a questão correspondente e reposiciona o cursor na primeira situação sem resposta correta verificável. Um indicador antigo de conclusão não é suficiente para concluir o checkpoint. Quando todas as respostas são válidas, mas ainda falta confirmar a conclusão, o aluno retorna à última situação para finalizar explicitamente. Registros legados sem respostas verificáveis retornam ao início, sem perder os conceitos marcados para revisão.

A situação 7 apresenta a topologia RSTP correspondente às evidências: SW1 é a raiz; o enlace direto SW1 Gi0/1 ↔ SW2 Gi0/1 está fisicamente DOWN; SW1 ↔ SW3 e SW3 ↔ SW2 continuam UP. O caminho alternativo pela Gi0/2 de SW2 aparece na própria topologia e os controles continuam acessíveis por teclado. O desenho usa a largura disponível no desktop e mantém rolagem interna em telas estreitas.

Os testes do modelo verificam restauração incompleta, conclusão falsa e a topologia/enlaces da questão 7. Os recursos da página foram versionados como `stp-final-6`.

## Arquivos desta revisão

- `learning/loop_content.py`: conteúdo estruturado das 12 situações.
- `learning/test_loops.py`: quantidade, tipos de interação, coerência dos papéis, progresso e compatibilidade.
- `templates/learning/spanning_tree_concept.html`: mapa, controles do checkpoint e versionamento dos recursos.
- `static/js/spanning-tree-checkpoint-model.js`: avaliação e validação específica das respostas e da restauração.
- `static/js/spanning-tree-checkpoint-model.test.js`: testes das associações, seleção múltipla, ordem e restauração.
- `static/js/spanning-tree-concept.js` e `static/css/spanning-tree-concept.css`: interações, progresso, feedback e apresentação responsiva.

## Validação manual ainda necessária

Antes de considerar a revisão visual concluída, percorra as 12 situações em desktop e celular, teste cada erro e nova tentativa, reinicie o checkpoint, recarregue durante uma questão, conclua-o e abra cada link de revisão. Também confira com teclado e com `prefers-reduced-motion`. Os testes automatizados verificam os contratos e a renderização pelo Django; eles não substituem essa inspeção no navegador.
