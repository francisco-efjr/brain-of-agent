---
data: 2026-12-01
tags: [ux-ui-design, design-engineering-kit]
plugins: [ux-ui-design, design-engineering-kit]
agentes: [ux-ui-design:ui-designer]
contexto: "Páginas HTML de resultado (relatórios, planos, painéis) geradas pelo agente, por scripts Python e por subagentes, no design system Mo baile deste repositório"
tipo_de_sessao: implementacao
modelo: claude-opus-5-5
---
# HTML de resultado no design system, inclusive quando quem gera é um script

Origem: regras e preferências do dono gravadas no ai-memory, higienizadas.

## Boas práticas confirmadas
- [Verificado] Todo resultado entregue (análise, plano, pesquisa, diagnóstico) vem também como HTML autocontido e interativo no design system `design-systems/mo-baile`: `tokens/*.css` e `components/mb.css` embutidos, classes `mb-*`, ícones Lucide do `components/indicators/Icon.jsx` (sem emoji), molas de `tokens/motion.css`, tema claro/escuro, `prefers-reduced-motion`, funcionando no celular. Regras de texto do `readme.md` do design system: botões no infinitivo com maiúscula, status em mono minúsculo.
- [Verificado] Uma porta única de HTML por projeto (um módulo gerador que embute o design system e "repagina" páginas antigas). Motivo: scripts novos herdam o padrão sem copiar CSS. Evidência: 6 páginas feitas à mão foram convertidas pela porta única, guardando os originais.
- [Verificado] Gerador de página recebe os dados prontos (JSON) e só monta; player de vídeo com capítulos clicáveis, abas com segmented control, cartões com entrada escalonada.

## Armadilhas
- [Verificado] 8 de 9 páginas geradas por scripts e subagentes saíram com CSS próprio → a regra estava só no arquivo de instruções da sessão principal → repassar a regra no brief de todo gerador e subagente; nunca criar CSS próprio no lugar do design system.

## Pesquisa
Nenhum.

## Lacunas
Nenhum.

## Promoção sugerida
- `ux-ui-design` / Gotchas: "HTML gerado por script ou subagente também segue o design system: passe a regra no brief".

## Preferências visuais registradas do dono
- Textura de meio-tom (halftone) e de papel no lugar de granulação de filme.
- Áreas fora de foco mostradas como deslocamento de canais ciano e magenta (chapas CMYK desalinhadas), no lugar de desfoque ou bokeh.
