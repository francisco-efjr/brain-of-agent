---
data: 2026-12-01
tags: [video-edicao, operacao-destrutiva]
plugins: [video-hyperframes]
agentes: [video-hyperframes:frame-reviewer, video-hyperframes:fact-privacy-checker]
contexto: "Vídeo explicativo de ciência de ~4 min, 16:9, 12 cenas 3D geradas por um script Python no Blender 5.3 headless (EEVEE), narração TTS local, trilha sintetizada em numpy, montagem com ffmpeg"
tipo_de_sessao: implementacao
modelo: claude-opus-5-5
---
# Vídeo explicativo 3D no Blender por código, com trilha própria

Origem: sessão de 2026-12-01 que transformou o conteúdo de um vídeo de divulgação científica em roteiro próprio e vídeo 3D.

## Boas práticas confirmadas
- [Verificado] Roteiro reescrito com palavras próprias a partir das ideias da fonte (não tradução), crédito à fonte no roteiro, anúncio da fonte removido. Motivo: fatos não têm dono, texto e imagem têm.
- [Verificado] Um script gera cada cena do zero (`blender -b --factory-startup --python cenas.py -- --cena X --dur S`), a duração vem da narração (+0,6 s antes, +0,8 s depois) e um `.blend` por cena fica salvo para ajuste manual. Evidência: 12 cenas, ~5.500 quadros 1080p em ~23 min numa GPU de 12 GB (~1,5 min por cena).
- [Verificado] Antes do render final, stills de prévia a 40% em 3 instantes de cada cena, montados em folha de contato com ffmpeg (`tile=3x4`) e olhados. Evidência: a folha pegou 6 defeitos (halo estourado, título ilegível, rótulos escondidos, chão claro demais, objeto invisível, final branco) que teriam custado um render inteiro.
- [Verificado] Título em cima de cena clara precisa de sombra em degradê atrás (plano preso à câmera, alfa animado junto com o texto).
- [Verificado] Trilha sem direitos sintetizada por código (drone, pulso, ostinato com 9ª menor, pads, risers e impactos nos cortes reais das cenas), com ducking por `sidechaincompress` sob a voz. Evidência: mix final em −16 LUFS, música ~7 dB abaixo da fala nas pausas, Whisper transcreveu sem erro os trechos mais carregados.
- [Verificado] Equilibrar a trilha medindo energia por banda com FFT (alvo usado: 20–150 Hz 0 dB, 150–500 −5 a −10, 500–1000 ~−19, 1–4 kHz ~−30). Motivo: grave sozinho some em alto-falante de celular.

## Armadilhas
- [Verificado] API do Blender 5.x: o motor é `BLENDER_EEVEE`; o compositor é `scene.compositing_node_group` com `NodeGroupOutput` (sem nó Composite); no Glare, tipo, limiar e força são **sockets** (`inputs["Type"].default_value = "Bloom"`).
- [Verificado] `bpy.data.meshes.remove(ob.data)` apagou o objeto junto → montar a malha antes de criar o objeto.
- [Verificado] Caminho de saída relativo no Blender foi parar na raiz do disco → resolver todo caminho a partir da pasta do script.
- [Verificado] Material de emissão com força 0 e mistura opaca vira uma esfera preta que tapa o fundo → zerar a escala ou o alfa depois do efeito.
- [Verificado] O espectrograma do ffmpeg com eixo log (`fscale=log`) sugeriu energia em 600–900 Hz que não existia → conferir banda com FFT em numpy antes de corrigir.
- [Verificado] `loudnorm` sobe a taxa de amostragem (saiu 96 kHz) → fixar `-ar 48000` na saída.
- [Verificado] Suavizar uma curva de 11 milhões de amostras com `np.convolve` de kernel longo travou por minutos (O(N·k)) → média móvel por soma acumulada.
- [Verificado] **Operação destrutiva:** variável com espaço no caminho usada sem aspas em `rm -rf $T` → o shell partiu o caminho e o `rm` mirou uma pasta irmã da home; a permissão negada evitou dano, confirmado pela data de modificação intacta das pastas → todo caminho entre aspas, e nunca `rm -rf` com variável sem conferir o valor (`echo` antes, ou `rm -rf -- "${T:?}"`).

## Pesquisa
Nenhum.

## Lacunas
- Falta uma skill de "vídeo 3D por código" no catálogo; o `video-hyperframes` cobre HTML/GSAP.

## Promoção sugerida
- `video-hyperframes` / Gotchas: "folha de contato de stills antes do render final" e "medir bandas com FFT, não pelo espectrograma log".
