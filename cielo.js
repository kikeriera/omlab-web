// El amanecer de la app, dibujado igual que en ella (app/Omlab/Cielo.swift, tal como va en el reproductor):
// franja roja, nubes en bandas, estrellas que parpadean, tres estrellas fugaces, sol pequeño, nubes por delante,
// mar con rayas y destellos, gaviotas en grupo y brillo de lente. En la web se añade el velero de la tarjeta de Hoy.
// Es decorativo. Con «Reducir movimiento» se dibuja quieto.
window.OmlabCielo = function (lienzo) {
  var HORIZONTE = 0.66;
  var AMANECER = [
    ["#0c0b10", "#131114", "#1c1113", "#e0602a", "#0e0e0e", "#070606"],
    ["#2a1716", "#4a2620", "#9a3a1c", "#f08a3c", "#231312", "#120908"],
    ["#473833", "#844d32", "#c2622c", "#ffab52", "#43291f", "#1e120b"],
    ["#6c5846", "#9b6e44", "#dc8a3a", "#ffc870", "#4a392d", "#1e150e"],
    ["#8e684d", "#be8049", "#f0aa4a", "#fff2c0", "#774b33", "#2e1d12"],
    ["#4f7fb8", "#7fa6d2", "#e8c890", "#fff4d0", "#3f5f7f", "#14202c"],
    ["#3f7fc8", "#6fa8e0", "#cfe2f0", "#fff8e0", "#3a6c9a", "#122434"],
    ["#3585d8", "#62aaea", "#bfe0f8", "#fffbea", "#3a7ab0", "#12283c"],
    ["#2f8ae6", "#5cb0f2", "#b8e2fc", "#fffdf2", "#3d86c0", "#143044"]
  ].map(function (c) { return c.map(function (h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }); });
  var NEGRO = [0, 0, 0], BLANCO = [255, 255, 255], AZUL_NOCHE = [8, 13, 36];
  var SALIDAS = [-0.585, -0.45, -0.31];

  var ctx = lienzo.getContext("2d", { alpha: false }), aparte = document.createElement("canvas"), otro = aparte.getContext("2d", { willReadFrequently: true });
  var W = 0, H = 0, dpr = 1, paso = 0, quieto = false, inicio = performance.now() / 1000;
  var lanzadas = 0, salida = null, solAntes = -1;
  var isla = 0;   // de 0 (no se ve) a 1 (la isla de Tabarca, cerca)

  function lim(v) { return Math.max(0, Math.min(1, v)); }
  function mix(x, y, t) { return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]; }
  function tinta(c, a) { return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + Math.max(0, Math.min(1, a == null ? 1 : a)).toFixed(3) + ")"; }
  function frac(v) { return v - Math.floor(v); }
  function elipse(c, x, y, w, h) { c.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, 6.2832); }
  function vuelta(v, m) { return ((v % m) + m) % m; }

  // Una capa difuminada. Se dibuja en pequeño, se desenfoca ahí (en horizontal y en vertical) y se amplía:
  // se ve igual en todos los navegadores y cuesta muy poco, porque el lienzo pequeño tiene pocos puntos.
  var tercero = document.createElement("canvas"), tres = tercero.getContext("2d", { willReadFrequently: true });
  var PESOS = [-3, -2, -1, 0, 1, 2, 3].map(function (x) { return [x, Math.exp(-x * x / 5.6)]; });
  var suma7 = PESOS.reduce(function (a, p) { return a + p[1]; }, 0);
  function pasada(de, a, c, w, h, enX) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = "lighter";
    PESOS.forEach(function (p) { c.globalAlpha = p[1] / suma7; c.drawImage(de, enX ? p[0] : 0, enX ? 0 : p[0]); });
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  }
  function capa(radio, suma, opacidad, dibuja) {
    var e = Math.max(1, radio * 0.6), m = radio > 3 ? 4 : 0;   // m: margen, para que los bordes de la pantalla no se aclaren
    var w = Math.max(2, Math.ceil(W / e)) + 2 * m, h = Math.max(2, Math.ceil(H / e)) + 2 * m;
    if (aparte.width !== w || aparte.height !== h) { aparte.width = w; aparte.height = h; }
    otro.setTransform(1, 0, 0, 1, 0, 0);
    otro.clearRect(0, 0, w, h);
    otro.setTransform(1 / e, 0, 0, 1 / e, m, m);
    dibuja(otro);
    if (m) {
      if (tercero.width !== w || tercero.height !== h) { tercero.width = w; tercero.height = h; }
      pasada(aparte, tercero, tres, w, h, true);
      pasada(tercero, aparte, otro, w, h, false);
    }
    ctx.save();
    ctx.globalAlpha = opacidad;
    ctx.globalCompositeOperation = suma ? "lighter" : "source-over";
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(aparte, -m * e, -m * e, w * e, h * e);
    ctx.restore();
  }
  // Degradado en elipse: del centro al borde.
  function elipseDegradada(cx, cy, w, h, paradas, opacidad) {
    ctx.save();
    ctx.globalAlpha = opacidad;
    ctx.translate(cx, cy); ctx.scale(1, h / w);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, w / 2);
    paradas.forEach(function (p) { g.addColorStop(p[0], p[1]); });
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, w / 2, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  // Estrellas: siempre en el mismo sitio.
  var estrellas = (function () {
    var s = 20261228, lista = [];
    function azar() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var i = 0; i < 380; i++) {
      var x = azar(), y = Math.pow(azar(), 1.6) * 0.8, r = 0.6 + azar() * 1.1;
      lista.push({ x: x, y: y, r: r, f: (0.45 + azar() * 0.55) * (1 - 0.7 * y / 0.8), ritmo: 0.6 + azar() * 1.8, desfase: azar() * 6.283, viva: azar() < 0.2 });
    }
    return lista;
  })();

  function dibuja(ahora) {
    var s = quieto ? 0 : ahora - inicio;
    var h = H * HORIZONTE, sol = -0.6 + paso * 1.45;
    var x = lim(Math.pow(paso, 1.35)) * (AMANECER.length - 1), i = Math.min(Math.floor(x), AMANECER.length - 2), t = x - i;
    var T = AMANECER[i].map(function (c, k) { return mix(c, AMANECER[i + 1][k], t); });
    var a = T[0], m = T[1], o = T[2], luz = T[3], hondoBase = T[5];
    var fuego = sol <= -0.42 ? 1 : sol <= -0.2375 ? 0.18 + 0.82 * (-0.2375 - sol) / 0.1825 : Math.max(0, 0.18 * (-0.056 - sol) / 0.1815);
    var brasa = mix(o, [230, 41, 15], 0.55), noche = lim(1 - sol * 2.5);
    var ancha = W / Math.max(1, H) > 0.6;
    var d = Math.min(W * 0.62, h * 0.9) * (ancha ? 0.75 : 1) * 0.5;
    var cy = h - sol * h * 0.55, cx = W / 2;
    var gordo = Math.max(1, Math.min(2.2, h / 480));   // en pantallas grandes los desenfoques crecen con el dibujo
    var g, k;
    // La app se dibuja en un móvil. En pantallas anchas hay más de todo, para que el cielo y el mar no queden vacíos.
    var amplio = Math.max(1, Math.min(2.7, W / 520)), dia = lim((paso - 0.625) / 0.06), pleno = lim((paso - 0.6) / 0.2);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";

    // Cielo.
    g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, tinta(a)); g.addColorStop(0.5, tinta(m)); g.addColorStop(1, tinta(o));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, h + 2);
    if (noche > 0) {
      g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, tinta(AZUL_NOCHE, 0.75 * noche)); g.addColorStop(0.6, tinta(AZUL_NOCHE, 0.35 * noche)); g.addColorStop(1, tinta(AZUL_NOCHE, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, h + 2);
    }

    // Antes de salir el sol, el horizonte arde en rojo.
    var abre = lim((sol + 0.6) / 0.6);
    if (fuego > 0.01) {
      var altoGlow = h * (0.7 + 0.5 * abre), alta = h * (0.11 + 0.5 * abre);
      elipseDegradada(cx, h * 0.93, W * 1.7, altoGlow, [[0, tinta(brasa, 0.3)], [0.5, tinta(brasa, 0.08)], [1, tinta(brasa, 0)]], fuego);
      capa(6 * gordo, false, fuego, function (c) {
        c.save(); c.translate(cx + W * 0.04, h * 0.925); c.scale(1, alta / (W * 1.9));
        var r = c.createRadialGradient(0, 0, 0, 0, 0, W * 0.95);
        r.addColorStop(0, "rgb(255,56,41)"); r.addColorStop(0.35, tinta(brasa, 0.75)); r.addColorStop(0.7, tinta(brasa, 0.25)); r.addColorStop(1, tinta(brasa, 0));
        c.fillStyle = r; c.beginPath(); c.arc(0, 0, W * 0.95, 0, 6.2832); c.fill(); c.restore();
      });
    }

    // Estrellas.
    if (noche > 0.01) {
      ctx.fillStyle = "#fff";
      var cuantas = Math.round(140 * amplio);
      for (k = 0; k < cuantas; k++) {
        var e = estrellas[k], onda = 0.5 + 0.5 * Math.sin(s * e.ritmo * 1.6 + e.desfase);
        var parpadeo = quieto ? 1 : e.viva ? 0.35 + 0.65 * onda : 0.72 + 0.28 * Math.sin(s * e.ritmo + e.desfase);
        var rr = e.r * (e.viva && !quieto ? 0.85 + 0.3 * onda : 1);
        ctx.globalAlpha = lim(e.f * parpadeo * noche);
        ctx.beginPath(); ctx.arc(e.x * W, e.y * h, rr, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Tres estrellas fugaces, cada una cuando el sol llega a su altura.
    if (!quieto) {
      if (sol < SALIDAS[0]) { lanzadas = 0; salida = null; }
      while (lanzadas < 3 && sol >= SALIDAS[lanzadas]) {
        salida = sol < SALIDAS[lanzadas] + 0.03 && solAntes < SALIDAS[lanzadas] ? ahora : null;
        lanzadas++;
      }
      solAntes = sol;
      if (salida != null && lanzadas > 0) {
        var p = (ahora - salida) / 1.1;
        if (p > 0 && p < 1) {
          var vez = lanzadas - 1, izq = vez === 1;
          var sitio = function (n) { return frac(Math.sin(vez * 12.9898 + n * 78.233) * 43758.5453); };
          var x0 = 0.55 + sitio(2) * 0.35, y0 = 0.05 + sitio(3) * 0.2;
          var dx0 = W * (izq ? 1 - x0 : x0), dy0 = h * y0;
          var ax = dx0 + W * (izq ? 0.45 : -0.5) * (0.7 + sitio(4) * 0.5), ay = dy0 + h * (0.2 + sitio(5) * 0.15);
          var q = 1 - Math.pow(1 - p, 2), hx = dx0 + (ax - dx0) * q, hy = dy0 + (ay - dy0) * q;
          var largo = 0.22 * Math.sin(p * Math.PI), tx = hx - (ax - dx0) * largo, ty = hy - (ay - dy0) * largo, f = Math.sin(p * Math.PI);
          g = ctx.createLinearGradient(tx, ty, hx, hy);
          g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255," + (0.9 * f).toFixed(3) + ")");
          ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255," + f.toFixed(3) + ")";
          ctx.beginPath(); ctx.arc(hx, hy, 1.8, 0, 6.2832); ctx.fill();
        }
      }
    }

    // Nubes largas y finas cerca del horizonte, con forma de cacahuete.
    var FILAS = [[0.95, 0.30, 0.95, 0.014], [0.91, 0.74, 0.80, 0.018], [0.87, 0.20, 0.60, 0.014], [0.83, 0.52, 1.20, 0.026],
                 [0.77, 0.85, 0.70, 0.020], [0.72, 0.15, 0.75, 0.024], [0.65, 0.62, 1.00, 0.032], [0.57, 0.25, 0.90, 0.030],
                 [0.48, 0.75, 1.10, 0.040], [0.36, 0.35, 1.20, 0.046]];
    function sem(n, mm) { return frac(Math.sin(n * 37.719 + mm * 91.133) * 15731.743); }
    function nube(c, n, baja, fino) {
      var F = FILAS[n], y = F[0], w = F[2], gr = F[3];
      var px = vuelta(F[1] + s * (0.0006 + (1 - y) * 0.0045) + 0.5, 2) - 0.5;
      var mayor = 5.2 + sem(n, 1) * 2.2, menor = 4.0 + sem(n, 2) * 1.8, ladea = (sem(n, 3) - 0.5) * 1.6;
      [[-0.24, -ladea / 2, 0.56, mayor], [0.26, ladea / 2, 0.5, menor], [0.01, 0, 0.42, Math.min(mayor, menor) * 0.55]].forEach(function (L) {
        c.beginPath();
        elipse(c, (px + L[0] * w - L[2] * w / 2) * W, (y + L[1] * gr + gr * baja - L[3] * gr * fino / 2) * h, L[2] * w * W, L[3] * gr * fino * h);
        c.fill();
      });
    }
    var tintaNube = mix(mix(a, NEGRO, 0.35 + 0.35 * fuego), [61, 64, 84], noche * 0.9), borde = mix(brasa, luz, 0.25);
    // De día las bandas se deshacen: en la app el cielo azul queda despejado.
    var velo = lim(1 - (sol - 0.25) / 0.35);
    if (velo > 0.01) {
      capa(16 * gordo, false, velo, function (c) {
        c.fillStyle = tinta(tintaNube, 0.42 + 0.14 * fuego + 0.1 * noche);
        for (var n = 0; n < FILAS.length; n++) nube(c, n, 0, 1);
      });
      capa(14 * gordo, false, velo, function (c) {
        c.fillStyle = "rgba(0,0,0," + (0.1 + 0.1 * fuego).toFixed(3) + ")";
        for (var n = 0; n < FILAS.length; n++) nube(c, n, -0.9, 0.5);
      });
      if (fuego > 0.01) {
        capa(16 * gordo, true, 1, function (c) {
          for (var n = 0; n < FILAS.length; n++) {
            c.fillStyle = tinta(borde, 0.6 * Math.pow(FILAS[n][0], 7 - 5 * abre) * fuego);
            nube(c, n, 1.6, 0.3);
          }
        });
      }
    }

    // Ya de día, unas nubes blancas, bajas y muy suaves, que pasan despacio.
    if (pleno > 0.01) {
      capa(9 * gordo, false, pleno, function (c) {
        for (var n = 0; n < 5; n++) {
          var lx = vuelta(sem(n, 11) * 1.5 + s * (0.0012 + 0.0008 * n) + 0.25, 1.5) - 0.25, ly = 0.52 + 0.085 * n, lw = (0.15 + sem(n, 12) * 0.1) * Math.min(W, h * 1.7), la = h * (0.05 - 0.006 * n);
          for (var b = 0; b < 6; b++) {
            var u = b / 5 - 0.5, alto = la * (0.5 + 0.9 * (1 - 4 * u * u) * (0.6 + 0.4 * sem(n * 7 + b, 13)));
            c.fillStyle = "rgba(255,255,255," + (0.26 - 0.02 * n).toFixed(3) + ")";
            c.beginPath(); elipse(c, lx * W + u * lw - lw * 0.17, ly * h - alto, lw * 0.34, alto * 1.25); c.fill();
          }
        }
      });
    }

    // Gaviotas en grupo, ya de día: pasan, se van un rato y vuelven.
    if (dia > 0.01) {
      // Más definidas y algo más rápidas que en la app (Kike): cada ala es una forma llena, gruesa en el cuerpo y afilada en la punta.
      var sg = quieto ? 7 : s;
      var GRUPO = [[0.30, 0.20, 12], [0.22, 0.165, 10], [0.21, 0.245, 10], [0.13, 0.14, 8], [0.10, 0.275, 8]];
      var talla = Math.max(1.15, Math.min(2.1, W / 560));
      ctx.fillStyle = "rgba(30,40,58," + (0.92 * dia).toFixed(3) + ")";
      GRUPO.forEach(function (ave, n) {
        var gx = W * ((ave[0] + sg * 0.042) % 2.1 - 0.15), gy = h * ave[1] + Math.sin(sg * 0.6 + n * 2) * 4;
        // Bate unas cuantas veces y luego planea.
        var planea = 0.35 + 0.65 * lim(0.5 + Math.sin(sg * 0.7 + n * 1.7) * 1.2);
        var ala = ave[2] * talla, bate = Math.sin(sg * (3.1 + n * 0.45) + n) * planea, codo = ala * (0.34 + 0.34 * bate), punta = ala * (0.06 + 0.3 * bate), g1 = ala * 0.13;
        [-1, 1].forEach(function (l) {
          ctx.beginPath();
          ctx.moveTo(gx, gy - g1 * 0.4);
          ctx.quadraticCurveTo(gx + l * ala * 0.22, gy - codo * 1.05, gx + l * ala * 0.48, gy - codo);
          ctx.quadraticCurveTo(gx + l * ala * 0.8, gy - codo * 0.85, gx + l * ala, gy - punta);
          ctx.quadraticCurveTo(gx + l * ala * 0.74, gy - codo * 0.62, gx + l * ala * 0.46, gy - codo + g1);
          ctx.quadraticCurveTo(gx + l * ala * 0.2, gy - codo * 0.62 + g1, gx, gy + g1 * 0.9);
          ctx.closePath(); ctx.fill();
        });
        ctx.beginPath(); ctx.ellipse(gx, gy + g1 * 0.2, ala * 0.15, ala * 0.085, 0, 0, 6.2832); ctx.fill();
      });
    }

    // El corazón de la franja roja, por delante de las nubes: como una brasa.
    if (fuego > 0.01) {
      var gruesa = h * (0.045 + 0.12 * abre), fy = h * 0.93, fx = W * 0.55;
      var sf = function (n) { return frac(Math.sin(n * 53.117) * 28461.37); };
      capa(4 * gordo, true, fuego, function (c) {
        for (var n = 0; n < 14; n++) {
          var vx = W * (-0.1 + 1.2 * (n + sf(n)) / 14), centro = Math.max(0, 1 - Math.abs(vx - fx) / (W * 0.75));
          var vw = W * (0.18 + sf(n + 20) * 0.34), va = gruesa * (0.25 + sf(n + 40) * 0.6) * (0.5 + centro), vy = fy + (sf(n + 60) - 0.5) * gruesa * 0.9;
          c.fillStyle = "rgba(242," + Math.round(255 * (0.07 + 0.06 * centro)) + "," + Math.round(255 * (0.06 + 0.04 * centro)) + "," + (0.2 + 0.45 * centro * (0.5 + sf(n + 80) * 0.5)).toFixed(3) + ")";
          c.beginPath(); elipse(c, vx - vw / 2, vy - va / 2, vw, va); c.fill();
        }
      });
      capa(2.5 * gordo, false, fuego, function (c) {
        c.fillStyle = "rgba(0,0,0,.75)";
        for (var n = 0; n < 5; n++) {
          var jw = W * (0.35 + sf(n + 100) * 0.5), ja = Math.max(2, gruesa * (0.08 + sf(n + 120) * 0.12));
          var jx = W * (sf(n + 140) * 1.1 - 0.05), jy = fy + (sf(n + 160) - 0.45) * gruesa * 0.8;
          c.beginPath(); elipse(c, jx - jw / 2, jy - ja / 2, jw, ja); c.fill();
        }
      });
    }

    // El sol: un resplandor y el disco, que al asomar es translúcido y va cuajando.
    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0.1, 1 + sol * 1.5));
    g = ctx.createRadialGradient(cx, cy, d * 0.3, cx, cy, d * 0.75);
    g.addColorStop(0, tinta(luz, 0.45)); g.addColorStop(1, tinta(luz, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, d * 0.75, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = Math.min(1, Math.max(0.3, 0.3 + (sol + 0.3) * 1.2));
    ctx.fillStyle = tinta(mix(luz, o, noche * 0.35));
    ctx.beginPath(); ctx.arc(cx, cy, d / 2, 0, 6.2832); ctx.fill();
    ctx.restore();

    // Nubes por delante del sol, a tres distancias: aparecen cuando asoma y se van deshaciendo.
    var asoma = lim((sol + 0.42) / 0.15) * lim(1 - (sol - 0.05) / 0.4);
    if (asoma > 0.01) {
      var oscura = mix(a, NEGRO, 0.5), encendida = mix(luz, brasa, 0.4);
      [[0.90, 0.62, 0.50, 0.022, 12, 0.30, 0.0012], [0.83, 0.30, 0.62, 0.034, 8, 0.42, 0.0024], [0.74, 0.70, 0.80, 0.052, 5, 0.55, 0.0042]].forEach(function (c, n) {
        var px = vuelta(c[1] + s * c[6] * (n === 1 ? -1 : 1) + 0.6, 2.2) - 0.6;
        function cacahuete(l, baja, fino) {
          [[-0.24, -0.25, 0.56, 1.0], [0.26, 0.25, 0.5, 0.8], [0.01, 0, 0.42, 0.5]].forEach(function (L) {
            l.beginPath();
            elipse(l, (px + L[0] * c[2] - L[2] * c[2] / 2) * W, (c[0] + (L[1] + baja) * c[3] - L[3] * c[3] * fino / 2) * h, L[2] * c[2] * W, L[3] * c[3] * fino * h);
            l.fill();
          });
        }
        capa(c[4] * gordo, false, asoma, function (l) { l.fillStyle = tinta(oscura, c[5]); cacahuete(l, 0, 1); });
        capa(c[4] * gordo, true, asoma, function (l) { l.fillStyle = tinta(encendida, c[5] * 0.5); cacahuete(l, 0.45, 0.3); });
      });
    }

    // El mar: agua plana, rayas finas que se deslizan y el reflejo del sol en puntos de luz.
    var my = h - 1, mh = H - h + 1;
    var nocheMar = lim((-0.08 - sol) / 0.34);
    var lejos = mix(mix(mix(o, m, 0.45), AZUL_NOCHE, nocheMar * 0.7), NEGRO, 0.18), hondo = mix(hondoBase, NEGRO, 0.8);
    // De día, el azul océano de la tarjeta de Hoy, en vez de irse a negro.
    lejos = mix(lejos, [46, 124, 172], pleno); hondo = mix(hondo, [7, 52, 82], pleno);
    // Y a la vez que el texto se oscurece (web.js), el agua se aclara: mar de verano, para leer encima.
    var verano = lim((paso - 0.775) / 0.075); verano = verano * verano * (3 - 2 * verano);
    lejos = mix(lejos, [128, 190, 220], verano); hondo = mix(hondo, [104, 172, 206], verano);
    var brillo = lim(Math.max(0.1 + sol * 1.6, (sol + 0.35) * 1.5)), tenue = 0.3 + 0.3 * Math.max(pleno, lim((amplio - 1) / 1.7) * 0.6);
    g = ctx.createLinearGradient(0, my, 0, my + mh);
    g.addColorStop(0, tinta(lejos)); g.addColorStop(0.3, tinta(mix(lejos, hondo, 0.6))); g.addColorStop(0.8, tinta(hondo)); g.addColorStop(1, tinta(hondo));
    ctx.fillStyle = g; ctx.fillRect(0, my, W, mh);
    g = ctx.createLinearGradient(0, my, 0, my + mh * 0.1);
    g.addColorStop(0, tinta(mix(lejos, BLANCO, 0.22), 0.45)); g.addColorStop(1, tinta(lejos, 0));
    ctx.fillStyle = g; ctx.fillRect(0, my, W, mh * 0.1);
    var clara = mix(lejos, BLANCO, 0.25);
    function sm(n, mm) { return frac(Math.sin(n * 91.3458 + mm * 47.853) * 24634.6345); }
    function rayas(c, lejanas, dy) {
      for (var n = 0, total = Math.round(110 * amplio); n < total; n++) {
        var p = Math.pow(sm(n, 1), 1.9);
        if ((p < 0.2) !== lejanas) continue;
        var y = dy + mh * (0.006 + p * 0.8), w = (10 + p * 220) * (0.5 + sm(n, 2)), al = 0.7 + p * 3.4;
        var ancho = W + w, rx = vuelta(sm(n, 3) * ancho + s * (1.2 + p * 14) * (n % 2 ? -1 : 1), ancho);
        c.fillStyle = tinta(n % 3 === 0 ? hondo : clara, (lejanas ? 0.3 : 0.16 + 0.1 * p) * (lejanas ? 1 : tenue));
        c.beginPath(); elipse(c, rx - w, y, w, al); c.fill();
      }
    }
    capa(1.4, false, 1, function (c) { rayas(c, true, my); });
    rayas(ctx, false, my);
    if (brillo > 0.01) {
      capa(16 * gordo, false, 1, function (c) {
        var r = c.createLinearGradient(0, my, 0, my + mh * 0.5);
        r.addColorStop(0, tinta(luz, 0.4 * brillo)); r.addColorStop(1, tinta(luz, 0));
        c.fillStyle = r; c.beginPath();
        c.moveTo(cx - W * 0.05, my); c.lineTo(cx + W * 0.05, my); c.lineTo(cx + W * 0.16, my + mh * 0.5); c.lineTo(cx - W * 0.16, my + mh * 0.5);
        c.closePath(); c.fill();
      });
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      var az = function (n, mm) { return frac(Math.sin(n * 12.9898 + mm * 78.233) * 43758.5453); };
      // El reflejo es estrecho: en pantallas anchas no se abre con la pantalla, sino con el sol.
      var anchoReflejo = Math.min(W, d * 5.2);
      for (k = 0; k < Math.round(110 * Math.min(2, amplio)); k++) {
        var pp = Math.pow(az(k, 1), 1.8), yy = my + mh * (0.004 + pp * 0.55), ab = anchoReflejo * (0.03 + pp * 0.26), lado = az(k, 2) + az(k, 3) - 1;
        var ww = (2 + pp * 46) * (0.4 + az(k, 4)), hh = 0.8 + pp * 3.4;
        var chispa = quieto ? 0.8 : 0.5 + 0.5 * Math.sin(s * (1.2 + az(k, 5) * 2.4) + az(k, 6) * 6.283);
        var fz = Math.pow(chispa, 3) * (1 - pp * 0.8) * brillo * (pp < 0.06 ? 1 : tenue);
        ctx.fillStyle = tinta(luz, fz);
        ctx.beginPath(); elipse(ctx, cx + lado * ab + Math.sin(s * 0.4 + az(k, 7) * 6.283) * pp * 6 - ww / 2, yy, ww, hh); ctx.fill();
      }
      ctx.restore();
    }

    var claro = lim((paso - 0.3) / 0.4), farol = lim(1 - paso / 0.35);

    // La isla de Tabarca, al final de la página: primero es un punto en el horizonte y, al bajar, la cámara se acerca
    // hasta dejarla de lado a lado, con mar por detrás y por delante. Formas planas y sin contorno, como el resto del cielo.
    var e = isla * isla * (3 - 2 * isla), retrato = W / Math.max(1, H) < 0.8;
    function pintaIsla(ctx) {
      // u va de 0 a 1 a lo largo del pueblo amurallado; el resto de la isla, baja y llana, sigue hacia la izquierda.
      // Desde la costa esa parte se ve en escorzo, mucho más corta de lo que es: por eso se encoge a un tercio (Kike).
      // La isla está siempre en el horizonte, pequeña y a un lado; solo al final la cámara se acerca.
      // La cámara va a ras de agua, como desde un barco: la isla no se despega del horizonte. El acercamiento es parejo
      // (cada tramo de página amplía lo mismo) y acaba con la iglesia en el centro y la isla a media pantalla de ancho,
      // sin acercarse más (Kike). En vertical, algo más cerca, para que la iglesia se vea.
      var L = W * 0.085 * Math.pow((retrato ? 1.5 : 0.52) / 0.085, e), giro = Math.pow(e, 1.25);
      var ancla = 0.04 + (0.395 - 0.04) * giro;
      var ix = W * (0.84 - 0.34 * giro) - ancla * L, iy = h, bruma = (1 - e) * 0.5;
      var IX = function (u) { return ix + (u < -0.45 ? -0.45 + (u + 0.45) * 0.33 : u) * L; };
      // De noche va casi en silueta, como el velero; con el día coge sus colores.
      var col = function (c, al) { return tinta(mix(mix(c, [22, 20, 30], (1 - claro) * 0.88), lejos, bruma), al); };
      var caja = function (u, v, w, al, c) { ctx.fillStyle = col(c); ctx.fillRect(IX(u), iy - (v + al) * L, w * L + 0.6, al * L + 0.6); };
      var poli = function (pts, c) {
        ctx.fillStyle = col(c); ctx.beginPath(); ctx.moveTo(IX(pts[0]), iy - pts[1] * L);
        for (var n = 2; n < pts.length; n += 2) ctx.lineTo(IX(pts[n]), iy - pts[n + 1] * L);
        ctx.closePath(); ctx.fill();
      };
      var az2 = function (n, mm) { return frac(Math.sin(n * 17.371 + mm * 61.247) * 35713.917); };
      var MURO = [[0.10, 0.225, 0.022, 0], [0.225, 0.34, 0.027, 1], [0.34, 0.545, 0.030, 0], [0.545, 0.575, 0.025, 1], [0.575, 0.70, 0.022, 0], [0.70, 0.79, 0.026, 1], [0.79, 0.875, 0.021, 0], [0.875, 0.905, 0.029, 1]];
      var alto = function (u) { for (var n = 0; n < MURO.length; n++) if (u >= MURO[n][0] && u < MURO[n][1]) return MURO[n][2]; return 0.012; };
      var palmera = function (u, v, t2) {
        ctx.fillStyle = col([86, 74, 60]); ctx.fillRect(IX(u) - L * 0.0006, iy - (v + t2) * L, Math.max(0.8, L * 0.0012), t2 * L);
        ctx.fillStyle = col([58, 92, 70]); ctx.beginPath(); elipse(ctx, IX(u) - L * 0.006, iy - (v + t2) * L - L * 0.004, L * 0.012, L * 0.007); ctx.fill();
      };
      ctx.save();
      // Reflejo en el agua, bajo la muralla.
      g = ctx.createLinearGradient(0, iy, 0, iy + L * 0.04);
      g.addColorStop(0, tinta(mix(hondo, [70, 78, 84], 0.5), 0.5)); g.addColorStop(1, tinta(hondo, 0));
      ctx.fillStyle = g; ctx.fillRect(IX(-1.86), iy, IX(0.98) - IX(-1.86), L * 0.04);
      // El campo: la parte llana de la isla, con su borde de roca, el islote de la punta, el faro y la torre de San José.
      poli([-1.98, 0, -1.965, 0.006, -1.93, 0.007, -1.915, 0], [104, 92, 78]);
      // Roca ocre, baja y pelada, con el borde irregular y un pie más oscuro donde rompe el agua; arriba, matorral ralo.
      var perfil = function (de, a, paso2, base, rizo, semilla) {
        var pts = [de, 0];
        for (var u = de, n = 0; u <= a + 0.0001; u += paso2, n++) pts.push(u, base(u) + (az2(n, semilla) - 0.5) * rizo);
        pts.push(a, 0); return pts;
      };
      var lomo = function (u) { return u < -1.8 ? 0.006 + (u + 1.88) * 0.09 : u < -0.5 ? 0.0145 : 0.0125; };
      poli(perfil(-1.88, -0.36, 0.045, lomo, 0.004, 21), [188, 158, 112]);
      poli(perfil(-1.88, -0.36, 0.03, function (u) { return lomo(u) * 0.45; }, 0.004, 22), [138, 108, 76]);
      poli(perfil(-1.86, -0.38, 0.06, function (u) { return lomo(u) + 0.0012; }, 0.0016, 23).concat([-0.38, 0.0075, -1.86, 0.0075]), [124, 146, 92]);
      // El faro: casa blanca y torre con linterna.
      caja(-1.60, 0.015, 0.05, 0.016, [247, 244, 236]); caja(-1.602, 0.031, 0.054, 0.0025, [198, 126, 96]);
      caja(-1.582, 0.031, 0.013, 0.03, [240, 236, 226]); caja(-1.585, 0.061, 0.019, 0.003, [120, 112, 104]); caja(-1.580, 0.064, 0.009, 0.008, [70, 84, 100]);
      caja(-1.579, 0.072, 0.007, 0.004, [120, 112, 104]);
      if (farol > 0.01) {   // de noche, la luz del faro, que se enciende y se apaga despacio
        var guino = quieto ? 0.8 : 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(s * 1.3), 4), fx = IX(-1.58) + 0.0045 * L, fy = iy - 0.068 * L, fr = Math.max(5, L * 0.05);
        g = ctx.createRadialGradient(fx, fy, 0, fx, fy, fr);
        g.addColorStop(0, "rgba(255,226,170," + (0.95 * farol * guino).toFixed(3) + ")"); g.addColorStop(0.3, "rgba(255,200,130," + (0.35 * farol * guino).toFixed(3) + ")"); g.addColorStop(1, "rgba(255,190,110,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, 6.2832); ctx.fill();
      }
      // La torre de San José: de piedra, ancha abajo y recta arriba.
      caja(-0.80, 0.015, 0.034, 0.034, [176, 160, 132]); caja(-0.80, 0.015, 0.01, 0.034, [150, 136, 112]);
      ctx.fillStyle = col([176, 160, 132]); ctx.beginPath(); ctx.moveTo(IX(-0.80) - 0.004 * L, iy - 0.015 * L); ctx.lineTo(IX(-0.80), iy - 0.04 * L); ctx.lineTo(IX(-0.80) + 0.034 * L, iy - 0.04 * L); ctx.lineTo(IX(-0.80) + 0.038 * L, iy - 0.015 * L); ctx.closePath(); ctx.fill();
      ctx.fillStyle = col([190, 174, 146]); ctx.fillRect(IX(-0.80) - 0.002 * L, iy - 0.052 * L, 0.038 * L, 0.003 * L + 0.6);
      if (L > 620) { ctx.fillStyle = col([96, 88, 80]); ctx.fillRect(IX(-0.80) + 0.012 * L, iy - 0.04 * L, 0.004 * L, 0.006 * L); ctx.fillRect(IX(-0.80) + 0.021 * L, iy - 0.04 * L, 0.004 * L, 0.006 * L); }
      // El istmo visto desde el norte, con la nave que señaló Kike como referencia. De izquierda a derecha:
      // la nave de tejado a dos aguas, las palmeras sueltas sobre roca oscura y baja, y la roca ocre que sube hasta la muralla.
      poli([-0.50, 0, -0.50, 0.0045, -0.42, 0.0055, -0.36, 0.0055, -0.36, 0], [226, 208, 170]);
      caja(-0.425, 0.0055, 0.062, 0.011, [206, 186, 142]);
      poli([-0.429, 0.0165, -0.394, 0.0245, -0.359, 0.0165], [192, 126, 96]);
      poli([-0.394, 0.0245, -0.359, 0.0165, -0.372, 0.0165], [206, 168, 96]);
      caja(-0.418, 0.0055, 0.014, 0.006, [96, 84, 72]);
      poli(perfil(-0.37, -0.10, 0.012, function () { return 0.0075; }, 0.0035, 31), [66, 56, 50]);
      [-0.345, -0.31, -0.262, -0.225, -0.19, -0.168, -0.128].forEach(function (u, n) { palmera(u, 0.007, 0.012 + az2(n, 13) * 0.008); });
      poli(perfil(-0.14, 0.10, 0.011, function (u) { return 0.011 + (u + 0.14) * 0.045 - Math.abs(u + 0.02) * 0.02; }, 0.005, 32), [186, 152, 104]);
      poli(perfil(-0.14, 0.10, 0.013, function (u) { return 0.005 + (u + 0.14) * 0.012; }, 0.003, 33), [128, 100, 72]);
      poli(perfil(-0.13, 0.03, 0.012, function (u) { return 0.013 + (u + 0.14) * 0.045 - Math.abs(u + 0.02) * 0.02; }, 0.0015, 34).concat([0.03, 0.012, -0.13, 0.012]), [112, 116, 82]);
      [[0.02, 0.03, 0.009, 0], [0.058, 0.034, 0.008, 1]].forEach(function (C) {
        caja(C[0], 0.019, C[1], C[2], C[3] ? [238, 229, 208] : [247, 244, 236]); caja(C[0] - 0.001, 0.019 + C[2], C[1] + 0.002, 0.0018, [198, 126, 96]);
      });
      poli([0.905, 0, 0.905, 0.012, 0.93, 0.008, 0.965, 0.005, 1, 0.002, 1, 0], [104, 92, 78]);
      // Casas: una fila de fondo, más pálida, y otra delante. Blancas, crema, ocre y teja.
      var CASAS = [[247, 244, 236], [247, 244, 236], [238, 229, 208], [247, 244, 236], [226, 192, 128], [240, 234, 222], [216, 156, 118], [247, 244, 236], [232, 214, 170]];
      [0, 1].forEach(function (fila) {
        for (var n = 0; n < 74; n++) {
          var u = 0.108 + n * 0.0105 + (az2(n, fila) - 0.5) * 0.004, w = 0.0105 + az2(n, fila + 2) * 0.011;
          if (u + w > 0.347 && u < 0.442) continue;
          if (u + w > 0.9) continue;
          var v = alto(u + w / 2), al = fila ? 0.010 + az2(n, 5) * 0.011 : 0.018 + az2(n, 7) * 0.014;
          var c = CASAS[Math.floor(az2(n, fila + 9) * CASAS.length)];
          if (!fila) c = mix(c, [226, 224, 222], 0.35);
          caja(u, v - 0.001, w, al, c);
          if (az2(n, fila + 11) > 0.62) caja(u - 0.0008, v + al - 0.001, w + 0.0016, 0.0022, [198, 126, 96]);
          if (fila && L > 620) { ctx.fillStyle = col([92, 104, 122], 0.75); ctx.fillRect(IX(u + w * 0.3), iy - (v + al * 0.62) * L, Math.max(1, L * 0.0016), Math.max(1, L * 0.0026)); }
        }
      });
      caja(0.775, 0.021, 0.092, 0.019, [247, 244, 236]); caja(0.79, 0.04, 0.06, 0.0025, [226, 222, 212]);
      // Palmeras junto a la iglesia.
      [0.452, 0.462, 0.474, 0.488, 0.50, 0.515, 0.33, 0.318].forEach(function (u, n) { palmera(u, 0.03, 0.012 + az2(n, 3) * 0.008); });
      // La iglesia: nave de piedra, tejado y dos torres.
      caja(0.352, 0.029, 0.086, 0.05, [164, 152, 132]); caja(0.352, 0.029, 0.024, 0.05, [140, 128, 110]);
      poli([0.350, 0.079, 0.440, 0.079, 0.432, 0.089, 0.358, 0.089], [180, 166, 144]);
      [0.356, 0.3705].forEach(function (u) {
        caja(u, 0.079, 0.009, 0.024, [150, 138, 120]);
        poli([u - 0.0008, 0.103, u + 0.0098, 0.103, u + 0.0045, 0.110], [128, 116, 100]);
        if (L > 620) caja(u + 0.003, 0.090, 0.003, 0.007, [84, 78, 72]);
      });
      if (L > 620) { caja(0.392, 0.029, 0.007, 0.014, [96, 88, 80]); caja(0.41, 0.052, 0.004, 0.008, [104, 96, 88]); caja(0.424, 0.052, 0.004, 0.008, [104, 96, 88]); }
      // La muralla, a tramos al sol y a la sombra, y la línea del agua.
      MURO.forEach(function (M) { caja(M[0], 0, M[1] - M[0], M[2], M[3] ? [146, 132, 112] : [182, 166, 140]); caja(M[0], M[2] - 0.0025, M[1] - M[0], 0.0025, M[3] ? [160, 146, 124] : [198, 182, 156]); });
      caja(0.10, 0, 0.805, 0.0045, [104, 96, 86]);
      ctx.fillStyle = tinta(BLANCO, 0.35 * e); ctx.fillRect(IX(-1.88), iy - 0.5, IX(1) - IX(-1.88), Math.max(1, L * 0.0012));
      // El puerto (Kike): el espigón sale del istmo, junto a la nave, hacia la izquierda, por delante del campo; a su abrigo, el barco de pasaje y unas lanchas.
      var PU = function (x) { return -0.41 - (x - 0.085) * 2.2; };
      caja(PU(0.165), 0.004, 0.05, 0.0075, [250, 250, 248]); caja(PU(0.172), 0.0115, 0.03, 0.005, [250, 250, 248]); caja(PU(0.165), 0.004, 0.05, 0.002, [56, 96, 140]);
      if (L > 620) [0.176, 0.184, 0.192].forEach(function (u) { caja(PU(u), 0.0125, 0.004, 0.002, [70, 96, 122]); });
      [[0.105, 0.016], [0.128, 0.02], [0.228, 0.018], [0.252, 0.014]].forEach(function (B, n) {
        caja(PU(B[0]), 0.004, B[1], 0.004, [250, 250, 248]); caja(PU(B[0]) + B[1] * 0.3, 0.008, B[1] * 0.4, 0.0025, n % 2 ? [70, 110, 150] : [250, 250, 248]);
      });
      poli([PU(0.085), 0, PU(0.09), 0.0065, PU(0.29), 0.0065, PU(0.30), 0.004, PU(0.305), -0.004, PU(0.298), -0.007, PU(0.08), -0.007], [150, 140, 126]);
      poli([PU(0.08), -0.007, PU(0.298), -0.007, PU(0.305), -0.004, PU(0.30), -0.0025, PU(0.083), -0.0025], [116, 108, 98]);
      // Fondeados delante de la muralla (Kike): veleros con la vela recogida y algún yate pequeño, a distintas distancias.
      [[0.385, 0.010, 0.026, 1], [0.432, 0.016, 0.034, 0], [0.478, 0.008, 0.022, 1], [0.528, 0.013, 0.03, 2], [0.572, 0.009, 0.024, 1], [0.622, 0.017, 0.036, 0], [0.672, 0.011, 0.026, 1], [0.705, 0.007, 0.02, 2]].forEach(function (B, n) {
        var u = B[0], v = -B[1], w = B[2], alt = w * 0.16, mece = quieto ? 0 : Math.sin(s * 0.8 + n * 1.7) * 0.0006;
        v += mece;
        ctx.fillStyle = col([250, 250, 248], 0.22); ctx.fillRect(IX(u) + w * L * 0.08, iy - v * L, w * L * 0.84, alt * L * 1.6);   // reflejo
        poli([u, v + alt, u + w, v + alt, u + w * 0.9, v, u + w * 0.08, v], B[3] === 2 ? [40, 62, 96] : [250, 250, 248]);
        if (B[3] === 0) {   // yate pequeño: dos alturas de cabina y una línea azul
          caja(u + w * 0.22, v + alt, w * 0.5, alt * 0.9, [250, 250, 248]); caja(u + w * 0.34, v + alt * 1.9, w * 0.26, alt * 0.7, [250, 250, 248]);
          caja(u + w * 0.26, v + alt * 1.2, w * 0.4, alt * 0.35, [70, 96, 122]);
        } else {            // velero: cabina baja, mástil y la vela recogida en la botavara
          caja(u + w * 0.3, v + alt, w * 0.3, alt * 0.55, B[3] === 2 ? [250, 250, 248] : [236, 232, 224]);
          ctx.fillStyle = col([84, 88, 98]); ctx.fillRect(IX(u + w * 0.52), iy - (v + alt + w * 0.95) * L, Math.max(0.8, L * 0.0009), w * 0.95 * L);
          caja(u + w * 0.52, v + alt * 2.1, w * 0.36, alt * 0.4, [226, 214, 190]);
        }
      });
      ctx.restore();
    }
    // La isla va siempre nítida: desenfocada, de noche no se veía y la silueta gustaba más así (Kike).
    pintaIsla(ctx);

    // El velero de la tarjeta de Hoy cruza el horizonte de punta a punta a lo largo de todo el amanecer.
    // Mientras está oscuro va casi en silueta; con el día coge el color de sus velas (Kike).
    // Pasa por delante de la isla y un poco por debajo del horizonte: está más cerca que ella (Kike).
    // Paralaje: al estar más cerca que la isla, con el acercamiento crece y se desliza más deprisa que ella, hasta salir
    // del plano por la izquierda antes de que la cámara se detenga.
    var cercaV = 1 + 2.6 * e, vela = Math.max(18, Math.min(32, h * 0.06)) * cercaV, bx = W * (0.94 - 0.88 * paso) - W * 0.24 * Math.pow(e, 1.15) + Math.sin(s * 0.12) * W * 0.008, by = h + 4 * cercaV * cercaV + Math.sin(s * 0.9) * 0.6;
    function pintaVelero(ctx) {
      function tri(p) { ctx.beginPath(); ctx.moveTo(bx + vela * p[0], by + vela * p[1]); for (var n = 2; n < p.length; n += 2) ctx.lineTo(bx + vela * p[n], by + vela * p[n + 1]); ctx.closePath(); }
      ctx.lineWidth = 0.7; ctx.strokeStyle = tinta(mix([150, 128, 124], [64, 69, 82], claro), 0.7);
      tri([0.02, -1.12, 0.02, -0.18, 0.5, -0.18]); ctx.fillStyle = tinta(mix([112, 92, 88], [230, 209, 168], claro)); ctx.fill(); ctx.stroke();
      tri([-0.04, -0.95, -0.04, -0.18, -0.42, -0.18]); ctx.fillStyle = tinta(mix([84, 72, 74], [168, 166, 158], claro)); ctx.fill(); ctx.stroke();
      tri([-0.5, -0.12, 0.55, -0.12, 0.38, 0.06, -0.36, 0.06]); ctx.fillStyle = tinta(mix([16, 14, 20], [31, 51, 82], claro)); ctx.fill();
      if (farol > 0.01) {   // de noche, un farol pequeño en el mástil
        g = ctx.createRadialGradient(bx, by - vela * 1.16, 0, bx, by - vela * 1.16, 7);
        g.addColorStop(0, "rgba(255,214,150," + (0.95 * farol).toFixed(3) + ")"); g.addColorStop(0.25, "rgba(255,196,120," + (0.4 * farol).toFixed(3) + ")"); g.addColorStop(1, "rgba(255,190,110,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by - vela * 1.16, 7, 0, 6.2832); ctx.fill();
      }
    }
    // Al estar tan cerca, el velero se desenfoca mientras sale del plano.
    if (e > 0.04) capa(1.5 + 14 * e * gordo, false, 1, pintaVelero); else pintaVelero(ctx);

    // Brillo de lente cuando el sol ya está alto: halo, raya de luz, rayos anchos y círculos en diagonal.
    if (sol > 0.45) {
      // En el plano final el resplandor se hace más transparente, para no tapar la isla ni el texto (Kike).
      // En el plano final el resplandor cobra vida, muy despacio: los rayos se mecen y laten, y el halo respira (Kike).
      var vivo = quieto ? 0 : e;
      var fl = Math.min(1, (sol - 0.45) / 0.3) * (1 - 0.45 * e) * (1 + vivo * 0.1 * Math.sin(s * 0.33)), D = d * 2, halo = D * (1.5 + vivo * 0.1 * Math.sin(s * 0.21));
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = fl;
      g = ctx.createRadialGradient(cx, cy, D * 0.45, cx, cy, halo);
      g.addColorStop(0, tinta(luz, 0.35)); g.addColorStop(0.5, tinta(luz, 0.08)); g.addColorStop(1, tinta(luz, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, halo, 0, 6.2832); ctx.fill();
      ctx.restore();
      capa(9 * gordo, true, fl, function (c) { c.fillStyle = tinta(luz, 0.3); c.beginPath(); elipse(c, cx - W * 0.6, cy - 5, W * 1.2, 10); c.fill(); });
      // Más real al final (Kike): una bruma de luz ancha alrededor del sol y rayos más finos, desiguales y difusos.
      if (e > 0.02) {
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.55);
        g.addColorStop(0, tinta(luz, 0.22 * e)); g.addColorStop(0.35, tinta(luz, 0.09 * e)); g.addColorStop(1, tinta(luz, 0));
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      var fino = 0.11 - 0.065 * e;
      capa((22 + 16 * e) * gordo, true, fl, function (c) {
        c.fillStyle = tinta(luz, 0.2);
        for (var n = 0; n < 7; n++) {
          var an = n / 7 * 6.2832 + 0.5 + vivo * (0.16 * Math.sin(s * 0.23 + n * 1.3) + 0.1 * Math.sin(s * 0.11)), lg = D * (n % 2 === 0 ? 1.5 : 1.15) * (1 + e * ([0.9, 0.2, 0.55, 0.05, 0.75, 0.35, 0.6][n] - 0.35) * 0.9) * (1 + vivo * 0.09 * Math.sin(s * 0.37 + n * 2.1));
          c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(an - fino) * lg, cy + Math.sin(an - fino) * lg); c.lineTo(cx + Math.cos(an + fino) * lg, cy + Math.sin(an + fino) * lg); c.closePath(); c.fill();
        }
      });
      var base = Math.min(W, H * 0.6);   // los círculos de lente, a la escala de un móvil aunque la pantalla sea ancha
      capa(7 * gordo, true, fl * (1 - 0.6 * e), function (c) {
        [[0.5, 0.06, [255, 191, 102], 0.1, 0], [0.68, 0.03, [153, 255, 191], 0.09, 0], [0.85, 0.12, [255, 153, 128], 0.09, 1],
         [1.0, 0.05, [153, 204, 255], 0.09, 0], [1.2, 0.16, [255, 217, 153], 0.07, 0]].forEach(function (F) {
          var qx = cx + base * (0.36 + vivo * 0.012 * Math.sin(s * 0.19)) * F[0], qy = cy + H * 0.42 * F[0], r = base * F[1] * (1 + vivo * 0.06 * Math.sin(s * 0.29 + F[0] * 4));
          c.beginPath(); c.arc(qx, qy, r, 0, 6.2832);
          if (F[4]) { c.strokeStyle = tinta(F[2], F[3] * 1.6); c.lineWidth = 2; c.stroke(); } else { c.fillStyle = tinta(F[2], F[3]); c.fill(); }
        });
      });
    }
  }

  function mide() {
    W = lienzo.clientWidth || window.innerWidth; H = lienzo.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.5 : 2, Math.max(1, 2600 / W));   // el cielo es suave: más puntos no se notan y cuestan
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
  }
  var ultimo = 0, visible = true, espera = 40;
  function tic(ms) {
    requestAnimationFrame(tic);
    if (quieto || !visible || ms - ultimo < espera) return;   // unas 24 veces por segundo, como mucho
    ultimo = ms;
    var antes = performance.now();
    dibuja(ms / 1000);
    var tarda = performance.now() - antes;
    // Si dibujar cuesta, se dibuja menos a menudo: el cielo nunca ocupa más de un tercio del tiempo.
    espera = Math.max(40, Math.min(250, tarda * 3));
  }
  document.addEventListener("visibilitychange", function () { visible = !document.hidden; });
  window.addEventListener("resize", function () { mide(); if (enMarcha) dibuja(performance.now() / 1000); });
  mide();

  // Al abrir se ve una imagen fija de este mismo cielo (estilo.css) y el dibujo, que cuesta más, empieza encima
  // cuando la página ya ha cargado o en cuanto alguien baja o toca.
  var enMarcha = false;
  function arranca() {
    if (enMarcha) return;
    enMarcha = true; inicio = performance.now() / 1000;
    requestAnimationFrame(function (ms) { dibuja(ms / 1000); lienzo.classList.add("listo"); requestAnimationFrame(tic); });
  }
  function luego() { setTimeout(arranca, 2500); }
  ["scroll", "pointerdown", "touchstart", "keydown"].forEach(function (e) { window.addEventListener(e, arranca, { passive: true, once: true }); });
  if (document.readyState === "complete") luego(); else window.addEventListener("load", luego);

  return {
    // p: de 0 (noche) a 1 (pleno día).
    pon: function (p) { paso = lim(p); if (paso > 0) arranca(); if (quieto && enMarcha) dibuja(0); },
    // z: de 0 (sin isla) a 1 (la cámara ya está cerca de la isla).
    isla: function (z) { z = lim(z); if (z === isla) return; isla = z; if (quieto && enMarcha) dibuja(0); },
    quieto: function (q) { quieto = !!q; if (quieto) { if (enMarcha) dibuja(0); else arranca(); } }
  };
};
