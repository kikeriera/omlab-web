// Los teléfonos (o las pantallas) salen apilados y se abren al asomar y cada vez que se elige su aparato.
function abanico(a) {
  if (!a || !("IntersectionObserver" in window)) return;
  a.classList.add("junto");
  var o = new IntersectionObserver(function (v) {
    if (!v[0].isIntersecting) return;
    o.disconnect(); setTimeout(function () { a.classList.remove("junto"); }, 250);
  }, { rootMargin: "0px 0px -20% 0px" });
  o.observe(a);
}
// Página App: el menú por aparato. Sin JavaScript no hay menú y se ven todos los aparatos seguidos.
(function () {
  var menu = document.querySelector(".menu-dispositivos");
  if (!menu) return;
  var b = Array.prototype.slice.call(menu.querySelectorAll("[role=tab]"));
  function elige(n, foco) {
    b.forEach(function (x, i) {
      x.setAttribute("aria-selected", i === n); x.tabIndex = i === n ? 0 : -1;
      var panel = document.getElementById(x.getAttribute("aria-controls"));
      panel.hidden = i !== n;
      if (i === n) abanico(panel.querySelector(".abanico"));
    });
    var cual = b[n].id.slice(2); // cada aparato enseña lo suyo; lo común va solo donde aporta
    Array.prototype.forEach.call(document.querySelectorAll("[data-de]"), function (s) { s.toggleAttribute("hidden", s.getAttribute("data-de").split(" ").indexOf(cual) < 0); /* los dibujos svg no tienen la propiedad hidden */ });
    window.dispatchEvent(new Event("resize")); // lo que estaba oculto se mide de nuevo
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
  // «Ver cada función en el iPhone»: cambia de aparato y lleva a la sección.
  Array.prototype.forEach.call(document.querySelectorAll("[data-ir]"), function (x) {
    x.addEventListener("click", function () { b.forEach(function (y, i) { if (y.id === "m-" + x.dataset.ir) elige(i); }); });
  });
  menu.hidden = false;
  elige(0);
  document.documentElement.classList.add("listo"); // desde aquí manda el atributo hidden
})();
// Las flechas de cada carrusel. Sin ellas se desliza igual, con el dedo o con el teclado.
Array.prototype.forEach.call(document.querySelectorAll(".carrusel"), function (lista) {
  var caja = lista.nextElementSibling;
  if (!caja || !caja.classList.contains("flechas")) return;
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
});
// Fotos que pasan solas y minutos que cambian. Con «Reducir movimiento» no se mueve nada; fuera de la vista, tampoco.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  var MIN = [5, 10, 15, 20, 25, 30, 45, 60, 75, 90, 120, 180];
  var ojo = new IntersectionObserver(function (v) { v.forEach(function (e) { e.target.classList.toggle("fuera", !e.isIntersecting); }); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-anima]"), function (caja) {
    var cinta = caja.querySelector(".cinta"), reloj = caja.querySelector(".tiempo"), boton = caja.querySelector(".pausa");
    if (cinta) {
      var suyas = Array.prototype.slice.call(cinta.children), veces = Math.max(1, Math.ceil(6 / suyas.length)), n;
      // Copias para que la fila no se acabe: la mitad del total mide siempre más que la caja.
      for (n = 1; n < veces * 2; n++) suyas.forEach(function (li) {
        var c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelector("img").alt = ""; cinta.appendChild(c);
      });
      cinta.style.setProperty("--dura", suyas.length * veces * 9 + "s");
      cinta.classList.add("corre");
    }
    if (reloj) {
      var rayas = reloj.querySelectorAll("path"), num = reloj.querySelector("b"), i = 0;
      var pon = function () { num.textContent = MIN[i]; Array.prototype.forEach.call(rayas, function (r, k) { r.classList.toggle("no", k > i); }); };
      pon();
      setInterval(function () { if (caja.classList.contains("parado") || caja.classList.contains("fuera")) return; i = (i + 1) % MIN.length; pon(); }, 1400);
    }
    if (caja.classList.contains("rueda")) { // cada frase pasa por el centro y se va desvaneciendo al alejarse
      var frases = caja.querySelectorAll("li"), t = frases.length, f = 0;
      var coloca = function () {
        Array.prototype.forEach.call(frases, function (li, k) {
          var lejos = (k - f + t + Math.floor(t / 2)) % t - Math.floor(t / 2);
          li.style.transform = "translateY(" + lejos * 78 + "px)";
          li.style.opacity = [1, .3, .14, 0][Math.min(3, Math.abs(lejos))];
        });
      };
      caja.classList.add("gira"); coloca();
      setInterval(function () { if (caja.classList.contains("parado") || caja.classList.contains("fuera")) return; f = (f + 1) % t; coloca(); }, 1900);
    }
    var cielo = caja.querySelector(".amanece");
    if (cielo) { // cada cielo aparece encima del anterior; al volver a la noche se quitan todos
      var cielos = cielo.querySelectorAll(".v-pant .toma"), z = 0;
      Array.prototype.forEach.call(cielos, function (im) { im.loading = "eager"; });
      setInterval(function () {
        if (caja.classList.contains("parado") || caja.classList.contains("fuera")) return;
        z = (z + 1) % (cielos.length + 1); // una vuelta más con el cielo azul
        Array.prototype.forEach.call(cielos, function (im, k) { if (z < cielos.length) im.classList.toggle("ve", k <= z); });
      }, 2000);
    }
    boton.hidden = false;
    boton.addEventListener("click", function () {
      boton.setAttribute("aria-label", caja.classList.toggle("parado") ? boton.dataset.escuchar : boton.dataset.parar);
    });
    ojo.observe(caja);
  });

  // La tele es un dibujo: sus pestañas y botones se ajustan al largo del texto de cada idioma.
  var tele = document.getElementById("tv-hoy");
  var medida = document.createElement("canvas").getContext("2d");
  var ajusta = function () {
    var x = 0, anchos = [], pest = tele.querySelectorAll("[data-pest]"), bot = tele.querySelectorAll("[data-boton]");
    // Se mide con un lienzo y no con el texto pintado: así vale aunque la tele esté escondida o se enseñe una copia.
    var ancho = function (g, margen) {
      var t = g.querySelector("text"), c = g.closest("[font-size]");
      medida.font = (c.getAttribute("font-weight") || 400) + " " + c.getAttribute("font-size") + "px Inter, system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif";
      return +t.getAttribute("x") - +g.dataset[margen === 35 ? "pest" : "boton"] + medida.measureText(t.textContent).width + margen;
    };
    Array.prototype.forEach.call(pest, function (g) { anchos.push(ancho(g, 35)); x += anchos[anchos.length - 1]; });
    var ini = 960 - x / 2, pon = function (q, a) { var e = tele.querySelector('[data-tv="' + q + '"]'); for (var k in a) e.setAttribute(k, a[k]); };
    pon("barra", { x: ini - 5, width: x + 10 }); pon("activa", { x: ini, width: anchos[0] }); pon("sombra", { cx: ini + anchos[0] / 2 });
    Array.prototype.forEach.call(pest, function (g, i) { g.setAttribute("transform", "translate(" + (ini - g.dataset.pest) + " 0)"); ini += anchos[i]; });
    var izq = 80;
    Array.prototype.forEach.call(bot, function (g) {
      var a = ancho(g, 36);
      if (!(a > 0)) return;
      g.querySelector("rect").setAttribute("width", a);
      g.setAttribute("transform", "translate(" + (izq - g.dataset.boton) + " 0)");
      izq += a + 33;
    });
  };
  if (tele && tele.querySelector("[data-pest]")) {
    ajusta();
    if (document.fonts && document.fonts.load) {
      // El lienzo no pide la letra por sí solo: se pide aquí y se vuelve a medir cuando llega.
      Promise.all([document.fonts.load("700 26px Inter"), document.fonts.load("500 26px Inter"), document.fonts.ready]).then(ajusta, ajusta);
    }
    document.addEventListener("click", function () { setTimeout(ajusta, 0); });
  }

  // La pantalla del iPad es un dibujo que se reutiliza: sus pestañas y el botón de compartir se centran según el texto.
  // Se mide con un lienzo, porque el molde no se pinta y no se puede medir directamente.
  var ipad = document.getElementById("pant-ipad-progreso"), lienzo = document.createElement("canvas").getContext("2d");
  var largo = function (t) {
    lienzo.font = (t.getAttribute("font-weight") || 400) + " " + t.getAttribute("font-size") + "px Inter, system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif";
    return lienzo.measureText(t.textContent).width;
  };
  var coloca = function () {
    if (!ipad || !ipad.querySelector('[data-ip="barra"]')) return;   // desde el 1-1-2027 la pantalla del iPad es una captura: no hay nada que centrar
    var barra = ipad.querySelector('[data-ip="barra"]'), tabs = ipad.querySelectorAll('[data-ip^="tab"]'), anchos = [], total = 0;
    Array.prototype.forEach.call(tabs, function (t) { anchos.push(largo(t) + 32); total += anchos[anchos.length - 1]; });
    var x = 417 - total / 2;
    barra.setAttribute("x", x - 4.5); barra.setAttribute("width", total + 9);
    Array.prototype.forEach.call(tabs, function (t, i) {
      t.setAttribute("x", x + anchos[i] / 2);
      if (t.getAttribute("data-ip") === "tab1") { var a = ipad.querySelector('[data-ip="activa"]'); a.setAttribute("x", x); a.setAttribute("width", anchos[i]); }
      x += anchos[i];
    });
    var c = ipad.querySelector('[data-ip="compartir"]');
    c.setAttribute("transform", "translate(" + (238 - (23 + largo(c.querySelector("text"))) / 2 - 137) + " 0)");
  };
  if (ipad && lienzo) {
    coloca();
    if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("500 15px Inter"), document.fonts.load("600 15px Inter"), document.fonts.ready]).then(coloca, coloca);
  }
})();

// Vídeo del Vision Pro: empieza al verse y se para al salir de la vista. Con «Reducir movimiento» solo se pone a mano.
(function () {
  var caja = document.querySelector("[data-cine]");
  if (!caja) return;
  var video = caja.querySelector("video"), boton = caja.querySelector(".pausa");
  var quiere = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window, visible = !("IntersectionObserver" in window);
  var pon = function () {
    caja.classList.toggle("parado", !quiere);
    boton.setAttribute("aria-label", quiere ? boton.dataset.parar : boton.dataset.escuchar);
    if (quiere && visible) { var p = video.play(); if (p) p.catch(function (e) { if (e.name === "NotAllowedError") { quiere = false; pon(); } }); }
    else video.pause();
  };
  boton.hidden = false;
  boton.addEventListener("click", function () { quiere = !quiere; pon(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (v) { visible = v[v.length - 1].isIntersecting; pon(); }, { threshold: .25 }).observe(caja);
  pon();
})();
