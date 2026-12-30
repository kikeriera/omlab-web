// Menús de la cabecera (idioma y, en el móvil, secciones): se cierran al tocar fuera, al elegir o con Escape.
Array.prototype.forEach.call(document.querySelectorAll(".idioma"), function (menu) {
  document.addEventListener("click", function (e) { if (!menu.contains(e.target) || e.target.closest("a")) menu.open = false; });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); }
  });
});
// El idioma elegido a mano se recuerda, y manda sobre el del navegador.
Array.prototype.forEach.call(document.querySelectorAll(".elige a[hreflang]"), function (a) {
  a.addEventListener("click", function () { try { localStorage.setItem("omlab-idioma", a.hreflang); } catch (e) {} });
});
