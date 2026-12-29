// Omlab, web de la app.
// Un solo cielo fijo. Al bajar por la página el sol sube y los colores pasan de una escena a la siguiente.
// Con «Reducir movimiento» no hay desplazamientos: el cielo y las fotos cambian de escena con un fundido.

(function () {
  // Los mismos cielos de la app (app/Omlab/Recursos/contenido.json): semanas 1 a 8 y el del final del programa.
  var CIELOS = [
    { a: "#2b3354", m: "#96667f", o: "#f3b48a", s: "#fde0c0", e: "#262a40", d: "#0a0f1e" },
    { a: "#23405f", m: "#5f8fb5", o: "#cfe3ee", s: "#fbfdff", e: "#1f3347", d: "#0a1622" },
    { a: "#4b4466", m: "#c9965f", o: "#fbd98e", s: "#fff6d8", e: "#3a3327", d: "#14110a" },
    { a: "#3a2f5e", m: "#8e77b8", o: "#e9c3dc", s: "#fdeaf3", e: "#2a2545", d: "#0f0c20" },
    { a: "#3f7d8c", m: "#8fc4c0", o: "#f6ecd0", s: "#fffdf5", e: "#274449", d: "#0f2226" },
    { a: "#4a2f4a", m: "#d0706a", o: "#fbb99a", s: "#ffe9d6", e: "#3a2433", d: "#160c16" },
    { a: "#1f2550", m: "#5a5ea8", o: "#f0b7a8", s: "#ffe6d8", e: "#1c2140", d: "#090b1c" },
    { a: "#3d3a5c", m: "#c97b6b", o: "#f8c58f", s: "#fff0d0", e: "#2e2a3c", d: "#120f1c" },
    { a: "#2b4f64", m: "#79bac3", o: "#f4e7cd", s: "#fffceb", e: "#24343d", d: "#091115" }
  ];
  var CLAVES = ["a", "m", "o", "s", "e", "d"];

  var cielo = document.getElementById("cielo");
  var escenas = Array.prototype.slice.call(document.querySelectorAll(".escena"));
  var fotos = Array.prototype.slice.call(document.querySelectorAll("#fotos img"));
  var sombra = document.querySelector("#fotos .sombra");
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
  var conGsap = !!(window.gsap && window.ScrollTrigger);

  function datos(el) {
    return { c: CIELOS[+el.dataset.cielo], sol: +el.dataset.sol, hor: +el.dataset.hor };
  }
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mezcla(x, y, t) {
    var p = rgb(x), q = rgb(y);
    return "rgb(" + p.map(function (v, i) { return Math.round(v + (q[i] - v) * t); }).join(",") + ")";
  }
  function entre(v) { return Math.max(0, Math.min(1, v)); }

  // Estrellas: puntos fijos, repartidos siempre igual.
  (function () {
    var caja = cielo.querySelector(".estrellas"), n = 90, semilla = 7;
    function azar() { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; }
    for (var i = 0; i < n; i++) {
      var e = document.createElement("i"), t = 1 + azar() * 1.6;
      e.style.cssText = "left:" + (azar() * 100).toFixed(2) + "%;top:" + (azar() * 78).toFixed(2) + "%;width:" + t.toFixed(1) + "px;height:" + t.toFixed(1) + "px;opacity:" + (0.35 + azar() * 0.6).toFixed(2);
      caja.appendChild(e);
    }
  })();

  // Pinta el cielo y las fotos en el punto p: 0 es la primera escena, 1,5 a medio camino entre la segunda y la tercera.
  function pinta(p) {
    p = Math.max(0, Math.min(escenas.length - 1, p));
    var i = Math.floor(p), t = p - i;
    var x = datos(escenas[i]), y = datos(escenas[Math.min(i + 1, escenas.length - 1)]);
    CLAVES.forEach(function (k) { cielo.style.setProperty("--" + k, mezcla(x.c[k], y.c[k], t)); });
    var s = mezcla(x.c.s, y.c.s, t).slice(4, -1);
    cielo.style.setProperty("--s6", "rgba(" + s + ",.55)");
    cielo.style.setProperty("--s0", "rgba(" + s + ",0)");
    cielo.style.setProperty("--s3", "rgba(" + s + ",.22)");
    cielo.style.setProperty("--s1", "rgba(" + s + ",.07)");
    var hor = x.hor + (y.hor - x.hor) * t, sol = x.sol + (y.sol - x.sol) * t;
    cielo.style.setProperty("--hor", (hor * 100).toFixed(2) + "vh");
    cielo.style.setProperty("--sol-y", ((hor - sol) * 100).toFixed(2) + "vh");
    cielo.style.setProperty("--noche", entre(1 - p * 0.9).toFixed(3));

    // Cada foto se ve entera en su escena y se va fundiendo al acercarse a las vecinas.
    var total = 0;
    fotos.forEach(function (f) {
      var o = 0;
      escenas.forEach(function (esc, n) {
        if (esc.dataset.foto === f.dataset.foto) o = Math.max(o, entre(1.75 - Math.abs(p - n) * 2.5));
      });
      f.style.opacity = o.toFixed(3);
      if (!quieto.matches) f.style.transform = "scale(" + (1.1 - o * 0.1).toFixed(4) + ")";
      total = Math.max(total, o);
    });
    sombra.style.opacity = total.toFixed(3);
  }

  function centro(el) { var r = el.getBoundingClientRect(); return r.top + window.scrollY + r.height / 2; }

  // En qué punto del recorrido está la mitad de la ventana.
  function punto() {
    var medio = window.scrollY + window.innerHeight / 2;
    for (var i = 0; i < escenas.length; i++) {
      var c = centro(escenas[i]);
      if (medio <= c || i === escenas.length - 1) {
        if (i === 0) return 0;
        var antes = centro(escenas[i - 1]);
        return i - 1 + entre((medio - antes) / (c - antes));
      }
    }
    return 0;
  }

  // La sesión que avanza sola: mientras la escena está fija, amanece en el teléfono y corre el tiempo.
  var larga = document.querySelector(".larga"), viva = document.querySelector(".viva");
  var ida = document.querySelector(".v-ida"), vuelta = document.querySelector(".v-vuelta");
  var tomas = document.querySelectorAll(".v-fotos img");
  function reloj(s) { return Math.floor(s / 60) + ":" + ("0" + Math.floor(s % 60)).slice(-2); }
  function sesion() {
    if (!larga || !viva) return;
    var v = 0.45;
    if (!quieto.matches) {
      var r = larga.getBoundingClientRect();
      v = entre(-r.top / Math.max(1, r.height - window.innerHeight));
    }
    viva.style.setProperty("--v", v.toFixed(4));
    // Cada captura se funde sobre la anterior: la primera siempre está y las demás van apareciendo.
    var paso = v * (tomas.length - 1);
    for (var i = 1; i < tomas.length; i++) tomas[i].style.opacity = entre((paso - (i - 1) - 0.2) / 0.6).toFixed(3);
    ida.textContent = reloj(v * 600);
    vuelta.textContent = "-" + reloj(600 - v * 600);
  }

  var estado = { p: 0 }, ultima = -1;
  function alBajar() {
    sesion();
    var p = punto();
    if (quieto.matches || !window.gsap) {
      var n = Math.round(p);
      if (n === ultima) return;
      var primera = ultima < 0; ultima = n;
      if (primera) { pinta(n); return; }
      cielo.style.opacity = "0";
      setTimeout(function () { pinta(n); cielo.style.opacity = "1"; }, 350);
    } else {
      gsap.to(estado, { p: p, duration: 0.7, ease: "power2.out", overwrite: true, onUpdate: function () { pinta(estado.p); } });
    }
  }
  pinta(0);
  alBajar();
  window.addEventListener("scroll", alBajar, { passive: true });
  window.addEventListener("resize", alBajar);
  quieto.addEventListener("change", function () { ultima = -1; alBajar(); });

  // Entradas del contenido. Solo sin movimiento reducido; si GSAP no carga, todo queda a la vista.
  if (conGsap && !quieto.matches) {
    gsap.registerPlugin(ScrollTrigger);

    // Titulares palabra a palabra. Quien usa lector de pantalla oye la frase entera.
    document.querySelectorAll("h1, h2").forEach(function (h) {
      h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
      Array.prototype.slice.call(h.childNodes).forEach(function (nodo) {
        if (nodo.nodeType !== 3) return;
        var trozo = document.createDocumentFragment();
        nodo.textContent.split(/(\s+)/).forEach(function (w) {
          if (!w.trim()) { if (w) trozo.appendChild(document.createTextNode(" ")); return; }
          var sp = document.createElement("span"); sp.className = "palabra"; sp.setAttribute("aria-hidden", "true"); sp.textContent = w;
          trozo.appendChild(sp);
        });
        h.replaceChild(trozo, nodo);
      });
    });

    escenas.forEach(function (esc, i) {
      var disparo = i === 0 ? undefined : { trigger: esc, start: "top 68%", once: true };
      var palabras = esc.querySelectorAll(".palabra");
      if (palabras.length) gsap.from(palabras, { opacity: 0, y: "0.5em", filter: "blur(8px)", duration: 1.1, ease: "power3.out", stagger: 0.09, delay: i === 0 ? 0.2 : 0, scrollTrigger: disparo });
      var piezas = esc.querySelectorAll(".etiqueta, .entrada, .contenido > .boton, .contenido > .nota, .texto > .nota, .tarjeta, .cifras > div, .funciones h3, .funciones p"); // los marcos de iPhone no se animan (normas de Apple)
      gsap.from(piezas, { opacity: 0, y: 36, duration: 0.9, ease: "power3.out", stagger: 0.07, delay: i === 0 ? 0.9 : 0.35, scrollTrigger: disparo });
    });

    gsap.to(".baja span", { y: 6, duration: 1.1, ease: "sine.inOut", repeat: -1, yoyo: true });
    gsap.to(".baja", { opacity: 0, scrollTrigger: { trigger: "#inicio", start: "top top", end: "30% top", scrub: true } });
    // Las estrellas titilan y la neblina se desplaza muy despacio.
    gsap.utils.toArray(".estrellas i").forEach(function (e, n) {
      if (n % 3 === 0) gsap.to(e, { opacity: 0.15, duration: 1.5 + (n % 7) * 0.4, ease: "sine.inOut", repeat: -1, yoyo: true, delay: (n % 5) * 0.6 });
    });
    gsap.to(".neblina", { xPercent: 6, duration: 24, ease: "sine.inOut", repeat: -1, yoyo: true });
  }

  // Muestras de voz: suena una cada vez, y el mismo botón la para.
  var audio = new Audio(), activo = null;
  function rotula(b, sonando) {
    b.textContent = (sonando ? "❚❚ Parar a " : "▶ Escuchar a ") + b.dataset.nombre;
    b.setAttribute("aria-pressed", sonando ? "true" : "false");
  }
  function para() { audio.pause(); if (activo) rotula(activo, false); activo = null; }
  audio.addEventListener("ended", para);
  document.querySelectorAll(".escuchar").forEach(function (b) {
    b.addEventListener("click", function () {
      if (activo === b) { para(); return; }
      para();
      audio.src = b.dataset.audio; audio.currentTime = 0;
      audio.play().then(function () { activo = b; rotula(b, true); }).catch(function () {});
    });
  });
})();
