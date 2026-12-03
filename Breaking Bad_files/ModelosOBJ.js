function objIndice(valor, tamanho)
{
    if (!valor) return -1;

    var n = Number(valor);

    if (!Number.isInteger(n) || n === 0) return -1;

    return n > 0 ? n - 1 : tamanho + n;
}

function lerOBJ(texto)
{
    var vertices = [];
    var uvs = [];
    var normais = [];

    var grupos = new Map();

    var material = "default";
    var arquivoMTL = "";

    var minimo = [Infinity, Infinity, Infinity];
    var maximo = [-Infinity, -Infinity, -Infinity];

    for (var linha of texto.split(/\r?\n/)) {

        linha = linha.split("#")[0].trim();

        if (!linha) continue;

        var p = linha.split(/\s+/);
        var tipo = p.shift();

        if (tipo === "v") {

            var v = p.slice(0, 3).map(Number);

            vertices.push(v);

            for (var k = 0; k < 3; k++) {

                minimo[k] = Math.min(minimo[k], v[k]);
                maximo[k] = Math.max(maximo[k], v[k]);
            }

        } else if (tipo === "vt") {

            uvs.push(p.slice(0, 2).map(Number));

        } else if (tipo === "vn") {

            normais.push(p.slice(0, 3).map(Number));

        } else if (tipo === "mtllib") {

            arquivoMTL = p.join(" ");

        } else if (tipo === "usemtl") {

            material = p.join(" ");

        } else if (tipo === "f") {

            if (!grupos.has(material)) {
                grupos.set(material, []);
            }

            var grupo = grupos.get(material);

            var face = p.map(function(t) {

                var i = t.split("/");

                return [
                    objIndice(i[0], vertices.length),
                    objIndice(i[1], uvs.length),
                    objIndice(i[2], normais.length)
                ];

            });

            for (var j = 1; j < face.length - 1; j++) {

                grupo.push([
                    face[0],
                    face[j],
                    face[j + 1]
                ]);
            }
        }
    }

    if (!vertices.length || !grupos.size) {

        throw new Error("OBJ sem geometria válida.");
    }

    return {
        vertices,
        uvs,
        normais,
        grupos,
        arquivoMTL,
        minimo,
        maximo
    };
}

function lerMTL(texto)
{
    var materiais = new Map();

    var atual = null;

    for (var linha of texto.split(/\r?\n/)) {

        linha = linha.split("#")[0].trim();

        if (!linha) continue;

        var p = linha.split(/\s+/);

        var tipo = p.shift();

        if (tipo === "newmtl") {

            atual = {
                cor: [1, 1, 1],
                emissao: [0, 0, 0],
                textura: null
            };

            materiais.set(p.join(" "), atual);

        } else if (atual && tipo === "Kd") {

            atual.cor = p.slice(0, 3).map(Number);

        } else if (atual && tipo === "Ke") {

            atual.emissao = p.slice(0, 3).map(Number);

        } else if (atual && tipo === "map_Kd") {

            atual.textura = p.join(" ");
        }
    }

    return materiais;
}

async function objLerArquivo(url)
{
    var resposta = await fetch(url);

    if (!resposta.ok) {

        throw new Error("Falha ao carregar " + url);
    }

    return await resposta.text();
}

function objCarregarTextura(url)
{
    return new Promise(function(resolve, reject) {

        var imagem = new Image();

        imagem.onload = function() {

            var textura = gl.createTexture();

            gl.activeTexture(gl.TEXTURE0);

            gl.bindTexture(gl.TEXTURE_2D, textura);

            var flip = gl.getParameter(
                gl.UNPACK_FLIP_Y_WEBGL
            );

            gl.pixelStorei(
                gl.UNPACK_FLIP_Y_WEBGL,
                true
            );

            try {

                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGBA,
                    gl.RGBA,
                    gl.UNSIGNED_BYTE,
                    imagem
                );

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

                resolve(texturas.push(textura) - 1);

            } catch (erro) {

                gl.deleteTexture(textura);

                reject(erro);

            } finally {

                gl.pixelStorei(
                    gl.UNPACK_FLIP_Y_WEBGL,
                    flip
                );
            }
        };

        imagem.onerror = function() {

            reject(
                new Error("Textura não encontrada: " + url)
            );
        };

        imagem.src = url;

    });
}

function objDadosGrupo(obj, faces, cor, tamanho)
{
    var centroX = (
        obj.minimo[0] + obj.maximo[0]
    ) / 2;

    var centroZ = (
        obj.minimo[2] + obj.maximo[2]
    ) / 2;

    var fator = tamanho / Math.max(
        ...obj.maximo.map(function(v, i) {

            return v - obj.minimo[i];

        })
    );

    var dados = [];

    for (var face of faces) {

        var a = obj.vertices[face[0][0]];
        var b = obj.vertices[face[1][0]];
        var c = obj.vertices[face[2][0]];

        var normalFace = normalizar(
            produtoVetorial(
                subtrair(b, a),
                subtrair(c, a)
            )
        );

        for (var indice of face) {

            var v = obj.vertices[indice[0]];

            var uv = obj.uvs[indice[1]] || [0, 0];

            var n = obj.normais[indice[2]] || normalFace;

            dados.push(
                (v[0] - centroX) * fator,
                (v[1] - obj.minimo[1]) * fator,
                (v[2] - centroZ) * fator,

                uv[0],
                uv[1],

                n[0],
                n[1],
                n[2],

                cor[0],
                cor[1],
                cor[2]
            );
        }
    }

    return dados;
}

async function carregarModeloOBJ(caminho, tamanho)
{
    var url = new URL(
        caminho,
        document.baseURI
    );

    var obj = lerOBJ(
        await objLerArquivo(url)
    );

    var materiais = new Map();

    var urlMTL = url;

    if (obj.arquivoMTL) {

        urlMTL = new URL(
            obj.arquivoMTL,
            url
        );

        materiais = lerMTL(
            await objLerArquivo(urlMTL)
        );
    }

    var partes = [];

    var cache = new Map();

    for (var [nome, faces] of obj.grupos) {

        var mat = materiais.get(nome) || {
            cor: [1, 1, 1],
            emissao: [0, 0, 0]
        };

        var cor = Math.max(...mat.emissao) > 0
            ? mat.emissao
            : mat.cor;

        var indiceTextura = -1;

        if (mat.textura) {

            var caminhoTextura = new URL(
                mat.textura,
                urlMTL
            ).href;

            if (!cache.has(caminhoTextura)) {

                cache.set(
                    caminhoTextura,
                    objCarregarTextura(caminhoTextura)
                );
            }

            indiceTextura = await cache.get(
                caminhoTextura
            );
        }

        partes.push({

            buffer: criarBuffer(
                objDadosGrupo(
                    obj,
                    faces,
                    cor,
                    tamanho
                )
            ),

            textura: indiceTextura

        });
    }

    var dimensoes = obj.maximo.map(function(v, i) {
    return v - obj.minimo[i];
});

    var fatorColisao = tamanho / Math.max(...dimensoes);

    partes.colisao = {
        largura: dimensoes[0] * fatorColisao,
        profundidade: dimensoes[2] * fatorColisao
    };

    return partes;
}

function desenharModeloOBJ(
    modelo, cam, proj, x, y, z, rotacao
)
{
    var matriz = multMats([

        matTrans(x, y, z),

        matRotY(rotacao)

    ]);

    for (var parte of modelo) {

        desenhar(
            parte.buffer,
            cam,
            proj,
            parte.textura,
            matriz
        );
    }
}

var modeloVan = null;

var configSceneOriginal = configScene;

var desenharEntregaOriginal = desenharPontoEntrega;

configScene = function()
{
    configSceneOriginal();

    carregarModeloOBJ(
        "modelos/van/van.obj",
        8.0
    )

    .then(function(modelo) {

        modeloVan = modelo;

        console.log(
            "Van carregada:",
            modelo.length,
            "materiais."
        );

    })

    .catch(function(erro) {

        console.error(
            "Erro ao carregar a van:",
            erro
        );

    });
};

desenharPontoEntrega = function(cam, proj, tempo)
{
    if (!modeloVan) {

        desenharEntregaOriginal(
            cam,
            proj,
            tempo
        );

        return;
    }

    desenharModeloOBJ(
        modeloVan,
        cam,
        proj,
        pontoEntrega.x + 3.7,
        0.02,
        pontoEntrega.z,
        0
    );
};

var modeloWalter = null;

var pontoWalter = {
    x: pontoEntrega.x + 0.8,
    z: pontoEntrega.z - 0.8,
    rotacao: 180
};

var configSceneComVan = configScene;

configScene = function()
{
    configSceneComVan();

    carregarModeloOBJ(
        "modelos/walter/walter.obj",
        1.80
    )

    .then(function(modelo) {

        modeloWalter = modelo;

        console.log("Walter carregado com sucesso.");

    })

    .catch(function(erro) {

        console.error(
            "Erro ao carregar Walter:",
            erro
        );

    });
};

var desenharPontoEntregaComVan = desenharPontoEntrega;

desenharPontoEntrega = function(cam, proj, tempo)
{
    desenharPontoEntregaComVan(
        cam,
        proj,
        tempo
    );

    if (modeloWalter) {

        desenharModeloOBJ(
            modeloWalter,
            cam,
            proj,
            pontoWalter.x,
            0.02,
            pontoWalter.z,
            pontoWalter.rotacao
        );
    }
};

var modeloFrasco = null;

var configSceneComFrasco = configScene;

configScene = function()
{
    configSceneComFrasco();

    carregarModeloOBJ(
        "modelos/frasco/frasco.obj",
        0.8
    )

    .then(function(modelo) {

        modeloFrasco = modelo;

        console.log("Frasco carregado com sucesso.");

    })

    .catch(function(erro) {

        console.error("Erro ao carregar o frasco:", erro);

    });
};

var desenharFrascoOriginal = desenharFrascoModelo;

desenharFrascoModelo = function(
    cam, proj, x, y, z, rot, escala
)
{
    if (!modeloFrasco) {

        desenharFrascoOriginal(
            cam, proj, x, y, z, rot, escala
        );

        return;
    }

    var matriz = multMats([

        matTrans(x, y, z),

        matRotY(rot),

        matEscala(escala, escala, escala)

    ]);

    for (var parte of modeloFrasco) {

        desenhar(
            parte.buffer,
            cam,
            proj,
            parte.textura,
            matriz
        );
    }
};

var modeloMascara = null;

var configSceneComMascara = configScene;

configScene = function()
{
    configSceneComMascara();

    carregarModeloOBJ(
        "modelos/mascara/mascara.obj",
        0.85
    )

    .then(function(modelo) {

        modeloMascara = modelo;

        console.log("Máscara carregada com sucesso.");

    })

    .catch(function(erro) {

        console.error("Erro ao carregar a máscara:", erro);

    });
};

function desenharMascaraModelo(
    cam, proj, x, y, z, rot, escala
)
{
    if (!modeloMascara) return;

    var matriz = multMats([

        matTrans(x, y, z),

        matRotY(rot),

        matEscala(escala, escala, escala)

    ]);

    for (var parte of modeloMascara) {

        desenhar(
            parte.buffer,
            cam,
            proj,
            parte.textura,
            matriz
        );
    }
}
var modeloTraje = null;

var configSceneComTraje = configScene;

configScene = function()
{
    configSceneComTraje();

    carregarModeloOBJ(
        "modelos/traje/traje.obj",
        1.75
    )

    .then(function(modelo) {

        modeloTraje = modelo;

        console.log("Traje carregado com sucesso.");

    })

    .catch(function(erro) {

        console.error("Erro ao carregar o traje:", erro);

    });
};

var desenharTrajeOriginal = desenharTrajeModelo;

desenharTrajeModelo = function(
    cam, proj, x, y, z, rot, escala
)
{
    if (!modeloTraje) {

        desenharTrajeOriginal(
            cam, proj, x, y, z, rot, escala
        );

        return;
    }

    var matriz = multMats([

        matTrans(x, y, z),

        matRotY(rot),

        matEscala(escala, escala, escala)

    ]);

    for (var parte of modeloTraje) {

        desenhar(
            parte.buffer,
            cam,
            proj,
            parte.textura,
            matriz
        );
    }
};

var modeloWalterLab = null;

var pontoWalterLab = {
    x: -10.5,
    z: 2,
    rotacao: 180
};

var configSceneComWalterLab = configScene;

configScene = function()
{
    configSceneComWalterLab();

    carregarModeloOBJ(
        "modelos/walterLab/walterLab.obj",
        2.15
    )

    .then(function(modelo) {

        modeloWalterLab = modelo;

        console.log("Walter do laboratório carregado.");

    })

    .catch(function(erro) {

        console.error(
            "Erro ao carregar Walter do laboratório:",
            erro
        );
    });
};

function desenharWalterLab(cam, proj)
{
    if (!modeloWalterLab) return;

    desenharModeloOBJ(
        modeloWalterLab,
        cam,
        proj,
        pontoWalterLab.x,
        0.02,
        pontoWalterLab.z,
        pontoWalterLab.rotacao
    );
}

var modeloGus = null;

var pontoGus = {
    x: -14.5,
    z: 6,
    rotacao: 0
};

var configSceneComGus = configScene;

configScene = function()
{
    configSceneComGus();

    carregarModeloOBJ(
        "modelos/gus/gus.obj",
        2.30
    )

    .then(function(modelo) {

        modeloGus = modelo;

        console.log("Gus carregado com sucesso.");

    })

    .catch(function(erro) {

        console.error("Erro ao carregar Gus:", erro);

    });
};

function desenharGus(cam, proj)
{
    if (!modeloGus) return;

    desenharModeloOBJ(
        modeloGus,
        cam,
        proj,
        pontoGus.x,
        0.02,
        pontoGus.z,
        pontoGus.rotacao
    );
}

var modeloBarrilMetilamina = null;
var modeloBaldePollos = null;
var modeloCartaoSaul = null;
var modeloMesaLaboratorioOBJ = null;
var modeloFrascosOBJ = null;

var configSceneAntesObjetosFase2 = configScene;

configScene = function()
{
    configSceneAntesObjetosFase2();

    carregarModeloOBJ(
        "modelos/metilamina/metilamina.obj", 1.8
    ).then(function(modelo) {
        modeloBarrilMetilamina = modelo;
        console.log("Barril carregado.");
    }).catch(console.error);

    carregarModeloOBJ(
        "modelos/bucket/lospolloshermanos_bucket.obj", 0.85
    ).then(function(modelo) {
        modeloBaldePollos = modelo;
        console.log("Balde carregado.");
    }).catch(console.error);

    carregarModeloOBJ(
        "modelos/cartao_saul/better_call_saul_business_card.obj", 0.55
    ).then(function(modelo) {
        modeloCartaoSaul = modelo;
        console.log("Cartão carregado.");
    }).catch(console.error);

    carregarModeloOBJ(
        "modelos/mesa_lab/labtable2.obj", 5.0
    ).then(function(modelo) {
        modeloMesaLaboratorioOBJ = modelo;
        console.log("Mesa carregada.");
    }).catch(console.error);

    carregarModeloOBJ(
        "modelos/frascos/chemistry_glassware.obj", 1.35
    ).then(function(modelo) {
        modeloFrascosOBJ = modelo;
        console.log("Frascos carregados.");
    }).catch(console.error);
};