    var larguraLab = 36;
    var comprimentoLab = 32;
    var alturaLab = 5;

    var pisoLab, paredesLab, tetoLab;

    var paineisAtivados = 0;
    var totalPaineis = 3;
    var saidaLabLiberada = false;
    var aberturaPortaLab = 0;

    var teclaELab = false;
    var papelAbertoLab = false;

    var mensagemLab = "";
    var corMensagemLab = "#ffd966";
    var fimMensagemLab = 0;

    var somMaquina = new Audio("./Sons/somMaquina.mp3?v=2");
    somMaquina.volume = 1.0;
    somMaquina.loop = false;
    somMaquina.preload = "auto";

    var ordemLab = [
        "azul",
        "vermelho",
        "verde"
    ];

    var maquinasLab = [
        {
            id: "vermelho",
            nome: "Aquecimento",
            x: 12,
            z: 9.5,
            ativa: false
        },
        {
            id: "azul",
            nome: "Refrigeração",
            x: -2,
            z: -11,
            ativa: false
        },
        {
            id: "verde",
            nome: "Ventilação",
            x: 11,
            z: -7,
            ativa: false
        }
    ];

    var papeisLab = [
        {
            id: 1,
            x: -6.5,
            z: -3,
            lido: false,
            texto: "Aquecedor XXX A Mosca\n\nJesse passou por aqui :)\n\nVentilação XXX Felina"
        },
        {
            id: 2,
            x: 3,
            z: 4,
            lido: false,
            texto: "A ordem dos episódios...?\n\nRefrigeração XXX Piloto\n\nXXX"
        }
    ];

    function configurarLaboratorio()
    {
        var p = [];
        var w = [];
        var t = [];

        var L = larguraLab / 2;
        var C = comprimentoLab / 2;
        var A = alturaLab;

        quadrado(
            p,
            [-L,0,C],
            [L,0,C],
            [L,0,-C],
            [-L,0,-C],
            L,C
        );

        quadrado(
            w,
            [-L,0,-C],
            [L,0,-C],
            [L,A,-C],
            [-L,A,-C],
            L,2
        );

        quadrado(
            w,
            [-L,0,C],
            [-L,0,-C],
            [-L,A,-C],
            [-L,A,C],
            C,2
        );

        quadrado(
            w,
            [L,0,-C],
            [L,0,C],
            [L,A,C],
            [L,A,-C],
            C,2
        );

        quadrado(
            w,
            [-1.5,0,C],
            [-L,0,C],
            [-L,A,C],
            [-1.5,A,C],
            (L-1.5)/2,2
        );

        quadrado(
            w,
            [L,0,C],
            [1.5,0,C],
            [1.5,A,C],
            [L,A,C],
            (L-1.5)/2,2
        );

        quadrado(
            w,
            [1.5,3.1,C],
            [-1.5,3.1,C],
            [-1.5,A,C],
            [1.5,A,C],
            1.5,0.76
        );

        quadradoCor(
            t,
            [-L,A,-C],
            [L,A,-C],
            [L,A,C],
            [-L,A,C],
            [0.30,0.32,0.34]
        );

        pisoLab = criarBuffer(p);
        paredesLab = criarBuffer(w);
        tetoLab = criarBuffer(t);

        criarInterfacePapelLab();
    }

    function criarInterfacePapelLab()
    {
        if (document.getElementById("papelLab")) {
            return;
        }

        var estilo = document.createElement("style");

        estilo.textContent = `

            #papelLab {
                display: none;
                position: absolute;
                inset: 0;
                z-index: 110;
                background: rgba(0,0,0,0.62);
                align-items: center;
                justify-content: center;
            }

            #folhaLab {
                width: 400px;
                min-height: 235px;
                padding: 30px;
                box-sizing: border-box;
                background: #f6df80;
                color: #41351f;
                border: 3px solid #a58a39;
                box-shadow: 7px 9px 0 #302719;
                transform: rotate(-2deg);
                font-family: 'Courier New', monospace;
            }

            #tituloPapelLab {
                font-size: 24px;
                font-weight: bold;
                border-bottom: 2px solid #b99a46;
                padding-bottom: 12px;
                margin-bottom: 22px;
            }

            #textoPapelLab {
                font-size: 21px;
                font-weight: bold;
                line-height: 1.5;
                white-space: pre-wrap;
            }

            #assinaturaPapelLab {
                text-align: right;
                margin: 20px 0;
                font-style: italic;
            }

            #fecharPapelLab {
                font-size: 13px;
                text-align: center;
                border-top: 1px solid #b99a46;
                padding-top: 12px;
            }

        `;

        document.head.appendChild(estilo);

        var painel = document.createElement("div");

        painel.id = "papelLab";

        painel.innerHTML = `

            <div id="folhaLab">

                <div id="tituloPapelLab"></div>

                <div id="textoPapelLab"></div>

                <div id="assinaturaPapelLab">
                    — G. Fring
                </div>

                <div id="fecharPapelLab">
                    ENTER ou ESC para fechar
                </div>

            </div>

        `;

        document.getElementById("jogo").appendChild(
            painel
        );
    }

    function abrirPapelLab(papel)
    {
        papel.lido = true;

        papelAbertoLab = true;

        teclas = {};

        pausarTodosOsSons();

        esconderAviso();

        document.getElementById(
            "tituloPapelLab"
        ).textContent = "ANOTAÇÃO 0" + papel.id;

        document.getElementById(
            "textoPapelLab"
        ).textContent = papel.texto;

        document.getElementById(
        "assinaturaPapelLab"
        ).style.display = "none";

        document.getElementById(
            "papelLab"
        ).style.display = "flex";
    }

    function fecharPapelLab()
    {
        papelAbertoLab = false;

        teclas = {};

        teclaELab = false;

        document.getElementById(
            "papelLab"
        ).style.display = "none";
    }

    window.addEventListener("keydown", function(e)
    {
        if (
            cenarioAtual !== 2 ||
            !papelAbertoLab
        ) {
            return;
        }

        e.preventDefault();

        e.stopImmediatePropagation();

        if (
            !e.repeat &&
            (
                e.code === "Enter" ||
                e.code === "Escape"
            )
        ) {

            fecharPapelLab();
        }

    }, true);

    function entrarLaboratorio()
    {
        cenarioAtual = 2;

        campos = [-13.5,1.7,-10.7];

        olhoH = 90;
        olhoV = 0;

        teclas = {};

        teclaEAnterior = false;
        teclaELab = false;

        paineisAtivados = 0;

        saidaLabLiberada = false;

        aberturaPortaLab = 0;

        fimMensagemLab = 0;

        maquinasLab.forEach(function(m) {

            m.ativa = false;
        });

        papeisLab.forEach(function(p) {

            p.lido = false;
        });

        fecharPapelLab();

        pausarTodosOsSons();

        esconderAviso();

        atualizarObjetivoLab();
    }

    function atualizarObjetivoLab()
    {
        var objetivo =
            document.getElementById("objetivo");

        var lidos = papeisLab.filter(function(p) {

            return p.lido;

        }).length;

        objetivo.innerHTML =

            "FASE 2 — O LABORATÓRIO<br>" +

            "Restaure o sistema de energia.<br>" +

            "Anotações lidas: " +
            lidos + "/2<br>" +

            "Painéis ativados: " +
            paineisAtivados + "/" +
            totalPaineis + "<br>" +

            maquinasLab.map(function(m) {

                return m.nome + ": " +
                    (
                        m.ativa
                        ? "ativado"
                        : "desligado"
                    );

            }).join("<br>") +

            "<br>" +

            (
                saidaLabLiberada
                ? "Saída liberada!"
                : "Saída bloqueada"
            );

        objetivo.style.borderColor =
            saidaLabLiberada
            ? "#52c76b"
            : "#c5ab62";
    }

    function ativarMaquinaLab(m)
    {
        if (
            saidaLabLiberada ||
            m.ativa
        ) {
            return;
        }

        if (m.id === ordemLab[paineisAtivados]) {

            m.ativa = true;

            somMaquina.pause();
            somMaquina.currentTime = 0;

            somMaquina.play().catch(function(erro) {
                console.error("Erro no som da maquina:", erro);
            });
            somMaquina.play().catch(function() {});

            paineisAtivados++;

            saidaLabLiberada =
                paineisAtivados === totalPaineis;

            mensagemLab = saidaLabLiberada
                ? "ENERGIA RESTAURADA!<br>A saída foi liberada."
                : "Painel ativado corretamente.";

            corMensagemLab = "#63d471";

        } else {

            paineisAtivados = 0;

            maquinasLab.forEach(function(p) {

                p.ativa = false;
            });

            mensagemLab =
                "SEQUÊNCIA INCORRETA<br>" +
                "O sistema foi reiniciado.";

            corMensagemLab = "#ff5555";
        }

        fimMensagemLab =
            performance.now() + 2500;
    }

    function interagirLab()
    {
        if (papelAbertoLab) return;

        var acionou =
            !!teclas["KeyE"] && !teclaELab;

        teclaELab = !!teclas["KeyE"];

        var alvo = null;
        var menor = 2.1;

        maquinasLab.concat(papeisLab).forEach(
            function(o) {

                var d = Math.hypot(
                    campos[0] - o.x,
                    campos[2] - o.z
                );

                if (d < menor) {

                    menor = d;
                    alvo = o;
                }
            }
        );

        if (alvo && acionou) {

            if (typeof alvo.texto === "string") {

                abrirPapelLab(alvo);

                return;
            }

            ativarMaquinaLab(alvo);
        }

        if (performance.now() < fimMensagemLab) {

            mostrarAviso(
                corMensagemLab,
                corMensagemLab,
                mensagemLab
            );

        } else if (alvo) {

            if (typeof alvo.texto === "string") {

                mostrarAviso(
                    "#ffd966",
                    "#ffd966",
                    "Pressione E para ler a anotação."
                );

            } else {

                mostrarAviso(
                    "#ffd966",
                    "#ffd966",
                    alvo.nome + " — " + alvo.id +
                    "<br>" +
                    (
                        alvo.ativa
                        ? "Painel já ativado."
                        : "Pressione E para ativar o painel."
                    )
                );
            }

        } else if (
            campos[2] > comprimentoLab / 2 - 2.5 &&
            Math.abs(campos[0]) < 2
        ) {

            var cor = saidaLabLiberada
                ? "#63d471"
                : "#ff5555";

            mostrarAviso(
                cor,
                cor,
                saidaLabLiberada
                ? "SAÍDA LIBERADA"
                : "SAÍDA BLOQUEADA<br>Restaure a energia."
            );

        } else {

            esconderAviso();
        }
    }

    function colisaoLab(x,z)
    {
        return maquinasLab.concat(papeisLab).some(
            function(o) {

                return (
                    Math.abs(x - o.x) < 1.2 &&
                    Math.abs(z - o.z) < 0.8
                );
            }
        );
    }

    function atualizarCameraLab(delta)
    {
        if (!papelAbertoLab) {

            var velocidade = 0.08 * delta;

            olhoV = Math.max(
                -89,
                Math.min(89, olhoV)
            );

            var h = olhoH * Math.PI / 180;

            var dx =
                Math.cos(h) *
                (
                    (teclas.KeyW ? 1 : 0) -
                    (teclas.KeyS ? 1 : 0)
                ) -

                Math.sin(h) *
                (
                    (teclas.KeyD ? 1 : 0) -
                    (teclas.KeyA ? 1 : 0)
                );

            var dz =
                Math.sin(h) *
                (
                    (teclas.KeyW ? 1 : 0) -
                    (teclas.KeyS ? 1 : 0)
                ) +

                Math.cos(h) *
                (
                    (teclas.KeyD ? 1 : 0) -
                    (teclas.KeyA ? 1 : 0)
                );

            var n = Math.hypot(dx,dz);

            var x0 = campos[0];
            var z0 = campos[2];

            if (n > 0) {

                var nx = Math.max(
                    -larguraLab/2+0.7,
                    Math.min(
                        larguraLab/2-0.7,
                        x0 + dx / n * velocidade
                    )
                );

                var nz = Math.max(
                    -comprimentoLab/2+0.7,
                    Math.min(
                        comprimentoLab/2-0.7,
                        z0 + dz / n * velocidade
                    )
                );

                if (!colisaoLab(nx,z0)) {
                    campos[0] = nx;
                }

                if (!colisaoLab(campos[0],nz)) {
                    campos[2] = nz;
                }
            }

            if (
                campos[0] !== x0 ||
                campos[2] !== z0
            ) {

                if (!somPassoAreia.paused) {
                    somPassoAreia.pause();
                }

                if (somPassoLaboratorio.paused) {

                    somPassoLaboratorio.play().catch(
                        function() {}
                    );
                }

            } else {

                pausarTodosOsSons();
            }

            interagirLab();
        }

        if (
            !papelAbertoLab &&
            saidaLabLiberada
        ) {

            aberturaPortaLab = Math.min(
                1,
                aberturaPortaLab + delta * 0.018
            );
        }

        if (
            !papelAbertoLab &&
            aberturaPortaLab >= 1 &&
            campos[2] >=  comprimentoLab / 2-0.9 &&
            Math.abs(campos[0]) < 1.1
        ) {

            cenarioAtual = 3;

            campos = [0,1.7,-3.5];

            olhoH = 90;
            olhoV = 0;

            teclas = {};

            teclaEAnterior = false;

            pausarTodosOsSons();

            esconderAviso();

            atualizarObjetivos();
        }

        var h = olhoH * Math.PI / 180;

        var v = olhoV * Math.PI / 180;

        return [
            campos[0] + Math.cos(v) * Math.cos(h),
            campos[1] + Math.sin(v),
            campos[2] + Math.cos(v) * Math.sin(h)
        ];
    }

    function blocoLab(
        buffer,cam,proj,x,y,z,sx,sy,sz
    )
    {
        desenharParte(
            buffer,
            cam,
            proj,
            math.identity(4),
            x,y,z,
            sx,sy,sz,
            0
        );
    }

    function desenharMaquinaLab(m,cam,proj)
    {
        var cor =
            m.id === "azul"
            ? cuboAzul
            : m.id === "vermelho"
            ? cuboVermelho
            : cuboVerde;

        blocoLab(
            cuboCinza,
            cam,proj,
            m.x,0.85,m.z,
            1.7,1.7,0.95
        );

        blocoLab(
            cuboCinzaEscuro,
            cam,proj,
            m.x,1.6,m.z-0.51,
            1.45,0.64,0.12
        );

        blocoLab(
            cor,
            cam,proj,
            m.x,1.55,m.z-0.60,
            0.45,0.36,0.10
        );

        blocoLab(
            m.ativa ? cuboVerde : cuboPreto,
            cam,proj,
            m.x+0.51,1.8,m.z-0.60,
            0.15,0.15,0.10
        );

        blocoLab(
            cor,
            cam,proj,
            m.x,1.95,m.z,
            0.48,0.32,0.48
        );
    }

    function desenharPapelLab(p,cam,proj)
    {
        blocoLab(
            cuboCinza,
            cam,proj,
            p.x,0.94,p.z,
            1.7,0.12,1.05
        );

        for (var i of [-1,1]) {

            for (var j of [-1,1]) {

                blocoLab(
                    cuboCinzaEscuro,
                    cam,proj,
                    p.x+i*0.72,
                    0.44,
                    p.z+j*0.41,
                    0.12,0.88,0.12
                );
            }
        }

        blocoLab(
            cuboAmarelo,
            cam,proj,
            p.x,1.055,p.z,
            0.65,0.11,0.52
        );

        for (var i = 0; i < 3; i++) {

            blocoLab(
                cuboCinzaEscuro,
                cam,proj,
                p.x,
                1.114,
                p.z-0.14+i*0.12,
                0.43,0.008,0.023
            );
        }
    }

    function desenharPortaLab(cam,proj)
    {
        var d = aberturaPortaLab * 1.5;
        var z = comprimentoLab / 2;

        for (var lado of [-1,1]) {

            blocoLab(
                cuboCinzaEscuro,
                cam,proj,
                lado*(0.75+d),
                1.55,
                z-0.15,
                1.5,3.1,0.22
            );

            blocoLab(
                cuboCinza,
                cam,proj,
                lado*1.58,
                1.65,
                z-0.25,
                0.22,3.3,0.35
            );
        }

        blocoLab(
            cuboCinza,
            cam,proj,
            0,3.2,z-0.25,
            3.38,0.22,0.35
        );

        blocoLab(
            saidaLabLiberada
            ? cuboVerde
            : cuboVermelho,
            cam,proj,
            0,3.65,z-0.30,
            0.6,0.2,0.15
        );
    }

    function desenharLuminariasLab(cam,proj)
    {
        var luminarias = [
            {x: 11, z: 9},
            {x: 11, z: -5},
            {x: 11, z: -11},

            {x: -2, z: -11},
            {x: -2, z: -3},
            {x: -2, z: 7},
            {x: -2, z: 13},

            {x: -13, z: -10},
            {x: -13, z: 0},
            {x: -13, z: 6}
        ];

        for (var luz of luminarias) {

            blocoLab(
                cuboCinzaEscuro,
                cam,proj,
                luz.x,alturaLab-0.15,luz.z,
                4,0.2,0.55
            );

            blocoLab(
                saidaLabLiberada
                ? cuboBranco
                : cuboVermelho,
                cam,proj,
                luz.x,alturaLab-0.30,luz.z,
                3.8,0.1,0.3
            );
        }
    }

    function desenharVentiladorLab(cam,proj,tempo)
    {
        blocoLab(
            cuboCinzaEscuro,
            cam,proj,
            -8,3.65,15.65,
            2.3,2.3,0.35
        );

        var a = saidaLabLiberada
            ? tempo * 7
            : 0;

        for (var i = 0; i < 4; i++) {

            var r = a + i * Math.PI / 2;

            var c = Math.cos(r);
            var s = Math.sin(r);

            var rot = math.matrix([

                [c,-s,0,0],
                [s, c,0,0],
                [0, 0,1,0],
                [0, 0,0,1]

            ]);

            var modelo = multMats([

                matTrans(-8,3.65,15.38),

                rot,

                matTrans(0.53,0,0),

                matEscala(0.93,0.26,0.13)

            ]);

            desenhar(
                cuboCinza,
                cam,
                proj,
                -1,
                modelo
            );
        }

        blocoLab(
            cuboPreto,
            cam,proj,
            -8,3.65,15.25,
            0.45,0.45,0.2
        );
    }

    function configurarIluminacaoLab(tempo)
    {
        gl.clearColor(0.18,0.19,0.20,1);

        gl.uniform3fv(
            gl.getUniformLocation(prog,"campos"),
            campos
        );

        gl.uniform1f(
            gl.getUniformLocation(prog,"desertMode"),
            0
        );

        gl.uniform3fv(
            gl.getUniformLocation(prog,"skyColor"),
            [0.18,0.19,0.20]
        );

        gl.uniform3fv(
            gl.getUniformLocation(prog,"lightColor"),

            saidaLabLiberada
            ? [1,0.98,0.94]
            : [1,0.65,0.60]
        );

        gl.uniform3fv(
            gl.getUniformLocation(prog,"lightDirection"),
            [-0.2,-1,-0.3]
        );

        gl.uniform3fv(
            gl.getUniformLocation(prog,"lightpos"),

            saidaLabLiberada

            ? [0,4.5,0]

            : [
                6*Math.cos(tempo),
                4.5,
                5*Math.sin(tempo)
            ]
        );
    }

    function desenharLaboratorio(tempoMs)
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

        var target = atualizarCameraLab(delta);

        if (cenarioAtual !== 2) {

            requestAnimationFrame(draw);

            return;
        }

        var proj = createPerspective(
            60,
            gl.canvas.width/gl.canvas.height,
            0.1,
            500
        );

        var cam = createCamera(
            campos,
            target,
            [
                campos[0],
                campos[1]+1,
                campos[2]
            ]
        );

        configurarIluminacaoLab(tempoMs/1000);

        gl.clear(
            gl.COLOR_BUFFER_BIT |
            gl.DEPTH_BUFFER_BIT
        );

        desenhar(pisoLab,cam,proj,2);

        desenhar(paredesLab,cam,proj,3);

        desenhar(tetoLab,cam,proj,-1);

        desenharLabirinto(cam, proj);

        maquinasLab.forEach(function(m) {

            desenharMaquinaLab(m,cam,proj);
        });

        desenharMesaGrandeLab(cam, proj);

        desenharWalterLab(cam, proj);

        desenharGus(cam, proj);

        desenharObjetosExtrasLab(cam, proj);

        desenharPortaLab(cam, proj);

        desenharLuminariasLab(cam,proj);

        desenharVentiladorLab(
            cam,
            proj,
            tempoMs/1000
        );

        atualizarObjetivoLab();

        requestAnimationFrame(draw);
    }

    var configSceneAntesLab = configScene;

    configScene = function()
    {
        configSceneAntesLab();

        configurarLaboratorio();

        if (
            new URLSearchParams(
                window.location.search
            ).get("fase") === "2"
        ) {

            entrarLaboratorio();
        }
    };

    var verificarTrocaAntesLab =
        verificarTrocaDeCenario;

    verificarTrocaDeCenario = function()
    {
        var anterior = cenarioAtual;

        verificarTrocaAntesLab();

        if (
            anterior === 1 &&
            cenarioAtual === 2
        ) {

            entrarLaboratorio();
        }
    };

    var drawAntesLab = draw;

    draw = function(tempoMs)
    {
        if (cenarioAtual === 2) {

            desenharLaboratorio(tempoMs);

        } else {

            drawAntesLab(tempoMs);
        }
    };

    var mesaGrandeLab = {
        x: -16.7,
        z: 2,
        largura: 2.2,
        comprimento: 8
    };

    papeisLab[0].x = -16.1;
    papeisLab[0].z = -0.5;

    papeisLab[1].x = -16.1;
    papeisLab[1].z = 4.5;

    function desenharMesaGrandeLab(cam, proj)
    {
        var x = mesaGrandeLab.x;
        var z = mesaGrandeLab.z;

        blocoLab(
            cuboCinza,
            cam, proj,
            x, 1.05, z,
            2.2, 0.18, 8
        );

        for (var ladoX of [-1, 1]) {

            for (var ladoZ of [-1, 1]) {

                blocoLab(
                    cuboCinzaEscuro,
                    cam, proj,
                    x + ladoX * 0.9,
                    0.48,
                    z + ladoZ * 3.7,
                    0.15, 0.96, 0.15
                );
            }
        }
        
        for (var papel of papeisLab) {

            blocoLab(
                cuboAmarelo,
                cam, proj,
                papel.x,
                1.16,
                papel.z,
                0.55, 0.025, 0.8
            );

            for (var i = 0; i < 4; i++) {

                blocoLab(
                    cuboPreto,
                    cam, proj,
                    papel.x,
                    1.178,
                    papel.z - 0.24 + i * 0.14,
                    0.35, 0.006, 0.025
                );
            }
        }
    }

    var colisaoAntesMesaGrandeLab = colisaoLab;

    colisaoLab = function(x, z)
    {
        if (
            Math.abs(x - mesaGrandeLab.x) <
            mesaGrandeLab.largura / 2 + 0.25 &&

            Math.abs(z - mesaGrandeLab.z) <
            mesaGrandeLab.comprimento / 2 + 0.25
        ) {
            return true;
        }

        return colisaoAntesMesaGrandeLab(x, z);
    };

    var colisaoAntesWalterLab = colisaoLab;

    colisaoLab = function(x,z)
    {
        if (
            modeloWalterLab &&
            Math.hypot(
                x - pontoWalterLab.x,
                z - pontoWalterLab.z
            ) < 0.65
        ) {

            return true;
        }

        return colisaoAntesWalterLab(x,z);
    };

    var paredesLabirinto = [

        {x: 4, z: 13.5, largura: 0.25, comprimento: 5},

        {x: 4, z: 4.1, largura: 0.25, comprimento: 5.8},

        {x: 10.2, z: 1.2, largura: 15.6, comprimento: 0.25},

        {x: 2.4, z: -1.9, largura: 0.25, comprimento: 6.2},

        {x: 2.4, z: -12.25, largura: 0.25, comprimento: 7.5},

        {x: -7.3, z: -3.35, largura: 0.25, comprimento: 25.3},

        {x: -9.4, z: 9.3, largura: 4.2, comprimento: 0.25},

        {x: -15.9, z: 9.3, largura: 4.2, comprimento: 0.25}
    ];

    function desenharLabirinto(cam, proj)
    {
        for (var parede of paredesLabirinto) {

            blocoLab(
                cuboCinza,
                cam, proj,
                parede.x,
                alturaLab / 2,
                parede.z,
                parede.largura,
                alturaLab,
                parede.comprimento
            );
        }
    }

    var colisaoAntesLabirinto = colisaoLab;

    colisaoLab = function(x,z)
    {
        for (var parede of paredesLabirinto) {

            if (
                Math.abs(x - parede.x) <
                parede.largura / 2 + 0.3 &&

                Math.abs(z - parede.z) <
                parede.comprimento / 2 + 0.3
            ) {

                return true;
            }
        }

        return colisaoAntesLabirinto(x,z);
    };

    var colisaoAntesGus = colisaoLab;

    colisaoLab = function(x,z)
    {
        if (
            modeloGus &&
            Math.hypot(
                x - pontoGus.x,
                z - pontoGus.z
            ) < 0.65
        ) {
            return true;
        }

        return colisaoAntesGus(x,z);
    };

    function desenharObjetosExtrasLab(cam, proj)
    {
        if (cenarioAtual !== 2) return;

        if (modeloBarrilMetilamina) {

            desenharModeloOBJ(
                modeloBarrilMetilamina,
                cam, proj,
                -3.2, 0.02, 14.2,
                90
            );

            desenharModeloOBJ(
                modeloBarrilMetilamina,
                cam, proj,
                -5.0, 0.02, 14.2,
                90
            );
        }

        if (modeloMesaLaboratorioOBJ) {

            desenharModeloOBJ(
                modeloMesaLaboratorioOBJ,
                cam, proj,
                -5.4, -0.2, 1.0,
                270
            );
        }

        if (modeloFrascosOBJ) {

            desenharModeloOBJ(
                modeloFrascosOBJ,
                cam, proj,
                -5.4, 1.53, -0.4,
                90
            );
        }

        if (modeloBaldePollos) {

            desenharModeloOBJ(
                modeloBaldePollos,
                cam, proj,
                mesaGrandeLab.x - 0.35,
                1.17,
                mesaGrandeLab.z + 0.7,
                90
            );
        }

        if (modeloCartaoSaul) {

            desenharModeloOBJ(
                modeloCartaoSaul,
                cam, proj,
                mesaGrandeLab.x + 0.35,
                1.18,
                mesaGrandeLab.z + 0.7,
                90
            );
        }
    }

    var colisaoAntesObjetosExtrasLab = colisaoLab;

    colisaoLab = function(x,z)
    {
        if (modeloBarrilMetilamina) {

            if (
                Math.hypot(x + 3.2, z - 14.2) < 0.85 ||
                Math.hypot(x + 5.0, z - 14.2) < 0.85
            ) {
                return true;
            }
        }

        if (modeloMesaLaboratorioOBJ) {

            if (
                Math.abs(x + 5.4) < 0.99 &&
                Math.abs(z - 1.0) < 2.75
            ) {
                return true;
            }
        }

        return colisaoAntesObjetosExtrasLab(x,z);
    };