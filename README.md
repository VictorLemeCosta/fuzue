# Fuzuê

Três jogos para a família jogar junto, cada um no seu celular: **Batata-Bomba**, **Nave em Pane** e **Corrida Maluca**.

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
python testes/familia.py   # 4 celulares simulados jogam os três jogos (ou só um: familia.py nave)
python testes/quedas.py    # asteroide, sabotagem, quedas e recargas
```

## Aplicativo Android

```
python android/gerar.py   # monta e assina fuzue.apk (precisa do Android SDK e do JDK)
```

Mudanças em `index.html` e `libs/` chegam ao aplicativo pelo site, sem gerar outro APK. Só gere de novo se mudar algo em `android/`, e aumente o `versionCode`. A chave de assinatura fica em `android/chave/`, fora do Git: guarde uma cópia.
