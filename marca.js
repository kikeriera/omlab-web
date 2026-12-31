// Página Marca: copiar colores y textos, muestras de voz y el amanecer de la portada (31-12-2026).
(function () {
  var aviso = document.getElementById("mk-aviso"), antes = aviso && aviso.textContent;
  function copia(t, hecho) { if (navigator.clipboard) navigator.clipboard.writeText(t).then(hecho, function () {}); }
  document.querySelectorAll("[data-copia]").forEach(function (b) {
    b.addEventListener("click", function () {
      copia(b.dataset.copia, function () {
        aviso.textContent = aviso.dataset.hecho + ": " + b.dataset.copia;
        clearTimeout(aviso.t); aviso.t = setTimeout(function () { aviso.textContent = antes; }, 2500);
      });
    });
  });
  document.querySelectorAll("[data-copia-de]").forEach(function (b) {
    var rotulo = b.textContent;
    b.addEventListener("click", function () {
      copia(b.closest("article").querySelector("p").textContent.trim(), function () {
        b.textContent = aviso.dataset.hecho; setTimeout(function () { b.textContent = rotulo; }, 2000);
      });
    });
  });

  // Muestras de voz: suena una cada vez, y el mismo botón la para.
  var audio = new Audio(), activo = null;
  function rotula(b, sonando) { b.textContent = sonando ? b.dataset.parar : b.dataset.escuchar; b.setAttribute("aria-pressed", sonando ? "true" : "false"); }
  function para() { audio.pause(); if (activo) rotula(activo, false); activo = null; }
  audio.addEventListener("ended", para);
  document.querySelectorAll(".escuchar").forEach(function (b) {
    b.addEventListener("click", function () {
      if (activo === b) { para(); return; }
      para(); audio.src = b.dataset.audio;
      audio.play().then(function () { activo = b; rotula(b, true); }).catch(function () {});
    });
  });

  // Portada: el cian se encoge hasta ser el sol, sube y se hace de día. Sin GSAP o con «Reducir movimiento», queda quieta y entera.
  var viaje = document.querySelector(".mk-viaje");
  if (!viaje || !window.gsap || !window.ScrollTrigger || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  viaje.classList.add("fijo");
  var tapa = viaje.querySelector(".mk-tapa"), frases = viaje.querySelectorAll(".mk-cielos p"), s = { r: 1, y: .62 };
  function pinta() {
    var w = viaje.offsetWidth, h = viaje.offsetHeight, sol = Math.max(16, Math.min(w, h) * .045), x = w * .5, y = h * s.y;
    var lejos = Math.hypot(w / 2, Math.max(y, h - y)) + 2;
    tapa.style.clipPath = "circle(" + (sol * Math.pow(lejos / sol, s.r)).toFixed(1) + "px at " + x.toFixed(1) + "px " + y.toFixed(1) + "px)";
  }
  pinta();
  ScrollTrigger.addEventListener("refresh", pinta);
  var l = gsap.timeline({ defaults: { ease: "none" }, onUpdate: pinta, scrollTrigger: { trigger: viaje, start: "top top", end: "+=420%", pin: true, scrub: .6 } });
  l.to(tapa.children, { opacity: 0, duration: .5 }, .15)
    .to(s, { r: 0, duration: 1.6, ease: "power1.inOut" }, .3)
    .to(tapa, { backgroundColor: "#fff2c0", duration: .9 }, .9)
    .to(frases[0], { opacity: 1, duration: .4 }, 1.9).to(frases[0], { opacity: 0, duration: .4 }, 2.9)
    .to(viaje.querySelector(".alba"), { opacity: 1, duration: 1 }, 2.8)
    .to(s, { y: .56, duration: 1 }, 2.8)
    .to(frases[1], { opacity: 1, duration: .4 }, 3.4).to(frases[1], { opacity: 0, duration: .4 }, 4.4)
    .to(s, { y: .14, duration: 1.3, ease: "power1.inOut" }, 4.6)
    .to(viaje.querySelector(".dia"), { opacity: 1, duration: 1.1 }, 4.6)
    .to(frases[2], { opacity: 1, duration: .5 }, 5.7).to({}, { duration: .8 });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
