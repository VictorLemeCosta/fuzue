# Prompt: Fuzuê

Crie e evolua o **Fuzuê**, um app web de jogos para a família jogar junto numa chácara, cada pessoa no seu celular (Android e iPhone), sem instalar nada. Este repositório já tem uma versão funcional em `index.html`: parta dela, não recomece do zero.

## Salas
- Tela inicial: nome (até 14 letras), selfie opcional, criar sala, entrar com código, usar como telão.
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

## Nave em Pane (2 ou mais, cooperativo)
- Antes de começar, uma tela ilustrada explica o jogo e espera todos tocarem em Entendi. Depois vem um treino em que a nave não perde casco. O anfitrião pode desligar isso em Ajustes.
- Cada celular começa com 2 controles de nomes engraçados (botão e chave liga/desliga), 3 nos níveis 2 e 3 (entra o nível de 1 a 4) e 4 do nível 4 em diante (3 se houver mais de 9 pessoas).
- Até o nível 2, a ordem diz a quem pedir. Do 3 em diante, é preciso gritar para todos. Se o controle for da própria pessoa, a ordem avisa.
- Cada um recebe uma ordem com tempo; em 85% dos casos o controle está no celular de outra pessoa, então é preciso gritar.
- Ordem cumprida avança o nível; ordem perdida danifica o casco. A cada nível, controles novos e menos tempo. O ajuste Folgado, que é o padrão, começa em 28 s e não desce de 13 s; Normal vai de 21 a 9 s e Corrido de 15 a 6 s.
- Asteroide, do nível 2 em diante: todos batem 12 vezes no botão, ou chacoalham, em 7 s.
- Acaba quando o casco zera. Guarda o recorde da tripulação.

## Corrida Maluca (1 ou mais)
- Kart em 3 faixas, visão por trás, cerca de 1 minuto. Toque à esquerda ou à direita para mudar de faixa.
- Todos correm na mesma pista gerada por semente. Obstáculos: feno, lama e galinha. Há placas de turbo e caixas.
- Itens: foguete, ovo (suja a tela de quem está logo à frente), raio (freia os outros) e escudo.
- A selfie aparece no piloto. Quem está atrás ganha uma ajuda leve de velocidade.
- Cada celular envia a posição com a hora da corrida e a velocidade. Quem recebe calcula onde o carro está agora e corrige o erro aos poucos: carro nunca anda para trás.
- Termina quando todos chegam ou 25 s depois do primeiro.

## Visual
Tudo se passa em um galpão de madeira: piso e paredes de tábua, fardos, caixotes de laranja, bandeirinhas e lampiões. Títulos em placas penduradas por corda, textos e botões em papel, com sombra dura. Botão vermelho é a ação principal, amarelo a segunda, papel o resto. No saguão, os três jogos são cartazes presos em um trilho (vermelho na batata, azul-noite na nave, verde na corrida): toca-se no cartaz para escolher e em Jogar para começar. O nome de cada pessoa acompanha o seu boneco. Títulos em Lilita One, textos em Nunito. Cenas em 3D simples no estilo Overcooked: bonecos cabeçudos com braços, brinquedos e câmera de cima. `libs/mini3d.js` desenha, `libs/bonecos.js` monta as cenas e `libs/modelos.js` traz as peças. Toda peça encosta em outra: nada flutua solto. Sem 3D no aparelho, valem os desenhos em SVG e canvas. Efeitos e vibração são gerados no aparelho. A trilha são gravações livres de Kevin MacLeod (pasta `musica/`, créditos no README e na tela inicial), tocadas por `libs/musica.js`, uma por jogo; toca só no telão ou, sem telão, no anfitrião, e cada pessoa pode ligar ou desligar no botão de nota musical.

## Pronto quando
1. Os testes de `testes/` passam sem erro.
2. Dois celulares reais, um Android e um iPhone, terminam os três jogos por 4G.
3. O site abre pelo GitHub Pages e o QR code leva direto para a sala.

## Primeira tarefa
Leia o código, rode os testes, confira os itens acima e liste o que falta. Corrija primeiro o que impediria a família de jogar hoje; só depois proponha melhorias.
