# Prumo

Sistema visual para páginas de resultado: análise, status, plano, comparação, diagnóstico. Uma página Prumo é um
único `.html` sem rede, que abre igual no Windows, no Mac e no celular. Substitui o Mo baile para esse uso. O Mo baile
imitava uma janela de macOS dentro do navegador, dependia da SF Pro (que não existe no Windows e caía em Arial) e
organizava tudo em cartões iguais escondidos atrás de abas.

Prumo é o fio que dá a vertical exata: precisão, hierarquia e nada torto.

## Arquivos

| Arquivo | O que é |
|---|---|
| `tokens.css` | cor derivada da paleta (OKLCH + `light-dark()`), tipo fluido, espaço, raios, molas em `linear()` |
| `paletas.py` → `paletas.css` | as 8 paletas por assunto; o script confere o contraste e gera o CSS |
| `prumo.css` | componentes `p-*` |
| `prumo.js` | tema, doca, tarefas, copiar, dica, agenda (sem dependências) |
| `fontes/inter-latin.woff2` | Inter variável, subconjunto latino, 44 KB (OFL, ver `fontes/LICENCA.md`) |
| `montar.py` | embute fonte, CSS e JS numa página-fonte e gera o arquivo final |
| `conferir.py` | capturas em desktop e celular, claro e escuro, com erros de console e estouro horizontal |
| `paginas/` | páginas-fonte; `exemplos/` | páginas montadas |

```bash
python montar.py paginas/minha.html -o ~/Documents/claude-html/minha.html
python conferir.py ~/Documents/claude-html/minha.html /tmp/minha    # 4 PNGs + relatório
```
A página-fonte é HTML comum com `<!-- prumo:head -->` no `<head>` e `<!-- prumo:js -->` antes de `</body>`.
Comece copiando `paginas/exemplo.html` (fictício, usa todos os componentes; montado em `exemplos/exemplo.html`).

## Os oito princípios

1. **A resposta vem primeiro.** O título é o veredito em uma frase ("A migração termina na quinta. Falta uma
   decisão sobre o cache."), não o nome do assunto. Depois a explicação, depois o detalhe (pirâmide de Minto, BLUF;
   é o que o app Tempo da Apple faz com a frase acima do gráfico).
2. **Hierarquia vem do tipo e do espaço, não de caixas.** Sem grade de cartões iguais. Filetes de 1px separam; o
   tamanho da letra diz o que importa. Caixa colorida só para o único destaque da página.
3. **Número sempre com contexto:** valor, unidade, comparação e quando foi medido. "ativo" não é número; é estado e vai
   no `p-estado`. Gráfico só quando a forma dos dados conta algo que a frase não conta (Tufte: a palavra e o dado juntos).
4. **Nada escondido que seja resposta.** Sem abas para o conteúdo principal. Detalhe opcional vai em `p-mais`.
5. **Movimento explica mudança; não enfeita.** Quanto mais frequente a ação, menos animação. Primeira pintura: só o
   cabeçalho surge, uma vez, em 420ms. Tudo interrompível (transição CSS, não keyframe, para o que a pessoa dispara).
6. **Vidro só no que flutua sobre o conteúdo** (a doca). Nunca em painel de texto (HIG Materials; NN/g sobre Liquid Glass).
7. **Cor com função, adaptada ao assunto.** Uma paleta por demanda (ver "Cor por demanda"), um acento por página para
   "olhe aqui", estados verde/âmbar/vermelho fixos e sempre com palavra junto. Nada de gradiente roxo.
8. **Legível de verdade.** Corpo de 16 a 17px, linha de 68 caracteres, contraste AA em `--tinta-2`, `tabular-nums`
   em toda coluna de números, `text-wrap: balance` em títulos e `pretty` em parágrafos.

## Cor por demanda

A cor se adapta ao assunto. Cada paleta é um matiz de acento; o papel e a tinta herdam o matiz com croma mínimo, então
a página inteira muda de temperatura. As cores de estado (verde ok, âmbar atenção, vermelho erro) são fixas em todas.

| `data-paleta` | Quando usar |
|---|---|
| `sinal` (padrão) | operação, status do dia, pendências, assunto misto |
| `ciencia` | ciência, pesquisa, explicação, divulgação |
| `codigo` | código, engenharia, arquitetura, revisão |
| `jogo` | jogos, cortes de live, entretenimento |
| `dinheiro` | dinheiro, custos, preços, compras |
| `saude` | saúde, corpo, rotina, natureza |
| `alerta` | só quando a página inteira é sobre algo quebrado: incidente, falha, diagnóstico |
| `rede` | rede, internet, infraestrutura, hardware |

- Escolha pelo assunto principal da demanda, não pelo humor. Na dúvida, `sinal`.
- Na página: `<html lang="pt-BR" data-paleta="ciencia">`, ou `montar.py … --paleta ciencia`.
- Numa seção (comparar dois assuntos lado a lado): `<section data-paleta="jogo">`. A seção troca o acento; para pintar
  também o fundo dela, use `background:var(--papel)` nela.
- Paleta nova: acrescente em `PALETAS` no `paletas.py` e rode `python paletas.py`. Ele mede o contraste (texto em
  acento ≥ 4,5:1, gráfico ≥ 3:1, texto sobre o destaque ≥ 7:1 e ≥ 4,5:1, no claro e no escuro, já com o mapeamento de
  gamut do navegador) e só gera o `paletas.css` se todas passarem. Não edite o `paletas.css` à mão.
- Mostruário: `exemplos/paletas.html`.

## Anatomia de uma página

```
p-sobre         data · hora · p-estado              ← contexto em uma linha
p-titulo        o veredito (pode ter <em> no trecho que exige ação)
p-lead          2 a 4 linhas: o porquê, com os números que importam em <strong>
p-numeros       3 a 5 p-num (valor + unidade + contexto)
p-destaque      no máximo um: o que ficou pela metade ou exige decisão
p-secao × n     01, 02…: h2 + frase-resumo em negrito + conteúdo
p-rodape        fontes e hora em que foram lidas
p-doca          navegação das seções + tema
```

## Componentes

```html
<!-- Número com contexto. p-num--sinal para o número que exige ação (um por página). -->
<div class="p-num">
  <span class="p-num__rotulo">Resposta, p95</span>
  <span class="p-num__valor">182<span class="p-num__unid">ms</span></span>
  <span class="p-num__ctx"><span class="p-delta p-delta--bom">−64 ms</span> contra o servidor antigo, semana passada</span>
</div>
<!-- medidor opcional dentro do p-num: -->
<div class="p-medidor" style="--v:8%" role="img" aria-label="8% de 12 GB"><i></i></div>

<!-- Estado: ponto + palavra. Variantes: --ok --atencao --erro --sinal; --vivo pulsa (só para "agora"). -->
<span class="p-estado p-estado--ok">público</span>

<!-- Destaque (um por página) -->
<aside class="p-destaque"><span class="p-destaque__rotulo">Ficou pela metade</span><h2>…</h2><p>…</p></aside>

<!-- Seção -->
<section class="p-secao" id="agenda"><div class="p-secao__cab"><span class="p-secao__n">01</span>
  <h2>Agenda dos canais</h2><p class="p-secao__resumo"><strong>Frase que responde.</strong> Detalhe.</p></div> … </section>

<!-- Linhas com metadado à esquerda e estado à direita -->
<ul class="p-linhas"><li><span class="p-linhas__meta">qua 2/12</span>
  <span class="p-linhas__corpo"><strong>Título</strong><span>apoio</span></span><span class="p-estado p-estado--ok">ok</span></li></ul>

<!-- Detalhe sob demanda (altura anima onde houver ::details-content; em outros, abre seco) -->
<details class="p-mais"><summary>Por que <small>apoio</small></summary><div class="p-mais__corpo"><p>…</p></div></details>

<!-- Tarefas lembradas no navegador; a resolvida desce para o fim com View Transition -->
<section data-p-tarefas="chave-unica">
  <span data-p-conta></span><div class="p-medidor p-medidor--ok" data-p-progresso><i></i></div>
  <button class="p-botao p-botao--leve" data-p-limpar>Desmarcar tudo</button>
  <ul class="p-lista"><li><label class="p-tarefa"><input type="checkbox" data-id="a1">
    <span class="p-tarefa__txt"><strong>Ação</strong><span>contexto</span></span></label></li></ul>
</section>
<!-- qualquer elemento com data-p-faltam mostra quantas faltam (ex.: no p-num do topo) -->

<!-- Copiar comando ou frase -->
<button class="p-copiar" data-p-copiar>feira status --migracao</button>

<!-- Agenda: pequenos múltiplos por dia. tipo: (vazio)=feito/programado, planejado, atrasado, sinal -->
<div class="p-agenda" data-p-agenda><script type="application/json">
{"titulo":"Shorts por dia","inicio":"2026-12-02","dias":13,"hoje":"2026-12-03",
 "linhas":[{"nome":"Canal","sub":"1 por dia","itens":{"2026-12-04":[{"txt":"Título, 12:00"},{"tipo":"planejado","txt":"…"}]}}]}
</script></div>

<!-- Dica em qualquer elemento: data-dica="texto" (mouse, teclado e toque) -->

<!-- Doca: a única camada de vidro -->
<nav class="p-doca" aria-label="Seções"><div class="p-doca__itens"><span class="p-doca__marca" aria-hidden="true"></span>
  <a href="#resumo">Resumo</a><a href="#agenda">Agenda</a></div><span class="p-doca__sep"></span><button type="button" data-p-tema></button></nav>
```
Botões: `p-botao` (cheio) e `p-botao--leve`. Links no texto: `p-link`. Código: `p-cod`. Duas colunas: `p-dupla`.

## Movimento

| Token | Valor | Uso |
|---|---|---|
| `--mola-espaco` | k=380, ζ=0,8, 412ms, pico 1,5% | posição e tamanho (marca da doca, reordenar, medidor) |
| `--mola-espaco-rapido` | k=800, ζ=0,6, 348ms, pico 9,5% | confirmação pequena (marca de feito) |
| `--mola-efeito` | k=1600, ζ=1, 212ms, sem passar do ponto | cor e opacidade; nunca quique em opacidade |
| `--ease-out` | `cubic-bezier(0.23,1,0.32,1)` | entrar e sair; reserva das molas |
| `--ease-gaveta` | `cubic-bezier(0.32,0.72,0,1)` | abrir e fechar altura |
| `--d-toque` / `--d-curta` / `--d-media` / `--d-longa` | 140 / 200 / 280 / 420ms | clique / hover / abrir / mudar de lugar |

As molas foram geradas da física (massa 1), nas famílias do Material 3 Expressive; o `cubic-bezier` vem declarado antes
para navegadores sem `linear()`. Regras:

- Entrada da página: só o cabeçalho, uma vez. Nada de fade em cada bloco.
- Escala nunca parte de 0: dica de 0,96, botão pressionado 0,97.
- Elemento nasce de quem o chamou (`transform-origin` na borda do gatilho).
- Mudança de estado antes de mudança de lugar: a tarefa ganha a marca, espera 260ms e só então viaja.
- Ação rara pode ter capricho (troca de tema em círculo a partir do botão). Ação frequente, não.
- `prefers-reduced-motion`: `--mover` vira 0 e todo deslocamento some; cor e opacidade continuam.
- Rolagem que revela dado só quando a ordem conta algo: a agenda entra da esquerda para a direita porque é tempo.

## Conteúdo

- Português do Brasil, frases curtas, voz ativa. Título é frase com verbo, não rótulo.
- Datas por extenso no topo ("Quinta, 3 de dezembro") e curtas nas listas ("qua 2/12"). Dia da semana conferido.
- Botões no infinitivo ou imperativo curto ("Desmarcar tudo"). Estados em minúsculo ("público", "em revisão").
- Toda afirmação vem de uma fonte lida; o rodapé diz quais e a que horas.
- Sem emoji. Ícone só quando substitui texto (o botão de tema).
- Número e unidade nunca se separam na quebra de linha: `64&nbsp;ms`, `O&nbsp;@canal` (evita palavra órfã no título).
- O resumo de uma seção confere com o que ela mostra (contar os itens antes de escrever "duas de quatro").

## Antes de entregar

1. `python conferir.py pagina.html prefixo`: sem erro de console, sem estouro horizontal, 4 capturas olhadas.
2. Título responde à pergunta? Um só destaque? Todo número tem unidade e contexto?
3. Celular: doca não cobre conteúdo importante no fim (a página tem respiro embaixo), agenda rola de lado.
4. Escuro e claro com contraste; movimento reduzido sem deslocamento.

## Fontes da pesquisa (3/12/2026)

- Apple HIG: Motion, Materials, Charting data — developer.apple.com/design/human-interface-guidelines
- WWDC23 "Animate with springs" — developer.apple.com/videos/play/wwdc2023/10158
- Emil Kowalski, padrões de animação — github.com/emilkowalski/skills
- Benji Taylor, "Family values" — benji.org/family-values · Rauno Freiberg — rauno.me/craft/interaction-design
- Material 3 Expressive, tokens de movimento — código-fonte do AndroidX (ExpressiveMotionTokens.kt)
- NN/g sobre Liquid Glass — nngroup.com/articles/liquid-glass
- `linear()` — developer.chrome.com/docs/css-ui/css-linear-easing-function
- Tufte, sparklines — edwardtufte.com · Pirâmide de Minto — untools.co/minto-pyramid
