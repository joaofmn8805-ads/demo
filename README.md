# Sono Profundo · demo

Demo jogável de **Sono Profundo**, um jogo 3D de sobrevivência com câmeras fixas, ambientado num bloco de moradia estudantil. Você acorda no apartamento 507, Bloco E, e descobre que se passaram sete anos.

## Jogar

- **No navegador:** abra o site do GitHub Pages deste repositório e clique em **Jogar a demo**.
- **No seu computador:** baixe o repositório e rode um servidor simples na pasta:

  ```bash
  python3 -m http.server 8000
  ```

  Depois abra `http://localhost:8000` no navegador. (Abrir o `index.html` direto com dois cliques também funciona na maioria dos navegadores.)

É preciso internet na primeira vez, para carregar o three.js e as fontes.

## Controles

| | Computador | Celular |
|---|---|---|
| Andar | W A S D | analógico à esquerda |
| Correr | segure F | segure **Correr** |
| Olhar (1ª pessoa) | mouse (clique na tela) | arraste a tela |
| Usar | E | **Usar** |
| Celular | Tab | **Celular** |
| Mochila | I | **Mochila** |

## O que tem na demo

- Criação de personagem completa no espelho (corpo, rosto, olhos, boca, nariz, pele, cabelo, roupas), com reflexo de verdade.
- Movimentos de captura de movimento (mocap), primeira pessoa mostrando só as mãos.
- Energia, água e comida: sente no sofá, na cadeira ou deite na cama para descansar; beba água na geladeira e coma.
- Se uma barra zerar, você tem 6 minutos para se recuperar ou morre; dá para recomeçar ou voltar a um save.
- Celular com missões, itens e gravador com até 10 saves (que podem ser apagados).
- Atributos que mudam o jogo: resistência (sede e fome mais lentas), inteligência (ideias/insights mais rápidos), sorte (até 60% de chance de acertar um enigma de cara), força (arrombar portas), percepção, agilidade.
- Rádio antigo na sala, com estações (românticas, reggae, variedades, samba e choro, baião). A música é composta pelo próprio jogo, sem gravações de terceiros.
- O quarto do Rafa, ao lado do meu, com enigmas: a chave escondida e o cadeado da gaveta.
- O quarto, a sala e o corredor do 5º andar, e sonhos estranhos.

## Estrutura

```
index.html          página inicial (com o pedido de doação)
jogo/index.html     o jogo (three.js r128)
jogo/humano*.js     personagem 3D: malha, roupas, pele e animações
jogo/radio.js       rádio: música gerada na hora (Web Audio)
jogo/*-bin.txt      dados binários (malha e animações) em base64
jogo/tex/           texturas
src/                partes antigas do código, para consulta
```

## Apoie

Se quiser ver o projeto continuar, há uma chave PIX na página inicial.
