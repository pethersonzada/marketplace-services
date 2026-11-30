# Design System do Marketplace

## Fundamentos

- Inter via next/font/google; escala fluida de títulos; textos auxiliares em cor própria.
- Superfícies claras, índigo para ação principal, tokens semânticos para sucesso, aviso e erro.
- Tokens CSS centralizados em src/styles/global.css: cores, raios (8/12/20/28 px), espaçamentos (4–72 px), sombras e foco.
- Bordas de 1 px; inputs e ações com altura mínima de 44 px. Respeita prefers-reduced-motion.
- Ícones SVG locais com aria-hidden; textos acessíveis nos controles; menu nativo details/summary, diálogo nativo dialog, formulários com labels, alertas e estados aria-current.
- Catálogo com preços dos serviços retornados na página, bio quando existente e texto de descrição como alternativa; não calcula disponibilidade em tempo real. A indicação Sob consulta informa que a disponibilidade é confirmada no agendamento.

## Componentes

Brand, Icon, SearchForm, CategoryGrid, ProviderCard, Skeleton, Timeline e CheckoutSteps; superfícies, botões, badges, tags, mensagens toast, empty states e formulários estilizados com CSS compartilhado. Toasts permanecem disponíveis para leitura, sem desaparecer automaticamente.

## Validação

Os scripts Playwright originais continuam cobrindo as jornadas demo e PostgreSQL. O novo test:browser:ui percorre páginas em 360, 390, 768, 1024 e 1440 px, verifica overflow horizontal, menu e foco por teclado, contraste de pares de tokens (4,5:1) e salva capturas nos extremos de largura. O E2E do domínio verifica timeline e diálogo e usa cliente mobile e prestador desktop.

Essa validação é automatizada e amostral. Não substitui auditoria WCAG AA completa com leitor de tela, avaliação manual de todos os estados ou ensaio em Safari/Firefox. Não há integração de pagamento ou disponibilidade pública em tempo real.

## Revisão visual de novembro de 2026

A Home passa a usar a mesma identidade das demais áreas, com Inter, índigo (#4338ca), fundo frio (#f5f7fb), texto azul escuro (#172238) e superfícies brancas. O hero possui busca e atalhos, seguido de categorias, prestadores e etapas de contratação. O catálogo, autenticação, perfil, solicitações, checkout e ajuda compartilham essa direção. Os tokens de status continuam semânticos. Os ajustes incrementais estão em src/styles/feira.css; a folha letreiro.css permanece histórica e não define a Home atual.

Validação pendente: executar lint, testes, build e test:browser:ui, revisar as capturas em 360/390/1440 px e conferir os estados autenticados no ambiente descartável. Nenhuma alteração visual constitui validação de pagamentos ou disponibilidade real.
