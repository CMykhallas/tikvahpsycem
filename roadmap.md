# Trabalho atual

- [Em curso] Compatibilizar o catálogo com o esquema real e testar os dados antigos e alargados.
- [Pendente] Executar TypeScript, testes, lint, build e varredura de navegação no browser.
- [Pendente] Corrigir apenas erros confirmados pelas verificações, sem alterar funcionalidades ou design.
- [Bloqueado] Aplicar/validar o alinhamento definitivo do esquema e repetir a verificação rápida de segurança quando a base de dados alojada for reativada.
- [Concluído] Ler a análise profunda: quatro ocorrências críticas, agrupadas em três causas.
- [Concluído localmente] Revalidar o preço M-Pesa contra o catálogo: cinco testes de adulteração; suite completa com 50 testes aprovados.
- [Concluído localmente] Testar o SQL em PostgreSQL isolado: bloqueios/prolongamentos negados ao público, pedidos protegidos, marcações pending públicas e aprovação interna preservadas.
- [Concluído localmente] Abrir /services, /checkout, /appointment e /contact sem exceções JavaScript; não enviar dados nem cobrar pagamentos.
- [Bloqueado: créditos Cloud] Aplicar a correção de permissões de bloqueios/pedidos e o controlo de aprovação de marcações em docs/critical-security-remediation.sql.
- [Bloqueado: créditos Cloud] Implementar a função M-Pesa alojada e testar RLS, compras de visitantes e marcações públicas na Lovable Cloud ativa.
