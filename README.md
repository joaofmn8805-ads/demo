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

## O que tem na demo

- O quarto do meio: o sonho, o escuro, a luminária, a mochila, o celular carregando, a janela, a comida, a estante, o diário, o calendário e a porta.
- A sala do apartamento: o espelho com a criação de personagem, o quadro de luz e os bilhetes antigos.
- O corredor do 5º andar: as portas dos outros apartamentos, a barricada e a vista da janela.

## Estrutura

```
index.html        página inicial (com o pedido de doação)
jogo/index.html   o jogo inteiro, num arquivo só (three.js r128)
jogo/tex/         imagem usada no sonho do início
jogo/personagem.js a personagem 3D (modelo do Mixamo embutido)
src/              as partes do código em separado, para consulta
```

O jogo roda a partir de `jogo/index.html`. Os arquivos em `src/` são as mesmas partes já incluídas nele, separadas por cena (quarto, sala, corredor, personagem, mãos e celular).

## Apoie

Se quiser ver o projeto continuar, há uma chave PIX na página inicial.
