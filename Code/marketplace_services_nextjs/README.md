# Aplicação Next.js do Marketplace Services

A documentação de produto, arquitetura, setup e roadmap está no [README da raiz](../../README.md).

Nesta pasta, use Node.js 22 e execute:

```bash
npm ci
npm run dev
```

Acesse http://localhost:3000. Para verificar o código: `npm run lint`, `npm test` e `npm run build`. Não há banco ou serviços externos obrigatórios. Esta aplicação demonstra uma jornada de marketplace; não realiza pagamentos, autenticação ou contratações reais.

Para testar no navegador, consulte a seção de smoke tests no README principal.

Para configurar PostgreSQL e executar migrations, seed e testes de integração, consulte o README principal.
