---
data: 2026-12-11
tags: [mobile-apps, ux-ui-design, qa-testing]
plugins: [mobile-apps, ux-ui-design, qa-testing]
agentes: [general-purpose]
contexto: "App Android em Kotlin reescrito de Views/XML para Jetpack Compose com Material 3, Hilt, Room e Navigation 3; Firebase opcional"
tipo_de_sessao: melhoria
modelo: claude-opus-5-5
---
# Modo melhoria (§3.1) num app Android nativo: emulador no lugar do Playwright

## Boas práticas confirmadas
- [Verificado] **Para o G2 em código de produção já corrigido, guarde só o arquivo da correção com `git stash push <arquivo>`, rode só o teste novo e recupere com `stash pop`.** Motivo: mostra o vermelho sem reverter o resto do trabalho nem mexer nos testes. Evidência: `connectedDebugAndroidTest -Pandroid.testInstrumentationRunnerArguments.class=<Classe>#<metodo>` falhou com "Esperava LoanException" sem a regra e passou com ela.
- [Verificado] **Rode a jornada no emulador e olhe as capturas de tela.** Motivo: pega desvios que teste de unidade não vê. Evidência: 5 desvios só apareceram assim:
  - o voltar do sistema fechava um fluxo de 2 passos;
  - rótulo errado conforme o papel do usuário;
  - ícones sem contraste sobre uma foto;
  - plural errado;
  - telefone quebrado em fonte 150%.

  Comandos usados: `adb shell input`, `uiautomator dump` e `screencap`.
- [Verificado] **Rode o teste de acessibilidade de verdade: `adb shell cmd uimode night yes` e `adb shell settings put system font_scale 1.5`, e depois volte os dois.** Motivo: uma linha com nome, telefone e dois botões quebrava o número no meio. Evidência: captura antes e depois. A correção foi empilhar as ações abaixo dos dados.
- [Verificado] **Gere e abra o `assembleRelease` com R8 antes da entrega.** Motivo: minificação costuma quebrar Room, Hilt e a serialização das rotas. Evidência: APK de release instalado, com login, busca, lista e detalhe sem crash.
- [Verificado] **Use um revisor independente, somente leitura e proibido de abrir arquivos de chave.** Motivo: achou bugs reais que o implementador e os testes não pegaram. Evidência:
  - preço digitado com "." no teclado decimal era lido como milhar, um valor 100 vezes maior;
  - ação de estado permitida com a data já vencida;
  - mutação sem checagem de dono no repositório.

  Todos foram corrigidos com teste, vermelho antes e verde depois.
- [Verificado] **Faça a tabela de contraste com a razão WCAG calculada a partir dos hex do tema.** Motivo: deixa evidente que a cor pura da marca (3,1:1) não serve para texto, e o tema usa um tom mais escuro (5,7:1). Evidência: script de luminância relativa rodado sobre os pares do `ColorScheme`.

## Armadilhas
- [Verificado] Tocar em "entrar com conta demo" logo ao abrir o app derrubava tudo com `UNIQUE constraint failed`. Causa: o seed rodava em paralelo no init do ViewModel e no login. Correção: `Mutex` no `seedIfEmpty()` e teste com 4 corrotinas em `Dispatchers.IO`.
- [Verificado] Os testes de Compose falhavam no Android 16 com `NoSuchMethodException InputManager.getInstance`. Causa: o Espresso antigo vinha como dependência transitiva. Correção: declarar `espresso-core` 3.7.0 e usar o `createComposeRule` de `androidx.compose.ui.test.junit4.v2`.
- [Verificado] O Kotlin 2.2 não lia os metadados do Compose BOM 2026.09, e o Hilt 2.59 recusava metadados Kotlin 2.4. Correção: Kotlin 2.4.x com Hilt 2.60.x. O Compose 1.12 também exige compileSdk 37; o targetSdk pode ficar em 36.
- [Verificado] O `connectedDebugAndroidTest` desinstala o app no fim. Correção: reinstalar o debug antes de deixar o aparelho pronto para o usuário testar.
- [Verificado] Automação com `adb input text` erra o campo quando o teclado abre e a tela muda de lugar. Correção: localizar o `EditText` pelo `bounds` num dump novo antes de cada campo; o caso que não deu para automatizar fica coberto por teste de ViewModel.
- [Verificado] `grep -c` devolve código de saída 1 quando conta zero. Com ele no fim de um comando de verificação, uma suíte verde aparece como "exit 1". Correção: não usar o código de saída do `grep` como resultado da suíte.

## Pesquisa
Nenhum.

## Lacunas
- O §3.2 só tem executor Playwright. Para Android nativo, o equivalente usado foi o emulador com `adb` e `uiautomator`, mais `connectedAndroidTest`. Falta uma skill de exploração funcional com `adb` e `uiautomator`, com o mesmo formato de matriz (`FUNCIONALIDADES.md`).

## Promoção sugerida
- `mobile-apps` / `## Gotchas`: as versões casadas de Kotlin, Hilt e Compose BOM; o Espresso transitivo no Android 16; o R8 testado no release.
- `qa-testing` (ou `mobile-apps:mobile-test-engineer`): o roteiro "emulador como executor equivalente", com escuro, fonte 150% e release.
