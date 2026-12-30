// Página App: el menú por dispositivo. Sin JavaScript no hay menú y se ven todos los textos seguidos.
(function () {
  var menu = document.querySelector(".menu-dispositivos");
  if (!menu) return;
  var b = Array.prototype.slice.call(menu.querySelectorAll("[role=tab]"));
  function elige(n, foco) {
    b.forEach(function (x, i) {
      x.setAttribute("aria-selected", i === n); x.tabIndex = i === n ? 0 : -1;
      document.getElementById(x.getAttribute("aria-controls")).hidden = i !== n;
    });
    var p = b[n].parentNode; // en el móvil la barra se desliza: la opción elegida, siempre a la vista
    p.scrollLeft = b[n].offsetLeft - (p.clientWidth - b[n].offsetWidth) / 2;
    if (foco) b[n].focus({ preventScroll: true });
  }
  b.forEach(function (x, i) {
    x.addEventListener("click", function () { elige(i); });
    x.addEventListener("keydown", function (e) {
      var n = { ArrowRight: (i + 1) % b.length, ArrowLeft: (i + b.length - 1) % b.length, Home: 0, End: b.length - 1 }[e.key];
      if (n !== undefined) { e.preventDefault(); elige(n, true); }
    });
  });
  menu.hidden = false;
  elige(0);
})();
// Las flechas del carrusel. Sin ellas se desliza igual, con el dedo o con el teclado.
(function () {
  var lista = document.querySelector(".carrusel"), caja = document.querySelector(".flechas");
  if (!lista || !caja) return;
  var b = caja.querySelectorAll("button"), quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
  function mueve(s) { lista.scrollBy({ left: s * (lista.firstElementChild.offsetWidth + 20), behavior: quieto.matches ? "auto" : "smooth" }); }
  function estado() {
    var max = lista.scrollWidth - lista.clientWidth;
    caja.hidden = max < 4;
    b[0].disabled = lista.scrollLeft < 4; b[1].disabled = lista.scrollLeft > max - 4;
  }
  b[0].addEventListener("click", function () { mueve(-1); });
  b[1].addEventListener("click", function () { mueve(1); });
  lista.addEventListener("scroll", estado, { passive: true });
  window.addEventListener("resize", estado);
  estado();
})();
