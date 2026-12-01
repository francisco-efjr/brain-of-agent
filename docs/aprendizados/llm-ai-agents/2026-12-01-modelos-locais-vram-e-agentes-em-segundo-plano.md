---
data: 2026-12-01
tags: [llm-ai-agents, automation-integrations, avaliacao-de-modelos]
plugins: [llm-ai-agents, automation-integrations]
agentes: [llm-ai-agents:agent-architect]
contexto: "PC Windows com uma GPU de 12 GB e 31 GB de RAM rodando ao mesmo tempo um assistente local (Ollama/llama.cpp), agentes Claude Code em segundo plano, Blender, ComfyUI e jogos"
tipo_de_sessao: implementacao
modelo: claude-opus-5-5
---
# Modelos locais, VRAM e agentes em segundo plano no mesmo PC

Origem: páginas duráveis do ai-memory de duas semanas de uso, higienizadas.

## Boas práticas confirmadas
- [Verificado] Um modelo grande na memória por vez: antes de render (Cycles/EEVEE), ComfyUI ou outro agente pesado, descarregar o modelo do Ollama (`ollama stop <modelo>`) e descarregar de novo no fim. Motivo: dois modelos de ~20 GB não cabem e o segundo cai em CUDA OOM ou empurra o primeiro para a CPU. Evidência: um agente de 23 GB carregado não convive com o assistente de 22 GB nem com o ComfyUI.
- [Verificado] Quando o dono está jogando, **suspender** os lotes em andamento (`psutil.Process(pid).suspend()`) e derrubar o servidor de modelo, em vez de matar. Motivo: o lote retoma do ponto (`resume()`) sem perder horas de trabalho, e o jogo volta a ter a GPU. Evidência: dois lotes suspensos retomaram depois; um vigia temporário derruba o servidor de modelo enquanto houver jogo aberto e se desliga 3 min depois que o jogo fecha.
- [Verificado] Para agente que exige contexto longo (Hermes pede ≥ 64k), criar um **alias** do modelo no Ollama com `num_ctx` fixo. Motivo: o endpoint `/v1` do Ollama ignora `num_ctx` enviado na requisição. Evidência: só com o alias o agente subiu com 64k.
- [Verificado] Ensinar o modelo local com skill destilada (skill-distill): o Claude escreve a skill a partir de uma sessão que deu certo e testa o aluno 3 vezes por versão até igualar o resultado. O aluno precisa ficar **isolado** (`CLAUDE_CONFIG_DIR` próprio, só ferramentas de arquivo) e a skill precisa ter um passo de conferência de números. Evidência: sem isolamento o aluno leu as instruções globais e respondeu 22 numa soma de 12; isolado e com conferência acertou 3 de 3.
- [Verificado] Instalar agentes Python como ferramenta isolada (`uv tool install --python 3.13`) em vez do instalador oficial. Motivo: não mexe no Python do sistema e desinstala limpo.

## Armadilhas
- [Verificado] O 1º token do assistente de voz às vezes demorava de 16 a 66 s → o modelo de voz era descarregado da GPU no meio da conversa por contenção com ferramentas e recarregava a frio → medir a latência real no log antes de mexer; `keep_alive` longo não impede eviction quando outro modelo pede a VRAM.
- [Verificado] `graphify update .` rodado na pasta home inteira ficou 2 h+ e chegou a 20 GB de RAM, e o sistema matou outros serviços → rodar só na pasta do projeto alterado, com timeout, nunca vários em paralelo.
- [Verificado] Crons e rotinas criados dentro de uma sessão do agente morrem quando a sessão fecha → rotina que precisa sobreviver vai para o Agendador de Tarefas do Windows ou para um vigia próprio, e a página de estado registra que a rotina parou.
- [Verificado] Sessão do agente em segundo plano é barrada ao publicar em rede social → isso é trava de política, não erro → deixar um script de religar pronto e o dono roda.
- [Verificado] `claude -p` usado como aluno não encerra sozinho no Windows → matar os processos depois de cada rodada.
- [Verificado] O assistente local às vezes devolve resposta vazia → pedir de novo uma vez antes de investigar.
- [Verificado] Processos que o assistente sobe como administrador aparecem com linha de comando vazia para quem não é elevado → isso não quer dizer que pararam; conferir pelo log ou por PID.

## Pesquisa
Nenhum.

## Lacunas
Nenhum.

## Promoção sugerida
- `llm-ai-agents` / Gotchas: "endpoint /v1 do Ollama ignora num_ctx: use alias" e "suspender em vez de matar quando o dono precisa da GPU".
