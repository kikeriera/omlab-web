// Aviso de cookies y carga de las herramientas de medición y de publicidad.
// Nada se carga hasta que la persona lo acepta. La elección se guarda en su navegador (no es una cookie)
// y se puede cambiar en «Cookies», al pie de cada página. Lo que hace cada herramienta está en privacidad.html#web:
// si aquí cambia algo, hay que cambiar esa página en el mismo paso.
//
// - Medición: Google Analytics y Ahrefs Web Analytics.
// - Publicidad: Google Ads y el píxel de Meta (los dos píxeles que llevaba el contenedor de Omlab).
// El contenedor de Tag Manager (GTM-W36MGS64) no se carga: además de esto lleva Hotjar, TruConversion
// y Datapulse, y no separa sus etiquetas por permiso (Kike, 29-12-2026).
(function () {
  var ANALYTICS = "G-WGZSRXRE9D", ADS = "AW-16906124272", META = ["4281513482108376", "1435782137932076"], AHREFS = "IZa447Up/NcXiu52qpCx7g", CON_ANUNCIOS = true;
  var CLAVE = "omlab-cookies", MESES = 12;
  var T = {
    es: { nombre: "Cookies", texto: "Con tu permiso, usamos cookies para medir las visitas y para la publicidad de Omlab. Si no quieres, la web funciona igual.", mas: "Privacidad y cookies", si: "Aceptar", no: "Rechazar", elegir: "Configurar", guardar: "Guardar",
      medir: "Medición", medirQue: "Saber cuántas personas visitan la web y qué páginas ven.", anuncios: "Publicidad", anunciosQue: "Saber si los anuncios funcionan y enseñarte publicidad de Omlab en otros sitios." },
    en: { nombre: "Cookies", texto: "With your permission, we use cookies to measure visits and for Omlab advertising. If you’d rather not, the site works just the same.", mas: "Privacy and cookies", si: "Accept", no: "Decline", elegir: "Customize", guardar: "Save",
      medir: "Measurement", medirQue: "Know how many people visit the site and which pages they view.", anuncios: "Advertising", anunciosQue: "Know whether ads work and show you Omlab advertising on other sites." },
    fr: { nombre: "Cookies", texto: "Avec votre accord, nous utilisons des cookies pour mesurer les visites et pour la publicité d’Omlab. Si vous refusez, le site fonctionne de la même façon.", mas: "Confidentialité et cookies", si: "Accepter", no: "Refuser", elegir: "Personnaliser", guardar: "Enregistrer",
      medir: "Mesure", medirQue: "Savoir combien de personnes visitent le site et quelles pages elles consultent.", anuncios: "Publicité", anunciosQue: "Savoir si les annonces fonctionnent et vous montrer la publicité d’Omlab sur d’autres sites." },
    de: { nombre: "Cookies", texto: "Mit deiner Erlaubnis verwenden wir Cookies, um Besuche zu messen und für Werbung von Omlab. Wenn du ablehnst, funktioniert die Website genauso.", mas: "Datenschutz und Cookies", si: "Akzeptieren", no: "Ablehnen", elegir: "Anpassen", guardar: "Speichern",
      medir: "Messung", medirQue: "Wissen, wie viele Menschen die Website besuchen und welche Seiten sie ansehen.", anuncios: "Werbung", anunciosQue: "Wissen, ob Anzeigen funktionieren, und dir Werbung von Omlab auf anderen Websites zeigen." },
    it: { nombre: "Cookie", texto: "Con il tuo permesso, usiamo i cookie per misurare le visite e per la pubblicità di Omlab. Se preferisci di no, il sito funziona allo stesso modo.", mas: "Privacy e cookie", si: "Accetta", no: "Rifiuta", elegir: "Personalizza", guardar: "Salva",
      medir: "Misurazione", medirQue: "Sapere quante persone visitano il sito e quali pagine guardano.", anuncios: "Pubblicità", anunciosQue: "Sapere se gli annunci funzionano e mostrarti la pubblicità di Omlab su altri siti." },
    pt: { nombre: "Cookies", texto: "Com a sua permissão, usamos cookies para medir as visitas e para a publicidade da Omlab. Se preferir não aceitar, o site funciona do mesmo jeito.", mas: "Privacidade e cookies", si: "Aceitar", no: "Recusar", elegir: "Personalizar", guardar: "Salvar",
      medir: "Medição", medirQue: "Saber quantas pessoas visitam o site e quais páginas elas veem.", anuncios: "Publicidade", anunciosQue: "Saber se os anúncios funcionam e mostrar a você publicidade da Omlab em outros sites." }
  };
  var t = T[(document.documentElement.lang || "es").slice(0, 2).toLowerCase()] || T.es;

  // --- La elección guardada ---
  function lee() {
    try {
      var e = JSON.parse(localStorage.getItem(CLAVE));
      if (e && e.dia && Date.now() - e.dia < MESES * 30.5 * 864e5) return e;
    } catch (x) {}
    return null;
  }
  function guarda(medir, anuncios) {
    var e = { medir: !!medir, anuncios: CON_ANUNCIOS && !!anuncios, dia: Date.now() };
    try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch (x) {}
    return e;
  }

  // --- Las herramientas ---
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  var cargado = false;
  function pon(src) { var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }
  function carga(e) {
    if (!CON_ANUNCIOS) e.anuncios = false;
    if (cargado || !(e.medir || e.anuncios)) return;
    cargado = true;
    var si = "granted", no = "denied";
    gtag("consent", "default", {
      analytics_storage: e.medir ? si : no,
      ad_storage: e.anuncios ? si : no, ad_user_data: e.anuncios ? si : no, ad_personalization: e.anuncios ? si : no
    });
    gtag("js", new Date());
    if (e.medir) gtag("config", ANALYTICS);
    if (e.anuncios) gtag("config", ADS);
    pon("https://www.googletagmanager.com/gtag/js?id=" + (e.medir ? ANALYTICS : ADS));
    if (e.medir) {
      var a = document.createElement("script"); a.async = true; a.src = "https://analytics.ahrefs.com/analytics.js";
      a.setAttribute("data-key", AHREFS); document.head.appendChild(a);
    }
    if (e.anuncios) {
      var f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      window._fbq = f; f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
      pon("https://connect.facebook.net/en_US/fbevents.js");
      META.forEach(function (id) { f("init", id); });
      f("track", "PageView");
    }
  }
  // Al retirar un permiso: se borran las cookies de esas herramientas y se vuelve a cargar la página sin ellas.
  function limpia() {
    var partes = location.hostname.split("."), sitios = ["", location.hostname];
    if (partes.length > 1) sitios.push("." + partes.slice(-2).join("."));
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (!/^(_ga|_gid|_gat|_gcl|_fbp|_fbc|_hj|_ti)/.test(n)) return;
      sitios.forEach(function (d) { document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : ""); });
    });
  }
  function elige(medir, anuncios) {
    var antes = lee(), e = guarda(medir, anuncios);
    cierra();
    var menos = antes && ((antes.medir && !e.medir) || (antes.anuncios && !e.anuncios));
    var otro = antes && cargado && (antes.medir !== e.medir || antes.anuncios !== e.anuncios);
    if (menos) limpia();
    if (menos || otro) location.reload(); else carga(e);
  }

  // --- El aviso ---
  var caja = null;
  function cierra() { if (caja) { caja.remove(); caja = null; } }
  function boton(texto, clase, alTocar) {
    var b = document.createElement("button");
    b.type = "button"; b.className = clase; b.textContent = texto; b.addEventListener("click", alTocar);
    return b;
  }
  function interruptor(id, nombre, que, marcado) {
    var l = document.createElement("label"); l.className = "ck-fila";
    var s = document.createElement("span"); s.className = "ck-que";
    var n = document.createElement("strong"); n.textContent = nombre;
    var d = document.createElement("span"); d.textContent = que;
    s.appendChild(n); s.appendChild(d);
    var c = document.createElement("input"); c.type = "checkbox"; c.id = id; c.checked = marcado; c.setAttribute("role", "switch");
    l.appendChild(s); l.appendChild(c);
    return l;
  }
  function abre(conAjustes) {
    if (!CON_ANUNCIOS) conAjustes = false;
    cierra();
    var e = lee() || { medir: false, anuncios: false };
    caja = document.createElement("section");
    caja.className = "ck"; caja.setAttribute("role", "region"); caja.setAttribute("aria-label", t.nombre);
    var p = document.createElement("p"); p.textContent = t.texto + " ";
    var a = document.createElement("a"); a.href = "privacidad.html#web"; a.textContent = t.mas; p.appendChild(a);
    caja.appendChild(p);
    var filas = document.createElement("div"); filas.className = "ck-ajustes"; filas.hidden = !conAjustes;
    filas.appendChild(interruptor("ck-medir", t.medir, t.medirQue, e.medir));
    filas.appendChild(interruptor("ck-anuncios", t.anuncios, t.anunciosQue, e.anuncios));
    caja.appendChild(filas);
    var b = document.createElement("div"); b.className = "ck-botones";
    // Aceptar y rechazar, iguales y juntos: decir que no cuesta lo mismo que decir que sí.
    var si = boton(t.si, "ck-b", function () { elige(true, true); });
    var no = boton(t.no, "ck-b", function () { elige(false, false); });
    var guardar = boton(t.guardar, "ck-b", function () { elige(document.getElementById("ck-medir").checked, document.getElementById("ck-anuncios").checked); });
    var elegir = boton(t.elegir, "ck-t", function () { filas.hidden = false; elegir.hidden = true; guardar.hidden = false; document.getElementById("ck-medir").focus(); });
    guardar.hidden = !conAjustes; elegir.hidden = !!conAjustes;
    b.appendChild(no); b.appendChild(si);
    if (CON_ANUNCIOS) { b.appendChild(guardar); b.appendChild(elegir); }
    caja.appendChild(b);
    document.body.appendChild(caja);
    if (conAjustes) document.getElementById("ck-medir").focus();
  }

  var estilo = document.createElement("style");
  estilo.textContent =
    ".ck{position:fixed;z-index:50;left:0;right:0;bottom:0;margin:0 auto;box-sizing:border-box;width:min(100% - 24px,560px);margin-bottom:max(12px,env(safe-area-inset-bottom));padding:18px 20px;border-radius:22px;" +
    "background:rgba(22,24,32,.86);-webkit-backdrop-filter:blur(24px) saturate(1.4);backdrop-filter:blur(24px) saturate(1.4);border:1px solid rgba(255,255,255,.16);color:#fff;font-size:.9375rem;line-height:1.45;text-align:left;box-shadow:0 12px 40px rgba(0,0,0,.35)}" +
    ".ck p{margin:0;color:#fff}.ck a{color:#fff;text-underline-offset:3px}" +
    ".ck-ajustes{margin-top:14px;border-top:1px solid rgba(255,255,255,.16)}" +
    ".ck-fila{display:flex;align-items:center;gap:16px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.16);min-height:44px;cursor:pointer}" +
    ".ck-que{flex:1;display:flex;flex-direction:column;gap:2px}.ck-que span{color:rgba(255,255,255,.78);font-size:.875rem}" +
    ".ck-fila input{appearance:none;-webkit-appearance:none;flex:none;width:51px;height:31px;border-radius:999px;background:rgba(255,255,255,.28);position:relative;margin:0;cursor:pointer;transition:background .2s}" +
    ".ck-fila input::after{content:'';position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:translate .2s}" +
    ".ck-fila input:checked{background:#30d158}.ck-fila input:checked::after{translate:20px 0}" +
    ".ck-fila input:focus-visible,.ck button:focus-visible{outline:2px solid #fff;outline-offset:2px}" +
    ".ck-botones{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:14px}" +
    ".ck button{font:inherit;cursor:pointer;border:0;min-height:44px}" +
    ".ck-b{flex:1 1 120px;padding:10px 18px;border-radius:999px;background:#fff;color:#1d1d1f;font-weight:600}" +
    ".ck-t{flex:1 1 100%;background:none;color:#fff;text-decoration:underline;text-underline-offset:3px;padding:4px 8px}" +
    ".ck [hidden]{display:none}" +
    "@media (prefers-reduced-motion:reduce){.ck-fila input,.ck-fila input::after{transition:none}}";
  document.head.appendChild(estilo);

  function empieza() {
    // «Cookies», al pie: para cambiar la elección cuando se quiera.
    var legal = document.querySelector(".pie-legal"), pie = document.querySelector("footer p");
    if (legal) {
      // En el pie por grupos, «Cookies» cierra el de lo legal.
      var ultimo = document.createElement("a"); ultimo.href = "#cookies"; ultimo.textContent = t.nombre;
      ultimo.addEventListener("click", function (ev) { ev.preventDefault(); abre(true); });
      legal.appendChild(ultimo);
    } else if (pie) {
      var enlace = document.createElement("a"); enlace.href = "#cookies"; enlace.textContent = t.nombre;
      enlace.addEventListener("click", function (ev) { ev.preventDefault(); abre(true); });
      // «Cookies» va delante de «Contactar», que cierra la línea (Kike).
      var contacto = pie.querySelector('a[href^="mailto:"], a[href*="contacto"]');
      if (contacto) { pie.insertBefore(enlace, contacto); pie.insertBefore(document.createTextNode(" · "), contacto); }
      else { pie.appendChild(document.createTextNode(" · ")); pie.appendChild(enlace); }
    }
    var e = lee();
    if (e) carga(e); else abre(false);
  }
  // Con permiso para medir, se apunta cada toque en una tienda o en «Descargar»: qué botón y en qué página.
  document.addEventListener("click", function (x) {
    var a = cargado && x.target.closest && x.target.closest(".tiendas a, .descargas .a-tienda a, a[href$='descargar.html']");
    if (!a) return;
    var t = a.host.indexOf("apple") >= 0 ? "app_store" : a.host.indexOf("google") >= 0 ? "google_play" : a.host.indexOf("microsoft") >= 0 ? "microsoft_store" : "boton_descargar";
    gtag("event", "descarga", { tienda: t, pagina: location.pathname });
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", empieza); else empieza();
})();
