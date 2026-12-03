var fase3Ativa = false;
var limiteX3 = 26;
var limiteZ3 = 30;
var cenario3Buffer = null;

var pontoSaulFase3 = {
    x: 10.5,
    y: 0.02,
    z: 10.7,
    rotacao: 180
};

var pontoRestaurante3 = {
    x: 0,
    y: -0.993,
    z: 5.7,
    rotacao: 90
};

var pontoCarroSaul3 = {
    x: -8,
    y: 0.02,
    z: -1.2,
    rotacao: 90
};

var pontoCarroOutro3 = {
    x: 8,
    y: 0.02,
    z: -1.2,
    rotacao: 270
};

var pontoBancoSaul3 = {
    x: -16.5,
    y: 0.06,
    z: -15.5,
    rotacao: 180
};

var pontosPostes3 = [
    {x: -21, y: 0.13, z: -15.5, rotacao: 180},
    {x: 21, y: 0.13, z: -15.5, rotacao: 180}
];

var marcadoresInimigosFase3 = [
    {x: -15, z: -1},
    {x: 0, z: 5},
    {x: 15, z: -1}
];

var modeloSaul3 = null;
var modeloRestaurante3 = null;
var modeloCarroSaul3 = null;
var modeloCarroOutro3 = null;
var modeloBancoSaul3 = null;
var modeloPoste3 = null;

function caixaFase3(dados,x,y,z,sx,sy,sz,cor)
{
    var a = x-sx/2;
    var b = x+sx/2;

    var c = y-sy/2;
    var d = y+sy/2;

    var e = z-sz/2;
    var f = z+sz/2;

    quadradoCor(
        dados,
        [a,c,f],[b,c,f],
        [b,d,f],[a,d,f],
        cor
    );

    quadradoCor(
        dados,
        [b,c,e],[a,c,e],
        [a,d,e],[b,d,e],
        cor
    );

    quadradoCor(
        dados,
        [a,c,e],[a,c,f],
        [a,d,f],[a,d,e],
        cor
    );

    quadradoCor(
        dados,
        [b,c,f],[b,c,e],
        [b,d,e],[b,d,f],
        cor
    );

    quadradoCor(
        dados,
        [a,d,f],[b,d,f],
        [b,d,e],[a,d,e],
        cor
    );

    quadradoCor(
        dados,
        [a,c,e],[b,c,e],
        [b,c,f],[a,c,f],
        cor
    );
}

function configurarFase3()
{
    var dados = [];

    var areia = [0.66,0.48,0.29];
    var asfalto = [0.22,0.23,0.24];
    var concreto = [0.63,0.61,0.56];
    var branco = [0.93,0.91,0.81];
    var amarelo = [0.95,0.70,0.10];

    function b(x,y,z,sx,sy,sz,cor)
    {
        caixaFase3(
            dados,x,y,z,sx,sy,sz,cor
        );
    }

    b(0,-0.15,0,100,0.2,100,areia);

    b(0,-0.055,-19.8,80,0.1,7,asfalto);

    for (var x = -36; x <= 36; x += 6) {

        b(
            x,0.006,-19.8,
            3,0.012,0.16,
            amarelo
        );
    }

    b(0,0.006,-23.1,80,0.012,0.1,branco);

    b(0,0.006,-16.5,80,0.012,0.1,branco);

    b(-18,0.06,-15.5,8,0.12,1.6,concreto);

    b(18,0.06,-15.5,8,0.12,1.6,concreto);

    b(0,-0.055,-15.8,27.5,0.1,1.0,asfalto);

    cenario3Buffer = criarBuffer(dados);
}

function carregarObjetosFase3()
{
    var pasta = "modelos/";

    function carregar(nome,tamanho,receber)
    {
        carregarModeloOBJ(
            pasta + nome + "/" + nome + ".obj",
            tamanho
        )

        .then(function(m) {

            receber(m);

            console.log(nome + " carregado.");

        })

        .catch(function(e) {

            console.error("Erro em " + nome + ":",e);

        });
    }

    carregar("saul",2.3,function(m) {

        modeloSaul3 = m;
    });

    carregar("restaurante",42,function(m) {

        modeloRestaurante3 = m;
    });

    carregar("carro_saul",4.8,function(m) {

        modeloCarroSaul3 = m;
    });

    carregar("carro_outro",4.8,function(m) {

        modeloCarroOutro3 = m;
    });

    carregar("banco_saul",3.6,function(m) {

        modeloBancoSaul3 = m;
    });

    carregar("poste",6,function(m) {

        modeloPoste3 = m;
    });
}

function entrarFase3()
{
    cenarioAtual = 3;

    campos = [0,1.7,-26];

    olhoH = 90;

    olhoV = 0;

    teclas = {};

    teclaEAnterior = false;

    fase3Ativa = true;

    pausarTodosOsSons();

    esconderAviso();

    atualizarObjetivoFase3();
}

function atualizarObjetivoFase3()
{
    var objetivo = document.getElementById(
        "objetivo"
    );

    objetivo.innerHTML =

        "FASE 3 — LOS POLLOS HERMANOS<br>" +

        "Encontre Saul Goodman.";

    objetivo.style.borderColor = "#d7b15d";
}

function colisaoObjetoFase3(x,z,p,w,d)
{
    var r = p.rotacao * Math.PI / 180;

    var dx = x - p.x;
    var dz = z - p.z;

    var lx =
        Math.cos(r)*dx -
        Math.sin(r)*dz;

    var lz =
        Math.sin(r)*dx +
        Math.cos(r)*dz;

    return (
        Math.abs(lx) < w/2+0.25 &&
        Math.abs(lz) < d/2+0.25
    );
}

function colisaoFase3(x,z)
{
    if (
        Math.abs(x) > limiteX3 ||
        Math.abs(z) > limiteZ3
    ) {

        return true;
    }

    if (
        modeloRestaurante3 &&
        Math.abs(x) < 6.66 &&
        Math.abs(z-15.97) < 8.56
    ) {

        return true;
    }

    if (
        modeloSaul3 &&
        Math.hypot(
            x-pontoSaulFase3.x,
            z-pontoSaulFase3.z
        ) < 0.65
    ) {

        return true;
    }

    if (
        modeloCarroSaul3 &&
        colisaoObjetoFase3(
            x,z,pontoCarroSaul3,2.22,4.8
        )
    ) {

        return true;
    }

    if (
        modeloCarroOutro3 &&
        colisaoObjetoFase3(
            x,z,pontoCarroOutro3,2.06,4.8
        )
    ) {

        return true;
    }

    if (
        modeloBancoSaul3 &&
        colisaoObjetoFase3(
            x,z,pontoBancoSaul3,3.6,1.43
        )
    ) {

        return true;
    }

    if (
        modeloPoste3 &&
        pontosPostes3.some(function(p) {

            return Math.hypot(
                x-p.x,z-p.z
            ) < 0.65;

        })
    ) {

        return true;
    }

    return false;
}

function estaNoAsfaltoFase3(x,z)
{
    var estacionamento =
        Math.abs(x) <= 13.8 &&
        z >= -15.3 &&
        z <= 26.7;

    var estrada =
        Math.abs(x) <= 40 &&
        z >= -23.3 &&
        z <= -16.3;

    var calcada =
        Math.abs(x) >= 14 &&
        Math.abs(x) <= 22 &&
        z >= -16.3 &&
        z <= -14.7;

    var entrada =
        Math.abs(x) <= 13.75 &&
        z >= -16.3 &&
        z <= -15.3;

    return estacionamento ||
           estrada ||
           calcada ||
           entrada;
}
function atualizarCameraFase3(delta)
{
    olhoV = Math.max(
        -89,
        Math.min(89,olhoV)
    );

    var h = olhoH * Math.PI / 180;

    var v = olhoV * Math.PI / 180;

    var f =
        (teclas.KeyW ? 1 : 0) -
        (teclas.KeyS ? 1 : 0);

    var l =
        (teclas.KeyD ? 1 : 0) -
        (teclas.KeyA ? 1 : 0);

    var dx =
        Math.cos(h)*f -
        Math.sin(h)*l;

    var dz =
        Math.sin(h)*f +
        Math.cos(h)*l;

    var n = Math.hypot(dx,dz);

    var x0 = campos[0];

    var z0 = campos[2];

    if (n > 0) {

        var nx = x0+dx/n*0.085*delta;

        var nz = z0+dz/n*0.085*delta;

        if (!colisaoFase3(nx,z0)) {

            campos[0] = nx;
        }

        if (!colisaoFase3(campos[0],nz)) {

            campos[2] = nz;
        }
    }

    var andou =
    campos[0] !== x0 ||
    campos[2] !== z0;

    if (andou) {

        var somAtual = estaNoAsfaltoFase3(
        campos[0],
        campos[2]
    ) ? somPassoAsfalto : somPassoAreia;

    [somPassoAreia, somPassoLaboratorio, somPassoAsfalto].forEach(function(som) {

        if (som !== somAtual && !som.paused) {
            som.pause();
        }

    });

    if (somAtual.paused) {

        somAtual.play().catch(function() {}
        );

     }

    } else {

       pausarTodosOsSons();
    }

    if (
        modeloSaul3 &&
        Math.hypot(
            campos[0]-pontoSaulFase3.x,
            campos[2]-pontoSaulFase3.z
        ) < 2.5
    ) {

        mostrarAviso(
            "#ffd966",
            "#ffd966",
            "Saul Goodman."
        );

    } else {

        esconderAviso();
    }

    return [

        campos[0]+Math.cos(v)*Math.cos(h),

        campos[1]+Math.sin(v),

        campos[2]+Math.cos(v)*Math.sin(h)
    ];
}

function desenharRestauranteFase3(cam,proj)
{
    desenhar(
        cenario3Buffer,
        cam,
        proj,
        -1
    );

    function objeto(modelo,p)
    {
        if (modelo) {

            desenharModeloOBJ(
                modelo,
                cam,
                proj,
                p.x,
                p.y,
                p.z,
                p.rotacao
            );
        }
    }

    objeto(
        modeloRestaurante3,
        pontoRestaurante3
    );

    objeto(
        modeloSaul3,
        pontoSaulFase3
    );

    objeto(
        modeloCarroSaul3,
        pontoCarroSaul3
    );

    objeto(
        modeloCarroOutro3,
        pontoCarroOutro3
    );

    objeto(
        modeloBancoSaul3,
        pontoBancoSaul3
    );

    pontosPostes3.forEach(function(p) {

        objeto(modeloPoste3,p);
    });
}

function desenharMarcadoresFase3(cam,proj,t)
{
    var base = math.identity(4);

    marcadoresInimigosFase3.forEach(
        function(p) {

            desenharParte(
                cuboVermelho,
                cam,
                proj,
                base,
                p.x,
                0.11+Math.sin(t*3)*0.03,
                p.z,
                0.8,0.09,0.8,
                0
            );
        }
    );
}

function desenharCenaFase3(tempoMs)
{
    var delta = tempoAnterior === 0

        ? 1

        : Math.max(
            0,
            Math.min(
                (tempoMs-tempoAnterior)/16.667,
                3
            )
        );

    tempoAnterior = tempoMs;

    var alvo = atualizarCameraFase3(delta);

    var proj = createPerspective(
        60,
        gl.canvas.width/gl.canvas.height,
        0.1,
        500
    );

    var cam = createCamera(
        campos,
        alvo,
        [
            campos[0],
            campos[1]+1,
            campos[2]
        ]
    );

    var t = tempoMs/1000;

    gl.clearColor(
        0.79,0.57,0.38,1
    );

    gl.uniform3fv(
        gl.getUniformLocation(prog,"campos"),
        campos
    );

    gl.uniform1f(
        gl.getUniformLocation(prog,"desertMode"),
        0.75
    );

    gl.uniform3fv(
        gl.getUniformLocation(prog,"skyColor"),
        [0.79,0.57,0.38]
    );

    gl.uniform3fv(
        gl.getUniformLocation(prog,"lightColor"),
        [1,0.88,0.72]
    );

    gl.uniform3fv(
        gl.getUniformLocation(prog,"lightDirection"),
        [-0.4,-1,-0.3]
    );

    gl.uniform3fv(
        gl.getUniformLocation(prog,"lightpos"),
        [
            18*Math.cos(t*0.15),
            14,
            18*Math.sin(t*0.15)
        ]
    );

    gl.clear(
        gl.COLOR_BUFFER_BIT |
        gl.DEPTH_BUFFER_BIT
    );

    desenharRestauranteFase3(cam,proj);

    desenharMarcadoresFase3(
        cam,
        proj,
        t
    );

    requestAnimationFrame(draw);
}

var configSceneAntesFase3 = configScene;

configScene = function()
{
    configSceneAntesFase3();

    configurarFase3();

    carregarObjetosFase3();

    var parametros =
        new URLSearchParams(location.search);

    if (parametros.get("fase") === "3") {

        entrarFase3();
    }
};

var drawAntesFase3 = draw;

draw = function(tempoMs)
{
    if (cenarioAtual === 3) {

        if (!fase3Ativa) {

            entrarFase3();
        }

        desenharCenaFase3(tempoMs);

    } else {

        fase3Ativa = false;

        drawAntesFase3(tempoMs);
    }
};
