// Formulario de contacto: se envía sin salir de la página. Sin JavaScript, el formulario funciona igual y vuelve aquí con el aviso.
(function () {
  var f = document.querySelector(".formulario");
  if (!f || !window.fetch) return;
  var boton = f.querySelector("button"), bien = document.getElementById("enviado"), mal = document.getElementById("error");
  function ensena(aviso) { aviso.classList.add("visible"); aviso.focus(); }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (boton.disabled) return;
    boton.disabled = true; mal.classList.remove("visible");
    fetch(f.action, { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); f.hidden = true; ensena(bien); })
      .catch(function () { ensena(mal); })
      .then(function () { boton.disabled = false; });
  });
})();
