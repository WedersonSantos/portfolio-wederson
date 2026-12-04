---
name: "Wederson Ferreira — Azul Royal Tech"
description: "Portfólio de back-end, automação, dados e IA aplicada com paleta dark tech em Azul / Azul Royal."
colors:
  background: "#050811"
  surface: "#0c1324"
  surface-raised: "#141f38"
  foreground: "#eef3ff"
  muted: "#9fb0d1"
  accent: "#4f8cff"
  royal: "#2563eb"
  button: "#1d4ed8"
  button-hover: "#1e40af"
  line: "#1f2e4d"
  cyan: "#60a5fa"
  amber: "#93c5fd"
  violet: "#818cf8"
  mint: "#38bdf8"
  impact-bg: "#edf2ff"
  impact-fg: "#050811"
typography:
  display:
    fontFamily: "Bebas Neue"
    fontWeight: 400
  body:
    fontFamily: "Space Grotesk"
  editorial:
    fontFamily: "Cormorant Garamond"
    fontStyle: italic
  code:
    fontFamily: "Geist Mono"
---

# Direção visual

Referência fornecida pelo usuário: https://caiovinicios.vercel.app/.
Capturas e comparação em `.qa/reference-redesign/`. Adaptação para o conteúdo e as rotas existentes de Wederson; não é uma cópia dos textos, da identidade pessoal ou dos projetos do autor da referência.

## Composição
- Fundo azul escuro profundo (`#050811`), superfícies navy (`#0c1324` / `#141f38`), títulos condensados em azul-gelo (`#eef3ff`) e Azul Royal (`#2563eb` / `#4f8cff`), segunda linha em contorno.
- Abertura com três especialidades à esquerda e retrato real à direita; no celular, texto seguido do retrato.
- Marca tipográfica com primeiro nome em itálico e sobrenome em Azul Royal (`#4f8cff`).
- Lista de seis caminhos para trajetória e cases. Usar links reais, hover discreto e foco de teclado.
- Faixa estática de especialidades. Não introduzir movimento contínuo sem controle de pausa.
- Cases com imagens reais ou demos identificadas, contribuição, decisões, validação, resultado e aprendizado.
- Habilidades em grade de três colunas, duas em tablet e uma em celular estreito. IA aplicada fecha a grade em linha completa, sem espaços vazios decorativos.
- Contato centralizado, título grande, e-mail, redes e currículo acessíveis.

## Tipografia e espaçamento
Bebas Neue e Space Grotesk são carregadas por `next/font/google`; Cormorant Garamond usa `next/font/local`, com arquivos oficiais e licença OFL em `app/fonts`, para evitar uma falha do carregador Google no build remoto. Todas são servidas localmente pela aplicação. Geist Mono permanece apenas para código e medidas existentes.
Hero: aproximadamente 9vw em desktop e 18vw no celular, com limites para preservar a leitura. Títulos de seção de 48 a 80px. Corpo entre 14 e 17px; texto editorial entre 23 e 29px. Texto de case com line-height 1.85 e medida limitada a 70ch.
Contêiner máximo de 1240px; margens laterais adaptadas de 56 a 24px. Seções de 112px, 80px em tablet e 64px em celular estreito.

## Imagens e componentes
Retrato próprio de Wederson, sem imagem ou identidade de terceiros. `next/image` mantém proporção e fontes responsivas; a foto principal tem prioridade de carregamento. Máscaras suaves aproximam a composição da referência sem alterar o arquivo original.
As capturas de projetos existentes são preservadas. Ícones reutilizam o sistema SVG já existente no repositório; não adicionar emojis como substitutos de controles.

## Acessibilidade e comportamento
- Menu mobile com nome acessível, estado expandido, fechamento por Escape e retorno do foco.
- Manter skip link, semântica dos títulos, links externos identificados e estados de foco.
- Não ocultar conteúdo atrás de animações de entrada.
- Botões primários usam Azul Royal escuro (`#1d4ed8`, hover `#1e40af`) com texto `#ffffff` para contraste > 6.5:1 (WCAG AA/AAA).
- Faixa de impacto invertida usa fundo `#edf2ff` e texto `#050811` (contraste WCAG AAA).
- Movimento reduzido e modo de cores forçadas preservam legibilidade.
- Manter os filtros e interações das demos, com indicação explícita de dados fictícios.

## Implementação
`app/globals.css` mantém a base funcional dos componentes e das demos. `app/editorial.css`, importado depois, define a nova identidade e suas regras responsivas. O contrato de direção em `app/layout.tsx` reflete esta versão.
O sidecar antigo `.impeccable/design.json` pertence à direção anterior e não é autoridade para esta revisão. Sua sincronização não foi incluída neste trabalho.
