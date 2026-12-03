
var ultimoDisparoVisual3 = -1000;

var somDisparo3 = new Audio("./Sons/somDisparo.mp3");
somDisparo3.volume = 0.7;
somDisparo3.loop = false;
somDisparo3.preload = "auto";

function desenharArmaFase3(cam,proj)
{
    var tempo =
        performance.now() - ultimoDisparoVisual3;

    var recuo =
        Math.max(0,1-tempo/160)*0.08;

    var base = multMats([
        math.inv(cam),
        matTrans(0.24,-0.25,-0.75+recuo)
    ]);

    function parte(buffer,x,y,z,sx,sy,sz)
    {
        desenharParte(
            buffer,cam,proj,base,
            x,y,z,sx,sy,sz,0
        );
    }

    parte(
        cuboCinzaEscuro,
        0,0.05,-0.10,
        0.15,0.13,0.42
    );

    parte(
        cuboPreto,
        0,-0.025,-0.06,
        0.14,0.07,0.33
    );

    parte(
        cuboPreto,
        0,-0.14,0.07,
        0.12,0.23,0.13
    );

    parte(
        cuboPreto,
        0,0.13,-0.27,
        0.045,0.035,0.04
    );

    parte(
        cuboPreto,
        0,0.13,0.07,
        0.07,0.035,0.04
    );

    if (cuboPeleInimigo3) {

        parte(
            cuboPeleInimigo3,
            0.015,-0.15,0.12,
            0.14,0.13,0.12
        );
    }

    if (tempo < 65) {

        parte(
            cuboVermelho,
            0,0.05,-0.39,
            0.08,0.08,0.15
        );
    }
}

function atualizarMiraFase3()
{
    var mira = document.getElementById("miraFase3");

    if (!mira) {

        mira = document.createElement("div");

        mira.id = "miraFase3";

        mira.textContent = "+";

        mira.style.cssText =
            "position:absolute;" +
            "left:50%;top:50%;" +
            "transform:translate(-50%,-50%);" +
            "font-size:26px;" +
            "font-family:monospace;" +
            "color:white;" +
            "text-shadow:1px 1px 3px black;" +
            "pointer-events:none;" +
            "z-index:100;";

        document.getElementById("jogo")
            .appendChild(mira);
    }

    mira.style.display =

        cenarioAtual === 3 &&
        combateFase3Ativo &&
        !resultadoCombate3 &&
        !dialogoSaulAtivo

        ? "block" : "none";
}

atacarInimigoFase3 = function()
{
    if (
        cenarioAtual !== 3 ||
        !combateFase3Ativo ||
        dialogoSaulAtivo ||
        resultadoCombate3
    ) return;

    var agora = performance.now();

    if (agora-ultimoAtaqueJogador3 < 350) {

        return;
    }

    ultimoAtaqueJogador3 = agora;

    ultimoDisparoVisual3 = agora;

    somDisparo3.currentTime = 0;

    somDisparo3.play().catch(function(){});

    var h = olhoH*Math.PI/180;

    var v = olhoV*Math.PI/180;

    var dx = Math.cos(v)*Math.cos(h);

    var dy = Math.sin(v);

    var dz = Math.cos(v)*Math.sin(h);

    var alvo = null;

    for (var d=0.35; d<=18; d+=0.10) {

        var x = campos[0]+dx*d;

        var y = campos[1]+dy*d;

        var z = campos[2]+dz*d;

        if (colisaoCenarioAntesInimigos3(x,z)) {

            break;
        }

        alvo = inimigosFase3.find(function(i) {

            return i.vida > 0 &&

                Math.hypot(
                    x-i.x,z-i.z
                ) < 0.43 &&

                y > 0.02 &&

                y < 2.25;
        });

        if (alvo) break;
    }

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
};

document.addEventListener("mousedown",function(e)
{
    if (
        e.button !== 0 ||
        cenarioAtual !== 3 ||
        !combateFase3Ativo ||
        dialogoSaulAtivo ||
        resultadoCombate3
    ) return;

    if (
        document.pointerLockElement !==
        document.getElementById("glcanvas1")
    ) return;

    e.preventDefault();

    atacarInimigoFase3();
});

var desenharAntesArma3 =
    desenharMarcadoresFase3;

desenharMarcadoresFase3 = function(cam,proj,t)
{
    desenharAntesArma3(cam,proj,t);

    atualizarMiraFase3();

    if (
        combateFase3Ativo &&
        !dialogoSaulAtivo &&
        !resultadoCombate3
    ) {

        gl.clear(gl.DEPTH_BUFFER_BIT);

        desenharArmaFase3(cam,proj);
    }
};