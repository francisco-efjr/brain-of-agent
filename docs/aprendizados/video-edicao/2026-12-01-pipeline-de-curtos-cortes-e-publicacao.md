---
data: 2026-12-01
tags: [video-edicao, automation-integrations, qa-testing]
plugins: [video-hyperframes, automation-integrations]
agentes: [video-hyperframes:frame-reviewer, video-hyperframes:fact-privacy-checker]
contexto: "Pipeline local de vídeos curtos verticais e cortes de lives (TTS local, motor HTML/GSAP renderizado quadro a quadro, ffmpeg, Whisper, Playwright no YouTube Studio e no TikTok Studio) operado por agentes"
tipo_de_sessao: implementacao
modelo: claude-opus-5-5
---
# Pipeline de curtos, cortes de live e publicação automatizada

Origem: páginas duráveis do ai-memory de dois canais em produção, higienizadas (sem nomes de canal, contas, IDs nem criadores).

## Boas práticas confirmadas
- [Verificado] Etapas idempotentes (roteiro → voz → tempos → quadros → áudio → vídeo → conferir → revisão → pacote): cada etapa é pulada se a saída já existe. Motivo: refazer só o que mudou. Evidência: refações de um curto custaram minutos, não a produção inteira.
- [Verificado] O roteiro tem dois campos de texto: o que aparece na tela e a **grafia fonética** que vai para o TTS ("anãn branca", nomes estrangeiros escritos como se pronunciam). Toda narração é transcrita de volta com Whisper e comparada com o roteiro. Evidência: a conferência pegou pronúncias erradas e cortes no começo de frase antes da publicação.
- [Verificado] Medir a velocidade real do TTS (palavras por segundo) antes de calcular durações. Evidência: o TTS lia a 2,86 palavras/s, não a 2,35 estimada, e o primeiro vídeo saiu com pausas de 2,5 s.
- [Verificado] Quando o motor de TTS ignora o parâmetro de velocidade (o VoxCPM2 ignora), gerar uma vez na velocidade natural, guardar em cache e aplicar a velocidade depois com `atempo` (não muda o tom). Evidência: ajustar duração passou de 12 min de geração para segundos.
- [Verificado] Regra de sincronia medida: o corte é comparado com o trecho original e a diferença de áudio tem de ficar abaixo de 40 ms. Evidência: um corte saiu 400 ms atrasado (emenda da abertura) mais 50 ms (conversão para 30 qps); refeitos, deram 0 ms.
- [Verificado] Portão de revisão de conteúdo obrigatório depois do filtro visual local. Evidência: o filtro de visão local deixou passar nudez em 2 de 13 cortes de um lote.
- [Verificado] Rascunho de roteiro escrito por modelo local precisa de checagem de fato frase a frase contra a fonte. Evidência: um checador com busca na web pegou cerca de 20 erros num lote.
- [Verificado] Só publicar fonte autorizada (regra pública do criador, campanha ou decisão registrada do dono com campo `decisao`) e remover na hora se o criador pedir. Ler as regras completas da campanha (público, idioma, conta dedicada) antes de produzir.
- [Verificado] Formato de corte que rende: webcam no topo (~34%), gancho na tela desde o quadro 0, 18 a 35 s terminando ~2 s depois do clímax, 60 qps, sem abertura repetida. Retenção em compilados: abertura fria com 3 picos, laço aberto ("o mais visto fica pro final"), zoom leve nos picos, barra de progresso.
- [Verificado na documentação] No TikTok, só vídeo com mais de 1 min entra na monetização; curtos para os dois lugares ficam entre 61 e 75 s.

## Armadilhas
- [Verificado] YouTube Studio por Playwright: chamar `page.bring_to_front()` antes de tudo (senão o Chrome não desenha e o diálogo de envio não abre); a janela de recorte confirma em `#done-button`; o Studio recria o contexto JS ao trocar de rota (repetir o `evaluate`); o diálogo de upload externo conta como oculto (esperar `state="attached"`).
- [Verificado] O script de envio devolvia "enviado" e o vídeo ficava como Rascunho, porque a janela fechava durante o processamento → sempre conferir a coluna Visibilidade na lista do Studio depois de enviar.
- [Verificado] Canal novo não verificado: no máximo 10 envios por dia, sem vídeo acima de 15 min e sem miniatura personalizada até a verificação por SMS, que só o dono faz.
- [Verificado] TikTok Studio na web não exclui vídeo marcado como conteúdo de marca → só pelo app.
- [Verificado] Abrir relatórios HTML no Chrome controlado por CDP travou o controle → abrir relatórios em outro navegador.
- [Verificado] "Já podemos postar o vídeo" foi lido como o episódio diário quando o dono queria o compilado; o episódio ficou público por 1 min → com mais de um candidato, perguntar qual antes de publicar, e não deixar um vigia programar envios seguintes sem confirmação.
- [Verificado] Música de marca e fontes de terceiros: registrar licença e origem junto do arquivo (biblioteca de áudio da plataforma, licença desktop gratuita da fonte).

## Pesquisa
Nenhum.

## Lacunas
Nenhum.

## Promoção sugerida
- `video-hyperframes` / Gotchas: "grafia fonética + Whisper", "sincronia < 40 ms medida contra o original" e "conferir Visibilidade depois de enviar".
