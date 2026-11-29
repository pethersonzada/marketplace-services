# Marketplace Services

Protótipo acadêmico de um marketplace de serviços desenvolvido na disciplina de Front-End Frameworks. A proposta de produto é conectar clientes a prestadores de serviços locais, da descoberta até a contratação. A versão atual mantém um modo demonstrativo e um modo PostgreSQL para autenticação, catálogo e publicação de serviços. O modo PostgreSQL também possui solicitações, orçamentos, agendamentos e avaliações; pagamentos reais permanecem fora do escopo atual.

- [Demonstração documentada](https://marketplace-services-zeta.vercel.app/home)
- [Design no Figma](https://bit.ly/4nF7iHu)
- [Histórico do projeto](https://github.com/pethersonzada/marketplace-services/commits/main)

## Executar localmente

Requisitos: Git, Node.js 22 LTS (Next.js 16 exige pelo menos 20.9) e npm.

```bash
git clone https://github.com/pethersonzada/marketplace-services.git
cd marketplace-services/Code/marketplace_services_nextjs
npm ci
npm run dev
```

Acesse http://localhost:3000. A raiz redireciona para /home.

```bash
npm run lint
npm test
npm run build
npm start
```

O frontend demonstrativo não exige banco. A API de autenticação e catálogo usa PostgreSQL quando DATABASE_URL estiver definida, salvo MARKETPLACE_MODE=demo; as telas de login, cadastro, publicação, busca e perfil foram conectadas à persistência. Consulte os resultados do CI. Use somente dados fictícios na demonstração.

## Arquitetura atual

Next.js 16, React 19, TypeScript incremental, JavaScript/JSX, CSS, Prisma, PostgreSQL, Zod, ESLint 9 e Playwright. O lockfile permite instalar as versões resolvidas pelo projeto.

```mermaid
flowchart TD
    U[Navegador] --> R[Next.js App Router]
    R --> C[Componentes React]
    C --> D[Dados estáticos no modo demo]
    C --> API[Route Handlers e módulos de domínio]
    API --> P[Prisma e PostgreSQL]
    R --> A[Imagens, fontes e CSS]
```

```text
Assets/                            # Recursos originais de design
Code/marketplace_services_nextjs/
  public/                          # Recursos usados pela aplicação
  src/app/                         # Rotas e layouts
  src/components/                  # Componentes por etapa da jornada
  src/lib/                         # Dados e validações demonstrativas
  tests/                           # Testes unitários com node:test
  src/styles/                      # Estilos
  package.json
  package-lock.json
Marketplace Services.fig
```

## Estado funcional

| Área | Implementação |
| --- | --- |
| Home, categorias, menu e rodapé | Interface e navegação |
| Prestadores e avaliações | Catálogo fictício no modo demo; perfis e serviços PostgreSQL no modo database; avaliações de serviços concluídos |
| Login e publicação | Cadastro, login, sessão revogável e publicação persistente no modo database; demonstração sem credenciais no modo demo |
| Busca e filtros | Busca e filtros sobre catálogo fictício ou sobre PostgreSQL com unaccent e parâmetros SQL |
| Cupons e planos empresariais | Apresentação visual; sem resgate ou assinatura |
| Checkout e confirmação | Demonstração de jornada, sem pedido persistido |
| Cartão, boleto e PIX | Métodos ilustrativos, sem coleta de cartão ou cobrança |
| Agendamento, orçamento, histórico e status | API e telas persistentes, com autorização, transações e exclusão de conflitos |
| API, autorização e banco | Prisma, PostgreSQL, Zod, sessão e autorização por papel; ciclo de contratação persistente |

## Decisões técnicas e trade-offs

- App Router e componentes por funcionalidade: separação das etapas da interface sem exigir um backend para o trabalho acadêmico.
- Estado local do React: baixo custo para demonstrar formulários e navegação; não garante continuidade após recarregar ou entre usuários.
- CSS próprio: controle sobre o design, com custo de manutenção e duplicação.
- Dados estáticos: demonstração independente de serviços externos; não comprovam catálogo real nem regras de marketplace.

## Verificação de qualidade

Os testes unitários usam o runner nativo do Node.js para verificar os valores do resumo demonstrativo, métodos de pagamento e validação dos rascunhos de serviço. O workflow GitHub Actions instala dependências com npm ci e executa lint, testes e build. Consulte os resultados na aba Actions; a existência do workflow não comprova execução bem-sucedida. Há smoke tests de navegação do catálogo e fluxo demonstrativo em Chromium desktop e mobile. O workflow também executa npm audit com falha para severidade alta/crítica; consulte a aba Actions. O lockfile foi atualizado a partir da resolução real do npm sem --force. O job database sobe PostgreSQL com Docker Compose, aplica migration, executa o seed duas vezes e verifica constraints com testes de integração.

## Modelo de dados

Schema Prisma, migration inicial gerada pelo CLI e restrições SQL estão versionados. A aplicação em PostgreSQL e os testes são executados pelo job database; consulte a execução real do workflow.

```mermaid
erDiagram
    USER ||--o| PROVIDER_PROFILE : possui
    PROVIDER_PROFILE ||--o{ SERVICE : oferece
    CATEGORY ||--o{ SERVICE : classifica
    USER ||--o{ SERVICE_REQUEST : solicita
    SERVICE ||--o{ SERVICE_REQUEST : referencia
    SERVICE_REQUEST ||--o{ QUOTE : recebe
    SERVICE_REQUEST ||--o| BOOKING : agenda
    SERVICE_REQUEST ||--o{ STATUS_EVENT : registra
    SERVICE_REQUEST ||--o| REVIEW : avalia
```

Implementação: PostgreSQL, valores monetários em centavos, timestamps com fuso, chaves estrangeiras e restrições de unicidade. Uma solicitação pode receber vários orçamentos, mas aceitar somente um. A transação bloqueia reservas por prestador, verifica o intervalo e mantém a exclusão GiST como garantia final.

## Roadmap de engenharia

- P0: catálogo, perfis, busca, testes de navegação e auditoria implementados.
- P1: PostgreSQL, migrations, seed, autenticação e catálogo persistente implementados.
- P2: solicitações, orçamentos, estados, agenda e avaliações implementados; consulte a execução mais recente do CI para validar o commit.
- P3: testes automatizados, contrato OpenAPI, health e logs implementados; deploy público em modo demo verificado; operação comercial com banco hospedado e entrega real de e-mail requer homologação.
- Pagamentos: fora do escopo atual. Integrar apenas em sandbox após estabilizar o domínio e não coletar dados de cartão diretamente.

## Limites e contribuição

Este projeto nasceu como trabalho acadêmico em equipe. Consulte o histórico para atribuição das contribuições. O endereço de demonstração foi verificado no deploy 5240678 (health HTTP 200, database not_configured). O README não garante disponibilidade contínua. Não use dados pessoais ou financeiros reais.

## Backlog de evolução

- P0: [catálogo e perfis #4](https://github.com/pethersonzada/marketplace-services/issues/4), [segurança e navegador #5](https://github.com/pethersonzada/marketplace-services/issues/5).
- P1: [banco e Docker #6](https://github.com/pethersonzada/marketplace-services/issues/6), [auth e catálogo persistente #7](https://github.com/pethersonzada/marketplace-services/issues/7).
- P2: [solicitações e orçamentos #8](https://github.com/pethersonzada/marketplace-services/issues/8), [agenda e avaliações #9](https://github.com/pethersonzada/marketplace-services/issues/9).
- P3: [testes e CI #10](https://github.com/pethersonzada/marketplace-services/issues/10), [OpenAPI e observabilidade #11](https://github.com/pethersonzada/marketplace-services/issues/11).

### Testes no navegador local

Com as dependências instaladas, execute `npx playwright install chromium`, `npm run build` e `npm start`. Em outro terminal, execute `npm run test:browser`. O smoke test usa localhost:3000 e dados fictícios. Execute `npm audit` para verificar os avisos atuais; ausência de avisos não implica ausência de vulnerabilidades.

## Persistência PostgreSQL (P1)

O Prisma 6.12.0 foi escolhido após o npm audit bloquear versões candidatas 6.19.3 e 7.10.1 por dependências do CLI. O lockfile foi gerado pelo npm. Reavaliar novas versões estáveis antes de atualizar.

Na pasta da aplicação, copie o ambiente e defina uma senha local em POSTGRES_PASSWORD e DATABASE_URL (codifique caracteres especiais na URL). Para o seed, defina ALLOW_DEMO_SEED=true e SEED_DEMO_PASSWORD com pelo menos 12 caracteres. Use apenas um banco de desenvolvimento.

```bash
cp .env.example .env
# Edite .env antes de iniciar
docker compose --env-file .env -f ../../docker-compose.yml up -d --wait db
npm ci
npm run db:validate
npm run db:generate
npm run db:migrate
npm run db:seed
npm run test:db
```

Seed idempotente: contas e serviços de exemplo com e-mails example.invalid; senhas recebem hash scrypt com salt independente. O seed não altera senhas existentes. As restrições SQL da migration incluem preço/duração positivos, nota 1–5, aceite único e exclusão de intervalos sobrepostos por prestador via btree_gist. A API já possui endpoints para cadastro, login, logout, sessão, categorias, publicação e consulta de serviços. As telas correspondentes consomem a API ou os mesmos módulos de consulta no servidor.

Para parar o banco sem apagar dados: `docker compose --env-file .env -f ../../docker-compose.yml down`. A opção `-v` apaga o volume e é usada apenas no CI efêmero.

## API e interface persistente (P1)

Configure MARKETPLACE_MODE=database e APP_ORIGIN=http://localhost:3000 no ambiente local para ativar a API. Sem essa configuração, o modo demonstrativo continua disponível e os endpoints retornam 503. As mutações exigem Origin correspondente, entradas validadas com Zod e sessão revogável em cookie HttpOnly/SameSite=Lax (Secure em HTTPS). Login usa scrypt, token aleatório de sessão armazenado apenas como hash e limite de cinco tentativas por e-mail a cada 15 minutos. Não há verificação de e-mail, recuperação de senha ou limitação global por IP; antes de expor cadastro/login ao público, adicione proteção de abuso no proxy. Os testes de endpoints usam banco isolado e não comprovam deploy público.

O modo database não utiliza os perfis estáticos como fallback. Páginas de catálogo consultam PostgreSQL e o perfil desconhecido retorna 404. O checkout continua demonstrativo e não é apresentado como contratação no perfil persistente. A CI executa testes de endpoints e smoke test real de cadastro, publicação, busca e logout no navegador. Consulte as evidências antes de considerar o deploy pronto.

## Ciclo de contratação (P2)

Os endpoints de solicitação, orçamento, aceite, agendamento, transição e avaliação foram implementados. A interface conecta perfis e serviços a /requests/new, /requests e /requests/[id], com histórico e ações por papel/estado. O workflow executa a jornada completa no Chromium. Todas as mutações exigem sessão, origem e autorização por papel/propriedade. O aceite e as alterações de estado bloqueiam a linha da solicitação em transação; o índice parcial impede dois orçamentos aceitos. Agendamento deriva o fim da duração do serviço e usa exclusão PostgreSQL para impedir sobreposição entre solicitações diferentes. O histórico de status é gravado na mesma transação. Cancelamento antes do início libera reserva e cancela propostas pendentes; conclusão e cancelamento são terminais. Não há cobrança real.

Os testes de integração incluem tentativas concorrentes reais com Promise.all, autorização e rollback. Consulte o workflow antes de considerar esses fluxos validados.

## Contrato e observabilidade (P3)

- [OpenAPI 3.1](docs/openapi.json): métodos, autenticação, entradas, respostas e erros. Um teste verifica a correspondência entre métodos documentados e Route Handlers.
- [Decisões técnicas](docs/decisoes-tecnicas.md): escolhas e limitações.
- `GET /api/health`: no modo database executa SELECT 1 e retorna 503 quando a consulta falha. No modo demo retorna 200 explicitando que não há banco configurado. Não comprova disponibilidade de dependências externas ou migrations atualizadas.
- Respostas da API incluem `X-Request-ID`; logs JSON registram identificador, status e duração sem corpo, token ou e-mail. Não há monitoramento externo configurado.
- O CI testa unitários, banco, endpoints, fluxo demonstrativo e fluxo de contratação em Chromium. Com o servidor database rodando, execute `npm run test:api`, `npm run test:browser:db` e `npm run test:browser:domain` contra banco de desenvolvimento descartável: os testes criam registros fictícios.

A issue #11 permanece aberta para validar deploy e atualizar o portfólio com evidências. Não há pagamento real, integração externa ou ambiente de produção verificado.

## Interface e design system

A interface foi reconstruída com tokens CSS, Inter via next/font/google, componentes reutilizáveis, navegação responsiva, cards com dados persistidos, dashboard e timeline da contratação. O modo demo continua explícito. Consulte [Design System](docs/design-system.md).

O CI mantém os testes anteriores e executa `npm run test:browser:ui` nos dois modos; as capturas de 360 e 1440 px são publicadas como artefatos interface-demo e interface-database. Testes de contraste verificam pares de tokens, não certificam conformidade WCAG completa. O build necessita acesso às fontes Google para next/font/google.

## Acabamento de produto e produção

- Sem banco, o login abre a jornada de demonstração isolada por aba: Cliente Demo e Prestador Demo alternam papéis para solicitar, orçar, aceitar, agendar, concluir e avaliar. Não é autenticação no servidor e não há dados reais.
- Com banco, a reserva persistida tem resumo imprimível e protocolo UUID. Pagamentos são combinados diretamente; não há gateway nem recibo fiscal ou quitação.
- Recuperação de conta usa token descartável de 30 minutos em hash, revogação das sessões e limites persistidos. Preview de recuperação exclusivamente local com RESET_PREVIEW=true (desenvolvimento/CI); produção requer Resend e domínio verificado. Sem SMTP integrado.
- Cabeçalhos de segurança e cartões sociais oficiais; configuração e implantação em [deploy-producao.md](docs/deploy-producao.md).
- Evidência: [CI 46257083732](https://github.com/pethersonzada/marketplace-services/actions/runs/46257083732) aprovou 30 testes e jornadas Playwright; [portfólio](https://github.com/pethersonzada/petherson-dev) usa seis capturas reais de CI com dados fictícios. Não confundir com clientes reais.
