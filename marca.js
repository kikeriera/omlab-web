// Página Marca: copiar colores y textos, muestras de voz y las fotos de la portada (31-12-2026).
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

  // Portada: el cian se cierra y descubre la primera foto; las siguientes suben por delante y la de atrás se va más despacio.
  // Sin GSAP o con «Reducir movimiento», la tapa y las tres fotos quedan quietas, una debajo de otra.
  var viaje = document.querySelector(".mk-viaje");
  if (!viaje || !window.gsap || !window.ScrollTrigger || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  viaje.classList.add("fijo");
  var tapa = viaje.querySelector(".mk-tapa"), fotos = gsap.utils.toArray(".mk-foto", viaje), s = { r: 1 };
  function pinta() {
    var w = viaje.offsetWidth, h = viaje.offsetHeight, lejos = Math.hypot(w / 2, h / 2) + 2;
    tapa.style.clipPath = "circle(" + (lejos * s.r).toFixed(1) + "px at 50% 50%)";
    tapa.style.visibility = s.r < .002 ? "hidden" : "";
  }
  pinta();
  ScrollTrigger.addEventListener("refresh", pinta);
  var l = gsap.timeline({ defaults: { ease: "none" }, onUpdate: pinta, scrollTrigger: { trigger: viaje, start: "top top", end: "+=480%", pin: true, scrub: .6 } });
  l.to(tapa.children, { opacity: 0, duration: .5 }, .15).to(s, { r: 0, duration: 1.5, ease: "power1.inOut" }, .3);
  // Cada foto dura 2 y la siguiente tarda 1 en taparla. El texto corre más que la foto: ese desfase da la profundidad.
  fotos.forEach(function (f, i) {
    var img = f.querySelector("img"), p = f.querySelector("p"), en = i ? 2.9 + (i - 1) * 2.4 : .3, fin = 2.9 + i * 2.4, ultima = i === fotos.length - 1;
    if (i) l.fromTo(f, { yPercent: 100 }, { yPercent: 0, duration: 1 }, en).fromTo(img, { yPercent: -42 }, { yPercent: 0, duration: 1 }, en);
    else l.fromTo(img, { scale: 1.22 }, { scale: 1, duration: 2.2, ease: "power1.out" }, en);
    l.fromTo(p, { y: function () { return viaje.offsetHeight * .34; }, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: "power1.out" }, i ? en + .55 : 1.3);
    l.fromTo(img, { y: 0 }, { y: function () { return -viaje.offsetHeight * .07; }, duration: ultima ? 1.6 : 1.4, immediateRender: false }, i ? en + 1 : 2.1);
    if (!ultima) l.to(p, { y: function () { return -viaje.offsetHeight * .5; }, opacity: 0, duration: .8 }, fin).to(f, { yPercent: -28, duration: 1 }, fin);
  });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
