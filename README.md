# Breaking Bad - Matheus Edition

## Apresentação
O trabalho consiste em jogo 3D feito com WebGL, por meio das linguagens JavaScript, HTML e CSS. O jogo explora diversos conceitos da Computação Gráfica 3D, como animações com transformações geométricas, modelo de reflexão de Phong, objetos com textura e com cor sólida, interação via teclado e mouse, uso de Math.js, objetos 3D carregados a partir de arquivos OBJ etc. Em síntese, o jogo foi projetado para aplicar os conceitos estudados na disciplina.

O jogo foi inspirado na famosa série **Breaking Bad (2008)** e conta com vários cenários marcantes da série, como o deserto, o laboratório e o restaurante do Gus. Além disso, há vários personagens, como Walter White, Gus e Saul.

## História
O protagonista chamado Matheus se encontra com Walter White e eles fazem diversas missões durante todo o jogo. Inicialmente, Walter pede para Matheus coletar os itens (máscara, frasco químico e traje de proteção) e colocá-los na van. Feito isso, White e o protagonista partem para o laboratório, onde se encontram com Gus que os avisa que precisamos sair de lá em 50 segundos, por meio do religamento da luz, feito com a resolução de um puzzle sobre a ordem correta de ativação de três máquinas. Ao conseguir fugir do laboratório, como fase final, Matheus se encontra com Saul e há um confronto em frente ao restaurante do Gus, onde o protagonista deve enfrentar vários inimigos.

## Recursos
- Cenários com vários detalhes que fazem referências à série;
- Easter eggs;
- Movimentação do personagem via teclado e movimentação da câmera via mouse;
- Menu com várias opções;
- Áudios para diversas situações, como andar e coletar itens;
- Fase de encontrar objetos encondidos;
- Fase que possui um puzzle inteligente que deve ser solucionado rapidamente;
- Fase que possui um confronto;
- Animação de objetos, por meio de transformações geométricas;
- Diálogos com vários personagens;
- Cutscenes;
- Telas de vitória e de derrota;
- Sistema de iluminação usando o modelo de Phong;
- Objetos 3D carregados a partir de arquivos OBJ;
- Colisões com muitos objetos;
- Movimentação de uma fonte de luz;
- Objetos com textura e com cor sólida;
- Movimentação da câmera com projeção perspectiva.

## Requisitos
Abaixo segue uma tabela que mostra os requisitos do trabalho e como eles foram cumpridos.

<div align="center">

|Requisito|Como foi cumprido|
|:---:|:---:|
|Movimentação de câmera com projeção perspectiva|Implementação de uma câmera em primeira pessoa, com movimentação pelas teclas WASD, rotação pelo mouse e projeção em perspectiva por meio de matrizes|
|Sistema de iluminação utilizando o modelo de reflexão de Phong|O modelo de reflexão de Phong foi utilizado, contendo as componentes ambiente, difusa e especular da iluminação|
|Movimentação de pelo menos uma fonte de luz|O alarme da luz se movimentando no teto do laboratório enquanto a energia não está restaurada é um exemplo de movimento de uma fonte de luz|
|Pelo menos um objeto animado por meio de transformações geométricas|O ventilador e as portas do elevador da fase 2 são exemplos de objetos animados por meio de transformações geométricas|
|Pelo menos um objeto com textura|Walter White, Saul, Gus e a bancada com uma pia no laboratório são exemplos de objetos com textura|
|Pelo menos um objeto com cor sólida|Pode-se citar as três máquinas da fase 2 como objetos com cor sólida|
|Tipo de câmera livre (primeira ou terceira pessoa), desde que haja movimentação pelo ambiente|O jogo foi feito em primeira pessoa e o protagonista consegue se movimentar, livremente, pelo ambiente|
|O jogo deve conter objetos 3D carregados a partir de arquivos OBJ|O jogo contém vários objetos 3D carregados a partir de arquivos OBJ, como o Walter White (tanto da fase 1, como da fase 2), a Van e o restaurante da fase 3|
|É obrigatória a implementação própria de um leitor de arquivos OBJ|Desenvolvimento de um leitor próprio no arquivo ModelosOBJ.js sem bibliotecas externas de carregamento de modelos|

</div>

**NÃO** foram utilizadas bibliotecas extras para além da captura de eventos de teclado e mouse.

## Menu
O menu contém os seguintes botões: Jogar, Controles, História e Sair. A logo do Breaking Bad foi feita por meio de uma imagem png. As cores escolhidas para o menu são inspiradas na série. Abaixo está uma figura mostrando o menu e um outra figura mostrando um fragmento de um código mostrando como os botões são associados às funcionalidades.

<p align="center">
    <img src="https://github.com/user-attachments/assets/51161d61-79a2-41f4-b2f6-86223ce7aae3" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/e94e58a0-5f0a-4872-8f3a-76465b845d27" width="700" />
</p>


## Controles
Abaixo segue uma tabela com os controles.

<div align="center">

|Controle|Ação|
|:---:|:---:|
|<kbd>W</kbd>|Andar para frente|
|<kbd>A</kbd>|Andar para esquerda|
|<kbd>S</kbd>|Andar para trás|
|<kbd>D</kbd>|Andar para direita|
|<kbd>E</kbd>|Interagir|
|<kbd>MOUSE</kbd>|Movimentar a cabeça|
|<kbd>ENTER</kbd>|Avançar diálogos e cutscenes|
|<kbd>ESC</kbd>|Fechar anotações e diálogos|
|<kbd>BOTÃO ESQUERDO DO MOUSE</kbd>|Atirar|

</div>

## Fase 1
Na Fase 1, o protagonista, inicialmente, fala com Walter White que pede para que ele colete alguns itens perdidos no deserto. Após Matheus coletar a máscara, o traje de proteção e o frasco de laboratório e depositá-los, Walter fala para o protagonista que eles devem ir para o laboratório. Abaixo há figuras que mostram a Van, o Walter e a máscara, como também há figuras que mostram o código responsável pelo desenho do cenário e pela mecânica de coleta de itens.

<p align="center">
    <img src="https://github.com/user-attachments/assets/1534ec53-03c9-4e99-a7f2-c709c7129579" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/2b837191-8a03-4dc9-ae36-81a73aff8d5d" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/c348c0c1-923e-447d-93d2-f1d702dacadc" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/7cab1799-2d62-46d8-b4e8-9a4b97df516d" width="700" />
</p>


## Fase 2
Na Fase 2, o protagonista começa falando com Walter que explica que Gus quer falar com ele, mas antes o protagonista deve ler alguns documentos na mesa. Após ler os documentos, Matheus fala com Gus e descobre que tem 50 segundos para reativar a energia do laboratório e escapar dele, a partir de um elevador. Para reativar a energia, o protagonista deve acionar as máquinas do laboratório na ordem correta, porém, para qual é a ordem, ele deve decifrar um quiz apresentado nos dois documentos, que está relacionado à ordem dos episódios da série. Abaixo há figuras mostrando o Walter, o Gus, a mesa com os documentos, o balde e o cartão postal, os elementos do laboratório e a máquina de refrigeração. Além disso, há fotos mostrando os códigos da movimentação da fonte luminosa e da mecânica de ativar e de contabilizar as máquinas do laboratório.

<p align="center">
    <img src="https://github.com/user-attachments/assets/adcee455-b32f-4bb1-b293-d4dffd24a25b" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/65d5d97e-a6ec-42e7-8166-57bed71d2033" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/309154f8-55e0-477e-a530-9f15530621e0" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/69f727a0-584f-4f26-aaff-21a2ac3d84a6" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/e50755e1-4ccd-4c7b-b0a1-4b4262c5d2fc" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/2fd0b434-9606-4bab-a14d-d3d4d7da0f0e" width="700" />
</p>

## Fase 3
Na Fase 3, o protagonista deve falar com Saul que o avisa que os capangas do Gus estão atrás dele, uma vez que Gus está com raiva de Matheus, pois ele ajuda o Walter na sua dominância de território. Dessa forma, o protagonista deve se defender para sobreviver aos ataques dos capangas. Abaixo há figuras que mostram Saul, o restaurante do Gus, o carro do Saul e os capangas do Gus. Além disso, há fotos dos códigos que mostram a dinâmica do recuo da arma e a mecânica do dano durante o combate.

<p align="center">
    <img src="https://github.com/user-attachments/assets/c56ac07e-d9ac-4241-8257-c54307014c49" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/a2a6551d-7856-43f6-87f0-08cbb3d11abb" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/c65bcbaf-cbed-49d4-8209-3f2a0bd4cd10" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/a91886af-1223-4d50-9c1e-f2258d39dd08" width="700" />
</p>

<p align="center">
    <img src="https://github.com/user-attachments/assets/af8c5e3f-5ee8-4f0a-9b8f-b3d044c237a4" width="700" />
</p>



## Organização do Projeto

```text
TRABALHO 2 - COMPUTAÇÃO GRÁFICA/
│
├── Breaking Bad_files/
│   ├── ArmaFase3.js
│   ├── CameraMouse.js
│   ├── Cenario1.js
│   ├── Cenario2.js
│   ├── Cenario3.js
│   ├── Cutscenes.js
│   ├── Dialogos.js
│   ├── DialogosFase3.js
│   ├── DialogosLab.js
│   ├── InimigosFase3.js
│   ├── Menu.js
│   └── ModelosOBJ.js
│
├── modelos/
│   ├── banco_saul/
│   ├── bucket/
│   ├── carro_outro/
│   ├── carro_saul/
│   ├── cartao_saul/
│   ├── frasco/
│   ├── frascos/
│   ├── gus/
│   ├── mascara/
│   ├── mesa_lab/
│   ├── metilamina/
│   ├── poste/
│   ├── restaurante/
│   ├── saul/
│   ├── traje/
│   ├── van/
│   ├── walter/
│   └── walterLab/
│
├── Sons/
│   ├── andarAreia.mp3
│   ├── andarAsfalto.mp3
│   ├── andarLaboratorio.mp3
│   ├── avancarFala.wav
│   ├── coletarItem.mp3
│   ├── entregarItem.wav
│   ├── ignicaoVan.mp3
│   ├── somDisparo.mp3
│   ├── somMaquina.mp3
│   ├── trilhaCutscene.wav
│   └── trilhaCutscene23.wav
│
├── Texturas/
│   ├── areia.png
│   ├── ceu.png
│   ├── chaoArmazem.jpg
│   ├── chaoLaboratorio.jpg
│   └── paredeLaboratorio.jpg
│
├── breakingbad_logo.png
├── cutscene12.png
├── cutscene23.png
├── derrotaFase2.png
├── derrotaFase3.png
├── gus2d.png
├── saul2d.png
├── vitoriaFase3.png
├── walter2d.png
├── index.html
├── math.js
└── README.md

```
## Tutorial de Compilação e Execução
Abaixo segue o tutorial de compilação e execução.

1. Clone ou baixe o repositório do projeto pelo GitHub.
2. Certifique-se de que o Python 3 está instalado no computador.
3. Abra a pasta principal do projeto no VS Code.
4. No terminal, execute o comando `py -m http.server 8000`.
5. Acesse `http://localhost:8000/` pelo navegador para iniciar o jogo.

O projeto utiliza JavaScript e WebGL, portanto não necessita de compilação prévia.

## Link para os Slides
Abaixo segue o link para os slides. 

- https://drive.google.com/file/d/1iodxRHhzFwypP3JSimVDHf5QbGtQkLPW/view?usp=sharing

## Link para o Vídeo
Abaixo segue o link para o vídeo.

- https://drive.google.com/file/d/1pUxNqF8a4Kek4HtU7dW1aQMdL7NoMaRO/view?usp=sharing

## Voltar ao Início
<p align="center"><a href="#top">Voltar ao topo</a></p>
