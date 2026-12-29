// Omlab, web de la app.
// Un solo cielo fijo: el amanecer de la app. Al bajar por la página se hace de día, de la noche al cielo azul.
// Con «Reducir movimiento» no hay desplazamientos: el cielo y las fotos cambian de escena con un fundido.

(function () {
  // Un solo amanecer, el de la app: de la noche al cielo azul, una etapa por escena.
  // Colores tomados de capturas reales del reproductor; el mar del final es el de la tarjeta de Hoy.
  var CIELOS = [
    { a: "#121020", m: "#2a2230", o: "#4a2222", s: "#bb342c", e: "#1e1620", d: "#0b0810" },
    { a: "#1c1522", m: "#413037", o: "#7a3626", s: "#e06a36", e: "#3a2426", d: "#160d12" },
    { a: "#28202a", m: "#603b30", o: "#a05c3a", s: "#f0a050", e: "#6a4030", d: "#2a1812" },
    { a: "#423534", m: "#7c5639", o: "#b8783f", s: "#f6c070", e: "#7f5a3a", d: "#3a2616" },
    { a: "#6a4f42", m: "#a97543", o: "#c79350", s: "#fadda1", e: "#8e6f48", d: "#45321e" },
    { a: "#47689a", m: "#8f9fb4", o: "#d8c8a0", s: "#fff4ce", e: "#5e7f9c", d: "#26405c" },
    { a: "#3d78bd", m: "#86b4de", o: "#e6e2c4", s: "#fff8e0", e: "#3f73ad", d: "#173768" },
    { a: "#3f80c6", m: "#93bfe6", o: "#f1ecc8", s: "#fffceb", e: "#356bab", d: "#123063" },
    { a: "#3f82c8", m: "#9cc6ea", o: "#f6eec6", s: "#fffdf0", e: "#2f66a8", d: "#0f2a5e" }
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
    cielo.style.setProperty("--noche", entre(1 - p / 4).toFixed(3));
    cielo.style.setProperty("--brasa", entre(1.7 - p * 0.8).toFixed(3));   // la franja roja antes de que asome el sol
    cielo.style.setProperty("--reflejo", entre(sol * 9).toFixed(3));        // destellos en el mar cuando el sol ya está fuera
    cielo.style.setProperty("--dia", entre((p - 4.4) / 1.4).toFixed(3));    // gaviotas y velero, con el cielo azul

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
    // Las gaviotas planean y el velero cabecea, muy despacio. Son decorativos.
    gsap.to(".gaviotas", { xPercent: 14, y: -10, duration: 19, ease: "sine.inOut", repeat: -1, yoyo: true });
    gsap.to(".velero", { rotation: 1.6, y: 1.5, duration: 4.5, ease: "sine.inOut", repeat: -1, yoyo: true, transformOrigin: "50% 100%" });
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
