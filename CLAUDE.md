# Fuzuê: regras do projeto

Leia `docs/PROMPT.md` antes de mudar qualquer jogo: é a especificação.

- Responda e escreva os textos da tela em português do Brasil.
- App estático: `index.html` + `libs/`. Sem framework, bundler ou servidor próprio.
- Rede: só Supabase Realtime Broadcast. Não crie tabelas nem altere o banco; o projeto Supabase é compartilhado com o KickPick FC.
- No código só entra a chave publicável (`sb_publishable_…`). Nunca a `service_role`.
- Limite do plano grátis: 100 mensagens por segundo no projeto, contando cada entrega. Mantenha a corrida abaixo de 70/s com 12 celulares.
- O anfitrião é a autoridade: os outros enviam ações, ele calcula e transmite o estado `S`.
- Nome e foto vêm de outros celulares: sempre passe por `esc()` e `fotoOk()` antes de usar no HTML.
- `pinta()` só recria a tela quando a chave de `monta()` muda. Não recrie botões no meio de um toque.
- Funciona em tela de 360×640, com toque, sem depender do sensor de movimento.
- `libs/modelos.js` é gerado: mude `ferramentas/modelos_fuzue.py` e rode `python ferramentas/esculpir.py` (precisa de numpy).
- Antes de entregar uma mudança, rode os três scripts de `testes/`.
