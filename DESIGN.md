---
version: alpha
name: DigiMenu (cardápio público)
description: >-
  Cópia, só do contexto "cardápio público", do DESIGN.md do repositório digimenu (backend).
  Famílias de cor de resources/design/tokens.json. Sincronização manual.
colors:
  brand: {"50": "#fbe3da", "100": "#f8cbbb", "200": "#f3a993", "300": "#ee8467", "400": "#eb6a4a",
    "500": "#e75232", "600": "#c23f22", "700": "#9c321b", "800": "#772716", "900": "#521b0f"}
  neutral: {"0": "#ffffff", "50": "#fffdf9", "100": "#fbf5ec", "200": "#f3e8d8", "300": "#e8dccb",
    "400": "#b5a590", "500": "#8f7e6b", "600": "#6f604f", "700": "#54473a", "800": "#3d3229",
    "850": "#30271f", "900": "#241a12", "950": "#1d1611"}
  ink: {"50": "#f2f4f7", "100": "#e3e7ed", "200": "#c9d0da", "300": "#a6afbd", "400": "#7f8999",
    "500": "#5d6879", "600": "#3a4558", "700": "#262f3f", "800": "#1a2130", "900": "#121722",
    "950": "#0b0e14"}
  success: {"50": "#e6f3ea", "100": "#c8e5d2", "200": "#9fd1b2", "300": "#72b890", "400": "#4f9d6f",
    "500": "#3d8a5c", "600": "#2f7a4f", "700": "#26623f", "800": "#1d4a30", "900": "#143321"}
  warning: {"50": "#fdf6d8", "100": "#faeaa6", "200": "#f5d968", "300": "#efca3a", "400": "#e8bd1a",
    "500": "#9a760e", "600": "#5b4510", "700": "#47360c", "800": "#342709", "900": "#221a06"}
  danger: {"50": "#fce7ef", "100": "#f9cfdf", "200": "#f4a6c3", "300": "#ee80a8", "400": "#e85d8f",
    "500": "#d33a75", "600": "#be185d", "700": "#9d174d", "800": "#771339", "900": "#500d27"}
  info: {"50": "#e3eff6", "100": "#c2dceb", "200": "#94c1db", "300": "#63a3c7", "400": "#4189b4",
    "500": "#2f739f", "600": "#255e85", "700": "#1d4a69", "800": "#16374e", "900": "#0e2433"}
typography:
  body: {fontFamily: Work Sans, fontWeight: 400}
  display: {fontFamily: Fraunces, fontWeight: 600}
  numeric: {fontFamily: JetBrains Mono, fontWeight: 500, fontFeature: '"tnum"'}
rounded:
  md: 10px
  lg: 14px
spacing:
  hit-min: 44px
---

Fonte: repositório digimenu (backend), arquivo DESIGN.md na raiz. Cópia de 2026-12-02; sincronização manual.

# DigiMenu: guia de design do cardápio público

Leia antes de criar ou alterar qualquer tela deste repositório (cardápio, carrinho, checkout,
login por WhatsApp). Em conflito com tela existente, este guia vale para código novo.

## Regra principal

O restaurante manda. A cor primária (`primary_color`), a foto e o nome do restaurante definem a
identidade da tela. A marca DigiMenu aparece só no selo "Feito com Digimenu", e só quando o plano
exige. O laranja DigiMenu (`brand`) não entra em botão nem em fundo do cardápio.

## Estado atual deste código (conferido em 2026-12-02, branch `master`)

- Cores e tipografia vêm de `src/config/theme.ts`, `src/config/layouts.ts` e `src/app/globals.css`
  (`--color-primary: #f59e0b`, fixo). **Nada lê `primary_color` do restaurante ainda.** Ao ligar
  isso, aplique a cor do restaurante no lugar do `#f59e0b`, não some uma segunda cor.
- Fontes: `theme.ts` declara Inter e `globals.css` usa Arial. Ambas estão fora do guia
  (Work Sans, Fraunces, JetBrains Mono). Troque ao mexer na tela; não copie.
- Selo: hoje existe um "Powered by DigiMenu" fixo em `src/app/page.tsx`, sem checar plano.
  O texto novo é "Feito com Digimenu" e deve depender do plano.
- Ícones: `lucide-react` (e `@mui/icons-material` em partes). **Não trocar nem adicionar
  biblioteca de ícones até a Frente 2** (ícones próprios: grade 24px, traço 1.75px,
  `currentColor`, pontas arredondadas, sem preenchimento, 20px em botão, 24px em navegação).

## Tipografia

- Work Sans no texto, Fraunces só em título de marca, JetBrains Mono em número do pedido e
  horário (`tabular-nums`).
- Mínimo 15px de texto. Nada de 12px, 11px ou 10px em texto novo.
- No máximo 3 pesos por tela: 400, 500 e 600.

## Cor

- Texto principal `neutral.900`, secundário `neutral.600`, fundo `neutral.100`, card `neutral.50`,
  borda `neutral.300`. Use a cor do restaurante em ação principal e estado ativo, e só nisso.
- Texto sobre a cor do restaurante precisa de contraste AA (4,5:1). Se a cor escolhida não
  passar com branco, use texto escuro.
- Status só com `success`, `warning`, `danger`, `info`, sempre com texto ou ícone junto.
- Cor nova é proibida. Não use hexadecimal solto; use token ou a cor do restaurante.

## Layout

- Uma ação principal por tela. Card só quando agrupa algo que se move junto; nunca card em card.
- Raio 10px em botão e campo, 14px em card. Espaço em múltiplos de 4px.
- Área clicável mínima de 44px, inclusive em botão de ícone.
- Animação só de estado (hover, abrir, fechar); respeite `prefers-reduced-motion`.

## Texto da interface

- pt-BR, "você", frase curta. Valor no formato `R$ 12,90`.
- Botão com o verbo da ação ("Enviar pedido", não "OK"). Erro diz o que fazer.
- Sem emoji. Termos do restaurante: "pedido", "mesa", "cardápio".
- Toda tela tem os cinco estados: vazio, carregando, erro, sucesso e sem permissão.

## Faça / não faça

**Faça:**

- Use a cor, a foto e o nome do restaurante como identidade da tela.
- Uma ação principal em destaque; o resto neutro.
- Para cada elemento visual, responda "por que este elemento existe?". Sem resposta, tire.
- Escreva os cinco estados.

**Não faça:**

- Gradiente roxo ou qualquer gradiente decorativo (`bg-gradient-*`, `linear-gradient`).
- Vidro, `backdrop-blur` ou `backdrop-filter` decorativo (exceção: cabeçalho fixo).
- Hexadecimal ou cor fora dos tokens.
- Inter ou Figtree, ou qualquer fonte fora de Work Sans, Fraunces e JetBrains Mono.
- Classes `indigo-*`, `purple-*`, `violet-*`, `fuchsia-*`.
- Emoji como ícone ou em texto de interface.
- `animate-bounce`, `animate-pulse`, `animate-ping`, AOS ou animação de entrada na rolagem.
- Brilho neon, sombra colorida ou `text-shadow`.
- KPI ou gráfico que ninguém pediu.
- Card dentro de card; borda colorida em todo card; ícone em quadradinho colorido.
- Quatro textos para o mesmo campo (rótulo, placeholder, ajuda e tooltip).
- Laranja DigiMenu em botão ou fundo do cardápio.
