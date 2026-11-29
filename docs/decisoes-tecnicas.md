# Decisões técnicas

- **Dois modos explícitos:** demo sem banco para preservar o trabalho acadêmico, database sem fallback fictício para validar persistência. Custo: duas jornadas de teste.
- **Monólito modular:** App Router, Route Handlers e módulos auth/catalog/requests. Evita custo operacional de microserviços; limites de domínio ficam no código.
- **Sessão opaca:** token aleatório em cookie HttpOnly e hash no banco; revogação imediata no logout. Custo: consulta ao banco. Scrypt nativo evita dependência adicional. Sem recuperação de senha e proteção de abuso global, não liberar cadastro público.
- **Concorrência:** transações, bloqueio FOR UPDATE, índice parcial de orçamento aceito, bloqueio FOR NO KEY UPDATE por prestador antes da consulta de conflito e exclusão GiST de intervalos por prestador. O bloqueio evita erro interno intermitente do cliente Prisma em inserções concorrentes. PostgreSQL é requisito do modo database. A reserva usa duração do serviço; não existe integração com agenda externa.
- **Prisma:** versão 6.12.0 fixada após avaliação do audit. Reavaliar a atualização com testes e auditoria.
- **Observabilidade:** logs JSON de status e latência com UUID por requisição e health de prontidão. Sem corpo, e-mail, senha ou token nos logs explícitos. Ainda não há APM, coleta centralizada, alertas ou SLA.
- **Deploy:** CI prova execução local isolada; não comprova produção. Configurar PostgreSQL gerenciado, HTTPS, migrations controladas, segredos, backups, limitação de abuso e verificar ambiente antes de anunciar.
