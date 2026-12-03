var teximg = [];

var texSrc = [
    "./Texturas/areia.png",
    "./Texturas/ceu.png",
    "./Texturas/chaoLaboratorio.jpg",
    "./Texturas/paredeLaboratorio.jpg",
    "./Texturas/chaoArmazem.jpg"
];

var loadTexs = 0;
var gl;
var prog;
var cenarioAtual = 1;

var totalItens = 3;
var passagemLiberada = false;

var campos = [0.0, 1.7, 3.0];
var olhoH = -90.0;
var olhoV = -5.0;
var teclas = {};
var teclaEAnterior = false;

var somPassoAreia = new Audio("./Sons/andarAreia.mp3");
somPassoAreia.volume = 1.0;
somPassoAreia.loop = true;

var somPassoLaboratorio = new Audio("./Sons/andarLaboratorio.mp3");
somPassoLaboratorio.volume = 1.0;
somPassoLaboratorio.loop = true;

var somPassoAsfalto = new Audio("./Sons/andarAsfalto.mp3");
somPassoAsfalto.volume = 1.0;
somPassoAsfalto.loop = true;
somPassoAsfalto.preload = "auto";

var somColocarItem = new Audio("./Sons/entregarItem.wav");
somColocarItem.volume = 1.0;
somColocarItem.loop = false;

var somPegarItem = new Audio("./Sons/coletarItem.mp3?v=3");
somPegarItem.volume = 1.0;
somPegarItem.loop = false;
somPegarItem.preload = "auto";

var terreno;
var vegetacao;
var piso;
var paredes;

var cuboBranco;
var cuboAmarelo;
var cuboAzul;
var cuboAzulClaro;
var cuboCinza;
var cuboCinzaEscuro;
var cuboMarrom;
var cuboPreto;
var cuboVerde;
var cuboVermelho;
var cuboLaranja;

var texturas = [];
var semente = 1986;
var tempoAnterior = 0;

var pontoEntrega = {
    x: 0.0,
    z: 11.0,
    raio: 3.0
};

var itensFase1 = [
    {
        id: "traje",
        nome: "traje de proteção",
        tipo: "traje",
        x: -16.0,
        z: -6.0,
        raio: 2.2,
        coletado: false,
        entregue: false
    },
    {
        id: "frasco",
        nome: "frasco de laboratório",
        tipo: "frasco",
        x: 17.0,
        z: -15.0,
        raio: 2.0,
        coletado: false,
        entregue: false
    },
    {
        id: "mascara",
        nome: "máscara de proteção",
        tipo: "mascara",
        x: -9.0,
        z: -21.0,
        raio: 2.0,
        coletado: false,
        entregue: false
    }
];

function aleatorio()
{
    semente = (semente * 1664525 + 1013904223) >>> 0;
    return semente / 4294967296;
}

function intervalo(min, max)
{
    return min + aleatorio() * (max - min);
}

function getGL(canvas)
{
    var contexto = canvas.getContext("webgl");

    if (contexto) return contexto;

    contexto = canvas.getContext("experimental-webgl");

    if (contexto) return contexto;

    alert("Contexto WebGL inexistente!");

    return false;
}

function createShader(gl, shaderType, shaderSrc)
{
    var shader = gl.createShader(shaderType);

    gl.shaderSource(shader, shaderSrc);
    gl.compileShader(shader);

    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        return shader;
    }

    alert(gl.getShaderInfoLog(shader));

    gl.deleteShader(shader);

    return null;
}

function createProgram(gl, vtxShader, fragShader)
{
    var programa = gl.createProgram();

    gl.attachShader(programa, vtxShader);
    gl.attachShader(programa, fragShader);
    gl.linkProgram(programa);

    if (gl.getProgramParameter(programa, gl.LINK_STATUS)) {
        return programa;
    }

    alert(gl.getProgramInfoLog(programa));

    gl.deleteProgram(programa);

    return null;
}

function init()
{
    for (var i = 0; i < texSrc.length; i++) {

        teximg[i] = new Image();

        teximg[i].onload = function() {
            loadTexs++;
            loadTextures();
        };

        teximg[i].onerror = function() {
            console.error("Erro ao carregar:", this.src);
        };

        teximg[i].src = texSrc[i];
    }
}

function loadTextures()
{
    if (loadTexs === texSrc.length) {

        if (!initGL()) return;

        configScene();

        requestAnimationFrame(draw);
    }
}

function initGL()
{
    var canvas = document.getElementById("glcanvas1");

    gl = getGL(canvas);

    if (!gl) return false;

    var vtxShSrc =
        document.getElementById("vertex-shader").text;

    var fragShSrc =
        document.getElementById("frag-shader").text;

    var vtxShader = createShader(
        gl, gl.VERTEX_SHADER, vtxShSrc
    );

    var fragShader = createShader(
        gl, gl.FRAGMENT_SHADER, fragShSrc
    );

    if (!vtxShader || !fragShader) return false;

    prog = createProgram(gl, vtxShader, fragShader);

    if (!prog) return false;

    gl.useProgram(prog);

    gl.viewport(
        0, 0, gl.canvas.width, gl.canvas.height
    );

    gl.enable(gl.DEPTH_TEST);

    window.addEventListener("keydown", function(e) {

    if (e.code.startsWith("Arrow")) {
        e.preventDefault();
        teclas[e.code] = false;
        return;
    }

    teclas[e.code] = true;

    });

    window.addEventListener("keyup", function(e) {
        teclas[e.code] = false;
    });

    window.addEventListener("blur", function() {

        teclas = {};
        teclaEAnterior = false;
        pausarTodosOsSons();

    });

    return true;
}

function obterSomAtual()
{
    if (cenarioAtual === 1) {
        return somPassoAreia;
    }

    return somPassoLaboratorio;
}

function pausarTodosOsSons()
{
    [somPassoAreia, somPassoLaboratorio, somPassoAsfalto].forEach(function(som) {

        if (!som.paused) {
            som.pause();
        }

    });
}

function dist2D(x1, z1, x2, z2)
{
    return Math.hypot(x1 - x2, z1 - z2);
}

function contarEncontrados()
{
    var total = 0;

    for (var i = 0; i < itensFase1.length; i++) {
        if (itensFase1[i].coletado) total++;
    }

    return total;
}

function contarEntregues()
{
    var total = 0;

    for (var i = 0; i < itensFase1.length; i++) {
        if (itensFase1[i].entregue) total++;
    }

    return total;
}

function contarNaMochila()
{
    var total = 0;

    for (var i = 0; i < itensFase1.length; i++) {
        if (itensFase1[i].coletado && !itensFase1[i].entregue) total++;
    }

    return total;
}

function statusItem(item)
{
    if (item.entregue) return "entregue";
    if (item.coletado) return "coletado";
    return "pendente";
}

function itemPertoParaColetar()
{
    var itemMaisPerto = null;
    var menor = 9999;

    for (var i = 0; i < itensFase1.length; i++) {

        var item = itensFase1[i];

        if (item.coletado) continue;

        var d = dist2D(campos[0], campos[2], item.x, item.z);

        if (d <= item.raio && d < menor) {
            menor = d;
            itemMaisPerto = item;
        }
    }

    return itemMaisPerto;
}

function estaNaEntrega()
{
    return dist2D(
        campos[0], campos[2],
        pontoEntrega.x, pontoEntrega.z
    ) <= pontoEntrega.raio;
}

function estaNaPassagem()
{
    return (
        cenarioAtual === 1 &&
        campos[2] <= -25.0 &&
        Math.abs(campos[0]) <= 3.0
    );
}

function entregarItens()
{
    for (var i = 0; i < itensFase1.length; i++) {
        if (itensFase1[i].coletado && !itensFase1[i].entregue) {
            itensFase1[i].entregue = true;
        }
    }
}

function atualizarObjetivos()
{
    var objetivo = document.getElementById("objetivo");

    passagemLiberada = contarEntregues() >= totalItens;

    if (cenarioAtual === 1) {

        objetivo.innerHTML =
            "FASE 1 — O DESERTO<br>" +
            "Itens encontrados: " + contarEncontrados() + "/" + totalItens + "<br>" +
            "Entregues na van: " + contarEntregues() + "/" + totalItens + "<br>" +
            "Traje: " + statusItem(itensFase1[0]) + "<br>" +
            "Frasco: " + statusItem(itensFase1[1]) + "<br>" +
            "Máscara: " + statusItem(itensFase1[2]);

        if (passagemLiberada) {
            objetivo.innerHTML += "<br>Missão concluída!";
            objetivo.style.borderColor = "#52c76b";
        } else {
            objetivo.style.borderColor = "#c5ab62";
        }

    } else if (cenarioAtual === 2) {

        objetivo.innerHTML =
            "FASE 2 — O LABORATÓRIO";

        objetivo.style.borderColor = "#c5ab62";

    } else {

        objetivo.innerHTML =
            "FASE 3 — A FUGA";

        objetivo.style.borderColor = "#c5ab62";
    }
}

function mostrarAviso(cor, borda, texto)
{
    var aviso = document.getElementById("aviso");

    aviso.style.display = "block";
    aviso.style.color = cor;
    aviso.style.borderColor = borda;
    aviso.innerHTML = texto;
}

function esconderAviso()
{
    var aviso = document.getElementById("aviso");
    aviso.style.display = "none";
}

function atualizarInteracoes()
{
    passagemLiberada = contarEntregues() >= totalItens;

    var acionouE = teclas["KeyE"] && !teclaEAnterior;
    teclaEAnterior = !!teclas["KeyE"];

    if (cenarioAtual !== 1) {
        esconderAviso();
        atualizarObjetivos();
        return;
    }

    var itemPerto = itemPertoParaColetar();

    if (itemPerto) {

        if (acionouE) {
            itemPerto.coletado = true;
            somPegarItem.pause();
            somPegarItem.currentTime = 0;

            somPegarItem.play().catch(function(erro) {
            console.error("Erro no som de coleta:", erro);
    });
    }

        mostrarAviso(
            "#ffd966",
            "#ffd966",
            "Pressione E para coletar " + itemPerto.nome + "."
        );

        atualizarObjetivos();
        return;
    }

    if (estaNaEntrega()) {

        if (contarNaMochila() > 0) {

            if (acionouE) {
                entregarItens();
                somColocarItem.currentTime = 0;
                somColocarItem.play().catch(function(){});
                passagemLiberada = contarEntregues() >= totalItens;

            }

            mostrarAviso(
                "#63d471",
                "#63d471",
                "Pressione E para entregar os itens na van.<br>" +
                "Itens na mochila: " + contarNaMochila()
            );

        } else {

            mostrarAviso(
                "#7fc8ff",
                "#7fc8ff",
                "Ponto de entrega da van."
            );
        }

        atualizarObjetivos();
        return;
    }

    if (estaNaPassagem()) {

        if (!passagemLiberada) {

            mostrarAviso(
                "#ff5555",
                "#ff5555",
                "ACESSO BLOQUEADO<br>" +
                "Entregue todos os itens na van.<br>" +
                contarEntregues() + "/" + totalItens
            );

        } else {

            mostrarAviso(
                "#52c76b",
                "#52c76b",
                "ACESSO LIBERADO<br>" +
                "Siga para o laboratório."
            );
        }

        atualizarObjetivos();
        return;
    }

    esconderAviso();
    atualizarObjetivos();
}

function verificarTrocaDeCenario()
{
    passagemLiberada = contarEntregues() >= totalItens;

    if (
        cenarioAtual === 1 &&
        passagemLiberada &&
        campos[2] <= -28.5 &&
        Math.abs(campos[0]) <= 3.0
    ) {

        cenarioAtual = 2;

        campos = [0.0, 1.7, -3.5];
        olhoH = 90.0;
        olhoV = 0.0;
        teclas = {};

        esconderAviso();
        pausarTodosOsSons();

    } else if (
        cenarioAtual === 2 &&
        campos[2] >= 4.3 &&
        Math.abs(campos[0]) <= 1.2
    ) {

        cenarioAtual = 3;

        campos = [0.0, 1.7, -3.5];
        olhoH = 90.0;
        olhoV = 0.0;
        teclas = {};

        esconderAviso();
        pausarTodosOsSons();
    }
}

function colisaoModelo(x, z, modelo, centroX, centroZ, rotacao)
{
    if (!modelo || !modelo.colisao) {
        return false;
    }

    var margem = 0.25;

    var angulo = rotacao * Math.PI / 180;

    var dx = x - centroX;
    var dz = z - centroZ;

    var localX =
        Math.cos(angulo) * dx -
        Math.sin(angulo) * dz;

    var localZ =
        Math.sin(angulo) * dx +
        Math.cos(angulo) * dz;

    return (
        Math.abs(localX) <
        modelo.colisao.largura / 2 + margem &&

        Math.abs(localZ) <
        modelo.colisao.profundidade / 2 + margem
    );
}

function colisaoFase1(x, z)
{
    if (cenarioAtual !== 1) {
        return false;
    }

    if (
        typeof modeloVan !== "undefined" &&
        colisaoModelo(
            x,
            z,
            modeloVan,
            pontoEntrega.x + 3.7,
            pontoEntrega.z,
            0
        )
    ) {
        return true;
    }

    if (
        typeof modeloWalter !== "undefined" &&
        typeof pontoWalter !== "undefined" &&
        colisaoModelo(
            x,
            z,
            modeloWalter,
            pontoWalter.x,
            pontoWalter.z,
            pontoWalter.rotacao
        )
    ) {
        return true;
    }

    return false;
}

function atualizarCamera(delta)
{
    var velAndar =
        (cenarioAtual === 1 ? 0.11 : 0.18) * delta;

    olhoV = Math.max(-89.0, Math.min(89.0, olhoV));

    var angulo = olhoH * Math.PI / 180.0;

    var dirX = Math.cos(angulo);
    var dirZ = Math.sin(angulo);

    var rightX = -dirZ;
    var rightZ = dirX;

    var dx = 0;
    var dz = 0;

    if (teclas["KeyW"]) {
        dx += dirX;
        dz += dirZ;
    }

    if (teclas["KeyS"]) {
        dx -= dirX;
        dz -= dirZ;
    }

    if (teclas["KeyA"]) {
        dx -= rightX;
        dz -= rightZ;
    }

    if (teclas["KeyD"]) {
        dx += rightX;
        dz += rightZ;
    }

    var comprimento = Math.hypot(dx, dz);

    var xAnterior = campos[0];
    var zAnterior = campos[2];

    if (comprimento > 0) {

        var novoX =
            campos[0] + dx / comprimento * velAndar;

        var novoZ =
            campos[2] + dz / comprimento * velAndar;

    if (!colisaoFase1(novoX, campos[2])) {

        campos[0] = novoX;
    }

    if (!colisaoFase1(campos[0], novoZ)) {

        campos[2] = novoZ;
    }
    }

    var andou =
        campos[0] !== xAnterior ||
        campos[2] !== zAnterior;

    var somAtual = obterSomAtual();

    if (andou) {

        [somPassoAreia, somPassoLaboratorio].forEach(
            function(som) {

                if (som !== somAtual && !som.paused) {
                    som.pause();
                }

            }
        );

        if (somAtual.paused) {
            somAtual.play().catch(function() {});
        }

    } else {

        pausarTodosOsSons();
    }

    var limite = cenarioAtual === 1 ? 29.5 : 4.5;

    campos[0] = Math.max(-limite, Math.min(limite, campos[0]));
    campos[2] = Math.max(-limite, Math.min(limite, campos[2]));

    atualizarInteracoes();
    verificarTrocaDeCenario();

    var h = olhoH * Math.PI / 180.0;
    var v = olhoV * Math.PI / 180.0;

    return [
        campos[0] + Math.cos(v) * Math.cos(h),
        campos[1] + Math.sin(v),
        campos[2] + Math.cos(v) * Math.sin(h)
    ];
}

function subtrair(a, b)
{
    return [
        a[0] - b[0],
        a[1] - b[1],
        a[2] - b[2]
    ];
}

function produtoVetorial(a, b)
{
    return [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
    ];
}

function normalizar(v)
{
    var tamanho = Math.hypot(v[0], v[1], v[2]);

    if (tamanho < 0.000001) {
        return [0, 1, 0];
    }

    return [
        v[0] / tamanho,
        v[1] / tamanho,
        v[2] / tamanho
    ];
}

function variarCor(cor, intensidade)
{
    var fator = intervalo(
        1.0 - intensidade,
        1.0 + intensidade
    );

    return cor.map(function(c) {
        return Math.max(0, Math.min(1, c * fator));
    });
}

function triangulo(
    dados, a, b, c, cor, uvA, uvB, uvC
)
{
    var n = normalizar(
        produtoVetorial(
            subtrair(b, a),
            subtrair(c, a)
        )
    );

    uvA = uvA || [0, 0];
    uvB = uvB || [0, 0];
    uvC = uvC || [0, 0];

    dados.push(
        a[0], a[1], a[2],
        uvA[0], uvA[1],
        n[0], n[1], n[2],
        cor[0], cor[1], cor[2]
    );

    dados.push(
        b[0], b[1], b[2],
        uvB[0], uvB[1],
        n[0], n[1], n[2],
        cor[0], cor[1], cor[2]
    );

    dados.push(
        c[0], c[1], c[2],
        uvC[0], uvC[1],
        n[0], n[1], n[2],
        cor[0], cor[1], cor[2]
    );
}

function quadrado(dados, a, b, c, d, u, v)
{
    var cor = [1, 1, 1];

    triangulo(
        dados, a, b, c, cor,
        [0, 0], [u, 0], [u, v]
    );

    triangulo(
        dados, a, c, d, cor,
        [0, 0], [u, v], [0, v]
    );
}

function quadradoCor(dados, a, b, c, d, cor)
{
    triangulo(
        dados, a, b, c, cor,
        [0, 0], [1, 0], [1, 1]
    );

    triangulo(
        dados, a, c, d, cor,
        [0, 0], [1, 1], [0, 1]
    );
}

function criarPlano(tamanho, repeticao)
{
    var dados = [];

    quadrado(
        dados,
        [-tamanho, 0, tamanho],
        [ tamanho, 0, tamanho],
        [ tamanho, 0,-tamanho],
        [-tamanho, 0,-tamanho],
        repeticao,
        repeticao
    );

    return dados;
}

function criarParedes()
{
    var dados = [];
    var h = 5.0;

    quadrado(
        dados,
        [-5, 0,-5],
        [ 5, 0,-5],
        [ 5, h,-5],
        [-5, h,-5],
        5, 2
    );

    quadrado(
        dados,
        [ 5, 0, 5],
        [-5, 0, 5],
        [-5, h, 5],
        [ 5, h, 5],
        5, 2
    );

    quadrado(
        dados,
        [-5, 0, 5],
        [-5, 0,-5],
        [-5, h,-5],
        [-5, h, 5],
        5, 2
    );

    quadrado(
        dados,
        [5, 0,-5],
        [5, 0, 5],
        [5, h, 5],
        [5, h,-5],
        5, 2
    );

    quadrado(
        dados,
        [-5, h,-5],
        [ 5, h,-5],
        [ 5, h, 5],
        [-5, h, 5],
        5, 5
    );

    return dados;
}

function criarCuboCor(cor)
{
    var dados = [];
    var s = 0.5;

    quadradoCor(dados, [-s,-s, s], [ s,-s, s], [ s, s, s], [-s, s, s], cor);
    quadradoCor(dados, [ s,-s,-s], [-s,-s,-s], [-s, s,-s], [ s, s,-s], cor);
    quadradoCor(dados, [-s,-s,-s], [-s,-s, s], [-s, s, s], [-s, s,-s], cor);
    quadradoCor(dados, [ s,-s, s], [ s,-s,-s], [ s, s,-s], [ s, s, s], cor);
    quadradoCor(dados, [-s, s, s], [ s, s, s], [ s, s,-s], [-s, s,-s], cor);
    quadradoCor(dados, [-s,-s,-s], [ s,-s,-s], [ s,-s, s], [-s,-s, s], cor);

    return dados;
}

function criarBuffer(dados)
{
    var buffer = gl.createBuffer();

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(dados),
        gl.STATIC_DRAW
    );

    return {
        buffer: buffer,
        quantidade: dados.length / 11
    };
}

function ativarBuffer(objeto)
{
    gl.bindBuffer(gl.ARRAY_BUFFER, objeto.buffer);

    var stride = 11 * 4;

    var positionPtr =
        gl.getAttribLocation(prog, "position");

    var texcoordPtr =
        gl.getAttribLocation(prog, "texCoord");

    var normalPtr =
        gl.getAttribLocation(prog, "normal");

    var colorPtr =
        gl.getAttribLocation(prog, "color");

    gl.enableVertexAttribArray(positionPtr);

    gl.vertexAttribPointer(
        positionPtr, 3, gl.FLOAT,
        false, stride, 0
    );

    gl.enableVertexAttribArray(texcoordPtr);

    gl.vertexAttribPointer(
        texcoordPtr, 2, gl.FLOAT,
        false, stride, 3 * 4
    );

    gl.enableVertexAttribArray(normalPtr);

    gl.vertexAttribPointer(
        normalPtr, 3, gl.FLOAT,
        false, stride, 5 * 4
    );

    gl.enableVertexAttribArray(colorPtr);

    gl.vertexAttribPointer(
        colorPtr, 3, gl.FLOAT,
        false, stride, 8 * 4
    );
}

function criarGalho(dados, a, b, r1, r2, cor)
{
    var eixo = normalizar(subtrair(b, a));

    var referencia =
        Math.abs(eixo[1]) > 0.9
        ? [1, 0, 0]
        : [0, 1, 0];

    var u = normalizar(
        produtoVetorial(eixo, referencia)
    );

    var v = normalizar(
        produtoVetorial(eixo, u)
    );

    var lados = 6;

    var inferior = [];
    var superior = [];

    for (var i = 0; i < lados; i++) {

        var angulo = i * Math.PI * 2 / lados;

        var cos = Math.cos(angulo);
        var sin = Math.sin(angulo);

        var direcao = [
            u[0] * cos + v[0] * sin,
            u[1] * cos + v[1] * sin,
            u[2] * cos + v[2] * sin
        ];

        inferior.push([
            a[0] + direcao[0] * r1,
            a[1] + direcao[1] * r1,
            a[2] + direcao[2] * r1
        ]);

        superior.push([
            b[0] + direcao[0] * r2,
            b[1] + direcao[1] * r2,
            b[2] + direcao[2] * r2
        ]);
    }

    for (var j = 0; j < lados; j++) {

        var k = (j + 1) % lados;

        var tonalidade = variarCor(cor, 0.10);

        triangulo(
            dados,
            inferior[j],
            inferior[k],
            superior[k],
            tonalidade
        );

        triangulo(
            dados,
            inferior[j],
            superior[k],
            superior[j],
            tonalidade
        );

        triangulo(
            dados,
            b,
            superior[j],
            superior[k],
            tonalidade
        );
    }
}

function criarFolha(dados, x, y, z, tamanho, cor)
{
    var angulo = intervalo(0, Math.PI * 2);

    var dx = Math.cos(angulo) * tamanho;
    var dz = Math.sin(angulo) * tamanho;

    var largura = tamanho * 0.18;

    var wx = -Math.sin(angulo) * largura;
    var wz = Math.cos(angulo) * largura;

    var a = [x, y, z];

    var b = [
        x + dx * 0.5 + wx,
        y + tamanho * 0.35,
        z + dz * 0.5 + wz
    ];

    var c = [
        x + dx,
        y + tamanho * 0.25,
        z + dz
    ];

    var d = [
        x + dx * 0.5 - wx,
        y + tamanho * 0.35,
        z + dz * 0.5 - wz
    ];

    triangulo(dados, a, b, c, cor);
    triangulo(dados, a, c, d, cor);
}

function criarCapim(dados, x, z, escala)
{
    var quantidade = 12;

    for (var i = 0; i < quantidade; i++) {

        var angulo = intervalo(0, Math.PI * 2);

        var altura = intervalo(0.18, 0.58) * escala;

        var largura = intervalo(0.012, 0.035) * escala;

        var inclinacao = intervalo(0.08, 0.32) * escala;

        var bx = x + intervalo(-0.12, 0.12) * escala;
        var bz = z + intervalo(-0.12, 0.12) * escala;

        var dx = Math.cos(angulo);
        var dz = Math.sin(angulo);

        var wx = -dz * largura;
        var wz = dx * largura;

        var a = [bx - wx, 0.01, bz - wz];
        var b = [bx + wx, 0.01, bz + wz];

        var c = [
            bx + dx * inclinacao * 0.35 + wx * 0.5,
            altura * 0.55,
            bz + dz * inclinacao * 0.35 + wz * 0.5
        ];

        var d = [
            bx + dx * inclinacao * 0.35 - wx * 0.5,
            altura * 0.55,
            bz + dz * inclinacao * 0.35 - wz * 0.5
        ];

        var ponta = [
            bx + dx * inclinacao,
            altura,
            bz + dz * inclinacao
        ];

        var cor = variarCor(
            [0.69, 0.59, 0.33], 0.23
        );

        triangulo(dados, a, b, c, cor);
        triangulo(dados, a, c, d, cor);

        triangulo(
            dados, d, c, ponta,
            variarCor(cor, 0.12)
        );
    }
}

function criarArbusto(dados, x, z, escala)
{
    var corGalho = [0.39, 0.31, 0.20];
    var corFolha = [0.43, 0.46, 0.29];

    var quantidade = 9;

    for (var i = 0; i < quantidade; i++) {

        var angulo =
            i * Math.PI * 2 / quantidade +
            intervalo(-0.3, 0.3);

        var distancia =
            intervalo(0.22, 0.62) * escala;

        var altura =
            intervalo(0.35, 0.82) * escala;

        var inicio = [
            x + intervalo(-0.06, 0.06),
            0.02,
            z + intervalo(-0.06, 0.06)
        ];

        var meio = [
            x + Math.cos(angulo) * distancia * 0.5,
            altura * 0.52,
            z + Math.sin(angulo) * distancia * 0.5
        ];

        var fim = [
            x + Math.cos(angulo) * distancia,
            altura,
            z + Math.sin(angulo) * distancia
        ];

        criarGalho(
            dados, inicio, meio,
            0.022 * escala,
            0.012 * escala,
            corGalho
        );

        criarGalho(
            dados, meio, fim,
            0.012 * escala,
            0.004 * escala,
            corGalho
        );

        for (var j = 0; j < 18; j++) {

            var t = intervalo(0.0, 1.0);

            var fx = meio[0] +
                (fim[0] - meio[0]) * t;

            var fy = meio[1] +
                (fim[1] - meio[1]) * t;

            var fz = meio[2] +
                (fim[2] - meio[2]) * t;

            criarFolha(
                dados,
                fx + intervalo(-0.09, 0.09) * escala,
                fy,
                fz + intervalo(-0.09, 0.09) * escala,
                intervalo(0.10, 0.24) * escala,
                variarCor(corFolha, 0.23)
            );
        }
    }
}

function criarArvore(dados, x, z, escala)
{
    var madeira = [0.38, 0.29, 0.20];
    var folhas = [0.38, 0.42, 0.25];

    var base = [x, 0.02, z];

    var meio = [
        x + intervalo(-0.3, 0.3) * escala,
        0.9 * escala,
        z + intervalo(-0.3, 0.3) * escala
    ];

    var topo = [
        meio[0] + intervalo(-0.35, 0.35) * escala,
        1.65 * escala,
        meio[2] + intervalo(-0.35, 0.35) * escala
    ];

    criarGalho(
        dados, base, meio,
        0.14 * escala,
        0.09 * escala,
        madeira
    );

    criarGalho(
        dados, meio, topo,
        0.09 * escala,
        0.035 * escala,
        madeira
    );

    for (var i = 0; i < 7; i++) {

        var angulo =
            i * Math.PI * 2 / 7 +
            intervalo(-0.35, 0.35);

        var distancia =
            intervalo(0.65, 1.35) * escala;

        var inicio = i % 2 === 0 ? meio : topo;

        var fim = [
            inicio[0] + Math.cos(angulo) * distancia,
            inicio[1] + intervalo(0.35, 0.9) * escala,
            inicio[2] + Math.sin(angulo) * distancia
        ];

        criarGalho(
            dados, inicio, fim,
            0.055 * escala,
            0.017 * escala,
            madeira
        );

        for (var j = 0; j < 4; j++) {

            var angulo2 = angulo + intervalo(-1.2, 1.2);

            var extensao = intervalo(0.25, 0.65) * escala;

            var ponta = [
                fim[0] + Math.cos(angulo2) * extensao,
                fim[1] + intervalo(0.15, 0.6) * escala,
                fim[2] + Math.sin(angulo2) * extensao
            ];

            criarGalho(
                dados, fim, ponta,
                0.017 * escala,
                0.004 * escala,
                madeira
            );

            for (var k = 0; k < 24; k++) {

                criarFolha(
                    dados,
                    ponta[0] + intervalo(-0.25, 0.25) * escala,
                    ponta[1] + intervalo(-0.15, 0.25) * escala,
                    ponta[2] + intervalo(-0.25, 0.25) * escala,
                    intervalo(0.10, 0.25) * escala,
                    variarCor(folhas, 0.25)
                );
            }
        }
    }
}

function criarPedra(dados, x, z, escala)
{
    var lados = 7;
    var base = [];
    var meio = [];

    var altura = intervalo(0.35, 0.8) * escala;
    var cor = [0.62, 0.53, 0.42];

    for (var i = 0; i < lados; i++) {

        var angulo = i * Math.PI * 2 / lados;

        var raio =
            intervalo(0.55, 0.95) * escala;

        base.push([
            x + Math.cos(angulo) * raio,
            0.01,
            z + Math.sin(angulo) * raio
        ]);

        meio.push([
            x + Math.cos(angulo) * raio * 0.75,
            altura * intervalo(0.40, 0.80),
            z + Math.sin(angulo) * raio * 0.75
        ]);
    }

    var topo = [
        x + intervalo(-0.25, 0.25) * escala,
        altura,
        z + intervalo(-0.25, 0.25) * escala
    ];

    for (var j = 0; j < lados; j++) {

        var k = (j + 1) % lados;

        triangulo(
            dados,
            base[j],
            meio[j],
            meio[k],
            variarCor(cor, 0.18)
        );

        triangulo(
            dados,
            base[j],
            meio[k],
            base[k],
            variarCor(cor, 0.18)
        );

        triangulo(
            dados,
            meio[j],
            topo,
            meio[k],
            variarCor(cor, 0.18)
        );
    }
}

function areaLivre(x, z)
{
    if (
        Math.abs(x) < 4.5 &&
        z < 7 &&
        z > -30
    ) {
        return false;
    }

    if (Math.hypot(x, z - 3) < 4.5) {
        return false;
    }

    if (Math.hypot(x, z + 22) < 6.0) {
        return false;
    }

    if (Math.hypot(x - pontoEntrega.x, z - pontoEntrega.z) < 5.0) {
        return false;
    }

    for (var i = 0; i < itensFase1.length; i++) {
        if (Math.hypot(x - itensFase1[i].x, z - itensFase1[i].z) < 4.0) {
            return false;
        }
    }

    return true;
}

function gerarPosicao(limite)
{
    var x;
    var z;

    do {
        x = intervalo(-limite, limite);
        z = intervalo(-limite, limite);
    } while (!areaLivre(x, z));

    return [x, z];
}

function criarVegetacao()
{
    var dados = [];

    semente = 1986;

    for (var i = 0; i < 420; i++) {

        var p = gerarPosicao(34);

        criarCapim(
            dados,
            p[0],
            p[1],
            intervalo(0.55, 1.45)
        );
    }

    for (var j = 0; j < 180; j++) {

        var p2 = gerarPosicao(38);

        criarArbusto(
            dados,
            p2[0],
            p2[1],
            intervalo(0.55, 1.50)
        );
    }

    for (var k = 0; k < 100; k++) {

        var p3 = gerarPosicao(36);

        criarPedra(
            dados,
            p3[0],
            p3[1],
            intervalo(0.12, 0.85)
        );
    }

    var arvores = [
        [-12, -9,  1.10],
        [ 17, -12, 0.95],
        [-23, -22, 1.40],
        [ 25,   8, 1.20],
        [-18,  17, 0.85],
        [ 12,  25, 1.25],
        [-35, -35, 1.45],
        [ 38, -40, 1.30],
        [-45,   8, 1.40],
        [ 44,  25, 1.15],
        [  8, -47, 1.20],
        [-10,  48, 1.05]
    ];

    for (var a = 0; a < arvores.length; a++) {

        criarArvore(
            dados,
            arvores[a][0],
            arvores[a][1],
            arvores[a][2]
        );
    }

    for (var b = 0; b < 160; b++) {

        var p4 = gerarPosicao(65);

        criarArbusto(
            dados,
            p4[0],
            p4[1],
            intervalo(0.80, 1.80)
        );
    }

    return dados;
}

function configScene()
{
    terreno = criarBuffer(criarPlano(120, 120));
    piso = criarBuffer(criarPlano(5, 5));
    paredes = criarBuffer(criarParedes());
    vegetacao = criarBuffer(criarVegetacao());

    cuboBranco = criarBuffer(criarCuboCor([0.95, 0.95, 0.95]));
    cuboAmarelo = criarBuffer(criarCuboCor([0.92, 0.78, 0.18]));
    cuboAzul = criarBuffer(criarCuboCor([0.15, 0.40, 0.85]));
    cuboAzulClaro = criarBuffer(criarCuboCor([0.35, 0.75, 0.95]));
    cuboCinza = criarBuffer(criarCuboCor([0.60, 0.60, 0.60]));
    cuboCinzaEscuro = criarBuffer(criarCuboCor([0.30, 0.30, 0.30]));
    cuboMarrom = criarBuffer(criarCuboCor([0.47, 0.31, 0.18]));
    cuboPreto = criarBuffer(criarCuboCor([0.08, 0.08, 0.08]));
    cuboVerde = criarBuffer(criarCuboCor([0.18, 0.75, 0.28]));
    cuboVermelho = criarBuffer(criarCuboCor([0.80, 0.16, 0.16]));
    cuboLaranja = criarBuffer(criarCuboCor([0.95, 0.55, 0.14]));

    for (var i = 0; i < teximg.length; i++) {

        var textura = gl.createTexture();

        gl.bindTexture(gl.TEXTURE_2D, textura);

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_WRAP_S,
            gl.CLAMP_TO_EDGE
        );

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_WRAP_T,
            gl.CLAMP_TO_EDGE
        );

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MIN_FILTER,
            gl.LINEAR
        );

        gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MAG_FILTER,
            gl.LINEAR
        );

        gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            teximg[i]
        );

        texturas.push(textura);
    }
}

function createPerspective(fovy, aspect, near, far)
{
    fovy = fovy * Math.PI / 180.0;

    var fy = 1 / math.tan(fovy / 2.0);
    var fx = fy / aspect;

    var B = -2 * far * near / (far - near);
    var A = -(far + near) / (far - near);

    return math.matrix([

        [fx,  0.0, 0.0, 0.0],
        [0.0, fy,  0.0, 0.0],
        [0.0, 0.0, A,   B],
        [0.0, 0.0,-1.0, 0.0]

    ]);
}

function createCamera(pos, target, up)
{
    var zc = math.subtract(pos, target);
    zc = math.divide(zc, math.norm(zc));

    var yt = math.subtract(up, pos);
    yt = math.divide(yt, math.norm(yt));

    var xc = math.cross(yt, zc);
    xc = math.divide(xc, math.norm(xc));

    var yc = math.cross(zc, xc);
    yc = math.divide(yc, math.norm(yc));

    return math.matrix([

        [
            xc[0], xc[1], xc[2],
            -math.dot(xc, pos)
        ],

        [
            yc[0], yc[1], yc[2],
            -math.dot(yc, pos)
        ],

        [
            zc[0], zc[1], zc[2],
            -math.dot(zc, pos)
        ],

        [0, 0, 0, 1]

    ]);
}

function matTrans(tx, ty, tz)
{
    return math.matrix([
        [1, 0, 0, tx],
        [0, 1, 0, ty],
        [0, 0, 1, tz],
        [0, 0, 0, 1]
    ]);
}

function matEscala(sx, sy, sz)
{
    return math.matrix([
        [sx, 0, 0, 0],
        [0, sy, 0, 0],
        [0, 0, sz, 0],
        [0, 0, 0, 1]
    ]);
}

function matRotY(graus)
{
    var r = graus * Math.PI / 180.0;
    var c = Math.cos(r);
    var s = Math.sin(r);

    return math.matrix([
        [ c, 0, s, 0],
        [ 0, 1, 0, 0],
        [-s, 0, c, 0],
        [ 0, 0, 0, 1]
    ]);
}

function multMats(lista)
{
    var r = math.identity(4);

    for (var i = 0; i < lista.length; i++) {
        r = math.multiply(r, lista[i]);
    }

    return r;
}

function definirMatrizes(modelo, cam, proj)
{
    var final = math.multiply(
        proj,
        math.multiply(cam, modelo)
    );

    var matrizNormal = math.subset(
        modelo,
        math.index([0, 1, 2], [0, 1, 2])
    );

    matrizNormal = math.inv(
        math.transpose(matrizNormal)
    );

    gl.uniformMatrix4fv(
        gl.getUniformLocation(prog, "transfproj"),
        false,
        math.flatten(
            math.transpose(final)
        ).toArray()
    );

    gl.uniformMatrix4fv(
        gl.getUniformLocation(prog, "transf"),
        false,
        math.flatten(
            math.transpose(modelo)
        ).toArray()
    );

    gl.uniformMatrix3fv(
        gl.getUniformLocation(prog, "normalMatrix"),
        false,
        math.flatten(
            math.transpose(matrizNormal)
        ).toArray()
    );
}

function desenhar(objeto, cam, proj, textura, modelo)
{
    ativarBuffer(objeto);

    definirMatrizes(
        modelo || math.identity(4),
        cam,
        proj
    );

    var useTexturePtr =
        gl.getUniformLocation(prog, "useTexture");

    if (textura >= 0) {

        gl.uniform1f(useTexturePtr, 1.0);

        gl.activeTexture(gl.TEXTURE0);

        gl.bindTexture(
            gl.TEXTURE_2D,
            texturas[textura]
        );

        gl.uniform1i(
            gl.getUniformLocation(prog, "tex"),
            0
        );

    } else {

        gl.uniform1f(useTexturePtr, 0.0);

    }

    gl.drawArrays(
        gl.TRIANGLES,
        0,
        objeto.quantidade
    );
}

function desenharParte(buffer, cam, proj, base, tx, ty, tz, sx, sy, sz, rotY)
{
    var modelo = multMats([
        base,
        matTrans(tx, ty, tz),
        matRotY(rotY || 0),
        matEscala(sx, sy, sz)
    ]);

    desenhar(buffer, cam, proj, -1, modelo);
}

function desenharTrajeModelo(cam, proj, x, y, z, rot, escala)
{
    var base = multMats([
        matTrans(x, y, z),
        matRotY(rot),
        matEscala(escala, escala, escala)
    ]);

    desenharParte(cuboAmarelo, cam, proj, base, 0.0, 1.35, 0.0, 0.72, 0.95, 0.42, 0);
    desenharParte(cuboAmarelo, cam, proj, base, -0.48, 1.28, 0.0, 0.18, 0.85, 0.18, 0);
    desenharParte(cuboAmarelo, cam, proj, base,  0.48, 1.28, 0.0, 0.18, 0.85, 0.18, 0);
    desenharParte(cuboAmarelo, cam, proj, base, -0.20, 0.42, 0.0, 0.22, 0.88, 0.22, 0);
    desenharParte(cuboAmarelo, cam, proj, base,  0.20, 0.42, 0.0, 0.22, 0.88, 0.22, 0);
    desenharParte(cuboAmarelo, cam, proj, base, 0.0, 2.18, 0.0, 0.34, 0.34, 0.34, 0);
    desenharParte(cuboAzulClaro, cam, proj, base, 0.0, 2.15, 0.18, 0.22, 0.16, 0.05, 0);
    desenharParte(cuboPreto, cam, proj, base, -0.14, 1.90, 0.0, 0.08, 0.12, 0.08, 0);
    desenharParte(cuboPreto, cam, proj, base,  0.14, 1.90, 0.0, 0.08, 0.12, 0.08, 0);
    desenharParte(cuboPreto, cam, proj, base, -0.20, -0.06, 0.0, 0.24, 0.08, 0.38, 0);
    desenharParte(cuboPreto, cam, proj, base,  0.20, -0.06, 0.0, 0.24, 0.08, 0.38, 0);
}

function desenharFrascoModelo(cam, proj, x, y, z, rot, escala)
{
    var base = multMats([
        matTrans(x, y, z),
        matRotY(rot),
        matEscala(escala, escala, escala)
    ]);

    desenharParte(cuboBranco, cam, proj, base, 0.0, 0.58, 0.0, 0.62, 0.42, 0.62, 0);
    desenharParte(cuboBranco, cam, proj, base, 0.0, 1.02, 0.0, 0.42, 0.30, 0.42, 0);
    desenharParte(cuboBranco, cam, proj, base, 0.0, 1.42, 0.0, 0.16, 0.42, 0.16, 0);
    desenharParte(cuboAzul, cam, proj, base, 0.0, 0.50, 0.0, 0.38, 0.18, 0.38, 0);
    desenharParte(cuboCinzaEscuro, cam, proj, base, 0.0, 1.84, 0.0, 0.18, 0.10, 0.18, 0);
}

function desenharPontoEntrega(cam, proj, tempo)
{
    var baseX = pontoEntrega.x;
    var baseZ = pontoEntrega.z;

    desenharParte(cuboMarrom, cam, proj, math.identity(4), baseX - 1.0, 0.55, baseZ, 0.85, 0.85, 0.85, 0);
    desenharParte(cuboMarrom, cam, proj, math.identity(4), baseX + 1.0, 0.55, baseZ, 0.85, 0.85, 0.85, 0);
    desenharParte(cuboCinza, cam, proj, math.identity(4), baseX, 0.08, baseZ, 2.8, 0.05, 2.8, 0);

    desenharParte(cuboCinzaEscuro, cam, proj, math.identity(4), baseX, 1.55, baseZ + 1.25, 0.10, 1.80, 0.10, 0);

    var luzY = 2.75 + Math.sin(tempo * 2.5) * 0.08;
    var corLuz = passagemLiberada ? cuboVerde : cuboLaranja;

    desenharParte(corLuz, cam, proj, math.identity(4), baseX, luzY, baseZ + 1.25, 0.22, 0.22, 0.22, 0);

    if (itensFase1[0].entregue) {
        desenharTrajeModelo(cam, proj, baseX - 0.65, 0.95, baseZ, -18, 0.42);
    }

    if (itensFase1[1].entregue) {
        desenharFrascoModelo(cam, proj, baseX + 0.68, 0.88, baseZ - 0.02, 10, 0.55);
    }
}

function desenharItensFase1(cam, proj, tempo)
{
    for (var i = 0; i < itensFase1.length; i++) {

        var item = itensFase1[i];

        if (item.coletado) continue;

        var y = 0.18 + Math.sin(tempo * 2.0 + i) * 0.12;
        var rot = tempo * 50.0 + i * 40.0;

        if (item.tipo === "traje") {
            desenharTrajeModelo(cam, proj, item.x, 0.02, item.z, 20, 1.0);
        } else if (item.tipo === "frasco") {
            desenharFrascoModelo(cam, proj, item.x, y, item.z, rot, 0.95);
        } else if(item.tipo === "mascara"){
            desenharMascaraModelo(cam, proj, item.x, y, item.z, rot, 1.0);
        }

        desenharParte(cuboVerde, cam, proj, math.identity(4), item.x, 0.05, item.z, 0.65, 0.03, 0.65, rot);
    }
}

function draw(tempoMs)
{
    var delta = tempoAnterior === 0
        ? 1.0
        : Math.min(
            (tempoMs - tempoAnterior) / 16.667,
            3.0
        );

    tempoAnterior = tempoMs;

    var target = atualizarCamera(delta);
    var deserto = cenarioAtual === 1;

    var mproj = createPerspective(
        deserto ? 60 : 45,
        gl.canvas.width / gl.canvas.height,
        0.1,
        500
    );

    var cam = createCamera(
        campos,
        target,
        [campos[0], campos[1] + 1, campos[2]]
    );

    gl.uniform3fv(
        gl.getUniformLocation(prog, "campos"),
        campos
    );

    gl.uniform1f(
        gl.getUniformLocation(prog, "desertMode"),
        deserto ? 1.0 : 0.0
    );

    var lightColorPtr =
        gl.getUniformLocation(prog, "lightColor");

    var lightDirectionPtr =
        gl.getUniformLocation(prog, "lightDirection");

    var lightposPtr =
        gl.getUniformLocation(prog, "lightpos");

    var skyColorPtr =
        gl.getUniformLocation(prog, "skyColor");

    var tempo = tempoMs / 1000.0;

    if (deserto) {

        var ceu = [0.66, 0.76, 0.79];

        gl.clearColor(
            ceu[0],
            ceu[1],
            ceu[2],
            1.0
        );

        gl.uniform3fv(skyColorPtr, ceu);

        gl.uniform3fv(
            lightColorPtr,
            [1.0, 0.92, 0.78]
        );

        gl.uniform3fv(
            lightDirectionPtr,
            [-0.35, -1.0, -0.5]
        );

        gl.uniform3fv(lightposPtr, [
            18.0 * Math.cos(tempo * 0.18),
            22.0,
            18.0 * Math.sin(tempo * 0.18)
        ]);

    } else {

        gl.clearColor(0.53, 0.78, 0.95, 1.0);

        gl.uniform3fv(
            skyColorPtr,
            [0.53, 0.78, 0.95]
        );

        gl.uniform3fv(
            lightColorPtr,
            [1.0, 1.0, 1.0]
        );

        gl.uniform3fv(
            lightDirectionPtr,
            [-0.2, -1.0, -0.7]
        );

        gl.uniform3fv(
            lightposPtr,
            [0.0, 3.0, 0.0]
        );
    }

    gl.clear(
        gl.COLOR_BUFFER_BIT |
        gl.DEPTH_BUFFER_BIT
    );

    if (deserto) {

        desenhar(terreno, cam, mproj, 0, math.identity(4));
        desenhar(vegetacao, cam, mproj, -1, math.identity(4));

        desenharPontoEntrega(cam, mproj, tempo);
        desenharItensFase1(cam, mproj, tempo);

    } else {

        desenhar(
            piso,
            cam,
            mproj,
            cenarioAtual === 2 ? 2 : 4,
            math.identity(4)
        );

        desenhar(
            paredes,
            cam,
            mproj,
            3,
            math.identity(4)
        );
    }

    requestAnimationFrame(draw);
}

