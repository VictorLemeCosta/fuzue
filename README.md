# Fuzuê

Quatro jogos para a família jogar junto, cada um no seu celular: **Batata-Bomba**, **Nave em Pane**, **Corrida Maluca** e **Cozinha em Apuros**.

Uma pessoa cria a sala; as outras entram pelo QR code ou pelo código de 4 letras. Não há instalação nem etapa de build: é o `index.html` mais a pasta `libs`.

- Especificação completa: [docs/PROMPT.md](docs/PROMPT.md)
- Regras para o Claude Code: [CLAUDE.md](CLAUDE.md)

## Publicar

GitHub: Settings > Pages > Deploy from a branch > `main` / `(root)`. No plano grátis do GitHub, o Pages exige repositório público.

## Testar

```
pip install playwright && playwright install chromium
python testes/preparar.py
python testes/familia.py   # 4 celulares simulados jogam os três jogos
python testes/quedas.py    # asteroide, sabotagem, quedas e recargas
python testes/cozinha.py   # robôs cozinham juntos em 3D
```
