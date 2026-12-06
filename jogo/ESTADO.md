# Sono Profundo: estado técnico (06/12/2026)

- **Jogo publicado:** https://claude.ai/artifact/XJWe6qxxs6ivpJtXqwSmBe
  - Slug: `f56411ea-7d65-4b11-941c-8d0fc5a6f7e1`
  - Versão: `1796579631-641e`
- **Espelho no GitHub:** `joaofmn8805-ads/demo`, pasta `jogo/`, commit `901dbe1`.
- **Tecnologia:** three.js r128, sem build. Tudo é JS puro carregado por `<script>` no `index.html`.

## Estrutura de arquivos

| Arquivo | Papel |
|---|---|
| `index.html` (~320 KB) | O jogo inteiro: cenário, estado, UI, câmera em 1ª/3ª pessoa, celular, missões, criador de personagem, sonho, salvamento |
| `humano.js` | Malha base MakeHuman com morphs esparsos, esqueleto e `reshape()`. `morphPositions(c)` limita os sliders (±0,45) e chama `noNipples(P)`. Exporta `HUM.SLIDERS`, `HUM.MALE_FACE`, `HUM.defaultChar`, `HUM._D()` |
| `humano.json` + `humano-bin.txt` (base64; `humano.bin` é a mesma coisa em binário) | Dados da malha, alvos de morph, pesos dos ossos e UVs |
| `humano-pele.js` | Material de pele: textura assada, sardas, maquiagem, cílios |
| `humano-roupa.js` | Roupas, cabelo e barba (detalhes abaixo) |
| `humano-anim.js` + `anim.json`/`anim-bin.txt` | `Animator` com mocap CMU redirecionado. API: `play`, `addWorld(bone,axis,ang)`, `ik(side,T,Q,w,pole)`, `fk`, `tameArms` |
| `radio.js` | `window.RADIO`: um `<audio>` passando por filtro de AM (highpass 160 Hz, lowpass 4,2 kHz, abafado), mais chiado em loop. Estação "ao vivo" calculada por `Date.now()` |
| `musica/*.mp3` (19 arquivos, ~23 MB) | Gravações reais em domínio público no Brasil (até 1955): Paulo Tapajós, Noel Rosa, Nazareth/Zequinha de Abreu |
| `tex/` | `block.jpg`, `olho.jpg`, `pele_mascaras.png` |
| `tools/` (só local, não publicado) | Testes headless: `gm.sh` (com `multi.js`, que oferece `snap()`), `shot.js`, scripts de build do humano e de animação |

### `humano-roupa.js` em detalhe

- `shell()` cria uma "casca" de roupa a partir da malha do corpo. Opções:
  - `smooth`, `minK`, `maxDrift`, `edgeSmooth`, `close`
  - Furinhos internos da malha não contam como borda.
- `seamNormals()`: normais iguais nos dois lados das costuras de UV, mais 3 passos de suavização das normais.
- `ribFromEdges()`: cordão de malha na gola e nas barras. Só para bordas com perímetro acima de 0,25.
- `bakeCloth()`: textura de tecido gerada na GPU.
- `HUM.dress`: veste o personagem e esconde a pele coberta.
- `HUM.reshapeExtras`: ajusta a roupa quando o corpo muda, suavizando o deslocamento.
- `HUM.recolorClothes`: troca as cores das roupas.

## Mecânicas implementadas

- **Abertura e sonho:** o sonho abre o jogo e termina com o personagem acordando na cama e levantando enquanto as mensagens aparecem.
- **Apartamento:** cômodos `quarto`, `sala`, `corredor`, cozinha e banheiro, mais um quarto vizinho com puzzle.
  - Disjuntores em `S.bk`: geral, quartos, sala, geladeira, chuveiro.
  - Lanterna, portas e luzes.
- **Sobrevivência:** água, comida e energia. Morte por tempo limite de 6 min. Missões e atributos.
- **Sentar e deitar:** sofá, cama e cadeira (`SEAT`, com `SEAT.kind` = `'lie'`, …).
- **Primeira pessoa com corpo:**
  - A malha troca de índice a cada passada de render: `fpIdx`, `fpIdxLie` ou `fullIdx`. Tronco e quadril saem da vista (sem peito).
  - Um recorte esférico no shader (`FPU`) esconde o que fica perto da câmera e pinta a parte de dentro.
  - O braço real é guiado por IK até a mão-alvo `fpHand`.
  - Animações naturais de alcançar, pinçar e plugar (`fpPlay`/`fpTick`/`fpNext`): o personagem se aproxima andando, inclina o tronco (`LEAN`/`LEANT`) e orienta a palma.
- **Celular:**
  - Sai da mochila. Na pose `hold`, `holdTarget()` alinha a tela 3D com a interface HTML (`placePhoneUI`).
  - Carrega na tomada da parede leste (`OUTLET`), com cabo até a mesa.
  - 10 saves em `localStorage` (`SAVESKEY`), com opção de apagar.
- **Rádio** ao lado do sofá, ligado na tomada:
  - 4 estações: AM 640 Seresta, AM 980 Vila, AM 1150 Roda, AM 1270 Nacional do Bloco.
  - O volume cai com a distância e fica abafado em outro cômodo (`RADIO.place`).
  - Botões "Próxima" e de sintonia.
  - Tenta tocar de novo no próximo toque, por causa da regra de autoplay dos navegadores.
- **Criador de personagem** com espelho:
  - Abas Corpo, Rosto, Pele, Cabelo, Roupa e Você.
  - Bases masculina e feminina, botão Aleatório, rostos prontos.
  - Faixas limitadas: sliders ±0,45, altura de 1,55 a 1,92 m, músculo até 0,7, seios de 0,15 a 0,7. O slider de firmeza dos seios saiu.

## Estado e variáveis principais (`index.html`)

- **Estado do jogo:**
  ```js
  S = fresh() = {room, bk, x, z, rot, pitch, f:{}, items:{}, notes, mems, charge, plugged, clockMin, water, food, energy, fridgeWater, phase}
  ```
  - `S.phase`: `start` | `dream` | `transition` | `anim` | `play` | `dead` | `end`
  - `S.f.*` guarda flags (lamp, salaSwitch…). `S.items.*` guarda o inventário (celular…). `S.radio = {on, st}`.
- **Personagem:** `PERSON` (objeto do HUM), `ANIM` (Animator), `P` (raiz do jogador), `LB` (ossos por nome), `CH`/`CH.look` (aparência).
- **Primeira pessoa:** `fpA` (animação em curso), `fpHolding`, `fpHand`, `fpPhone`, `fpRig`, `POSE{hold,holdLow,…}`, `LEAN`/`LEANT`, `SHDROP=.24` (ombros baixados), `FPARM`/`FPTORSO`/`FPLIEX`.
- **Depuração:** `window.__dbg` (atalho `D` nos testes) expõe `S`, `scene`, `cam`, `P`, `LB`, `CH`, `goTo`, `startCreate`, `rebuildNow`, `phoneOpen`, `fpHand`, `clearMsg`.

## Bugs e pendências conhecidos

1. **Marquinha no peito da camiseta.** Aparece uma "ponta" de sombra dos dois lados, logo abaixo da axila.
   - Na renderização facetada (flat shading) a geometria aparece lisa. O efeito aparece com o sombreamento suave, mesmo depois de unificar e suavizar as normais.
   - Causa ainda não confirmada.
2. **Visual ainda "de jogo", longe do MetaHuman.** A malha base é grossa (MakeHuman proxy) e o cabelo é volumoso e pesado.
3. **Avanço da rádio "ao vivo"** (pular para o meio da faixa) não funcionou no servidor de teste. Deve funcionar em hospedagem real com suporte a Range; não confirmado.
4. **Nada foi testado em celular ou PC real**, só em navegador headless (Swiftshader). Fluidez e travadas não foram medidas.
5. **Teste do celular não reconferido.** Na última bateria a abertura do celular não apareceu dentro de 2,5 s. Esse código não mudou desde a última verificação, que tinha passado.

## Próximos 3 passos da fila

1. **Marquinha do peito:**
   - Subdividir a casca da camiseta (1 nível, loop simples) só na região do peito e das axilas, antes do `seamNormals`.
   - Ou excluir da máscara da manga os vértices laterais com peso de `LeftArm`/`RightArm` abaixo de 0,15.
   - Conferir com `tools/gm.sh` + `body.sh` no espelho.
2. **Testar em aparelho real:**
   - Abrir o link no celular e no PC.
   - Medir FPS com a rádio ligada (o `RADIO` não sintetiza nada; o custo é só o `<audio>` + 4 filtros).
   - Conferir que o celular abre reto e que o avanço "ao vivo" da rádio funciona.
3. **Realismo do personagem:**
   - Se o usuário exportar um MetaHuman (GLB/FBX), trocar a malha do `humano.js` por um carregador GLTF e redirecionar `humano-anim.js` para os ossos do MetaHuman.
   - Senão, melhorar a pele (roughness e normal map) e o cabelo (cards com alpha) dentro do pipeline atual.
