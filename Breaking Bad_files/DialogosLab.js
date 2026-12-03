var dialogoLabAtivo = false;
var falhouMissaoLab = false;
var etapaMissaoLab = "walter";
var limiteTempoMissaoLab = 50;
var prazoMissaoLab = 0;
var personagemDialogoLab = null;
var indiceFalaLab = 0;

var falasMissaoLab = {

    walter: {
        nome: "WALTER WHITE",
        imagem: "./walter2d.png",
        falas: [
            "Finalmente chegamos. Gus está esperando para falar com você.",

            "Mas, antes disso, examine os documentos sobre a mesa. Preste atenção aos detalhes. Depois, vá falar com ele."
        ]
    },

    gus: {
        nome: "GUSTAVO FRING",
        imagem: "./gus2d.png",
        falas: [
            "Escute com atenção. Temos apenas cinquenta segundos para restabelecer a energia e sair deste laboratório. Ative as máquinas na ordem correta. Não temos tempo a perder. Vá, agora."
        ]
    }
};

function criarDialogoMissaoLab()
{
    if (document.getElementById("dialogoMissaoLab")) return;

    var estilo = document.createElement("style");

    estilo.textContent = `

        #dialogoMissaoLab {
            position: absolute;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            width: min(920px, 92vw);
            display: none;
            align-items: center;
            gap: 20px;
            padding: 16px;
            box-sizing: border-box;
            background: rgba(0,0,0,.94);
            border: 2px solid #c5ab62;
            color: #fff;
            z-index: 150;
            font-family: 'Courier New', monospace;
        }

        #retratoMissaoLab {
            width: 130px;
            height: 155px;
            object-fit: contain;
            image-rendering: pixelated;
            flex-shrink: 0;
        }

        #nomeMissaoLab {
            color: #ffd966;
            font-weight: bold;
            font-size: 18px;
            margin-bottom: 12px;
        }

        #falaMissaoLab {
            font-size: 18px;
            line-height: 1.45;
        }

        #continuarMissaoLab {
            text-align: right;
            margin-top: 15px;
            color: #ffd966;
            font-size: 13px;
        }

        #falhaMissaoLab {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            background-color: black;
            background-image: url("./derrotaFase2.png");
            background-size: contain;
            background-position: center;
            background-repeat: no-repeat;
            display: none;
            z-index: 3000;
        }

    `;

    document.head.appendChild(estilo);

    var caixa = document.createElement("div");

    caixa.id = "dialogoMissaoLab";

    caixa.innerHTML = `

        <img id="retratoMissaoLab" alt="Personagem">

        <div style="flex:1;min-width:0">

            <div id="nomeMissaoLab"></div>

            <div id="falaMissaoLab"></div>

            <div id="continuarMissaoLab">
                ENTER para continuar ▶
            </div>

        </div>

    `;

    document.getElementById("jogo").appendChild(caixa);

   var falha = document.createElement("div");

   falha.id = "falhaMissaoLab";

   document.getElementById("jogo").appendChild(falha);
    }

function somDialogoMissaoLab()
{
    if (typeof tocarSomFala === "function") {

        tocarSomFala();
    }
}

function mostrarFalaMissaoLab()
{
    var dados = falasMissaoLab[personagemDialogoLab];

    document.getElementById(
        "retratoMissaoLab"
    ).src = dados.imagem;

    document.getElementById(
        "nomeMissaoLab"
    ).textContent = dados.nome;

    document.getElementById(
        "falaMissaoLab"
    ).textContent = dados.falas[indiceFalaLab];

    document.getElementById(
        "dialogoMissaoLab"
    ).style.display = "flex";
}

function abrirDialogoMissaoLab(personagem)
{
    if (
        dialogoLabAtivo ||
        falhouMissaoLab ||
        cenarioAtual !== 2
    ) return;

    if (
        personagem === "walter" &&
        etapaMissaoLab !== "walter"
    ) return;

    if (
        personagem === "gus" &&
        (
            etapaMissaoLab !== "gus" ||
            !papeisLab.every(function(p) {
                return p.lido;
            })
        )
    ) return;

    criarDialogoMissaoLab();

    personagemDialogoLab = personagem;

    indiceFalaLab = 0;

    dialogoLabAtivo = true;

    teclas = {};

    pausarTodosOsSons();

    esconderAviso();

    mostrarFalaMissaoLab();

    somDialogoMissaoLab();
}

function avancarDialogoMissaoLab()
{
    if (!dialogoLabAtivo) return;

    somDialogoMissaoLab();

    indiceFalaLab++;

    if (
        indiceFalaLab <
        falasMissaoLab[personagemDialogoLab].falas.length
    ) {

        mostrarFalaMissaoLab();

        return;
    }

    document.getElementById(
        "dialogoMissaoLab"
    ).style.display = "none";

    dialogoLabAtivo = false;

    teclas = {};

    teclaELab = false;

    teclaEAnterior = false;

    if (personagemDialogoLab === "walter") {

        etapaMissaoLab = "bilhetes";

    } else {

        etapaMissaoLab = "tempo";

        prazoMissaoLab =
            performance.now() +
            limiteTempoMissaoLab * 1000;
    }

    personagemDialogoLab = null;

    atualizarObjetivoLab();
}

function segundosMissaoLab()
{
    return Math.max(
        0,
        Math.ceil(
            (prazoMissaoLab - performance.now()) / 1000
        )
    );
}

function falharMissaoLab()
{
    if (falhouMissaoLab) return;

    falhouMissaoLab = true;

    etapaMissaoLab = "falha";

    dialogoLabAtivo = false;

    teclas = {};

    pausarTodosOsSons();

    fecharPapelLab();

    esconderAviso();

    criarDialogoMissaoLab();

    document.getElementById(
        "dialogoMissaoLab"
    ).style.display = "none";

    document.getElementById(
        "falhaMissaoLab"
    ).style.display = "flex";
}

window.addEventListener("keydown", function(e)
{
    if (
        cenarioAtual !== 2 ||
        (!dialogoLabAtivo && !falhouMissaoLab)
    ) return;

    if (
        e.code === "F11" ||
        e.code === "F12" ||
        e.code === "Escape"
    ) return;

    e.preventDefault();

    e.stopImmediatePropagation();

    if (
        e.code !== "Enter" ||
        e.repeat
    ) return;

    if (falhouMissaoLab) {

        entrarLaboratorio();

        tempoAnterior = 0;

    } else {

        avancarDialogoMissaoLab();
    }

}, true);

function distanciaPersonagemMissaoLab(ponto)
{
    if (!ponto) return Infinity;

    return Math.hypot(
        campos[0] - ponto.x,
        campos[2] - ponto.z
    );
}

var interagirAntesMissaoLab = interagirLab;

interagirLab = function()
{
    if (
        dialogoLabAtivo ||
        falhouMissaoLab ||
        papelAbertoLab
    ) return;

    if (
        etapaMissaoLab === "bilhetes" &&
        papeisLab.every(function(p) {
            return p.lido;
        })
    ) {

        etapaMissaoLab = "gus";
    }

    var acionou =
        !!teclas.KeyE && !teclaELab;

    var pertoWalter =
        typeof pontoWalterLab !== "undefined" &&
        distanciaPersonagemMissaoLab(pontoWalterLab) < 2.1;

    var distanciaGus =
        typeof pontoGus !== "undefined"
        ? distanciaPersonagemMissaoLab(pontoGus)
        : Infinity;

    var pertoGus = distanciaGus < 2.1;

    if (etapaMissaoLab === "walter") {

        teclaELab = !!teclas.KeyE;

        if (pertoWalter) {

            mostrarAviso(
                "#ffd966",
                "#ffd966",
                "Pressione E para falar com Walter White."
            );

            if (acionou) {

                abrirDialogoMissaoLab("walter");
            }

        } else {

            esconderAviso();
        }

        return;
    }

    if (
        etapaMissaoLab === "gus" &&
        pertoGus
    ) {

        teclaELab = !!teclas.KeyE;

        mostrarAviso(
            "#ffd966",
            "#ffd966",
            "Pressione E para falar com Gus."
        );

        if (acionou) {

            abrirDialogoMissaoLab("gus");
        }

        return;
    }

    if (
        etapaMissaoLab === "bilhetes" &&
        pertoGus &&
        !papeisLab.some(function(p) {

            return distanciaPersonagemMissaoLab(p) < 2.1;
        })
    ) {

        teclaELab = !!teclas.KeyE;

        mostrarAviso(
            "#ffd966",
            "#ffd966",
            "Leia os dois bilhetes antes de falar com Gus."
        );

        return;
    }

    interagirAntesMissaoLab();
};

var ativarAntesMissaoLab = ativarMaquinaLab;

ativarMaquinaLab = function(m)
{
    if (etapaMissaoLab !== "tempo") {

        mensagemLab =
            "Fale com Walter, leia os bilhetes e depois converse com Gus.";

        corMensagemLab = "#ffd966";

        fimMensagemLab =
            performance.now() + 2500;

        return;
    }

    if (
        performance.now() >= prazoMissaoLab
    ) {

        falharMissaoLab();

        return;
    }

    ativarAntesMissaoLab(m);
};

function alvoCameraMissaoLab()
{
    var h = olhoH * Math.PI / 180;

    var v = olhoV * Math.PI / 180;

    return [
        campos[0] + Math.cos(v) * Math.cos(h),
        campos[1] + Math.sin(v),
        campos[2] + Math.cos(v) * Math.sin(h)
    ];
}

var cameraAntesMissaoLab = atualizarCameraLab;

atualizarCameraLab = function(delta)
{
    if (
        etapaMissaoLab === "tempo" &&
        performance.now() >= prazoMissaoLab
    ) {

        falharMissaoLab();
    }

    if (
        dialogoLabAtivo ||
        falhouMissaoLab
    ) {

        teclas = {};

        return alvoCameraMissaoLab();
    }

    var alvo = cameraAntesMissaoLab(delta);

    if (cenarioAtual === 3) {

        etapaMissaoLab = "concluida";

        prazoMissaoLab = 0;
    }

    return alvo;
};

var objetivoAntesMissaoLab = atualizarObjetivoLab;

atualizarObjetivoLab = function()
{
    objetivoAntesMissaoLab();

    if (cenarioAtual !== 2) return;

    var objetivo = document.getElementById("objetivo");

    var texto = "";

    if (etapaMissaoLab === "walter") {

        texto = "Converse com Walter White.";
    }

    if (etapaMissaoLab === "bilhetes") {

        texto = "Leia os dois bilhetes da bancada.";
    }

    if (etapaMissaoLab === "gus") {

        texto = "Converse com Gustavo Fring.";
    }

    if (etapaMissaoLab === "tempo") {

        var segundos = segundosMissaoLab();

        var relogio =
            "00:" + String(segundos).padStart(2,"0");

        texto =
            "<span style='font-size:26px;font-weight:bold;color:" +

            (segundos <= 10 ? "#ff5555" : "#ffd966") +

            "'>" + relogio + "</span><br>" +

            (
                saidaLabLiberada
                ? "Corra para a saída!"
                : "Ative as máquinas e alcance a saída."
            );
    }

    if (etapaMissaoLab === "falha") {

        texto = "TEMPO ESGOTADO";
    }

    if (texto) {

        objetivo.innerHTML +=
            "<br><br><span style='color:#ffd966'>" +
            texto + "</span>";
    }
};

var entrarAntesMissaoLab = entrarLaboratorio;

entrarLaboratorio = function()
{
    etapaMissaoLab = "walter";

    prazoMissaoLab = 0;

    falhouMissaoLab = false;

    dialogoLabAtivo = false;

    personagemDialogoLab = null;

    indiceFalaLab = 0;

    var caixa = document.getElementById(
        "dialogoMissaoLab"
    );

    var falha = document.getElementById(
        "falhaMissaoLab"
    );

    if (caixa) {

        caixa.style.display = "none";
    }

    if (falha) {

        falha.style.display = "none";
    }

    entrarAntesMissaoLab();
};