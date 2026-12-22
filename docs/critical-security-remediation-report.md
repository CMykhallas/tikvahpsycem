# Correção prioritária de segurança — 22 de dezembro de 2026

## Resultado e limite de validação

A Lovable Cloud está pausada. A tentativa de reativação falhou por falta de créditos Cloud na workspace. Nenhum dos quatro findings foi marcado como resolvido: as alterações não foram aplicadas nem verificadas no ambiente alojado.

| # | Ficheiro | Problema | Severidade | Estado |
|---|---|---|---|---|
| 1 | `docs/critical-security-remediation.sql` | Qualquer utilizador autenticado pode bloquear visitantes | Crítica | Correção preparada e testada em PostgreSQL isolado; aplicação alojada bloqueada |
| 2 | `docs/critical-security-remediation.sql` | Qualquer utilizador autenticado pode prolongar bloqueios | Crítica | Mesma causa e correção do #1; aplicação alojada bloqueada |
| 3 | `supabase/functions/process-mpesa-payment/index.ts`, `_shared/order-payment-validation.ts`, SQL acima | Pedidos inseridos diretamente podem induzir cobranças abaixo do preço | Crítica | Validação adicional escrita e testada; permissões e implementação alojada pendentes |
| 4 | `docs/critical-security-remediation.sql` | Visitantes podem inserir marcações como confirmadas | Crítica | Controlo de estado preparado e testado em PostgreSQL isolado; aplicação alojada bloqueada |

## Alterações e preservação dos fluxos

- Bloqueios e prolongamentos: revogar execução pública/autenticada da função de bloqueio, mantendo a automação do servidor.
- Pedidos: retirar INSERT/UPDATE diretos dos clientes, mantendo os acessos de leitura existentes e o endpoint `create-order` para compras de visitantes e utilizadores autenticados.
- M-Pesa: comparar o total em centavos com todos os preços atuais do catálogo. Rejeitar linhas inexistentes, desativadas, repetidas, quantidades inválidas, totais adulterados e falhas na consulta. Os preços das linhas não são usados para calcular a cobrança. Tokens com data de expiração inválida também são rejeitados.
- Marcações: preservar inserção pública com estado `pending`; negar estados aprovados no momento da inserção pública; permitir alterações de estado apenas ao administrador ou à automação do servidor.
- Não alterar o design, nem obrigar visitantes a criar conta para comprar ou preencher formulários.

Uma alteração de preço entre a criação do pedido e o pagamento faz a validação recusar o pedido antigo: deve ser criado um novo checkout com preços atualizados, em vez de cobrar silenciosamente um valor diferente.

## Verificações executadas

- `bun run test -- --maxWorkers=2`: quatro ficheiros, 50 testes aprovados, incluindo cinco testes novos de validação de pagamentos.
- `scripts/test-critical-security-sql.mjs`: execução contra PostgreSQL em memória com schema e papéis sintéticos; demonstrou recusa dos dois bloqueios indevidos, INSERT/UPDATE de pedidos por anon/autenticado e confirmação pública de marcações. Demonstrou também inserção pública pending, aprovação administrativa e operações do servidor.
- O teste SQL não é uma cópia do ambiente alojado: não comprova os grants, políticas, funções auxiliares ou gatilhos atualmente ativos nesse ambiente.
- Verificação de compilação da plataforma: `build OK` após as alterações.
- Browser a 1280×1800: catálogo, checkout, marcação e contacto renderizados com navegação e título, sem exceções JavaScript. Não foram efetuados envios, cobranças ou validações de autenticação.

## Trabalho bloqueado

1. Adicionar créditos Cloud à workspace e reativar a Lovable Cloud.
2. Inspecionar grants de tabela e de coluna, políticas, assinaturas de funções e gatilhos reais antes da aplicação; confirmar possíveis fluxos internos adicionais.
3. Aplicar `docs/critical-security-remediation.sql` através da ferramenta de migrações, não manualmente na história de migrações. A preparação não é uma migração já aplicada.
4. Implementar a função M-Pesa alojada e testar o checkout real sem efetuar cobranças não autorizadas.
5. Repetir testes de acesso com anon, utilizador comum, administrador e servidor; testar marcações públicas e alteração de preços.
6. Repetir a verificação de segurança e só depois marcar findings comprovadamente resolvidos.

Os 16 avisos da análise anterior não foram corrigidos nem ignorados neste pedido prioritário. Permanecem também as tarefas anteriores indicadas no roadmap.

## Prevenção de regressões

- Manter os cinco testes de preços na suite habitual e executar o teste PostgreSQL isolado antes de aplicar esta correção.
- Acrescentar testes de RLS contra um ambiente de teste ativo, com dados sintéticos e contas de cada nível de acesso.
- Nunca confiar no valor do pedido apenas por estar guardado: proteger a escrita e validar a cobrança de forma independente.
- Validar os estados administrativos no servidor e manter os formulários públicos separados das permissões de aprovação.
- Não declarar conformidade ISO ou segurança absoluta a partir destes testes.