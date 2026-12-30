// El teléfono está fijo y el contenido de su pantalla sube con el scroll, hasta el final: Programa (portada) y Progreso (App).
(function () {
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
  function entre(v) { return Math.max(0, Math.min(1, v)); }
  var rieles = Array.prototype.slice.call(document.querySelectorAll(".riel.con-tira")).map(function (r) {
    return { riel: r, fila: r.closest(".riel-fila"), tel: r.querySelector(".sube"), pant: r.querySelector(".v-pant"), arriba: r.querySelector(".s-arriba") };
  });
  function subidas() {
    if (quieto.matches) return;
    rieles.forEach(function (x) {
      var e = getComputedStyle(x.riel), rec = parseFloat(e.getPropertyValue("--rec")), vel = parseFloat(e.getPropertyValue("--vel")) || 1, ancho = x.pant.clientWidth;
      if (!ancho || !rec) return;
      // En la fila de tres (ordenador) se queda fija la fila entera; en lo demás, solo el teléfono.
      var enFila = x.fila && getComputedStyle(x.tel).position !== "sticky";
      var caja = enFila ? x.fila : x.riel, pieza = enFila ? x.fila.firstElementChild : x.tel;
      var bajado = pieza.getBoundingClientRect().top - caja.getBoundingClientRect().top;
      var s = Math.max(0, Math.min(rec, bajado * vel / ancho));
      if (x.riel.closest(".alza")) { // en la tarjeta de App: sube mientras el teléfono cruza la pantalla
        var c = x.tel.getBoundingClientRect(), alto = window.innerHeight;
        s = rec * entre((alto * 0.5 - c.top) / c.height);
      }
      x.pant.style.setProperty("--s", s.toFixed(4));
      // Como en iOS: al esconderse el título grande aparece la barra con el pequeño.
      x.arriba.style.opacity = entre((s - 0.07) / 0.06).toFixed(3);
    });
  }
  subidas();
  window.addEventListener("scroll", subidas, { passive: true });
  window.addEventListener("resize", subidas);
  window.addEventListener("load", subidas);
})();
