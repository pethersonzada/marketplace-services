# Deploy em produção

1. Importe o repositório na Vercel e configure Root Directory: `Code/marketplace_services_nextjs`. Use Node 22, `npm ci` e `npm run build`.
2. Sem DATABASE_URL, o aplicativo inicia em demonstração. Para persistência, crie um PostgreSQL no Neon ou Supabase (verifique limites atuais do plano). Use conexões TLS, com credenciais próprias. Não compartilhe banco entre preview e produção.
3. Configure DATABASE_URL com conexão de runtime (pool se recomendado pelo provedor), APP_ORIGIN com a origem HTTPS canônica, sem caminho. Para migrations, use a conexão direta separada no terminal/CI autorizado. Não coloque segredos em NEXT_PUBLIC nem no Git.
4. Com a conexão direta em DATABASE_URL, execute na raiz do app `npm ci`, `npm run db:generate`, `npm run db:migrate`. Valide as extensões PostgreSQL btree_gist e unaccent. Execute migrations uma vez por release, antes de promover; o build não altera o banco. Faça backup e teste restauração.
5. Execute `npm run db:seed:categories` para categorias iniciais. O seed completo (`ALLOW_DEMO_SEED=true`, SEED_DEMO_PASSWORD, `npm run db:seed`) é exclusivo de banco descartável de testes; não use em produção.
6. Para recuperação configure RESEND_API_KEY e RESET_EMAIL_FROM (remetente de domínio verificado no Resend). Sem provedor, o endpoint retorna mensagem genérica e não expõe token; RESET_PREVIEW=true é somente local. SMTP tradicional não está integrado.
7. Publique, confirme /api/health (database ready), teste cadastro, sessão, recuperação por e-mail, autorização, agenda concorrente e avaliação com contas de homologação. Verifique alertas, limites, backups, domínio HTTPS e política de privacidade. Sem gateway, pagamento é combinado externamente; não há confirmação de quitação.

Nenhum banco comercial ou envio real de e-mail foi validado por este guia. A indisponibilidade do banco configurado deve ser tratada como indisponibilidade, nunca como troca silenciosa para dados fictícios.
