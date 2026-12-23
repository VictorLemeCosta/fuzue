# Fuzuê

Três jogos para a família jogar junto, cada um no seu celular: **Batata-Bomba**, **Panela de Pressão** e **Corrida Maluca**.

Uma pessoa cria a sala; as outras entram pelo QR code ou pelo código de 4 letras. No Android o convite baixa o aplicativo; no iPhone e no computador o jogo abre no navegador. O site não tem etapa de build: é o `index.html` mais a pasta `libs`.

- Especificação completa: [docs/PROMPT.md](docs/PROMPT.md)
- Regras para o Claude Code: [CLAUDE.md](CLAUDE.md)

## Mudar os modelos 3D

Os personagens e objetos ficam em `ferramentas/modelos_fuzue.py`. Depois de mudar, rode `python ferramentas/esculpir.py` (precisa de numpy) para refazer `libs/modelos.js`.

## Publicar

GitHub: Settings > Pages > Deploy from a branch > `main` / `(root)`. No plano grátis do GitHub, o Pages exige repositório público.

## Testar

```
pip install playwright && playwright install chromium
python testes/preparar.py
python testes/familia.py   # celulares simulados jogam tudo (ou só um: bomba, panela, equipes, corrida)
python testes/quedas.py    # tela pequena, escolha de boneco, sabotagem, quedas e recargas
```

## Músicas

De Kevin MacLeod ([incompetech.com](https://incompetech.com)), sob a licença [Creative Commons Atribuição 4.0](https://creativecommons.org/licenses/by/4.0/). As faixas foram convertidas para mono e 80 kbps.

- "Monkeys Spinning Monkeys": saguão (`musica/saguao.mp3`)
- "Sneaky Snitch": Batata-Bomba (`musica/bomba.mp3`)
- "Hyperfun": Panela de Pressão (`musica/panela.mp3`)
- "Pixel Peeker Polka - faster": Corrida Maluca (`musica/corrida.mp3`)

A licença exige manter este crédito e o da tela inicial.

## Aplicativo Android

```
python android/gerar.py   # monta e assina fuzue.apk (precisa do Android SDK e do JDK)
```

Mudanças em `index.html`, `libs/` e `musica/` chegam ao aplicativo pelo site, sem gerar outro APK. Só gere de novo se mudar algo em `android/`, e aumente o `versionCode`. A chave de assinatura fica em `android/chave/`, fora do Git: guarde uma cópia.
