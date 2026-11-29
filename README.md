# Marketplace Services

Protótipo acadêmico de um marketplace de serviços desenvolvido na disciplina de Front-End Frameworks. A proposta de produto é conectar clientes a prestadores de serviços locais, da descoberta até a contratação. A versão atual demonstra interfaces e navegação; não executa contratações, autenticação ou pagamentos reais.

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

Não há banco de dados, servidor externo, chave de API ou variável de ambiente obrigatória nesta versão. O arquivo `.env.example` registra esse limite. Docker Compose não é necessário até a introdução do banco. Use somente dados fictícios na demonstração.

## Arquitetura atual

Next.js 16, React 19, JavaScript/JSX, CSS, canvas-confetti, ESLint 9 e Playwright. O lockfile permite instalar as versões resolvidas pelo projeto.

```mermaid
flowchart TD
    U[Navegador] --> R[Next.js App Router]
    R --> C[Componentes React]
    C --> D[Dados estáticos compartilhados e estado local]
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
| Prestadores e avaliações | Catálogo centralizado de exemplos, busca por nome/profissão/categoria e perfis por slug; sem identidade persistida |
| Login e publicação | Fluxos demonstrativos; sem contas ou gravação |
| Busca e filtros | Busca e filtros funcionais sobre catálogo fictício; sem consulta a banco |
| Cupons e planos empresariais | Apresentação visual; sem resgate ou assinatura |
| Checkout e confirmação | Demonstração de jornada, sem pedido persistido |
| Cartão, boleto e PIX | Métodos ilustrativos, sem coleta de cartão ou cobrança |
| Agendamento, orçamento, histórico e status | Roadmap |
| API, autorização e banco | Roadmap |

## Decisões técnicas e trade-offs

- App Router e componentes por funcionalidade: separação das etapas da interface sem exigir um backend para o trabalho acadêmico.
- Estado local do React: baixo custo para demonstrar formulários e navegação; não garante continuidade após recarregar ou entre usuários.
- CSS próprio: controle sobre o design, com custo de manutenção e duplicação.
- Dados estáticos: demonstração independente de serviços externos; não comprovam catálogo real nem regras de marketplace.

## Verificação de qualidade

Os testes unitários usam o runner nativo do Node.js para verificar os valores do resumo demonstrativo, métodos de pagamento e validação dos rascunhos de serviço. O workflow GitHub Actions instala dependências com npm ci e executa lint, testes e build. Consulte os resultados na aba Actions; a existência do workflow não comprova execução bem-sucedida. Há smoke tests de navegação do catálogo e fluxo demonstrativo em Chromium desktop e mobile. O workflow também executa npm audit com falha para severidade alta/crítica; consulte a aba Actions. O lockfile foi atualizado a partir da resolução real do npm sem --force. Ainda não há testes de integração com banco.

## Modelo de dados

Não existe schema, ORM ou migration implementado. O seguinte modelo é uma proposta de evolução, não uma descrição do banco atual.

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

Proposta: PostgreSQL, valores monetários em centavos, timestamps em UTC, chaves estrangeiras e restrições de unicidade. Uma solicitação pode receber vários orçamentos, mas aceitar somente um. Agendamentos devem impedir sobreposição de horários do prestador em transação.

## Roadmap de engenharia

1. Catálogo centralizado, busca e perfis por slug; ampliar a verificação visual e auditar dependências.
2. Introduzir TypeScript incremental, ampliar testes e acompanhar o workflow de integração contínua.
3. Implementar PostgreSQL com migrations, seed fictício e Docker Compose.
4. Implementar autenticação e autorização por cliente/prestador, catálogo persistente e busca.
5. Implementar solicitação, orçamento, aceite, agenda e histórico de status; testar concorrência e acesso indevido.
6. Adicionar contratos de API, logs, testes de integração e E2E.
7. Integrar pagamentos apenas em sandbox após estabilizar o domínio; não coletar dados de cartão diretamente.

## Limites e contribuição

Este projeto nasceu como trabalho acadêmico em equipe. Consulte o histórico para atribuição das contribuições. O endereço de demonstração está documentado, mas disponibilidade e comportamento do deploy não são garantidos por este README. Não use dados pessoais ou financeiros reais.

## Backlog de evolução

- P0: [catálogo e perfis #4](https://github.com/pethersonzada/marketplace-services/issues/4), [segurança e navegador #5](https://github.com/pethersonzada/marketplace-services/issues/5).
- P1: [banco e Docker #6](https://github.com/pethersonzada/marketplace-services/issues/6), [auth e catálogo persistente #7](https://github.com/pethersonzada/marketplace-services/issues/7).
- P2: [solicitações e orçamentos #8](https://github.com/pethersonzada/marketplace-services/issues/8), [agenda e avaliações #9](https://github.com/pethersonzada/marketplace-services/issues/9).
- P3: [testes e CI #10](https://github.com/pethersonzada/marketplace-services/issues/10), [OpenAPI e observabilidade #11](https://github.com/pethersonzada/marketplace-services/issues/11).

### Testes no navegador local

Com as dependências instaladas, execute `npx playwright install chromium`, `npm run build` e `npm start`. Em outro terminal, execute `npm run test:browser`. O smoke test usa localhost:3000 e dados fictícios. Execute `npm audit` para verificar os avisos atuais; ausência de avisos não implica ausência de vulnerabilidades.

## P1 em preparação

O schema Prisma e o Compose PostgreSQL estão versionados para validação inicial na issue #6. O manifesto com Prisma, a migration gerada, o seed e a integração com banco ainda precisam ser aplicados e validados. O aplicativo continua em modo demonstrativo nesta revisão.
