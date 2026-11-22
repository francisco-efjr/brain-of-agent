---
data: 2026-11-22
tags: [depuracao-causa-raiz, operacao-destrutiva, performance-web, ui-producao]
plugins: [code-quality-refactoring, agent-practice, web-frontend, ux-ui-design, design-engineering-kit, sre-observability]
agentes: [web-frontend:frontend-perf-reviewer, ux-ui-design:ui-designer, agent-practice:destructive-ops-guard, design-engineering-kit:motion-polish-reviewer, web-frontend:frontend-code-reviewer]
contexto: "Stick Android TV 9 com 1 GB de RAM, operado por ADB em rede; home de código aberto feita em HTML/CSS/JS dentro de uma WebView, servida por um app Android (Kotlin, NanoHTTPD) no próprio aparelho"
tipo_de_sessao: melhoria
modelo: claude-opus-5-5
---
# Aparelho Android TV que trava: diagnosticar por ADB, limpar com portão G4 e aliviar uma home em WebView

## Boas práticas confirmadas
- [Verificado] Medir calor e memória durante o uso real, não com a tela parada. Motivo: no ocioso o aparelho parecia saudável (72 °C, ~270 MB livres); tocando streaming estava a 85 °C e com 63 MB livres, o que explica o "trava depois de alguns minutos". Evidência: `dumpsys hardware_properties` (CPU temperatures e limiar de throttling) e `grep MemAvailable /proc/meminfo` em dois momentos; o sysfs térmico deu permissão negada ao shell, o dumpsys não.
- [Verificado] Descartar a rede com números antes de mexer em app: RSSI, link e perda medidos no próprio aparelho. Evidência: `dumpsys wifi | grep mWifiInfo` (RSSI -37, 5 GHz) e `ping -c 5` sem perda.
- [Verificado] Toda ação no aparelho começa por uma guarda de "ninguém está usando": aborta se `dumpsys media_session` mostra `state=3` (tocando) ou se a janela em foco não é a tela inicial, e aceita standby (`mWakefulness=Asleep`). Motivo: o aparelho é de uso doméstico e alguém voltou a assistir duas vezes durante a sessão. Evidência: a guarda abortou duas vezes com o player na frente.
- [Verificado] Limpeza de apps com proteção em código, não em prosa: reaproveitar a função de "necessário" do próprio projeto (home, setup, remoto, voz, Bluetooth, CEC, teclado, provedor de TV, processos persistentes), contagem esperada da lista extra, consulta vazia aborta o lote, estado anterior gravado antes. Evidência: a simulação barrou um pacote protegido e a desinstalação de um app de sistema; o lote real desativou 5 e removeu 6 sem afetar remoto, voz e cast (conferido por `pidof` e pelo botão Home).
- [Verificado] `pm trim-caches 64G` no Android 9 liberou espaço sem apagar logins: /data de 694 MB para 1,0 GB livres. Efeito aceito: primeira abertura dos apps mais lenta.
- [Verificado] O validador G4 independente pegou dois itens que o autor do plano aprovaria: um serviço de recomendações que o próprio projeto classificava como arriscado e o pacote que era o protetor de tela ativo (`settings get secure screensaver_components`).
- [Verificado] Servir arquivos de um APK com `Cache-Control: no-cache` e sem validador faz a WebView baixar de novo cada imagem a cada troca; um ETag com o `lastUpdateTime` do pacote permite 304 sem risco de arquivo velho após atualizar (o `no-cache` continua). Evidência: no aparelho, `GET` → 200 com 166 KB; com `If-None-Match` → 304 com 0 B. Junto com espaçar a troca de cena no modo leve, a CPU média do processo da home parada caiu de 17,6% para 6,9% (30 amostras em 90 s, condições térmicas diferentes).

## Armadilhas
- [Verificado] Tentar abrir uma Activity não exportada com `am start -n` → `Permission Denial ... not exported` → abrir pelo alias exportado ou pelo launcher (`monkey -p <pkg> -c android.intent.category.LEANBACK_LAUNCHER 1`).
- [Verificado] No Android 9, `pm enable <pacote>/<componente>` pelo shell → `SecurityException: Shell cannot change component state` → só o próprio app liga o componente.
- [Verificado] `cmd package set-home-activity` responde Success mas o Home continua indo para a tela do fabricante → a tela de sistema tem `priority=2` no filtro HOME e o Android escolhe a de maior prioridade antes de consultar a preferida → só um serviço de acessibilidade que "devolve" a home resolve sem desativar a tela de sistema (o que pode travar o boot e é proibido pelo projeto).
- [Verificado] Instalar uma build local por cima da build oficial → assinaturas diferentes → desinstalar antes, o que apaga os dados do app; desligar a oferta de atualização da build local (`UPDATE_REPO=` vazio) para não oferecer um APK que não instala por cima.
- [Verificado] Num shell zsh, `T="python tvadb.py"; $T shell ...` não divide a variável em palavras e o comando não roda → usar uma função shell. 
- [Verificado] `top -b -n 1` uma só vez dá números enganosos para um processo com picos → amostrar 30 vezes ao longo de 90 s e informar média e picos.
- [Verificado] `pm install` de um APK de 44 MB por ADB em rede: o cliente deu timeout lendo a resposta mas a instalação terminou no aparelho → conferir com `dumpsys package <pkg> | grep versionName` antes de repetir.

## Pesquisa
Nenhum.

## Lacunas
- Não há tag para "operar e otimizar aparelho Android/TV por ADB" (diagnóstico de calor/memória, limpeza de apps, instalação lateral). Usei `depuracao-causa-raiz` + `operacao-destrutiva`; o especialista mais próximo (`mobile-apps`) é de desenvolvimento de app, não de operação de aparelho.
- `performance-web` mira Core Web Vitals de site; para home em WebView de TV o que importou foi CPU ociosa do processo, timers e trocas de camada.

## Promoção sugerida
- `agent-practice` / `guardar-destrutivo` (Gotchas): em aparelho doméstico, a guarda "ninguém está usando" antes de qualquer ação que interrompa a tela.
- Nova tag `operacao-dispositivo-android` com gatilhos "minha TV/stick está lenta", "travando", "tirar bloatware", líder sugerido `mobile-apps` + fundamentos de `operacao-destrutiva`.
