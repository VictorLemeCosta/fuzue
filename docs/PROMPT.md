# Prompt: Fuzuê

Crie e evolua o **Fuzuê**, um app web de jogos para a família jogar junto numa chácara, cada pessoa no seu celular (Android e iPhone), sem instalar nada. Este repositório já tem uma versão funcional em `index.html`: parta dela, não recomece do zero.

## Salas
- Tela inicial: nome (até 14 letras), selfie opcional, criar sala, entrar com código, usar como telão.
- Código de 4 letras, QR code e botão Convidar. O link leva o código depois do `#`.
- Até 16 celulares. Quem cria é o anfitrião: escolhe o jogo, encerra e recomeça.
- O telão só assiste. Quem recarrega a página volta para a mesma sala, inclusive o anfitrião.
- Celular sem sinal por 12 s fica apagado na lista e o jogo segue sem ele.
- O saguão mostra as vitórias de cada um.

## Batata-Bomba (2 ou mais)
- A bomba começa com alguém, com pavio secreto de 13 a 28 s, que encurta a cada rodada. O tique acelera.
- Para passar, vença um desafio: apertar 18 vezes, chacoalhar, repetir 6 cores, seguir 6 setas, 3 contas de somar ou tocar de 1 a 9.
- Depois escolha para quem jogar. Não vale devolver a quem acabou de passar, se houver outra opção.
- Quem está sem a bomba pode atrapalhar uma vez por rodada, por 4 s: virar a tela, fumaça ou tremer. Eliminados também podem.
- Vidas: 3 com até 3 pessoas, 2 com 4 a 6, 1 com 7 ou mais. Vence o último vivo.

## Nave em Pane (2 ou mais, cooperativo)
- Cada celular tem 4 controles de nomes engraçados (3 se houver mais de 9 pessoas): botão, chave liga/desliga ou nível de 1 a 4.
- Cada um recebe uma ordem com tempo; em 80% dos casos o controle está no celular de outra pessoa, então é preciso gritar.
- Ordem cumprida avança o nível; ordem perdida danifica o casco. A cada nível, controles novos e menos tempo (17 s no começo, mínimo de 7 s).
- Asteroide: todos batem 12 vezes no botão, ou chacoalham, em 7 s.
- Acaba quando o casco zera. Guarda o recorde da tripulação.

## Corrida Maluca (1 ou mais)
- Kart em 3 faixas, visão por trás, cerca de 1 minuto. Toque à esquerda ou à direita para mudar de faixa.
- Todos correm na mesma pista gerada por semente. Obstáculos: feno, lama e galinha. Há placas de turbo e caixas.
- Itens: foguete, ovo (suja a tela de quem está logo à frente), raio (freia os outros) e escudo.
- A selfie aparece no piloto. Quem está atrás ganha uma ajuda leve de velocidade.
- Termina quando todos chegam ou 25 s depois do primeiro.

## Cozinha em Apuros (1 ou mais, cooperativo)
- Todos na mesma cozinha da chácara, vista de cima em 3D simples, com cozinheiros fofinhos na cor de cada um. Turno de 3 minutos.
- Alavanca à esquerda para andar e um botão só à direita, que mostra o que vai fazer: pegar, cortar, fritar, montar, entregar.
- Tomate e alface são cortados na tábua (6 toques). A carne frita em 7 s e queima 10 s depois. O pão vai direto.
- Pedidos: salada, lanche, lanche verde e lanche completo. Entregar vale 10 por ingrediente, mais até 10 pela rapidez; pedido perdido tira 10.
- Com mais gente chegam mais pedidos; com 7 ou mais, a cozinha é maior. No fim, até 3 estrelas e o recorde da cozinha.
- O 3D é feito em WebGL por `libs/mini3d.js`, sem biblioteca de fora.

## Visual
Cores chapadas e fortes, uma por jogo: amarelo no saguão, vermelho na batata, azul-noite na nave, verde na corrida e azul-petróleo na cozinha. Títulos em Lilita One, textos em Nunito. Desenhos em SVG ou canvas feitos no código. Som e vibração gerados no aparelho.

## Pronto quando
1. Os testes de `testes/` passam sem erro.
2. Dois celulares reais, um Android e um iPhone, terminam os quatro jogos por 4G.
3. O site abre pelo GitHub Pages e o QR code leva direto para a sala.

## Primeira tarefa
Leia o código, rode os testes, confira os itens acima e liste o que falta. Corrija primeiro o que impediria a família de jogar hoje; só depois proponha melhorias.
