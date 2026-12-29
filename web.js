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
  function pinta(p) { pintado = p; amanecer.pon(p / Math.max(1, escenas.length - 1)); tono(); }

  // De día el cielo es claro: el texto se oscurece y pierde la sombra y el velo de detrás.
  // Sobre el mar, que sigue oscuro, se mantiene blanco; el que cruza el horizonte cambia justo en esa línea.
  var DIA_DESDE = 6, DIA_HASTA = 6.3, TINTA = [11, 22, 48], letras = null, conTono = false;
  function busca() {
    var lista = [];
    escenas.slice(5).forEach(function (esc) {
      esc.querySelectorAll("h2, h3, p").forEach(function (el) {
        if (el.closest(".tarjeta, .pantalla, footer")) return;
        var partes = el.querySelectorAll(".palabra");
        lista = lista.concat(partes.length ? Array.prototype.slice.call(partes) : [el]);
      });
    });
    return lista;
  }
  function tono() {
    var dia = entre((pintado - DIA_DESDE) / (DIA_HASTA - DIA_DESDE));
    if (dia === 0 && !conTono) return;
    conTono = dia > 0;
    document.documentElement.style.setProperty("--sombra", (1 - dia).toFixed(3));
    if (!letras) letras = busca();
    var alto = window.innerHeight, horizonte = cielo.clientHeight * 0.66;
    var oscuro = "rgb(" + TINTA.map(function (v) { return Math.round(255 + (v - 255) * dia); }).join(",") + ")";
    var cajas = letras.map(function (el) { return el.getBoundingClientRect(); });
    letras.forEach(function (el, i) {
      var r = cajas[i], st = el.style;
      if (r.bottom < -200 || r.top > alto + 200) return;
      var corta = dia > 0 && r.top < horizonte && r.bottom > horizonte;
      st.color = dia === 0 || r.top >= horizonte ? "" : corta ? "transparent" : oscuro;
      st.textShadow = corta ? "none" : "";
      var y = (horizonte - r.top).toFixed(1) + "px";
      st.backgroundImage = corta ? "linear-gradient(to bottom, " + oscuro + " " + y + ", #fff " + y + ")" : "";
      st.webkitBackgroundClip = st.backgroundClip = corta ? "text" : "";
    });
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
    tono();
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
      var piezas = esc.querySelectorAll(".etiqueta, .entrada, .contenido > .boton, .contenido > .nota, .texto > .nota, .tarjeta, .cifras > div, .funciones h3, .funciones p"); // los marcos de iPhone no se animan (normas de Apple)
      gsap.from(piezas, { opacity: 0, y: 36, duration: 0.9, ease: "power3.out", stagger: 0.07, delay: 0.35, scrollTrigger: disparo });
    });

    // Mientras los textos entran se mueven: la línea del mar se recalcula hasta que se paran.
    gsap.ticker.add(function () { if (conTono && gsap.ticker.frame % 3 === 0) tono(); });

    gsap.to(".baja span", { y: 6, duration: 1.1, ease: "sine.inOut", repeat: -1, yoyo: true });
    gsap.to(".baja", { opacity: 0, scrollTrigger: { trigger: "#inicio", start: "top top", end: "30% top", scrub: true } });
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
