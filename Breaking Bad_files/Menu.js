var menuAtivo = true;

function iniciarMenu()
{
    var parametros = new URLSearchParams(location.search);

    if (
        parametros.get("fase") === "2" ||
        parametros.get("fase") === "3"
    ) {
        menuAtivo = false;
        init();
        return;
    }

    var estilo = document.createElement("style");

    estilo.textContent = `

        #menuPrincipal {
            position: absolute;
            inset: 0;
            z-index: 5000;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            background: #10291c;
            color: white;
            font-family: Georgia, serif;
        }

        #telaInicialMenu {
            text-align: center;
        }

        #logoMenu {
            font-size: clamp(45px,7vw,90px);
            font-weight: bold;
            letter-spacing: -3px;
            line-height: 1.3;
            text-shadow: 3px 4px 8px #000;
        }

        #logoMenu img {
            width: 520px;
            max-width: 80vw;
            height: auto;
            display: block;
            margin: 0 auto;
        }

        #subtituloMenu {
            color: #d6bc76;
            font-size: 16px;
            font-weight: bold;
            letter-spacing: 4px;
            margin-top: 0;
            margin-bottom: 8px;
        }

        #botoesMenu {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 14px;
        }

        .botaoMenu {
            width: 280px;
            max-width: 80vw;
            padding: 15px;
            background: rgba(30,60,40,0.75);
            border: 1px solid #829976;
            color: white;
            font-family: Georgia, serif;
            font-size: 17px;
            font-weight: bold;
            letter-spacing: 3px;
            cursor: pointer;
            transition: 0.2s;
        }

        #painelMenu {
            display: none;
            text-align: center;
            padding: 25px;
        }

        #tituloPainelMenu {
            color: #d6bc76;
            font-size: 30px;
            letter-spacing: 4px;
        }

        #conteudoPainelMenu {
            font-size: 18px;
            line-height: 2;
            margin-bottom: 30px;
        }



    `;

    document.head.appendChild(estilo);

    var menu = document.createElement("div");

    menu.id = "menuPrincipal";

    menu.innerHTML = `

        <div id="telaInicialMenu">

        <div id="subtituloMenu">
            MATHEUS EDITION
        </div>

        <div id="logoMenu">
            <img src="./breakingbad_logo.png" alt="Breaking Bad">
        </div>

        <div id="botoesMenu">

            <button
                class="botaoMenu"
                onclick="iniciarJogoMenu()">
                JOGAR
            </button>

            <button
                class="botaoMenu"
                onclick="mostrarControlesMenu()">
                CONTROLES
            </button>

            <button
                class="botaoMenu"
                onclick="mostrarHistoriaMenu()">
                HISTÓRIA
            </button>

            <button
                class="botaoMenu"
                onclick="sairJogoMenu()">
                SAIR
            </button>

        </div>

        </div>

        <div id="painelMenu">

            <h2 id="tituloPainelMenu"></h2>

            <div id="conteudoPainelMenu"></div>

            <button
                class="botaoMenu"
                onclick="voltarMenu()">
                VOLTAR
            </button>

        </div>

    `;

    document.getElementById("jogo").appendChild(menu);
}

function iniciarJogoMenu()
{
    if (!menuAtivo) return;

    menuAtivo = false;

    teclas = {};

    document.getElementById(
        "menuPrincipal"
    ).style.display = "none";

    init();

    capturarMouse();
}

function mostrarPainelMenu(titulo,conteudo)
{
    document.getElementById(
        "telaInicialMenu"
    ).style.display = "none";

    document.getElementById(
        "painelMenu"
    ).style.display = "block";

    document.getElementById(
        "tituloPainelMenu"
    ).textContent = titulo;

    document.getElementById(
        "conteudoPainelMenu"
    ).innerHTML = conteudo;
}

function mostrarControlesMenu()
{
    mostrarPainelMenu(

        "CONTROLES",

        "W — Avançar<br>" +
        "S — Recuar<br>" +
        "A — Mover para a esquerda<br>" +
        "D — Mover para a direita<br>" +
        "MOUSE — Movimentar a câmera<br>" +
        "BOTÃO ESQUERDO DO MOUSE - Atirar<br>" +
        "E — Interagir<br>" +
        "ENTER — Avançar diálogos e cutscenes<br>" +
        "ESC — Fechar anotações e diálogos"
    );
}

function mostrarHistoriaMenu()
{
    mostrarPainelMenu(

        "HISTÓRIA",

        "Matheus se encontra com Walter White para passar por diversos desafios.<br>" +
        "Entre eles, encontrar objetos perdidos no deserto,<br>" +
        "reativar a energia de um laboratório a tempo e enfrentar os capangas de Saul.<br>" 
    );
}

function voltarMenu()
{
    document.getElementById(
        "painelMenu"
    ).style.display = "none";

    document.getElementById(
        "telaInicialMenu"
    ).style.display = "block";
}

function sairJogoMenu()
{
    var confirmar = confirm(
        "Deseja realmente sair do jogo?"
    );

    if (!confirmar) return;

    window.location.replace("about:blank");
}