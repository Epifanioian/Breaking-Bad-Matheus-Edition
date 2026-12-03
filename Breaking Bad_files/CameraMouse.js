var sensibilidadeMouse = 0.15;

function capturarMouse()
{
    var canvas = document.getElementById("glcanvas1");

    if (document.pointerLockElement !== canvas) {

        canvas.requestPointerLock();
    }
}

document.addEventListener("click", function(e)
{
    if (e.target.id === "glcanvas1") {

        capturarMouse();
    }
});

document.addEventListener("mousemove", function(e)
{
    var canvas = document.getElementById("glcanvas1");

    if (document.pointerLockElement !== canvas) return;

    if (typeof menuAtivo !== "undefined" &&
        menuAtivo) return;

    if (typeof dialogoAtivo !== "undefined" &&
        dialogoAtivo) return;

    if (typeof papelAbertoLab !== "undefined" &&
        papelAbertoLab) return;

    if (typeof cutsceneAtiva !== "undefined" &&
        cutsceneAtiva) return;

    if (typeof transicaoVanAtiva !== "undefined" &&
        transicaoVanAtiva) return;
    
    if (typeof transicaoVanAtiva !== "undefined" &&
        transicaoVanAtiva) return;

    if (typeof dialogoLabAtivo !== "undefined" &&
        dialogoLabAtivo) return;

    if (typeof falhouMissaoLab !== "undefined" &&
        falhouMissaoLab) return;
    
    if (typeof dialogoSaulAtivo !== "undefined" &&
    dialogoSaulAtivo) return;
    
    if (
    typeof resultadoCombate3 !== "undefined" &&
    resultadoCombate3
    ) return;
    
    
    
    
    olhoH += e.movementX * sensibilidadeMouse;

    olhoV -= e.movementY * sensibilidadeMouse;

    olhoV = Math.max(-89, Math.min(89, olhoV));
});

document.addEventListener("pointerlockchange", function()
{
    if (!document.pointerLockElement) {

        teclas = {};

        pausarTodosOsSons();
    }
});