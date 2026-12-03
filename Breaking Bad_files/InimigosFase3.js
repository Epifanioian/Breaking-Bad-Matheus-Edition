
var inimigosFase3 = [];
var vidaJogador3 = 100;
var resultadoCombate3 = "";
var ultimoAtaqueJogador3 = 0;
var ultimoDanoJogador3 = 0;
var cuboPeleInimigo3 = null;

function criarInimigosFase3()
{
    vidaJogador3 = 100;
    resultadoCombate3 = "";
    ultimoAtaqueJogador3 = 0;
    ultimoDanoJogador3 = 0;

    inimigosFase3 = [
        {x:-15,z:-1,vida:100,rotacao:0,passo:0},
        {x:0,z:5,vida:100,rotacao:0,passo:0},
        {x:15,z:-1,vida:100,rotacao:0,passo:0}
    ];

    if (!cuboPeleInimigo3) {

        cuboPeleInimigo3 = criarBuffer(
            criarCuboCor([0.72,0.50,0.34])
        );
    }

    atualizarHUDCombate3();
}

function rotacaoXFase3(graus)
{
    var r = graus * Math.PI / 180;

    var c = Math.cos(r);
    var s = Math.sin(r);

    return math.matrix([
        [1,0,0,0],
        [0,c,-s,0],
        [0,s,c,0],
        [0,0,0,1]
    ]);
}

function desenharInimigoFase3(inimigo,cam,proj)
{
    if (inimigo.vida <= 0) return;

    var base = multMats([
        matTrans(inimigo.x,0.02,inimigo.z),
        matRotY(inimigo.rotacao)
    ]);

    function parte(buffer,x,y,z,sx,sy,sz)
    {
        desenharParte(
            buffer,cam,proj,base,
            x,y,z,sx,sy,sz,0
        );
    }

    parte(cuboPeleInimigo3,
        0,1.99,0,
        0.38,0.40,0.35);

    parte(cuboPreto,
        0,2.19,0,
        0.40,0.10,0.37);

    parte(cuboPreto,
        -0.10,2.02,0.18,
        0.07,0.05,0.02);

    parte(cuboPreto,
        0.10,2.02,0.18,
        0.07,0.05,0.02);

    parte(cuboCinzaEscuro,
        0,1.36,0,
        0.60,0.85,0.34);

    var movimento =
        Math.sin(inimigo.passo)*30;

    for (var lado of [-1,1]) {

        var braco = multMats([
            base,
            matTrans(lado*0.40,1.70,0),
            rotacaoXFase3(movimento*lado)
        ]);

        desenharParte(
            cuboCinzaEscuro,
            cam,proj,braco,
            0,-0.28,0,
            0.19,0.56,0.20,0
        );

        desenharParte(
            cuboPeleInimigo3,
            cam,proj,braco,
            0,-0.61,0,
            0.18,0.16,0.19,0
        );

        var perna = multMats([
            base,
            matTrans(lado*0.16,0.98,0),
            rotacaoXFase3(-movimento*lado)
        ]);

        desenharParte(
            cuboCinza,
            cam,proj,perna,
            0,-0.43,0,
            0.25,0.86,0.26,0
        );

        desenharParte(
            cuboPreto,
            cam,proj,perna,
            0,-0.91,0.07,
            0.28,0.14,0.38,0
        );
    }
}

function atualizarInimigosFase3(delta)
{
    if (
        !combateFase3Ativo ||
        resultadoCombate3 ||
        dialogoSaulAtivo
    ) return;

    var agora = performance.now();

    inimigosFase3.forEach(function(i) {

        if (
            i.vida <= 0 ||
            resultadoCombate3
        ) return;

        var dx = campos[0]-i.x;
        var dz = campos[2]-i.z;

        var distancia = Math.hypot(dx,dz);

        i.rotacao =
            Math.atan2(dx,dz)*180/Math.PI;

        if (distancia > 1.35) {

            var velocidade = 0.035*delta;

            var angulo = Math.atan2(dz,dx);

            var andou = false;

            for (var ajuste of [0,35,-35,70,-70,105,-105]) {

                var a =
                    angulo + ajuste*Math.PI/180;

                var nx =
                    i.x + Math.cos(a)*velocidade;

                var nz =
                    i.z + Math.sin(a)*velocidade;

                if (
                    !colisaoCenarioAntesInimigos3(nx,nz) &&
                    !inimigosFase3.some(function(outro) {

                        return outro !== i &&
                               outro.vida > 0 &&
                               Math.hypot(
                                   nx-outro.x,
                                   nz-outro.z
                               ) < 0.70;
                    })
                ) {

                    i.x = nx;
                    i.z = nz;
                    andou = true;
                    break;
                }
            }

            if (andou) {

                i.passo += 0.16*delta;

            } else {

                i.passo = 0;
            }

        } else {

            i.passo = 0;

            if (
                agora-ultimoDanoJogador3 >= 1000
            ) {

                ultimoDanoJogador3 = agora;

                vidaJogador3 = Math.max(
                    0,vidaJogador3-10
                );

                atualizarHUDCombate3();

                if (vidaJogador3 === 0) {

                    finalizarCombateFase3("derrota");
                }
            }
        }
    });
}

function atacarInimigoFase3()
{
    if (
        cenarioAtual !== 3 ||
        !combateFase3Ativo ||
        dialogoSaulAtivo ||
        resultadoCombate3
    ) return;

    var agora = performance.now();

    if (
        agora-ultimoAtaqueJogador3 < 450
    ) return;

    ultimoAtaqueJogador3 = agora;

    var h = olhoH*Math.PI/180;

    var alvo = null;
    var menorDistancia = 2.5;

    inimigosFase3.forEach(function(i) {

        if (i.vida <= 0) return;

        var dx = i.x-campos[0];
        var dz = i.z-campos[2];

        var distancia = Math.hypot(dx,dz);

        if (
            distancia <= 0.001 ||
            distancia >= menorDistancia
        ) return;

        var direcao =
            Math.cos(h)*dx/distancia +
            Math.sin(h)*dz/distancia;

        if (direcao < 0.75) return;

        for (
            var d=0.35;
            d<distancia-0.25;
            d+=0.35
        ) {

            if (colisaoCenarioAntesInimigos3(
                campos[0]+dx/distancia*d,
                campos[2]+dz/distancia*d
            )) return;
        }

        alvo = i;
        menorDistancia = distancia;
    });

    if (alvo) {

        alvo.vida = Math.max(
            0,alvo.vida-20
        );
    }

    atualizarHUDCombate3();

    if (inimigosFase3.every(function(i) {

        return i.vida <= 0;

    })) {

        finalizarCombateFase3("vitoria");
    }
}

function atualizarHUDCombate3()
{
    var restantes =
        inimigosFase3.filter(function(i) {

            return i.vida > 0;

        }).length;

    var objetivo =
        document.getElementById("objetivo");

    objetivo.innerHTML =

        "FASE 3 — LOS POLLOS HERMANOS<br><br>" +

        "<span style='color:#ff6666'>" +
        "Sobreviva à emboscada." +
        "</span><br><br>" +

        "Vida: " + vidaJogador3 + "/100<br>" +

        "<div style='width:180px;height:12px;" +
        "background:#552222;margin:6px 0'>" +

        "<div style='height:100%;background:#44bb66;" +
        "width:" + vidaJogador3 + "%'></div></div>" +

        "Inimigos restantes: " + restantes + "/3<br>" +

        "Mouse esquerdo — Atirar";
}


function finalizarCombateFase3(resultado)
{
    resultadoCombate3 = resultado;

    combateFase3Ativo = false;

    teclas = {};

    pausarTodosOsSons();

    esconderAviso();

    var mira = document.getElementById("miraFase3");

    if (mira) {

        mira.style.display = "none";
    }

    var tela = document.getElementById("resultadoFase3");

    if (!tela) {

        tela = document.createElement("div");

        tela.id = "resultadoFase3";

        document.getElementById("jogo").appendChild(tela);
    }

    tela.style.cssText = `
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        background-color: black;
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
        display: block;
        z-index: 3000;
    `;

    tela.innerHTML = "";

    if (resultado === "vitoria") {

        tela.style.backgroundImage =
            'url("./vitoriaFase3.png")';

    } else {

        tela.style.backgroundImage =
            'url("./derrotaFase3.png")';
    }
}


window.addEventListener("keydown",function(e)
{
    if (cenarioAtual !== 3) return;

    if (
        resultadoCombate3 &&
        e.code === "Enter" &&
        !e.repeat
    ) {

        e.preventDefault();
        e.stopImmediatePropagation();

        if (resultadoCombate3 === "vitoria") {

            location.href = "./index.html";

        } else {

            entrarFase3();
        }

        return;
    }

    if (
        e.code === "KeyF" &&
        !e.repeat &&
        combateFase3Ativo
    ) {

        e.preventDefault();

        atacarInimigoFase3();
    }

},true);

var colisaoCenarioAntesInimigos3 =
    colisaoFase3;

colisaoFase3 = function(x,z)
{
    if (colisaoCenarioAntesInimigos3(x,z)) {

        return true;
    }

    if (!combateFase3Ativo) return false;

    return inimigosFase3.some(function(i) {

        return i.vida > 0 &&
               Math.hypot(x-i.x,z-i.z) < 0.65;
    });
};

var iniciarAntesInimigos3 =
    iniciarCombateFase3;

iniciarCombateFase3 = function()
{
    iniciarAntesInimigos3();

    criarInimigosFase3();
};

var cameraAntesInimigos3 =
    atualizarCameraFase3;

atualizarCameraFase3 = function(delta)
{
    if (resultadoCombate3) {

        teclas = {};

        return alvoCameraMissaoLab();
    }

    var alvo = cameraAntesInimigos3(delta);

    atualizarInimigosFase3(delta);

    return alvo;
};

desenharMarcadoresFase3 = function(cam,proj,t)
{
    if (!combateFase3Ativo) return;

    inimigosFase3.forEach(function(i) {

        desenharInimigoFase3(i,cam,proj);
    });
};

var entrarAntesInimigos3 = entrarFase3;

entrarFase3 = function()
{
    inimigosFase3 = [];

    vidaJogador3 = 100;

    resultadoCombate3 = "";

    var tela =
        document.getElementById("resultadoFase3");

    if (tela) {

        tela.style.display = "none";
    }

    entrarAntesInimigos3();
};
