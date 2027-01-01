// La portada de papel: sol, velero, isla de Tabarca, gaviotas y olas recortados, con las texturas de la colección.
// Misma forma de uso que cielo.js: pon(0 a 1) = de la noche al día; isla(0 a 1) = de lejos a cerca.
var BASE = document.currentScript.src.replace(/papel\.js.*$/, "");
window.OmlabCielo = function (lienzo) {
  var caja = lienzo.parentNode, NS = "http://www.w3.org/2000/svg", R = BASE + "img/papel/", PEQUE = window.innerWidth < 720 && /^(ola|sol|isla|barco)/;
  caja.classList.add("papel");
  function nodo(t, clase, padre) { var e = document.createElement(t); if (clase) e.className = clase; (padre || caja).appendChild(e); return e; }
  function foto(n, padre, clase) { var e = nodo("img", clase, padre); var u = R + n + (PEQUE && PEQUE.test(n) ? "-m" : "") + ".webp?v=2"; e.alt = "";   // al cambiar las imágenes, subir este número aquí y en las precargas de index.html
    // Primero lo que se ve al abrir, de noche: la isla, el velero y las dos primeras olas. Lo demás se pide cuando esas han llegado.
    if (/^(isla|barco|ola1|ola2)$/.test(n)) { e.decoding = "sync"; e.src = u; primeras.push(e); } else { e.decoding = "async"; despues.push([e, u]); }
    return e; }
  var primeras = [], despues = [];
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
  var disco = foto("sol", sol); sol.style.transformOrigin = "0 0";
  var aves = [1, 2, 3].map(function (n) { var e = nodo("i", "capa"); var f = foto("gaviota" + n, e, "vuela"); f.style.animationDelay = (-n * .9) + "s"; f.style.width = "100%"; return e; });
  var isla = foto("isla", caja, "capa"), olas = [], barco, brillo, estira = 1;
  for (i = 1; i <= 5; i++) { olas.push(foto("ola" + i, caja, "capa")); if (i === 1) barco = foto("barco", caja, "capa"); }
  // En pantallas anchas las olas no crecen: se repiten a los lados, en espejo para que el borde case.
  var copias = olas.map(function (o) { return [-1, 1].map(function (s) { var c = o.cloneNode(false); caja.insertBefore(c, o.nextSibling); if (!o.src) o.addEventListener("load", function () { c.src = o.src; }); return c; }); });
  brillo = foto("brillo", caja, "capa"); brillo.style.transformOrigin = "50% 0";
  // De noche el faro barre el mar con su haz.
  var haz = nodo("i", "capa haz"), deslumbre = nodo("i", "capa deslumbre");
  var vidrio = nodo("canvas", "delante"), delante = window.OmlabLuz(vidrio, true), ultimaLuz = -1e9;
  var faro = document.createElementNS(NS, "svg"); faro.setAttribute("viewBox", "-50 -50 100 100"); faro.setAttribute("class", "capa"); caja.appendChild(faro);
  // La linterna: un punto de luz con un resplandor suave alrededor, con rayos cortos y difusos (con rayos largos parecía un sol pequeño; Kike).
  faro.innerHTML = '<defs><filter id="difuso" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter><radialGradient id="linterna"><stop offset="0" stop-color="#FFF2C0" stop-opacity=".95"/><stop offset=".18" stop-color="#FFF2C0" stop-opacity=".55"/><stop offset=".5" stop-color="#FFF2C0" stop-opacity=".14"/><stop offset="1" stop-color="#FFF2C0" stop-opacity="0"/></radialGradient></defs><circle r="48" fill="url(#linterna)"/><g stroke="#FFF2C0" stroke-width="2.4" stroke-linecap="round" opacity=".55" filter="url(#difuso)"><path d="M8.8 1.8L23.5 4.8"/><path d="M5.0 7.5L9.4 14.2"/><path d="M-1.8 8.8L-4.8 23.5"/><path d="M-7.5 5.0L-14.2 9.4"/><path d="M-8.8 -1.8L-23.5 -4.8"/><path d="M-5.0 -7.5L-9.4 -14.2"/><path d="M1.8 -8.8L4.8 -23.5"/><path d="M7.5 -5.0L14.2 -9.4"/></g><circle r="6" fill="#FFFBEA"/>';   // con unos rayos cortos y difuminados

  // Perfil de la cresta de la segunda ola (65 puntos, en píxeles de una imagen de 2600): el velero flota sobre ella.
  var PERFIL = [80, 79, 75, 71, 68, 66, 65, 65, 63, 61, 58, 53, 47, 41, 38, 35, 37, 38, 42, 49, 55, 61, 67, 71, 72, 72, 71, 70, 72, 72, 74, 77, 78, 79, 76, 70, 65, 59, 51, 46, 40, 37, 37, 40, 44, 48, 50, 52, 55, 56, 56, 58, 59, 64, 69, 72, 78, 83, 86, 86, 82, 77, 70, 63, 57];
  function cresta(u) { u = Math.abs(u); if (u > 1) u = 2 - u; u = lim(u) * 64; var i = Math.min(63, Math.floor(u)); return (PERFIL[i] + (PERFIL[i + 1] - PERFIL[i]) * (u - i)) * ow / 2600; }
  var ola2x = 0, ola2y = 0, intervalo = 38;
  (function () {
    var faltan = primeras.length, hecho = false;
    function sigue() { if (hecho) return; hecho = true; despues.forEach(function (d) { d[0].src = d[1]; }); }
    primeras.forEach(function (e) { if (e.complete) faltan--; else e.addEventListener("load", function () { if (--faltan <= 0) sigue(); }); e.addEventListener("error", sigue); });
    if (faltan <= 0) sigue(); setTimeout(sigue, 2500);
  })();
  var pasoVisto = -1, frenteVisto = true, repite = false, sombraDe = "", W, H, movil, paso = 0, z = 0, quieto = false, ini = performance.now(), SEPARA = [0, .05, .105, .165, .23];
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
    var d = movil ? W * .4 : Math.min(W * .22, H * .38), sx = W * entre(movil ? [[0, .5], [.5, .5], [.72, .88], [1, .88]] : [[0, .245], [.42, .245], [.58, .905], [1, .905]], D);
    var sy = hor + d * .75 - (hor + d * .75 - H * (movil ? .11 : .27)) * suave(movil ? .2 : .3, .68, D);
    if (movil) sy += H * .02 * e; else sy += H * .02 * e;
    // El sol sale a la mitad de su tamaño y crece hasta el final a medida que termina de amanecer (Kike).
    // No crece de forma uniforme: rápido al salir y luego se asienta.
    var cu = Math.min(1, Math.max(0, (D - .12) / .6)), crece = .5 + .5 * (1 - Math.pow(1 - cu, 3));
    sol.style.opacity = suave(.1, .2, D); pon(sol, sx, sy, "scale(" + crece.toFixed(4) + ")");
    if (quieto || ms - ultimaLuz > (D !== pasoVisto ? (movil ? 48 : 38) : intervalo)) {   // mientras se baja, el cielo sigue al sol sin retraso
      pasoVisto = D;
      ultimaLuz = ms; var antes = performance.now(), geo = { h: hor, x: sx, y: sy, d: d * crece, e: e }, pl = entre(LUCES, D), hayFrente = pl > .04;
      detras.dibuja(ms, pl, geo);
      // De noche delante no hay nada que pintar: se quita el lienzo para que el móvil no cargue con él.
      if (hayFrente !== frenteVisto) { frenteVisto = hayFrente; vidrio.style.display = hayFrente ? "" : "none"; }
      if (hayFrente) delante.dibuja(ms, pl, geo);
      // El cielo cambia despacio: si el dispositivo tarda en pintarlo, se repinta menos veces y el papel sigue fluido.
      intervalo += (Math.max(movil ? 48 : 38, Math.min(250, (performance.now() - antes) * 3.5)) - intervalo) * .2;
    }
    // Gaviotas: pasan despacio, de día.
    aves.forEach(function (g, n) {
      var x = ((t * (9 + n * 2) / 1000 * Math.max(1, 1400 / W) + [.62, .74, .86][n]) % 1.25 - .12) * W, y = H * [.2, .12, .27][n] + Math.sin(t * .5 + n * 2) * 7;
      var llega = suave(.5 + n * .035, .62 + n * .035, D);   // entran desde la izquierda al salir el sol, una detrás de otra
      g.style.opacity = llega > .01 ? 1 : 0; pon(g, x - (1 - llega) * (x + W * .2), y - (1 - llega) * H * .06);
    });
    // Isla.
    var w0 = W * (movil ? .5 : .2), w1 = W * (movil ? 1.1 : .46), iw = w0 * Math.pow(w1 / w0, e), ih = iw * 618 / 1800;
    var ix = W * (movil ? .44 : .76) * (1 - e) + W * (movil ? -.02 : .45) * e, iy = hor - ih + H * .012 + iw * .012 - sube * (.55 + .6 * suave(.15, .8, D)); // un poco hundida de noche; sale del agua al amanecer
    isla.style.width = W * (movil ? 1.1 : .46) + "px"; pon(isla, ix, iy, "scale(" + (iw / w1).toFixed(4) + ")");
    // El haz da la vuelta entera. Visto de lado: se alarga hacia un lado, viene hacia la cámara (se encoge, baja y la
    // linterna destella), se alarga hacia el otro lado y se va por detrás, donde se ve más corto y tenue y, al apuntar
    // justo en dirección contraria, la linterna queda apagada un momento.
    var vuelta = quieto ? 2.5 : t * .75, giro = Math.cos(vuelta), frente = Math.sin(vuelta), espalda = Math.max(0, -frente), lx = ix + iw * .1475, ly = iy + ih * .175;
    faro.style.opacity = (negro * (.32 * Math.pow(1 - espalda, 2) + .68 * Math.pow(Math.max(0, frente), 4))).toFixed(3); pon(faro, lx - fl / 2, ly - fl / 2);
    haz.style.opacity = (negro * Math.pow(Math.abs(giro), .7) * (1 - .6 * espalda)).toFixed(3);
    // Al pasar de frente, deslumbra un instante: un fogonazo suave alrededor de la linterna y una raya de luz.
    var golpe = Math.pow(Math.max(0, frente), 12); deslumbre.style.opacity = (negro * golpe * .9).toFixed(3); pon(deslumbre, lx - dl / 2, ly - dl / 2, "scale(" + (.55 + .45 * golpe).toFixed(3) + ")");
    pon(haz, lx, ly - hazAlto / 2, "rotate(" + ((giro < 0 ? -1 : 1) * (2 + 4 * frente)).toFixed(2) + "deg) scaleX(" + (giro * (1 - .3 * espalda)).toFixed(3) + ")");
    // Olas: cada capa se mece a su ritmo.
    olas.forEach(function (o, n) { var ox = (W - ow) / 2 + Math.sin(t * (.16 + n * .03) + n * 1.9) * ow * .025 + (D - .5) * ow * .05 * (n % 2 ? 1 : -1), oy = hor - ow * 92 / 2600 - 4 + SEPARA[n] * H + Math.sin(t * (.5 + n * .07) + n) * (1.5 + n * .8); if (n === 1) { ola2x = ox; ola2y = oy; } pon(o, ox, oy); if (repite) { pon(copias[n][0], ox - ow + 1, oy, 'scaleX(-1)'); pon(copias[n][1], ox + ow - 1, oy, 'scaleX(-1)'); } });
    // Velero: cruza de derecha a izquierda con el amanecer.
    var bw = bancho * (1 + .25 * e), bx = W * entre(movil ? [[0, .78], [1, .1]] : [[0, .84], [.3, .6], [.48, .32], [.74, .22], [1, .1]], D) - bw / 2;
    // Sube y baja con la ola que lleva debajo y se inclina con su pendiente.
    var bc = bx + bw / 2, agua = ola2y + cresta((bc - ola2x) / ow), cuesta = (cresta((bc + bw * .35 - ola2x) / ow) - cresta((bc - bw * .35 - ola2x) / ow)) / (bw * .7);
    pon(barco, bx + (bw - bancho) / 2, agua + bw * .05 - bancho * 706 / 760, "rotate(" + (Math.atan(cuesta) * 57.3 * .8 + (quieto ? 0 : Math.sin(t * .6) * 1.6)).toFixed(2) + "deg) scale(" + (bw / bancho).toFixed(3) + ")");
    brillo.style.opacity = suave(.26, .5, D) * (1 - .0 * e); pon(brillo, sx - rw / 2 + Math.sin(t * .4) * 4, hor + H * .012, "scale(" + (1 + .07 * Math.sin(t * .9)).toFixed(3) + "," + estira + ")");
  }
  var ow, bancho, fl, rw, hazAlto, dl;
  function mide() {
    W = caja.clientWidth; H = caja.clientHeight; movil = W < 720;
    ow = Math.min(Math.max(W * 1.14, 1500), Math.max(1500, H * 1.9)); repite = ow < W * 1.14;
    olas.forEach(function (o, n) { o.style.width = ow + "px"; copias[n].forEach(function (c) { c.style.width = ow + "px"; c.style.display = repite ? "" : "none"; }); });
    bancho = movil ? W * .13 : Math.min(W * .055, 92); barco.style.width = bancho + "px"; barco.style.transformOrigin = "50% 100%"; isla.style.transformOrigin = "0 0";
    var hazLargo = movil ? W * .8 : Math.min(W * .36, 620); hazAlto = hazLargo * .17; haz.style.width = hazLargo + "px"; haz.style.height = hazAlto + "px";
    dl = movil ? W * 1.3 : Math.min(W * .52, 900); deslumbre.style.width = deslumbre.style.height = dl + "px";
    fl = movil ? 34 : 54; faro.style.width = faro.style.height = fl + "px";
    var d = movil ? W * .4 : Math.min(W * .22, H * .38), k = d / 690;
    disco.style.width = 720 * k + "px"; disco.style.left = disco.style.top = -360 * k + "px"; anillos.style.width = anillos.style.height = 1160 * k + "px"; anillos.style.left = anillos.style.top = -580 * k + "px";
    rw = d * .5; // El brillo guarda su proporción (330 × 390) y se estira al dibujarlo: con otra medida, PageSpeed lo cuenta como imagen deformada.
    brillo.style.width = rw + "px"; brillo.style.height = rw * 390 / 330 + "px"; estira = (H * .2 / (rw * 390 / 330)).toFixed(4);
    aves.forEach(function (g, n) { g.style.width = (movil ? 62 : 118) * [1, .62, .5][n] + "px"; });
  }
  var visible = true;
  // Si mover el papel le cuesta al dispositivo, se mueve un fotograma sí y otro no.
  var coste = 0, salta = false;
  function tic(ms) {
    requestAnimationFrame(tic);
    if (quieto || !visible) return;
    if (coste > 7 && (salta = !salta)) return;
    var a = performance.now(); dibuja(ms); coste += (performance.now() - a - coste) * .15;
  }
  // Al abrir se pinta la escena una vez, quieta, y el movimiento empieza cuando la página ya ha cargado
  // o en cuanto alguien baja o toca: así no compite con la carga (igual que hacía cielo.js).
  var enMarcha = false;
  function arranca() { if (enMarcha) return; enMarcha = true; ini = performance.now(); requestAnimationFrame(tic); }
  function luego() { setTimeout(arranca, 2500); }
  ["scroll", "pointerdown", "touchstart", "keydown", "wheel"].forEach(function (ev) { window.addEventListener(ev, arranca, { passive: true, once: true }); });
  if (document.readyState === "complete") luego(); else window.addEventListener("load", luego);
  document.addEventListener("visibilitychange", function () { visible = !document.hidden; });
  window.addEventListener("resize", function () { mide(); dibuja(performance.now()); });
  mide(); dibuja(performance.now());
  return {
    pon: function (p) { p = lim(p); if (p === paso) return; paso = p; if (quieto || !enMarcha) dibuja(quieto ? 0 : performance.now()); },
    isla: function (v) { v = lim(v); if (v === z) return; z = v; if (quieto || !enMarcha) dibuja(quieto ? 0 : performance.now()); },
    quieto: function (q) { quieto = !!q; detras.quieto(quieto); delante.quieto(quieto); dibuja(performance.now()); },
    // true si sobre este cielo hay que escribir en oscuro.
    claro: function (p) { var c = color(lim(p)).map(function (v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] > .3; }
  };
};
