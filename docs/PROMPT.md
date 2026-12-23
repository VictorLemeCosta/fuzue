# Prompt: Fuzuê

Crie e evolua o **Fuzuê**, um app web de jogos para a família jogar junto numa chácara, cada pessoa no seu celular (Android e iPhone), sem instalar nada. Este repositório já tem uma versão funcional em `index.html`: parta dela, não recomece do zero.

## Salas
- Tela inicial: nome (até 14 letras), selfie opcional, criar sala, entrar com código, usar como telão.
- Cada pessoa escolhe o seu boneco (topete, pompons, bigodão, vovó, capivara, onça, tranças ou tucano) na tela inicial ou no saguão. Vale em todos os jogos e fica guardado no celular. Dois podem usar o mesmo: a cor da roupa e o nome distinguem. Quem não escolhe recebe um pela ordem de chegada.
- Código de 4 letras e QR code. Ao criar a sala, o QR code abre em tela cheia e mostra quem já entrou; no saguão, o botão Mostrar QR code abre de novo e permite mandar o link. O link leva o código depois do `#`.
- No Android, o link do convite baixa o aplicativo (`fuzue.apk`); depois de instalar, o botão da mesma página abre o aplicativo já na sala. No iPhone e no computador, o jogo abre no navegador.
- O aplicativo (`android/`) mostra o jogo do site em tela cheia, para todos terem a mesma versão, e usa a cópia interna se o site não responder.
- Até 16 celulares. Quem cria é o anfitrião: escolhe o jogo, encerra e recomeça.
- O telão só assiste. Quem recarrega a página volta para a mesma sala, inclusive o anfitrião.
- Celular sem sinal por 12 s fica apagado na lista e o jogo segue sem ele.
- O saguão mostra as vitórias de cada um.

## Batata-Bomba (2 ou mais)
- A bomba começa com alguém, com pavio secreto de 30 a 50 s, que encurta a cada rodada. O tique acelera.
- No saguão, o botão Ajustes deixa o anfitrião escolher o tempo da bomba (curto 15 a 25 s, normal 30 a 50 s, longo 50 a 80 s, enorme 80 a 120 s), o tamanho e os tipos de desafio, as vidas (1, 2, 3, 5 ou automático) e se os outros podem atrapalhar. A escolha fica guardada no celular do anfitrião.
- Para passar, vença um desafio: apertar 18 vezes, chacoalhar, repetir 6 cores, seguir 6 setas, 3 contas de somar ou tocar de 1 a 9. Esses são os tamanhos do ajuste Normal; há também Fácil e Difícil.
- Depois escolha para quem jogar. Não vale devolver a quem acabou de passar, se houver outra opção.
- Quem está sem a bomba pode atrapalhar uma vez por rodada, por 4 s: virar a tela, fumaça ou tremer. Eliminados também podem.
- Vidas no automático: 3 com até 3 pessoas, 2 com 4 a 6, 1 com 7 ou mais. Vence o último vivo.

## Panela de Pressão (2 ou mais)
- A panela de feijão vai explodir. Cada celular mostra só um pedaço da solução, e ninguém mostra a tela:
  - **Rolha na boca:** vê a receita, que são as figuras na ordem certa, e faz mímica sem falar.
  - **Abafador:** vê uma figura em cada válvula, adivinha a mímica e diz onde apertar.
  - **Venda:** vê as mesmas válvulas, todas iguais, e aperta onde mandarem.
- Os papéis giram a cada panela. Com 2 pessoas, uma faz mímica e a outra vê as figuras e aperta. Com 4, duas dividem a mímica. Com 5, duas também dividem as válvulas.
- Com 6 ou mais, equipes de 3 ou 4 correm cada uma com a sua panela. Vence quem fizer 5 primeiro, e todos da equipe ganham a vitória no saguão. Se a panela explodir, a equipe repete a mesma.
- Com até 5, todos jogam juntos e têm 3 panelas: cada explosão gasta uma. Guarda o recorde de panelas salvas.
- Dificuldade: treino com 4 válvulas e 2 figuras; panelas 1 e 2 com 6 válvulas; da 3 em diante, 9. A receita vai de 2 a 5 figuras. Da 4 em diante há trios parecidos (galinha, pato e passarinho); da 5 em diante as figuras trocam de lugar a cada acerto.
- A pressão sobe com o tempo, e cada erro soma 12%. O ajuste Folgado, que é o padrão, dá 30 s por figura e não desce de 16 s; Normal vai de 22 a 11 s e Corrido de 15 a 8 s.
- Antes de começar, uma tela explica o jogo e espera todos tocarem em Entendi. Depois vem um treino em que a pressão não sobe; em equipes, quem termina espera as outras. O anfitrião pode desligar o treino em Ajustes.
- Se alguém cair, a panela recomeça com os papéis refeitos, sem castigo. Quem volta entra na próxima. Com uma pessoa só, o jogo espera.
- O telão mostra a pressão e os papéis, nunca a receita.

## Corrida Maluca (1 ou mais)
- Kart em 3 faixas, visão por trás, cerca de 1 minuto. Toque à esquerda ou à direita para mudar de faixa.
- Todos correm na mesma pista gerada por semente. Obstáculos: feno, lama e galinha. Há placas de turbo e caixas.
- Itens: foguete, ovo (suja a tela de quem está logo à frente), raio (freia os outros) e escudo.
- A selfie aparece no piloto. Quem está atrás ganha uma ajuda leve de velocidade.
- Cada celular envia a posição com a hora da corrida e a velocidade. Quem recebe calcula onde o carro está agora e corrige o erro aos poucos: carro nunca anda para trás.
- Termina quando todos chegam ou 25 s depois do primeiro.

## Visual
Tudo se passa em um galpão de madeira: piso e paredes de tábua, fardos, caixotes de laranja, bandeirinhas e lampiões. Títulos em placas penduradas por corda, textos e botões em papel, com sombra dura. Botão vermelho é a ação principal, amarelo a segunda, papel o resto. No saguão, os três jogos são cartazes presos em um trilho (vermelho na batata, azul-noite na panela, verde na corrida): toca-se no cartaz para escolher e em Jogar para começar. O nome de cada pessoa acompanha o seu boneco. Títulos em Lilita One, textos em Nunito. Cenas em 3D simples no estilo Overcooked: bonecos cabeçudos com braços, brinquedos e câmera de cima. `libs/mini3d.js` desenha, `libs/bonecos.js` monta as cenas e `libs/modelos.js` traz as peças. Toda peça encosta em outra: nada flutua solto. Sem 3D no aparelho, valem os desenhos em SVG e canvas. Efeitos e vibração são gerados no aparelho. A trilha são gravações livres de Kevin MacLeod (pasta `musica/`, créditos no README e na tela inicial), tocadas por `libs/musica.js`, uma por jogo; toca só no telão ou, sem telão, no anfitrião, e cada pessoa pode ligar ou desligar no botão de nota musical.

## Pronto quando
1. Os testes de `testes/` passam sem erro.
2. Dois celulares reais, um Android e um iPhone, terminam os três jogos por 4G.
3. O site abre pelo GitHub Pages e o QR code leva direto para a sala.

## Primeira tarefa
Leia o código, rode os testes, confira os itens acima e liste o que falta. Corrija primeiro o que impediria a família de jogar hoje; só depois proponha melhorias.
