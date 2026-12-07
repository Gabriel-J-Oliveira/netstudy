# Exercise Lists v1 — cobertura do primeiro incremento

Data: 07/12/2026
Branch: `codex/trilha-pedagogica`

## Estado

Este é um marco funcional parcial do EXL-01. O aluno pode gerar uma lista diagnóstica composta por famílias gerativas existentes na bancada, iniciar/retomar itens no Attempt Engine v1 e retornar à mesma lista. **Não representa a entrega completa do EXL-01.**

## Cobertura implementada

| Pattern de lista | Família reutilizada | Conteúdo selecionável | Avaliação | Interação |
|---|---|---|---|---|
| `bench.ipv4` | `ipv4` | IPv4 | Exercise Engine v1 | Bancada/operacional |
| `bench.vlan-access` | `vlan-access` | VLAN Access | Exercise Engine v1 | Bancada/operacional |
| `bench.trunk-8021q` | `trunk-8021q` | Trunk 802.1Q | Exercise Engine v1 | Bancada/operacional |
| `bench.routing` | `routing` | Gateway + Inter-VLAN | Exercise Engine v1 | Bancada/operacional |
| `bench.static-routing` | `static-routing` | Tabela de rotas | Exercise Engine v1 | Bancada/operacional |
| `bench.external-routing` | `external-routing` | Rotas + ICMP | Exercise Engine v1 | Bancada/operacional |
| `bench.services` | `services` | DHCP + DNS | Exercise Engine v1 | Bancada/operacional |
| `bench.mixed` | `mixed` | IPv4 + VLAN + Trunk + Gateway | Exercise Engine v1 | Bancada/operacional |

São oito patterns declarados, um por família de troubleshooting existente. A lista intercala as famílias elegíveis; não transforma variações de seed em novos patterns. `nat-pat` continua acessível no catálogo antigo da bancada e é explicitamente excluído desta lista curricular.

## Cobertura automatizada

`static/js/exercise-lists.test.js` executa 100 seeds intermediárias por cada uma das oito famílias (800 instâncias), repetindo cada geração para conferir determinismo, validando o Scenario Schema v1, simulando o estado inicial e confirmando que o avaliador não considera resolvida a configuração inicial. Para `services`, a rede IP deve permanecer funcional, pois a falha é de serviço e não de conectividade.

O teste também compõe duas vezes a mesma lista progressiva de 50 atividades, confirma 50 assinaturas de instância distintas, progressão de Intermediate para Advanced, distribuição por mais de uma família e ausência de cenário/gabarito nos registros de lista. Testa assinatura recente, rejeição de combinações/modalidades sem suporte, limite de geração e isolamento/recuperação/corrupção/falha de armazenamento do envelope.

## Contratos e continuidade

- Registry: `static/js/exercise-list-registry.js`, versão 1, sem gabaritos.
- Composer: `static/js/exercise-list-engine.js`, deriva seed por lista/pattern/posição, evita duplicatas na lista e exclui assinaturas usadas nas três listas mais recentes. O compositor para após 256 gerações ou 2,5 segundos e não salva lista parcial.
- List Attempt: `static/js/exercise-list-attempts.js`, chave `netstudy:exercise-lists:v1`, limite de 25 listas e 50 itens por lista. Guarda seeds/versões, pattern, assinaturas opacas, estado e referência opcional ao Attempt v1; valida conteúdo, pattern, dificuldade, versão e coerência do progresso ao ler.
- Bancada: continua sendo dona da tentativa, do cenário, dos comandos e das verificações na chave `netstudy:attempts:v1`. A lista não copia eventos, tabelas MAC/ARP, cenário nem respostas privadas.
- Retorno: `integrated-lab.js` preserva `attempt`, `list` e `listActivity` ao voltar a `/praticar/#exercise-lists`.
- Nova tentativa/reinício/descarte de lista não apaga silenciosamente cenários pessoais ou tentativas da bancada. Descartar a lista apaga só seu envelope; os Attempts referenciados permanecem preservados.

## Ainda não implementado

- 40 patterns realmente distintos e os novos adaptadores conceituais/visuais.
- Modalidades conceitual e multidisciplinar; Fundamentos como nível pedagógico próprio.
- Lista independente da bancada para L2-02 (a atividade existente segue acessível e não é removida).
- Um percurso completo do Activity Orchestrator v1 com hipótese, evidência, intervenção e invalidação de etapas dependentes.
- Interface de uma questão por tela para atividades conceituais, histórico de respostas, revisão por conteúdo e tipo de raciocínio, relatório de dificuldade, e listas oficiais 1–4 executáveis.
- Fluxos de GNS3 associados a uma lista com evidências de validação manual.
- Homologação visual automatizada e relatório com screenshots.

O resumo mostrado ao concluir uma lista é descritivo por pattern e usa as verificações existentes no Attempt v1; não certifica domínio nem calcula uma nova nota. Resultados por conteúdo/competência e recomendação de revisão permanecem roadmap.
