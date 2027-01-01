// La portada de papel: sol, velero, isla de Tabarca, gaviotas y olas recortados, con las texturas de la colección.
// Misma forma de uso que cielo.js: pon(0 a 1) = de la noche al día; isla(0 a 1) = de lejos a cerca.
var BASE = document.currentScript.src.replace(/papel\.js.*$/, "");
window.OmlabCielo = function (lienzo) {
  var caja = lienzo.parentNode, NS = "http://www.w3.org/2000/svg", R = BASE + "img/papel/", PEQUE = window.innerWidth < 720 && /^(ola|sol|isla|barco)/;
  caja.classList.add("papel");
  function nodo(t, clase, padre) { var e = document.createElement(t); if (clase) e.className = clase; (padre || caja).appendChild(e); return e; }
  function foto(n, padre, clase) { var e = nodo("img", clase, padre); e.src = R + n + (PEQUE && PEQUE.test(n) ? "-m" : "") + ".webp"; e.alt = ""; e.decoding = "sync"; return e; }
  function lim(v) { return Math.max(0, Math.min(1, v)); }
  function suave(a, b, v) { v = lim((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function entre(pts, v) { for (var i = 1; i < pts.length; i++) if (v <= pts[i][0]) { var t = (v - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); t = t * t * (3 - 2 * t); return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t; } return pts[pts.length - 1][1]; }

  // El cielo y sus luces son los del amanecer de siempre (luz.js): detrás del papel, el cielo, la franja que arde y el
  // resplandor; delante, las nubes encendidas, los destellos del mar y los rayos. Empieza cerrado y rojizo y acaba en azul.
  var LUCES = [[0, 0], [.12, .14], [.33, .42], [.5, .64], [.68, .8], [.86, .92], [1, 1]];
  var MEDIO = [[19, 17, 20], [74, 38, 32], [132, 77, 50], [155, 110, 68], [190, 128, 73], [127, 166, 210], [111, 168, 224], [98, 170, 234], [92, 176, 242]];
  function color(v) { var x = Math.pow(entre(LUCES, v), 1.35) * 8, i = Math.min(7, Math.floor(x)), t = x - i; return MEDIO[i].map(function (c, k) { return c + (MEDIO[i + 1][k] - c) * t; }); }
  lienzo.className = "detras";
  var detras = window.OmlabLuz(lienzo, false);
  var fondo = nodo("i", "fondo");
  // Sol: los anillos respiran (4 segundos al inhalar y 6 al exhalar).
  var sol = nodo("i", "capa"), anillos = document.createElementNS(NS, "svg"); sol.appendChild(anillos);
  anillos.setAttribute("viewBox", "-580 -580 1160 1160"); anillos.setAttribute("class", "respira");
  for (var i = 0; i < 9; i++) {
    var r = 395 + i * 19, P = [], n = 90, d = "", m;
    for (m = 0; m < n; m++) { var a = m / n * 6.28319, g = r + Math.sin(a * 3 + i * .25) * 9; P.push([Math.cos(a) * (g + Math.sin(a * 7) * 3), Math.sin(a) * (g + Math.cos(a * 5) * 3)]); }
    for (m = 0; m < n; m++) { var q = P[(m + 1) % n]; d += (m ? "Q" + P[m][0].toFixed(1) + " " + P[m][1].toFixed(1) + " " : "M") + ((P[m][0] + q[0]) / 2).toFixed(1) + " " + ((P[m][1] + q[1]) / 2).toFixed(1); }
    d += "Q" + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1) + " " + ((P[0][0] + P[1][0]) / 2).toFixed(1) + " " + ((P[0][1] + P[1][1]) / 2).toFixed(1);
    var li = document.createElementNS(NS, "path"); li.setAttribute("d", d); li.setAttribute("fill", "none"); li.setAttribute("stroke", i % 3 === 1 ? "#FFFFFF" : "#FFF2C0"); li.setAttribute("stroke-width", (3.6 - i * .16).toFixed(2)); anillos.appendChild(li);
  }
  var disco = foto("sol", sol);
  var aves = [1, 2, 3].map(function (n) { var e = nodo("i", "capa"); var f = foto("gaviota" + n, e, "vuela"); f.style.animationDelay = (-n * .9) + "s"; f.style.width = "100%"; return e; });
  var isla = foto("isla", caja, "capa"), olas = [], barco, brillo;
  for (i = 1; i <= 5; i++) { olas.push(foto("ola" + i, caja, "capa")); if (i === 1) barco = foto("barco", caja, "capa"); }
  // En pantallas anchas las olas no crecen: se repiten a los lados, en espejo para que el borde case.
  var copias = olas.map(function (o) { return [-1, 1].map(function (s) { var c = o.cloneNode(false); caja.insertBefore(c, o.nextSibling); return c; }); });
  brillo = foto("brillo", caja, "capa");
  var vidrio = nodo("canvas", "delante"), delante = window.OmlabLuz(vidrio, true), ultimaLuz = -1e9;
  var faro = document.createElementNS(NS, "svg"); faro.setAttribute("viewBox", "-50 -50 100 100"); faro.setAttribute("class", "capa"); caja.appendChild(faro);
  for (i = 0; i < 12; i++) { var ra = document.createElementNS(NS, "path"), w = i / 12 * 6.28319; ra.setAttribute("d", "M" + Math.cos(w) * 17 + " " + Math.sin(w) * 17 + "L" + Math.cos(w) * (i % 2 ? 30 : 42) + " " + Math.sin(w) * (i % 2 ? 30 : 42)); ra.setAttribute("stroke", "#FFF2C0"); ra.setAttribute("stroke-width", "3"); ra.setAttribute("stroke-linecap", "round"); faro.appendChild(ra); }
  var luz = document.createElementNS(NS, "circle"); luz.setAttribute("r", 9); luz.setAttribute("fill", "#ffd36a"); faro.appendChild(luz);

  var frenteVisto = true, repite = false, sombraDe = "", W, H, movil, paso = 0, z = 0, quieto = false, ini = performance.now(), SEPARA = [0, .05, .105, .165, .23];
  function pon(e, x, y, s) { e.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)" + (s != null ? " " + s : ""); }
  function dibuja(ms) {
    var t = quieto ? 0 : (ms - ini) / 1000, D = paso, e = z * z * (3 - 2 * z);
    var negro = 1 - suave(.1, .48, D);
    var luzPapel = (.07 + .93 * suave(.1, .52, D)).toFixed(2);
    if (luzPapel !== sombraDe) { sombraDe = luzPapel; var f = luzPapel === '1.00' ? '' : 'brightness(' + luzPapel + ') saturate(' + (.4 + .6 * luzPapel).toFixed(2) + ')'; olas.concat([isla, barco], copias[0], copias[1], copias[2], copias[3], copias[4]).forEach(function (o) { o.style.filter = f; }); }
    // El horizonte baja mientras se lee y vuelve a subir al final, para que la isla se vea entera sobre el pie.
    var hor = H * (entre(movil ? [[0, .8], [.2, .84], [.86, .84], [1, .78]] : [[0, .82], [.2, .82], [.5, .82], [.86, .8], [1, .77]], D));
    // La primera ola va algo más alta que el horizonte para taparlo; la isla y el velero suben con ella.
    var sube = ow * 14 / 2600 + 4;
    // Sol.
    var d = movil ? W * .4 : Math.min(W * .22, H * .38), sx = W * entre(movil ? [[0, .5], [.5, .5], [.72, .88], [1, .88]] : [[0, .245], [.68, .245], [.78, .12], [.86, .12], [1, .9]], D);
    var sy = hor + d * .75 - (hor + d * .75 - H * (movil ? .11 : .27)) * suave(movil ? .2 : .3, .68, D);
    if (movil) sy += H * .02 * e; else sy += H * .02 * e;
    sol.style.opacity = suave(.1, .2, D); pon(sol, sx, sy);
    if (quieto || ms - ultimaLuz > (movil ? 48 : 38)) {
      ultimaLuz = ms; var geo = { h: hor, x: sx, y: sy, d: d }, pl = entre(LUCES, D), hayFrente = pl > .04;
      detras.dibuja(ms, pl, geo);
      // De noche delante no hay nada que pintar: se quita el lienzo para que el móvil no cargue con él.
      if (hayFrente !== frenteVisto) { frenteVisto = hayFrente; vidrio.style.display = hayFrente ? "" : "none"; }
      if (hayFrente) delante.dibuja(ms, pl, geo);
    }
    // Gaviotas: pasan despacio, de día.
    aves.forEach(function (g, n) {
      var x = ((t * (9 + n * 2) / 1000 * Math.max(1, 1400 / W) + [.62, .74, .86][n]) % 1.25 - .12) * W, y = H * [.2, .12, .27][n] + Math.sin(t * .5 + n * 2) * 7;
      g.style.opacity = suave(.52, .64, D); pon(g, x, y);
    });
    // Isla.
    var w0 = W * (movil ? .5 : .2), w1 = W * (movil ? 1.1 : .46), iw = w0 * Math.pow(w1 / w0, e), ih = iw * 618 / 1800;
    var ix = W * (movil ? .44 : .76) * (1 - e) + W * (movil ? -.02 : .45) * e, iy = hor - ih + H * .012 + iw * .012 - sube * (.55 + .6 * suave(.15, .8, D)); // un poco hundida de noche; sale del agua al amanecer
    isla.style.width = W * (movil ? 1.1 : .46) + "px"; pon(isla, ix, iy, "scale(" + (iw / w1).toFixed(4) + ")");
    faro.style.opacity = (negro * (quieto ? .9 : .55 + .45 * Math.sin(t * 1.3))).toFixed(3); pon(faro, ix + iw * .1475 - fl / 2, iy + ih * .175 - fl / 2);
    // Olas: cada capa se mece a su ritmo.
    olas.forEach(function (o, n) { var ox = (W - ow) / 2 + Math.sin(t * (.16 + n * .03) + n * 1.9) * ow * .025 + (D - .5) * ow * .05 * (n % 2 ? 1 : -1), oy = hor - ow * 92 / 2600 - 4 + SEPARA[n] * H + Math.sin(t * (.5 + n * .07) + n) * (1.5 + n * .8); pon(o, ox, oy); if (repite) { pon(copias[n][0], ox - ow + 1, oy, 'scaleX(-1)'); pon(copias[n][1], ox + ow - 1, oy, 'scaleX(-1)'); } });
    // Velero: cruza de derecha a izquierda con el amanecer.
    var bw = bancho * (1 + .25 * e), bx = W * entre(movil ? [[0, .78], [1, .1]] : [[0, .84], [.3, .6], [.48, .32], [.74, .22], [1, .1]], D) - bw / 2;
    pon(barco, bx, hor + H * .03 - sube - bw * 706 / 760 + Math.sin(t * .8) * 2.5, "rotate(" + (quieto ? 0 : Math.sin(t * .6) * 1.6).toFixed(2) + "deg) scale(" + (bw / bancho).toFixed(3) + ")");
    brillo.style.opacity = suave(.26, .5, D) * (1 - .0 * e); pon(brillo, sx - rw / 2 + Math.sin(t * .4) * 4, hor + H * .012, "scaleX(" + (1 + .07 * Math.sin(t * .9)).toFixed(3) + ")");
  }
  var ow, bancho, fl, rw;
  function mide() {
    W = caja.clientWidth; H = caja.clientHeight; movil = W < 720;
    ow = Math.min(Math.max(W * 1.14, 1500), Math.max(1500, H * 1.9)); repite = ow < W * 1.14;
    olas.forEach(function (o, n) { o.style.width = ow + "px"; copias[n].forEach(function (c) { c.style.width = ow + "px"; c.style.display = repite ? "" : "none"; }); });
    bancho = movil ? W * .13 : Math.min(W * .055, 92); barco.style.width = bancho + "px"; barco.style.transformOrigin = "50% 100%"; isla.style.transformOrigin = "0 0";
    fl = movil ? 34 : 54; faro.style.width = faro.style.height = fl + "px";
    var d = movil ? W * .4 : Math.min(W * .22, H * .38), k = d / 690;
    disco.style.width = 720 * k + "px"; disco.style.left = disco.style.top = -360 * k + "px"; anillos.style.width = anillos.style.height = 1160 * k + "px"; anillos.style.left = anillos.style.top = -580 * k + "px";
    rw = d * .5; brillo.style.width = rw + "px"; brillo.style.height = H * .2 + "px";
    aves.forEach(function (g, n) { g.style.width = (movil ? 62 : 118) * [1, .62, .5][n] + "px"; });
  }
  var visible = true;
  function tic(ms) { requestAnimationFrame(tic); if (!quieto && visible) dibuja(ms); }
  document.addEventListener("visibilitychange", function () { visible = !document.hidden; });
  window.addEventListener("resize", function () { mide(); dibuja(performance.now()); });
  mide(); dibuja(performance.now()); requestAnimationFrame(tic);
  return {
    pon: function (p) { paso = lim(p); if (quieto) dibuja(0); },
    isla: function (v) { z = lim(v); if (quieto) dibuja(0); },
    quieto: function (q) { quieto = !!q; detras.quieto(quieto); delante.quieto(quieto); dibuja(performance.now()); },
    // true si sobre este cielo hay que escribir en oscuro.
    claro: function (p) { var c = color(lim(p)).map(function (v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] > .3; }
  };
};
