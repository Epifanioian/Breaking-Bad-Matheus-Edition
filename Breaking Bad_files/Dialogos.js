
var dialogoAtivo = false;
var indiceFala = 0;
var letraAtual = 0;
var temporizadorFala = null;
var falasWalter = [];

function prepararFalasWalter()
{
    if (contarEntregues() >= totalItens) {

        falasWalter = [
            "Excelente trabalho. Você recuperou todos os equipamentos.",
            "Agora podemos seguir para o laboratório.",
            "Vamos. Temos trabalho a fazer."
        ];

        return;
    }

    var nomesItens = itensFase1.map(function(item) {
        return item.nome;
    });

    falasWalter = [
        "Finalmente você chegou. Temos um problema.",

        "Preciso de " + totalItens +
        " equipamentos que ficaram espalhados pelo deserto.",

        "Você precisa encontrar: " +
        nomesItens.join(", ") + ".",

        "Procure por todo o deserto. Precisamos recuperar esses equipamentos.",

        "Quando encontrá-los, traga tudo de volta para a van.",

        "Só depois disso poderemos seguir para o laboratório.",

        "Agora vá. Não temos tempo a perder."
    ];
}

function criarInterfaceDialogo()
{
    if (document.getElementById("dialogoWalter")) {
        return;
    }

    var estilo = document.createElement("style");

    estilo.textContent = `

        #dialogoWalter {
            display: none;
            position: absolute;
            inset: 0;
            z-index: 100;
            background: rgba(0, 0, 0, 0.45);
            pointer-events: none;
        }

        #retratoWalter {
            position: absolute;
            right: 25px;
            bottom: 120px;
            width: 240px;
            height: 280px;
            object-fit: contain;
            image-rendering: pixelated;
        }

        #caixaDialogo {
            position: absolute;
            bottom: 22px;
            left: 25px;
            right: 25px;
            height: 145px;
            box-sizing: border-box;
            background: #fff4cf;
            border: 4px solid #493e2a;
            outline: 2px solid #e1d1a7;
            padding: 15px 22px;
            box-shadow: 5px 6px 0px rgba(0,0,0,0.65);
            font-family: "Courier New", monospace;
        }

        #nomeDialogo {
            color: #963d2c;
            font-size: 21px;
            font-weight: bold;
            margin-bottom: 10px;
        }

        #textoDialogo {
            color: #30291d;
            font-size: 18px;
            font-weight: bold;
            line-height: 1.5;
            min-height: 54px;
        }

        #continuarDialogo {
            position: absolute;
            bottom: 8px;
            right: 15px;
            font-size: 12px;
            font-weight: bold;
            color: #81714c;
            animation: piscarDialogo 1s infinite;
        }

        @keyframes piscarDialogo {

            0%, 100% {
                opacity: 1;
            }

            50% {
                opacity: 0.35;
            }
        }

    `;

    document.head.appendChild(estilo);

    var interfaceDialogo =
        document.createElement("div");

    interfaceDialogo.id = "dialogoWalter";

    interfaceDialogo.innerHTML = `

        <img
            id="retratoWalter"
            src="./walter2d.png"
            alt="Walter White"
        >

        <div id="caixaDialogo">

            <div id="nomeDialogo">
                Walter White:
            </div>

            <div id="textoDialogo"></div>

            <div id="continuarDialogo">
                ENTER ▶ Continuar
            </div>

        </div>

    `;

    document.getElementById("jogo").appendChild(
        interfaceDialogo
    );
}

function mostrarFalaWalter()
{
    clearInterval(temporizadorFala);

    var texto = document.getElementById(
        "textoDialogo"
    );

    var continuar = document.getElementById(
        "continuarDialogo"
    );

    texto.textContent = "";

    continuar.textContent = "ENTER ▶ Continuar";

    letraAtual = 0;

    var fala = Array.from(
        falasWalter[indiceFala]
    );

    temporizadorFala = setInterval(function() {

        letraAtual++;

        texto.textContent = fala.slice(
            0,
            letraAtual
        ).join("");

        if (letraAtual >= fala.length) {

            clearInterval(temporizadorFala);

            if (indiceFala === falasWalter.length - 1) {

                continuar.textContent =
                    "ENTER ▶ Encerrar";
            }
        }

    }, 30);
}

function abrirDialogoWalter()
{
    if (dialogoAtivo) return;

    criarInterfaceDialogo();

    prepararFalasWalter();

    dialogoAtivo = true;

    indiceFala = 0;

    teclas = {};

    teclaEAnterior = false;

    pausarTodosOsSons();

    esconderAviso();

    document.getElementById(
        "dialogoWalter"
    ).style.display = "block";

    mostrarFalaWalter();
}

function fecharDialogoWalter()
{
    clearInterval(temporizadorFala);

    dialogoAtivo = false;

    teclas = {};

    teclaEAnterior = false;

    document.getElementById(
        "dialogoWalter"
    ).style.display = "none";

    esconderAviso();
}

function avancarDialogoWalter()
{
    if (!dialogoAtivo) return;

    var fala = Array.from(
        falasWalter[indiceFala]
    );

    var texto = document.getElementById(
        "textoDialogo"
    );

    var continuar = document.getElementById(
        "continuarDialogo"
    );

    if (letraAtual < fala.length) {

        clearInterval(temporizadorFala);

        texto.textContent = fala.join("");

        letraAtual = fala.length;

        if (indiceFala === falasWalter.length - 1) {

            continuar.textContent =
                "ENTER ▶ Encerrar";
        }

        return;
    }

    indiceFala++;

    if (indiceFala >= falasWalter.length) {

        fecharDialogoWalter();

        return;
    }

    mostrarFalaWalter();
}

function pertoDeWalter()
{
    if (
        cenarioAtual !== 1 ||
        typeof modeloWalter === "undefined" ||
        !modeloWalter
    ) {

        return false;
    }

    var distancia = Math.hypot(

        campos[0] - pontoWalter.x,

        campos[2] - pontoWalter.z

    );

    return distancia <= 2.0;
}

var atualizarCameraAntesDialogo =
    atualizarCamera;

atualizarCamera = function(delta)
{
    if (dialogoAtivo) {

        var h = olhoH * Math.PI / 180;

        var v = olhoV * Math.PI / 180;

        return [

            campos[0] + Math.cos(v) * Math.cos(h),

            campos[1] + Math.sin(v),

            campos[2] + Math.cos(v) * Math.sin(h)

        ];
    }

    return atualizarCameraAntesDialogo(delta);
};

var atualizarInteracoesAntesDialogo =
    atualizarInteracoes;

atualizarInteracoes = function()
{
    if (dialogoAtivo) {

        esconderAviso();

        return;
    }

    atualizarInteracoesAntesDialogo();

    if (
        pertoDeWalter() &&
        contarNaMochila() === 0 &&
        !itemPertoParaColetar()
    ) {

        mostrarAviso(
            "#ffd966",
            "#c5ab62",
            "Pressione E para conversar com Walter."
        );
    }
};

window.addEventListener("keydown", function(e)
{
    if (dialogoAtivo) {

        e.preventDefault();

        e.stopImmediatePropagation();

        if (e.repeat) return;

        if (e.code === "Enter") {

            avancarDialogoWalter();

        } else if (e.code === "Escape") {

            fecharDialogoWalter();
        }

        return;
    }

    if (
        e.code === "KeyE" &&
        pertoDeWalter() &&
        contarNaMochila() === 0 &&
        !itemPertoParaColetar()
    ) {

        e.preventDefault();

        e.stopImmediatePropagation();

        if (!e.repeat) {

            abrirDialogoWalter();
        }
    }

}, true);
