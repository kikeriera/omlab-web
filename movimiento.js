// Página App: movimiento al bajar, con GSAP (Kike, 31-12-2026). Sin GSAP, o con «Reducir movimiento», la página se queda quieta y entera.
(function () {
  if (!window.gsap || !window.ScrollTrigger || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var todas = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // 1. Cada función, de cerca: cada tarjeta se queda fija y la siguiente sube y la cubre.
  var pila = todas("#funciones .recorrido");
  function coloca() {
    pila.forEach(function (c, n) {
      var alto = c.offsetHeight, hueco = window.innerHeight - alto;
      // Si cabe, se para centrada (cada una un poco más abajo); si no cabe, cuando se ha visto entera.
      c.style.top = (hueco > 96 ? Math.max(24, hueco / 2 - 24) + n * 12 : hueco - 16) + "px";
    });
  }
  if (pila.length) {
    document.getElementById("funciones").classList.add("apila");
    coloca();
    ScrollTrigger.addEventListener("refreshInit", coloca);
    pila.forEach(function (c, n) {
      if (!pila[n + 1]) return;
      gsap.to(c, { scale: .94, opacity: .5, transformOrigin: "50% 0%", ease: "none",
        scrollTrigger: { trigger: pila[n + 1], start: "top 90%", end: "top 20%", scrub: true } });
    });
  }

  // 2. Titulares y fichas entran con suavidad al asomar, una sola vez.
  var entran = todas(".bloque:not(.portada-app) > h2, .bloque > .fila-titulo, .bloque:not(.portada-app) > .entrada, .bloque > .sobre, .pareja > .ficha-app, .bloque > .lugares, .bloque > .panel:not(.recorrido), .valores li, .familia");
  gsap.set(entran, { opacity: 0, y: 36 });
  ScrollTrigger.batch(entran, { start: "top 88%", once: true, onEnter: function (v) {
    gsap.to(v, { opacity: 1, y: 0, duration: .9, ease: "power3.out", stagger: .12, overwrite: true, clearProps: "transform" });
  } });

  // 3. El sol: la noche se queda fija y el sol crece desde el centro hasta ser el fondo de lo que viene.
  var sol = document.querySelector(".sol");
  if (sol) {
    var disco = sol.querySelector(".disco");
    sol.classList.add("fijo");
    gsap.timeline({ scrollTrigger: { trigger: sol, start: "top top", end: "+=130%", pin: true, scrub: .5, invalidateOnRefresh: true } })
      .to(disco, { scale: function () { return Math.hypot(window.innerWidth, window.innerHeight) / disco.offsetWidth * 1.08; }, ease: "power2.in", duration: 1 }, 0)
      .to(sol.querySelector(".frase"), { y: -40, opacity: 0, ease: "none", duration: .45 }, 0)
      .to(sol.querySelectorAll(".estrellas, .mar"), { opacity: 0, ease: "none", duration: .5 }, 0)
      .to(disco, { backgroundColor: "#f5f5f7", boxShadow: "0 0 0 0 rgba(255,231,163,0)", ease: "none", duration: .4 }, .6);
  }

  // Al cambiar de aparato cambia el alto de la página: se mide todo otra vez.
  todas(".menu-dispositivos [role=tab], [data-ir]").forEach(function (b) { b.addEventListener("click", function () { ScrollTrigger.refresh(); }); });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
