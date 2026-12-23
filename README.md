# Fuzuê

Três jogos para a família jogar junto, cada um no seu celular: **Batata-Bomba**, **Nave em Pane** e **Corrida Maluca**.

Uma pessoa cria a sala; as outras entram pelo QR code ou pelo código de 4 letras. Não há instalação nem etapa de build: é o `index.html` mais a pasta `libs`.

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
