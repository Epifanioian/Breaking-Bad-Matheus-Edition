var cutsceneAtiva = false;
var chaveCutsceneAtual = "1-2";
var musicaCutscene = null;

var dialogoFinalWalterIniciado = false;
var dialogoFinalWalterConcluido = false;

var transicaoVanAtiva = false;
var laboratorioCarregado = false;

var inicioTransicaoVan = 0;
var inicioClareamentoVan = 0;

var somIgnicaoVan = new Audio("./Sons/ignicaoVan.mp3");

somIgnicaoVan.volume = 1.0;
somIgnicaoVan.loop = false;
somIgnicaoVan.preload = "auto";

var dadosCutscenes = {

    "1-2": {

        imagem: "./cutscene12.png",

        musica:'./Sons/trilhaCutscene.wav',

        texto: "PRESSIONE ENTER PARA CONTINUAR ▶"
    },

    "2-3": {

        imagem: "./cutscene23.png",

        musica:'./Sons/trilhaCutscene23.wav',

        texto: "PRESSIONE ENTER PARA IR AO RESTAURANTE ▶"
    }
};

function criarTelaPretaVan()
{
    var tela = document.getElementById("telaPretaVan");

    if (tela) return tela;

    tela = document.createElement("div");

    tela.id = "telaPretaVan";

    tela.style.cssText = `

        position: absolute;
        inset: 0;
        background: black;
        z-index: 2000;
        display: none;
        opacity: 1;
        transition: opacity 0.5s ease;

    `;

    document.getElementById("jogo").appendChild(tela);

    return tela;
}

function iniciarTransicaoVan()
{
    if (transicaoVanAtiva) return;

    transicaoVanAtiva = true;

    laboratorioCarregado = false;

    inicioTransicaoVan = performance.now();

    teclas = {};

    teclaEAnterior = false;

    pausarTodosOsSons();

    esconderAviso();

    var tela = criarTelaPretaVan();

    tela.style.display = "block";

    tela.style.opacity = "1";

    somIgnicaoVan.currentTime = 0;

    somIgnicaoVan.play().catch(function(erro) {

        console.warn("Erro no áudio de ignição:", erro);

    });
}

function criarInterfaceCutscene()
{
    if (document.getElementById("cutscene")) return;

    var estilo = document.createElement("style");

    estilo.textContent = `

        #cutscene {
            display: none;
            position: absolute;
            inset: 0;
            z-index: 1000;
            background: #000;
            align-items: center;
            justify-content: center;
            flex-direction: column;
        }

        #imagemCutscene {
            width: 100%;
            height: 85%;
            object-fit: contain;
        }

        #continuarCutscene {
            position: absolute;
            bottom: 25px;
            color: #fff;
            font-family: 'Courier New', monospace;
            font-size: 16px;
            font-weight: bold;
            letter-spacing: 2px;
            text-align: center;
            animation: piscarCutscene 1.2s infinite;
        }

        @keyframes piscarCutscene {

            0%,100% {
                opacity: 1;
            }

            50% {
                opacity: 0.35;
            }
        }

        @keyframes entradaCutscene {

            from {
                opacity: 0;
            }

            to {
                opacity: 1;
            }
        }

    `;

    document.head.appendChild(estilo);

    var painel = document.createElement("div");

    painel.id = "cutscene";

    painel.innerHTML = `

        <img
            id="imagemCutscene"
            alt="Transição de fase"
        >

        <div id="continuarCutscene"></div>

    `;

    document.getElementById("jogo").appendChild(painel);

    painel.addEventListener("click", function() {

        if (
            cutsceneAtiva &&
            musicaCutscene &&
            musicaCutscene.paused
        ) {

            tocarMusicaDaCutscene();
        }
    });
}

function tocarMusicaDaCutscene()
{
    if (!musicaCutscene) return;

    musicaCutscene.play().catch(function(erro) {

        console.warn("Áudio da cutscene:", erro);

    });
}

function abrirCutscene(chave)
{
    if (cutsceneAtiva || transicaoVanAtiva) return;

    chaveCutsceneAtual = chave || chaveCutsceneAtual;

    criarInterfaceCutscene();

    var dados = dadosCutscenes[chaveCutsceneAtual];

    var painel = document.getElementById("cutscene");

    var imagem = document.getElementById("imagemCutscene");

    imagem.src = dados.imagem;

    document.getElementById(
        "continuarCutscene"
    ).textContent = dados.texto;

    cutsceneAtiva = true;

    teclas = {};

    teclaEAnterior = false;

    pausarTodosOsSons();

    esconderAviso();

    painel.style.display = "flex";

    painel.style.animation =
        "entradaCutscene 0.8s ease";

    if (musicaCutscene) {

        musicaCutscene.pause();
    }

    musicaCutscene = new Audio(dados.musica);

    musicaCutscene.loop = true;

    musicaCutscene.volume = 0.35;

    tocarMusicaDaCutscene();
}

function fecharCutscene()
{
    if (!cutsceneAtiva) return;

    var eraPrimeiraCutscene =
        chaveCutsceneAtual === "1-2";

    if (musicaCutscene) {

        musicaCutscene.pause();

        musicaCutscene.currentTime = 0;

        musicaCutscene = null;
    }

    cutsceneAtiva = false;

    teclas = {};

    teclaEAnterior = false;

    tempoAnterior = 0;

    if (eraPrimeiraCutscene) {

        iniciarTransicaoVan();
    }

    document.getElementById(
        "cutscene"
    ).style.display = "none";
}

window.addEventListener("keydown", function(e)
{
    if (
        e.code === "F11" ||
        e.code === "F12"
    ) return;

    if (transicaoVanAtiva) {

        e.preventDefault();

        e.stopImmediatePropagation();

        return;
    }

    if (!cutsceneAtiva) return;

    e.preventDefault();

    e.stopImmediatePropagation();

    if (
        e.code === "Enter" &&
        !e.repeat
    ) {

        fecharCutscene();

    } else if (
        musicaCutscene &&
        musicaCutscene.paused
    ) {

        tocarMusicaDaCutscene();
    }

}, true);

var abrirDialogoAntesMissaoFinal =
    abrirDialogoWalter;

abrirDialogoWalter = function()
{
    if (
        dialogoAtivo ||
        cutsceneAtiva ||
        transicaoVanAtiva
    ) return;

    dialogoFinalWalterIniciado = false;

    abrirDialogoAntesMissaoFinal();

    if (
        dialogoAtivo &&
        cenarioAtual === 1 &&
        contarEntregues() >= totalItens
    ) {

        dialogoFinalWalterIniciado = true;
    }
};

var avancarDialogoAntesMissaoFinal =
    avancarDialogoWalter;

avancarDialogoWalter = function()
{
    var estavaAtivo = dialogoAtivo;

    avancarDialogoAntesMissaoFinal();

    if (
        estavaAtivo &&
        !dialogoAtivo &&
        dialogoFinalWalterIniciado &&
        !dialogoFinalWalterConcluido &&
        cenarioAtual === 1 &&
        contarEntregues() >= totalItens
    ) {

        dialogoFinalWalterConcluido = true;

        dialogoFinalWalterIniciado = false;

        abrirCutscene("1-2");
    }
};

var atualizarObjetivosAntesWalterFinal =
    atualizarObjetivos;

atualizarObjetivos = function()
{
    atualizarObjetivosAntesWalterFinal();

    if (
        cenarioAtual === 1 &&
        contarEntregues() >= totalItens &&
        !dialogoFinalWalterConcluido
    ) {

        var objetivo =
            document.getElementById("objetivo");

        objetivo.innerHTML =

            "FASE 1 — O DESERTO<br>" +

            "Itens encontrados: " +
            contarEncontrados() + "/" +
            totalItens + "<br>" +

            "Entregues na van: " +
            contarEntregues() + "/" +
            totalItens + "<br><br>" +

            "<span style='color:#ffd966'>" +

            "Objetivo final: converse com Walter White." +

            "</span>";

        objetivo.style.borderColor = "#ffd966";
    }
};

var verificarTrocaAntesVan =
    verificarTrocaDeCenario;

verificarTrocaDeCenario = function()
{
    if (cenarioAtual === 1) {

        if (estaNaPassagem()) {

            mostrarAviso(

                "#ffd966",

                "#ffd966",

                "Retorne à van.<br>" +

                "Conclua a missão e converse com Walter."
            );
        }

        return;
    }

    verificarTrocaAntesVan();
};

var configAntesTesteCutscene = configScene;

configScene = function()
{
    configAntesTesteCutscene();

    var parametros = new URLSearchParams(
        location.search
    );

    if (
        parametros.get("fase") === "3" &&
        parametros.get("cutscene") === "1"
    ) {

        abrirCutscene("2-3");
    }
};

var drawAntesCutscene = draw;

draw = function(tempoMs)
{
    if (transicaoVanAtiva) {

        teclas = {};

        teclaEAnterior = false;

        if (!laboratorioCarregado) {

            tempoAnterior = tempoMs;

            var tempoDecorrido =
                tempoMs - inicioTransicaoVan;

            var duracaoIgnicao =

                Number.isFinite(somIgnicaoVan.duration)

                ? Math.max(
                    2000,
                    somIgnicaoVan.duration * 1000 + 300
                )

                : 3800;

            if (tempoDecorrido < duracaoIgnicao) {

                requestAnimationFrame(draw);

                return;
            }

            entrarLaboratorio();

            laboratorioCarregado = true;

            inicioClareamentoVan = tempoMs;

            tempoAnterior = 0;

            somIgnicaoVan.pause();

            somIgnicaoVan.currentTime = 0;

            document.getElementById(
                "telaPretaVan"
            ).style.opacity = "0";
        }

        if (
            tempoMs - inicioClareamentoVan >= 500
        ) {

            document.getElementById(
                "telaPretaVan"
            ).style.display = "none";

            transicaoVanAtiva = false;

            teclas = {};

            teclaEAnterior = false;
        }

        drawAntesCutscene(tempoMs);

        return;
    }

    if (cutsceneAtiva) {

        tempoAnterior = tempoMs;

        requestAnimationFrame(draw);

        return;
    }

    var anterior = cenarioAtual;

    drawAntesCutscene(tempoMs);

    if (
        anterior === 2 &&
        cenarioAtual === 3
    ) {

        abrirCutscene("2-3");
    }
};