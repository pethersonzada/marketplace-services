# Decisões técnicas

- **Dois modos explícitos:** demo sem banco para preservar o trabalho acadêmico, database sem fallback fictício para validar persistência. Custo: duas jornadas de teste.
- **Monólito modular:** App Router, Route Handlers e módulos auth/catalog/requests. Evita custo operacional de microserviços; limites de domínio ficam no código.
- **Sessão opaca:** token aleatório em cookie HttpOnly e hash no banco; revogação imediata no logout. Custo: consulta ao banco. Scrypt nativo evita dependência adicional. Recuperação com hash, expiração, uso único e revogação de sessões; rate limiting por usuário e limite anônimo persistido. Entrega real de e-mail e proteção de borda ainda precisam de homologação.
- **Concorrência:** transações, bloqueio FOR UPDATE, índice parcial de orçamento aceito, bloqueio FOR NO KEY UPDATE por prestador antes da consulta de conflito e exclusão GiST de intervalos por prestador. O bloqueio evita erro interno intermitente do cliente Prisma em inserções concorrentes. PostgreSQL é requisito do modo database. A reserva usa duração do serviço; não existe integração com agenda externa.
- **Prisma:** versão 6.12.0 fixada após avaliação do audit. Reavaliar a atualização com testes e auditoria.
- **Observabilidade:** logs JSON de status e latência com UUID por requisição e health de prontidão. Sem corpo, e-mail, senha ou token nos logs explícitos. Ainda não há APM, coleta centralizada, alertas ou SLA.
- **Deploy:** CI prova execução local isolada. Deploy Vercel 5240678 verificado em modo demo, HTTP 200 no health; PostgreSQL comercial não confirmado. Configurar PostgreSQL gerenciado, HTTPS, migrations controladas, segredos, backups, limitação de abuso e verificar ambiente antes de anunciar.

- **Demonstração isolada:** sessão em sessionStorage e máquina de estados local; não autentica no servidor, não compartilha clientes nem grava no banco. Checkout histórico apenas ilustrativo; modo database usa resumo persistido e pagamento externo.
- **Operação:** separar seed de categorias de fixtures fictícias; executar migrations com conexão direta antes da promoção. Limpeza periódica de sessões, tokens expirados e throttles antigos, backup, alertas e homologação do e-mail são requisitos operacionais.
