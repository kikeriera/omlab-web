// Omlab, web de la app.
// Un solo cielo fijo: el amanecer de la app. Al bajar por la página se hace de día, de la noche al cielo azul.
// Con «Reducir movimiento» no hay desplazamientos: el cielo cambia de escena con un fundido.

(function () {
  var cielo = document.getElementById("cielo");
  var escenas = Array.prototype.slice.call(document.querySelectorAll(".escena"));
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
  var conGsap = !!(window.gsap && window.ScrollTrigger);

  function entre(v) { return Math.max(0, Math.min(1, v)); }

  // El amanecer entero dura toda la página: arriba es de noche y al final, pleno día.
  var amanecer = window.OmlabCielo(cielo.querySelector("canvas"));
  amanecer.quieto(quieto.matches);
  var pintado = 0;
  // Hasta las voces es de noche o amanece; en «La app», ya es de día, y el final es pleno sol.
  function paso(p) {
    var n = escenas.length - 1, voces = n - 2;
    if (p <= voces) return 0.5 * p / voces;
    if (p <= n - 1) return 0.5 + 0.36 * (p - voces);
    return 0.86 + 0.14 * (p - n + 1);
  }
  function pinta(p) { pintado = p; amanecer.pon(paso(p)); tono(); }

  // Al hacerse de día, el texto pasa poco a poco de blanco a gris casi negro, todo a la vez y al ritmo de la página,
  // y pierde la sombra y el velo de detrás. El mar se aclara en el mismo tramo (cielo.js) para que se lea también encima.
  var DIA_DESDE = 0.775, DIA_HASTA = 0.85, TINTA = [24, 28, 38], conTono = false;
  function tono() {
    var dia = entre((paso(pintado) - DIA_DESDE) / (DIA_HASTA - DIA_DESDE));
    if (dia === 0 && !conTono) return;
    conTono = dia > 0;
    dia = dia * dia * (3 - 2 * dia);
    document.documentElement.style.setProperty("--sombra", (1 - dia).toFixed(3));
    var color = dia ? "rgb(" + TINTA.map(function (v) { return Math.round(255 + (v - 255) * dia); }).join(",") + ")" : "";
    escenas.slice(-2).forEach(function (esc) { esc.style.color = color; });
  }

  function centro(el) {
    var r = el.getBoundingClientRect();
    // Una escena con el teléfono que se recorre cuenta hasta que se suelta: así el texto no cambia de color a medias.
    if (el.querySelector(".con-tira") && !quieto.matches && r.height > window.innerHeight * 1.5) return r.bottom + window.scrollY - window.innerHeight / 2;
    return r.top + window.scrollY + r.height / 2;
  }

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
  var tomas = document.querySelectorAll(".v-fotos .toma");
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

  // El final: al bajar por el mirador, la cámara se acerca a la isla de Tabarca hasta dejarla en primer plano.
  var mirador = document.querySelector(".mirador"), lienzo = cielo.querySelector("canvas");
  var vineta = document.createElement("div"); vineta.className = "vineta"; cielo.appendChild(vineta);
  function cerca() {
    if (!mirador) return 0;
    var r = mirador.getBoundingClientRect();
    if (quieto.matches) return r.top < window.innerHeight * 0.5 ? 1 : 0;
    return entre((window.innerHeight - r.top) / Math.max(1, r.height));
  }
  function acerca(z) {
    amanecer.isla(z);
    var e = z * z * (3 - 2 * z);
    // Todo el cielo se acerca un poco con la isla y los bordes se oscurecen, como en un plano de cine.
    lienzo.style.transform = e > 0.001 && !quieto.matches ? "scale(" + (1 + 0.12 * e).toFixed(4) + ")" : "";
    vineta.style.opacity = quieto.matches ? "0" : (0.9 * e).toFixed(3);
  }

  var estado = { p: 0, z: 0 }, ultima = -1;
  function alBajar() {
    sesion();
    var p = punto(), z = cerca();
    if (quieto.matches || !window.gsap) {
      acerca(z);
      var n = Math.round(p);
      if (n === ultima) return;
      var primera = ultima < 0; ultima = n;
      if (primera) { pinta(n); return; }
      cielo.style.opacity = "0";
      setTimeout(function () { pinta(n); cielo.style.opacity = "1"; }, 350);
    } else {
      gsap.to(estado, { p: p, duration: 0.7, ease: "power2.out", overwrite: "auto", onUpdate: function () { pinta(estado.p); } });
      // La cámara sigue al dedo con más calma que el amanecer: arranca y frena despacio.
      gsap.to(estado, { z: z, duration: 1.4, ease: "power3.out", overwrite: "auto", onUpdate: function () { acerca(estado.z); } });
    }
  }
  pinta(0);
  alBajar();
  window.addEventListener("scroll", alBajar, { passive: true });
  window.addEventListener("resize", alBajar);
  quieto.addEventListener("change", function () { amanecer.quieto(quieto.matches); ultima = -1; alBajar(); });

  // Entradas del contenido. Solo sin movimiento reducido; si GSAP no carga, todo queda a la vista.
  if (conGsap && !quieto.matches) {
    gsap.registerPlugin(ScrollTrigger);

    // Titulares palabra a palabra. Quien usa lector de pantalla oye la frase entera.
    document.querySelectorAll("h2").forEach(function (h) {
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

    // La portada se ve desde el primer instante y sube con CSS (estilo.css): esperar aquí la retrasaba.
    escenas.forEach(function (esc, i) {
      if (i === 0) return;
      var disparo = { trigger: esc, start: "top 68%", once: true };
      var palabras = esc.querySelectorAll(".palabra");
      if (palabras.length) gsap.from(palabras, { opacity: 0, y: "0.5em", filter: "blur(8px)", duration: 1.1, ease: "power3.out", stagger: 0.09, scrollTrigger: disparo });
      var piezas = esc.querySelectorAll(".etiqueta, .entrada, .contenido > .boton, .contenido > .nota, .contenido > .ir, .texto > .nota, .tarjeta, .cifras > div, .funciones h3, .funciones p"); // los marcos de iPhone no se animan (normas de Apple)
      gsap.from(piezas, { opacity: 0, y: 36, duration: 0.9, ease: "power3.out", stagger: 0.07, delay: 0.35, scrollTrigger: disparo });
    });

    // Las cifras del método cuentan hasta su número al asomar.
    document.querySelectorAll(".cifras dt").forEach(function (dt) {
      var fin = parseInt(dt.textContent, 10), o = { v: 0 };
      if (!fin) return;
      dt.style.fontVariantNumeric = "tabular-nums";
      gsap.to(o, { v: fin, duration: 1.8, ease: "power2.out", delay: 0.5, scrollTrigger: { trigger: dt, start: "top 85%", once: true },
        onStart: function () { dt.textContent = "0"; }, onUpdate: function () { dt.textContent = Math.round(o.v); } });
    });

    // Al seguir bajando, el texto de cada escena se deshace en el cielo. Las escenas con teléfono y el cierre se quedan como están.
    escenas.forEach(function (esc) {
      if (esc.classList.contains("larga") || esc.classList.contains("final") || esc.querySelector(".pantalla")) return;
      gsap.to(esc.querySelector(".contenido"), { opacity: 0, y: -56, ease: "none", scrollTrigger: { trigger: esc, start: "center 36%", end: "center 6%", scrub: true } });
    });

    gsap.to(".baja span", { y: 6, duration: 1.1, ease: "sine.inOut", repeat: -1, yoyo: true });
    gsap.to(".baja", { opacity: 0, scrollTrigger: { trigger: "#inicio", start: "top top", end: "30% top", scrub: true } });
  }

  // Muestras de voz: suena una cada vez, y el mismo botón la para.
  var audio = new Audio(), activo = null;
  function rotula(b, sonando) {
    b.textContent = sonando ? b.dataset.parar : b.dataset.escuchar;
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

  // Cierre: el bloque queda en el centro de lo que se ve del cielo cuando el pie ya ha subido (Kike, 31-12-2026).
  var cierre = document.querySelector(".escena.final"), pie = document.querySelector(".pie");
  if (cierre && pie) {
    var bloque = cierre.querySelector(".contenido");
    var midePie = function () {
      // Si el bloque cabe en el cielo que queda sobre el pie, se centra ahí. Si no cabe (móviles), se centra en la
      // sección a pantalla completa y sube con ella cuando llega el pie, para que no quede cortado.
      cierre.classList.remove("centra", "cierre-alto");
      var cielo = window.innerHeight - pie.offsetHeight;
      cierre.style.setProperty("--pie", pie.offsetHeight + "px");
      cierre.classList.add(bloque.offsetHeight + 24 <= cielo ? "centra" : "cierre-alto");
    };
    midePie();
    window.addEventListener("resize", midePie); window.addEventListener("load", midePie);
  }
})();
