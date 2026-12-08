# EXL-02A — Homologação funcional, técnica e pedagógica

**Data:** 2026-12-07<br>
**Branch-base:** `codex/trilha-pedagogica`<br>
**HEAD-base:** `7aaa68d571da6338156e88686cd8bccec498bc97`
**Parecer:** **NO-GO para iniciar EXL-03** até concluir a homologação manual pendente.

Este relatório separa correções implementadas e verificadas automaticamente das etapas que ainda não foram homologadas na interface. O repositório continua com 24 patterns curriculares (8 diagnósticos e 16 conceituais); nenhum pattern foi acrescentado.

## 1. Defeitos e causas investigados

### Edição do gateway na bancada

A tentativa de reprodução disponível era `ipv4`, seed `1019885338`, dificuldade `advanced`, `attemptId` `32ae36c9-6cd7-48df-9fe1-ca251432c181`, lista `list-491da7e8-7a6e-45bd-8777-3ecf5e7e5794`, item `activity-07`.

No navegador, o formulário estava em foco enquanto o resumo ainda mostrava o valor aplicado anterior. Ao sair do campo, o evento `change` atualizou o modelo, o resumo passou a mostrar `192.168.68.1`, a tentativa foi salva e o resultado anterior invalidado. Ao testar novamente, o percurso passou de 2 eventos para 33. Uma recarga preservou a configuração e o novo percurso. Assim, a observação inicial era compatível com um valor de formulário ainda não confirmado; não foi evidenciada uma falha do simulador usando estado antigo depois da confirmação do campo. A UI mantém o padrão do navegador de confirmar inputs ao ocorrer `change`.

Para tornar o limite entre GUI e modelo explícito e testável, a bancada agora adapta campos por `configureField` em `integrated-lab-model.js`. A função valida o equipamento/campo, normaliza texto e restringe VLAN Access ao intervalo permitido. A UI invalida resultados e limpa `lastRun` depois da mudança. Testes confirmam que IP, máscara, gateway e VLAN são exportados/restaurados e influenciam a simulação.

**Ainda pendente manualmente:** completar o exercício diagnosticado depois da alteração, observar aprovação pelo Exercise Engine e sincronização do progresso para List Attempt v2. Não foi afirmado que a tentativa combinada foi concluída.

## 2. Correções EXL-02A

- Versionamento do gerador conceitual: v1 preservado em `exercise-list-concept-engine-v1.js`; v2 fica em `exercise-list-concept-engine.js`. Listas antigas geram e reavaliam pelo `generatorVersion` salvo; versão incompatível é recusada sem substituir respostas. `patternVersion` e o esquema List Attempt v2 não foram alterados.
- Endereços individuais gerados usam prefixo localmente administrado unicast `02:`; broadcast continua explícito onde intencional. Endereços IPv4 de sub-rede são escolhidos entre hosts utilizáveis.
- ARP: sequência determinística embaralhada, diferente da solução, reproduzível pela mesma seed; Foundations começa com cache vazio e Advanced mostra a etapa de aprendizagem da associação.
- Evidência de recepção/aceitação agora inclui MACs dos hosts e Destination MAC, de forma que a aceitação pode ser inferida separadamente do flooding.
- VLAN Access declara o requisito `Administrativo → VLAN 10` e `Financeiro → VLAN 20`, sem regra escondida.
- Switch egress preserva conhecido, unknown unicast e broadcast em todos os níveis; o Advanced acrescenta classificação do frame. O conjunto de saídas exclui a porta de entrada.
- Dificuldade IPv4 varia profundidade: Foundations usa `/24–/27`, Intermediate `/20–/28`, Advanced `/16–/30`, conforme o objetivo do pattern.
- Renderizadores conceituais seguem o raciocínio: topologia para portas/hosts/respondente/broadcast; escolhas visuais para classificação/associação; terminal `arp -a` selecionável por linha; campos do frame estruturados; ordenação manual com controles acessíveis. Nenhuma regra de transmissão foi adicionada à UI.
- Relatório da lista localiza tentativas incorretas/novas tentativas e distingue progresso conceitual de bancada. IDs técnicos de dificuldade/raciocínio têm rótulos em português.
- CSS de `/praticar/` recebeu foco visual, preferência de movimento reduzido e regra móvel existente; template carrega os assets com cache `lists-v2-3` e V1 antes de V2.

## 3. Matriz dos patterns conceituais

| Pattern | Conteúdo e habilidade | Evidência/controle corrigido | Situação da interação manual nesta rodada |
|---|---|---|---|
| `concept.ipv4.network-address` | IPv4 — calcular rede | Host válido e faixa de prefixos por nível | Não percorrido na nova lista |
| `concept.ipv4.broadcast-range` | IPv4 — calcular broadcast e hosts | Sub-rede e extremos utilizáveis | Não percorrido |
| `concept.ipv4.address-classification` | IPv4 — classificar endereços | Categorias por endereço público | Não percorrido |
| `concept.ipv4.local-remote` | IPv4/gateway — decidir próximo salto | Evidência de host, destino e gateway | Fluxo diagnóstico relacionado foi aberto; conclusão pendente |
| `concept.frame.field-reading` | Frame — interpretar campos | Visualização de frame estruturado | Não percorrido nesta lista |
| `concept.frame.addressing` | MAC/frame — montar extremos | MAC individual unicast | Não percorrido |
| `concept.switch.mac-learning` | Switch — aprender MAC | Evidência e porta de entrada | Não percorrido |
| `concept.switch.egress-ports` | Switch — prever saída | Conhecido/unknown/broadcast; entrada excluída | **Concluído no navegador após erro e revisão** |
| `concept.delivery.received-accepted` | Unicast/broadcast — separar entrega e aceitação | MAC de cada host e Destination MAC | **Concluído no navegador na primeira tentativa** |
| `concept.arp.table-lookup` | ARP — ler associação IPv4→MAC | Saída simulada `arp -a`, linha selecionável | Renderizador aberto e inspecionado; sem verificação submetida |
| `concept.arp.responder` | ARP — identificar respondente | Topologia com IPv4/MAC e alvo | Não percorrido |
| `concept.arp.sequence` | ARP — ordenar eventos | Ordem inicial embaralhada e seed determinística | Não percorrido |
| `concept.vlan.broadcast-domain` | VLAN — prever alcance | Associação de host/porta/VLAN | Não percorrido |
| `concept.vlan.access-membership` | VLAN — configurar Access | Mapeamento departamental explicitado | Não percorrido |
| `concept.trunk.tag-state` | Trunk — prever marcação | Native VLAN e tagging declarados no cenário | Não percorrido |
| `concept.trunk.allowed-vlans` | Trunk — interpretar lista permitida | Condições de ambas as pontas e VLAN ativa | Não percorrido |

Os oito patterns diagnósticos não mudam neste incremento e continuam a referenciar o simulador e Attempt v1 existentes.

## 4. Compatibilidade e persistência

- Generator conceitual v1 permanece disponível e é carregado antes do v2. `generateVersion` e `evaluateVersion` encaminham para a implementação indicada por cada atividade salva.
- Uma lista com `generatorVersion: "1"` mantém a definição e valida seu histórico com v1. Novas atividades conceituais usam v2. O envelope List Attempt v2 e o identificador de pattern não foram reescritos.
- List Attempt v2 continua em `netstudy:exercise-lists:v2`, separado de Attempt v1 (`netstudy:attempts:v1`) e de Meus Cenários. Não há cópia de respostas operacionais, eventos ou tabelas para a lista.
- Nenhum teste alterou dados de tentativas pessoais existentes. A tentativa de lista nova criada durante o teste manual ficou parcial em `2/20`; a tentativa combinada anterior foi preservada.

## 5. Testes automatizados executados

Na execução antes desta documentação:

- `python manage.py check`: passou.
- `python manage.py test`: **305 testes passaram**.
- `node static/js/exercise-lists.test.js`: passou; matriz dos 800 cenários diagnósticos, 1.600 definições conceituais, 48 combinações pattern/nível declaradas, oráculos, versionamento, composição, recuperação e avaliação.
- `node static/js/integrated-lab-model.test.js`: passou; incluindo configuração de campos e alteração observada pelo simulador.
- Suíte completa de 30 arquivos `static/js/*.test.js`: passou após o acréscimo da matriz de dificuldade.
- `node --check` nos 97 arquivos JavaScript: passou.
- `git diff --check`: passou após as atualizações de código e documentação.

Os oráculos automatizados calculam independentemente sub-redes, forwarding, aceitação, associações ARP, membership VLAN e permissões Trunk; verificam evidências públicas, respostas inválidas, reprodutibilidade, diversidade por seed e níveis efetivamente suportados. A matriz anterior de 2.400 instâncias/cenários foi mantida: 800 diagnósticos e 1.600 definições conceituais.

## 6. Evidências no navegador e limites

Servidor local observado: `http://127.0.0.1:9002/praticar/` e `/laboratorio/`, servidos pela worktree `C:\Users\gabri\.codex\worktrees\osi-tcp-ip\NetStudy`. O HTML servido referenciou `lists-v2-3`, carregou o gerador v1 antes do v2, e a página exibiu a nova lista de 20 atividades.

Foram inspecionadas capturas de desktop e realizados estes cliques reais, sem chamar API privada de gabarito:

1. Em `Prever as portas de saída`, marcar apenas Gi0/2 gerou feedback explicativo sobre classificação e flooding, sem concluir. Marcar depois Gi0/3 e Gi0/4 concluiu corretamente: unknown unicast segue unicast e é inundado nas saídas elegíveis.
2. Em `Quem recebe e quem aceita?`, a seleção de PC-B e PC-C como receptores e somente PC-C como host que aceita concluiu na primeira tentativa.
3. A atividade `Ler a tabela ARP` mostrou a saída simulada em bloco de terminal escuro e associações radio-selectable por linha; foi aberta, mas não submetida.
4. Na tentativa de bancada descrita acima, alterar e confirmar o gateway invalida o resultado, atualiza o modelo, recalcula e persiste na recarga.

Não foram concluídos integralmente: a lista conceitual de 20 (ficou `2/20`), a lista combinada de 10, a resolução final do diagnóstico pela GUI, e os roteiros manuais completos de continuidade, arquivo/cota, teclado em todos os tipos de interação, viewport 360 px e `prefers-reduced-motion`. As imagens foram inspecionadas em sessão, mas não foram exportadas para arquivos versionados; portanto, não há capturas anexadas a este relatório.

## 7. Próximas verificações para mudar o parecer

1. Concluir a lista conceitual de 20 itens com respostas fornecidas apenas pela interface; recarregar durante progresso e validar relatório final.
2. Criar e concluir uma lista combinada de 10, incluindo o diagnóstico de gateway: editar, sair do campo, testar, validar objetivo e invariantes, retornar à lista e confirmar sincronização.
3. No navegador, testar recuperação/ausência/arquivamento de tentativa, proteção de tentativa ativa, falha de armazenamento e leitura compatível de listas antigas sem alterar registros existentes.
4. Repetir interações por teclado, foco visível e largura 360 px; emular movimento reduzido; registrar capturas reproduzíveis de cada renderizador.
5. Se os percursos passarem, atualizar este parecer antes de aprovar EXL-03.

**Conclusão:** as regressões automatizadas e os refinamentos testados são aprovados, mas a homologação funcional EXL-02A está incompleta. **NO-GO para EXL-03.**
