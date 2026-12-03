
var dialogoSaulAtivo = false;
var dialogoSaulConcluido = false;
var combateFase3Ativo = false;
var indiceFalaSaul = 0;
var teclaESaul = false;

var falasSaulFase3 = [

    "Ah, finalmente! Você deve ser o novo parceiro do Walter. Espero que ele esteja pagando bem, porque você se meteu numa bela encrenca.",

    "O Gus não está nada satisfeito com essa disputa de território. Pelo visto, nosso amigo Walter ultrapassou alguns limites.",

    "Recebi informações de que ele enviou alguns homens para resolver o problema. E, adivinhe só... você também está na lista.",

    "Agora, se eu fosse você, me prepararia. Eu sou advogado, não guarda-costas. Boa sorte!"
];

function mostrarFalaSaulFase3()
{
    var retrato = document.getElementById(
        "retratoMissaoLab"
    );

    retrato.style.display = "";

    retrato.src = "./saul2d.png";

    document.getElementById(
        "nomeMissaoLab"
    ).textContent = "SAUL GOODMAN";

    document.getElementById(
        "falaMissaoLab"
    ).textContent = falasSaulFase3[indiceFalaSaul];

    document.getElementById(
        "dialogoMissaoLab"
    ).style.display = "flex";
}

function abrirDialogoSaulFase3()
{
    if (
        dialogoSaulAtivo ||
        dialogoSaulConcluido ||
        cenarioAtual !== 3
    ) return;

    criarDialogoMissaoLab();

    dialogoSaulAtivo = true;

    indiceFalaSaul = 0;

    teclas = {};

    pausarTodosOsSons();

    esconderAviso();

    mostrarFalaSaulFase3();

    somDialogoMissaoLab();
}

function avancarDialogoSaulFase3()
{
    if (!dialogoSaulAtivo) return;

    somDialogoMissaoLab();

    indiceFalaSaul++;

    if (
        indiceFalaSaul < falasSaulFase3.length
    ) {

        mostrarFalaSaulFase3();

        return;
    }

    fecharDialogoSaulFase3();
}

function fecharDialogoSaulFase3()
{
    document.getElementById(
        "dialogoMissaoLab"
    ).style.display = "none";

    dialogoSaulAtivo = false;

    dialogoSaulConcluido = true;

    teclas = {};

    iniciarCombateFase3();
}

function iniciarCombateFase3()
{
    combateFase3Ativo = true;

    atualizarObjetivoFase3();
}

window.addEventListener("keydown",function(e)
{
    if (
        cenarioAtual !== 3 ||
        !dialogoSaulAtivo
    ) return;

    if (
        e.code === "F11" ||
        e.code === "F12" ||
        e.code === "Escape"
    ) return;

    e.preventDefault();

    e.stopImmediatePropagation();

    if (
        e.code === "Enter" &&
        !e.repeat
    ) {

        avancarDialogoSaulFase3();
    }

},true);

var cameraAntesSaulFase3 =
    atualizarCameraFase3;

atualizarCameraFase3 = function(delta)
{
    if (dialogoSaulAtivo) {

        teclas = {};

        return alvoCameraMissaoLab();
    }

    var alvo = cameraAntesSaulFase3(delta);

    var acionouE =
        !!teclas.KeyE && !teclaESaul;

    teclaESaul = !!teclas.KeyE;

    var distanciaSaul = Math.hypot(

        campos[0] - pontoSaulFase3.x,

        campos[2] - pontoSaulFase3.z
    );

    if (
        modeloSaul3 &&
        distanciaSaul < 2.5 &&
        !dialogoSaulConcluido
    ) {

        mostrarAviso(
            "#ffd966",
            "#ffd966",
            "Pressione E para falar com Saul Goodman."
        );

        if (acionouE) {

            abrirDialogoSaulFase3();
        }

    } else {

        esconderAviso();
    }

    return alvo;
};

var objetivoAntesSaulFase3 =
    atualizarObjetivoFase3;

atualizarObjetivoFase3 = function()
{
    objetivoAntesSaulFase3();

    if (combateFase3Ativo) {

        document.getElementById(
            "objetivo"
        ).innerHTML =

            "FASE 3 — LOS POLLOS HERMANOS<br>" +

            "<span style='color:#ff5555'>" +

            "Sobreviva à emboscada." +

            "</span>";
    }
};

var entrarAntesSaulFase3 = entrarFase3;

entrarFase3 = function()
{
    dialogoSaulAtivo = false;

    dialogoSaulConcluido = false;

    combateFase3Ativo = false;

    indiceFalaSaul = 0;

    teclaESaul = false;

    var caixa = document.getElementById(
        "dialogoMissaoLab"
    );

    if (caixa) {

        caixa.style.display = "none";
    }

    entrarAntesSaulFase3();
};

var marcadoresAntesSaulFase3 =
    desenharMarcadoresFase3;

desenharMarcadoresFase3 = function(cam,proj,t)
{
    if (!combateFase3Ativo) return;

    marcadoresAntesSaulFase3(cam,proj,t);
};
