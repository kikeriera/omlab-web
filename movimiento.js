// Encaja en tu vida: los apartados se abren solos, uno tras otro, y la imagen cambia con ellos (Kike, 31-12-2026).
// Lleva botón de pausa y se para fuera de la vista. Sin GSAP o con «Reducir movimiento» no avanza solo: se abre a mano.
(function () {
  var panel = document.querySelector(".panel.gira");
  if (!panel) return;
  var items = Array.prototype.slice.call(panel.querySelectorAll("details")), fotos = panel.querySelectorAll(".visor > *");
  function foto(n) { Array.prototype.forEach.call(fotos, function (f, k) { f.classList.toggle("ve", k === n); }); }
  if (!window.gsap || !window.ScrollTrigger || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(function (d, n) { d.addEventListener("toggle", function () { if (d.open) foto(n); }); });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  Array.prototype.forEach.call(fotos, function (f) { f.loading = "eager"; });
  var actual = 0, barra = null, parado = false, fuera = true, boton = panel.querySelector(".pausa");
  items.forEach(function (d) { d.removeAttribute("name"); }); // lo de abrir uno y cerrar el otro lo lleva este código, para poder animarlo
  function corre() {
    if (barra) barra.kill();
    items.forEach(function (d) { gsap.set(d.querySelector(".avance"), { scaleX: 0 }); });
    barra = gsap.to(items[actual].querySelector(".avance"), { scaleX: 1, duration: 7, ease: "none", paused: parado || fuera,
      onComplete: function () { abre((actual + 1) % items.length); } });
  }
  function abre(n) {
    var sale = items[actual], entra = items[n];
    if (sale !== entra) {
      var c = sale.querySelector(".dentro");
      gsap.to(c, { height: 0, opacity: 0, duration: .45, ease: "power2.inOut", overwrite: true, onComplete: function () { sale.open = false; gsap.set(c, { clearProps: "all" }); } });
      entra.open = true;
      gsap.fromTo(entra.querySelector(".dentro"), { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: .55, ease: "power2.inOut", overwrite: true, clearProps: "height" });
    }
    actual = n; foto(n); corre();
  }
  items.forEach(function (d, n) {
    d.querySelector("summary").addEventListener("click", function (e) { e.preventDefault(); abre(n); });
  });
  boton.hidden = false;
  boton.addEventListener("click", function () {
    parado = panel.classList.toggle("parado");
    boton.setAttribute("aria-label", parado ? boton.dataset.escuchar : boton.dataset.parar);
    if (barra) barra.paused(parado || fuera);
  });
  ScrollTrigger.create({ trigger: panel, start: "top 85%", end: "bottom 15%", onToggle: function (t) { fuera = !t.isActive; if (barra) barra.paused(parado || fuera); } });
  corre();
})();

// Página App: movimiento al bajar, con GSAP (Kike, 31-12-2026). Sin GSAP, o con «Reducir movimiento», la página se queda quieta y entera.
(function () {
  if (!window.gsap || !window.ScrollTrigger || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var todas = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // 1. Cada función, de cerca: cada tarjeta se queda fija y la siguiente sube y la cubre.
  var pila = todas("#funciones .recorrido");
  // Si alguna tarjeta no cabe en la pantalla (móvil), cada una baja entera y se queda fija al verse su final;
  // la siguiente la cubre y, al acabar la última, suben todas juntas (Kike, 31-12-2026).
  var zona = document.getElementById("funciones");
  function coloca() {
    zona.classList.remove("ventana");
    pila.forEach(function (c) { c._hueco.style.height = "0px"; gsap.set(c.children, { y: 0 }); });
    var justa = pila.some(function (c) { return window.innerHeight - c.offsetHeight <= 96; });
    zona.classList.toggle("ventana", justa);
    pila.forEach(function (c, n) {
      c.style.setProperty("--n", n);
      if (justa) {
        // En móvil la tarjeta baja entera con el dedo, sin moverla por código (temblaba), y se queda fija cuando
        // se ve su final; la siguiente sube y la cubre (Kike, 31-12-2026).
        c.style.top = "";
        c._resto = 0;
        c.style.setProperty("--alto", c.offsetHeight + "px");
      } else {
        c._resto = 0;
        c.style.top = Math.max(24, (window.innerHeight - c.offsetHeight) / 2 - 24) + n * 12 + "px"; // centrada, cada una un poco más abajo
      }
    });
  }
  if (pila.length) {
    zona.classList.add("apila");
    pila.forEach(function (c) { c._hueco = document.createElement("div"); c._hueco.setAttribute("aria-hidden", "true"); c.after(c._hueco); });
    coloca();
    ScrollTrigger.addEventListener("refreshInit", coloca);
    pila.forEach(function (c, n) {
      gsap.to(c.children, { y: function () { return -c._resto; }, ease: "none",
        scrollTrigger: { trigger: c, start: function () { return "top " + (12 + n * 10); }, end: function () { return "+=" + Math.max(1, c._resto); }, scrub: true, invalidateOnRefresh: true } });
    });
    // Los marcos de iPhone no se encogen ni se apagan (normas de Apple): la tarjeta de debajo se queda como está.
  }

  // 2. Titulares y fichas entran con suavidad al asomar, una sola vez.
  var entran = todas(".bloque:not(.portada-app):not(#compra-universal) > h2, .bloque > .fila-titulo, .bloque:not(.portada-app):not(#compra-universal) > .entrada, .bloque > .sobre, .pareja > .ficha-app, .bloque > .lugares, .valores li")
    .filter(function (e) { return !e.querySelector(".pantalla:not(.simple), .riel, .alto:not(.simple), .ancha:not(.tele-patas):not(.relojes), .h-tv, .casa"); }); // los marcos de Apple no se mueven
  gsap.set(entran, { opacity: 0, y: 36 });
  ScrollTrigger.batch(entran, { start: "top 88%", once: true, onEnter: function (v) {
    // Lo de los aparatos que no se están mirando queda listo al momento: en la misma cola, tardaba segundos en verse.
    var seven = v.filter(function (e) { return e.offsetHeight; });
    gsap.set(v.filter(function (e) { return !e.offsetHeight; }), { opacity: 1, clearProps: "transform" });
    if (seven.length) gsap.to(seven, { opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .12, overwrite: true, clearProps: "transform" });
  } });

  // 2b. Un solo pago: del gris de la web, con una frase que se enciende palabra a palabra, a la ilustración de la sesión
  // a pantalla completa; al bajar, la cámara se aleja hasta dejarla en la tele (Kike, 1-1-2027: «no hace falta poner el sol obligado»).
  // Solo se mueve la pantalla, que es un dibujo propio: el marco oficial de Apple está quieto en su sitio.
  var pago = document.getElementById("compra-universal"), tele = pago && pago.querySelector(".familia .tv .vec");
  if (tele) {
    var frase = pago.querySelector(".lejos-texto"), gris = document.createElement("div"), lejos = 1, foco = "50% 50%", paso = { t: 0 };
    gris.className = "lejos-gris"; pago.appendChild(gris);
    pago.classList.add("lejos");
    frase.innerHTML = "<span>" + frase.textContent.trim().split(/\s+/).map(function (p) { return "<span>" + p + "</span>"; }).join(" ") + "</span>";
    var mide = function () {
      gsap.set(tele, { scale: 1 });
      var r = tele.getBoundingClientRect(), p = pago.getBoundingClientRect(), an = document.documentElement.clientWidth, al = window.innerHeight;
      lejos = Math.max(1.05, an / r.width, al / r.height) * 1.02;
      // Punto que no se mueve al alejarse: con él, la ilustración empieza centrada y cubriendo la pantalla.
      var fijo = function (medio, centro) { return (medio - lejos * centro) / (1 - lejos); };
      foco = (fijo(an / 2, r.left + r.width / 2) - r.left) + "px " + (fijo(al / 2, r.top - p.top + r.height / 2) - (r.top - p.top)) + "px";
      pon();
    };
    var pon = function () {
      gsap.set(tele, { scale: Math.pow(lejos, 1 - paso.t), transformOrigin: foco });
      tele.parentNode.classList.toggle("quieta", paso.t >= 1);
      // Los botones y los textos de la tele aparecen cuando ya está llegando a su sitio.
      tele.style.setProperty("--mandos", Math.max(0, Math.min(1, (paso.t - .6) / .35)).toFixed(3));
    };
    mide();
    ScrollTrigger.addEventListener("refresh", mide);
    gsap.timeline({ scrollTrigger: { trigger: pago, start: "top top", end: "+=400%", pin: true, scrub: .6 } })
      .to(frase.querySelectorAll("span span"), { color: "rgba(29, 29, 31, 1)", duration: .3, stagger: .1, ease: "none" })
      .to(frase, { opacity: 0, duration: .5, ease: "none" }, "+=.4")
      .to(gris, { opacity: 0, duration: 1, ease: "power1.inOut" }, "<.15")
      .to(paso, { t: 1, duration: 3, ease: "power1.inOut", onUpdate: pon }, "-=.15");
  }

  // 3. Del metro al mar: la primera fotografía se queda fija y la segunda aparece por un círculo que nace en el centro
  // (no se ve hasta que empieza a crecer) y crece al bajar hasta llenar la pantalla (Kike, 31-12-2026).
  var sol = document.querySelector(".sol");
  if (sol) {
    var circulo = { r: 0 }; // nombre propio: «radio» es el del sol de la tele
    // Cada foto va en su marco: el marco recorta (el círculo no se mueve) y la foto, más alta, se desliza por dentro.
    var marcos = [".antes", ".despues"].map(function (q) {
      var f = sol.querySelector(q), m = document.createElement("span");
      m.className = "capa " + q.slice(1); f.className = ""; f.loading = "eager";
      f.before(m); m.appendChild(f); return m;
    }), antes = marcos[0].firstChild, luego = marcos[1].firstChild;
    sol.classList.add("fijo");
    gsap.timeline({ scrollTrigger: { trigger: sol, start: "top top", end: "+=150%", pin: true, scrub: .5, invalidateOnRefresh: true } })
      .to(circulo, { r: 1, ease: "power2.in", duration: 1, onUpdate: function () {
        marcos[1].style.clipPath = "circle(" + (circulo.r * Math.hypot(sol.offsetWidth, sol.offsetHeight) / 2 * 1.02).toFixed(1) + "px at 50% 50%)"; } }, 0)
      .fromTo(luego, { scale: 1.18 }, { scale: 1, ease: "none", duration: 1 }, 0)
      .to(sol.querySelector(".frase"), { y: -40, opacity: 0, ease: "none", duration: .5 }, .1);
    // Parallax (Kike, 31-12-2026): desde que la sección asoma hasta que se va, las dos fotos se deslizan en sentidos contrarios.
    var hueco = function (k) { return function () { return k * sol.offsetHeight; }; };
    gsap.timeline({ defaults: { ease: "none", duration: 1 }, scrollTrigger: { trigger: sol.parentNode, start: "top bottom", end: "bottom top", scrub: .5, invalidateOnRefresh: true } })
      .fromTo(antes, { y: hueco(-.13) }, { y: hueco(.13) }, 0)
      .fromTo(luego, { y: hueco(.13) }, { y: hueco(-.06) }, 0);
  }

  // Al cambiar de aparato cambia el alto de la página: se mide todo otra vez.
  todas(".menu-dispositivos [role=tab], [data-ir]").forEach(function (b) { b.addEventListener("click", function () { ScrollTrigger.refresh(); }); });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
